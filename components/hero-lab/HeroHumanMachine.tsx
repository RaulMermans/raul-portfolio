'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import styles from './HeroLabStudio.module.css'

/**
 * Concept 2: The Human Machine
 * Authentic portrait of Raúl (/images/about/profile.webp) reinterpreted in real-time
 * on HTML5 Canvas via computational halftone / scanline optical lens reacting to the cursor.
 * Static high-contrast portrait fallback for reduced-motion or limited devices.
 */
type OpticalMode = 'halftone' | 'scanline' | 'print'

export function HeroHumanMachine() {
  const prefersReduced = useReducedMotion()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imgRef = useRef<HTMLImageElement | null>(null)
  const pointerRef = useRef({ x: 0.5, y: 0.42, active: false })
  const [mode, setMode] = useState<OpticalMode>('halftone')

  useEffect(() => {
    if (prefersReduced || mode === 'print') return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    let raf = 0
    const offscreen = document.createElement('canvas')
    const offCtx = offscreen.getContext('2d', { willReadFrequently: true })
    if (!offCtx) return

    const sampleW = 72
    const sampleH = 90
    offscreen.width = sampleW
    offscreen.height = sampleH

    const draw = () => {
      const img = imgRef.current
      if (!img || !img.complete || img.naturalWidth === 0) return

      const w = canvas.width
      const h = canvas.height
      // Center-crop portrait into offscreen buffer
      const imgRatio = img.naturalWidth / img.naturalHeight
      const targetRatio = sampleW / sampleH
      let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight
      if (imgRatio > targetRatio) {
        sw = img.naturalHeight * targetRatio
        sx = (img.naturalWidth - sw) / 2
      } else {
        sh = img.naturalWidth / targetRatio
        sy = (img.naturalHeight - sh) * 0.28
      }
      offCtx.drawImage(img, sx, sy, sw, sh, 0, 0, sampleW, sampleH)
      const data = offCtx.getImageData(0, 0, sampleW, sampleH).data

      ctx.fillStyle = '#0D0E10'
      ctx.fillRect(0, 0, w, h)

      const cellW = w / sampleW
      const cellH = h / sampleH
      const px = pointerRef.current.x * w
      const py = pointerRef.current.y * h

      if (mode === 'halftone') {
        for (let row = 0; row < sampleH; row++) {
          for (let col = 0; col < sampleW; col++) {
            const idx = (row * sampleW + col) * 4
            const lum = (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255
            const cx = (col + 0.5) * cellW
            const cy = (row + 0.5) * cellH
            const dist = Math.hypot(cx - px, cy - py)
            const lensBoost = pointerRef.current.active ? Math.max(0, 1 - dist / 180) * 0.35 : 0
            const radius = Math.max(0.4, (lum * 0.85 + lensBoost) * (cellW * 0.52))
            ctx.fillStyle = lensBoost > 0.12 ? '#F4F2EC' : `rgba(232, 230, 224, ${0.25 + lum * 0.72})`
            ctx.beginPath()
            ctx.arc(cx, cy, radius, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      } else {
        // Scanline architectural relief
        for (let row = 0; row < sampleH; row += 2) {
          ctx.beginPath()
          ctx.strokeStyle = 'rgba(236, 234, 228, 0.82)'
          ctx.lineWidth = 1.25
          for (let col = 0; col < sampleW; col++) {
            const idx = (row * sampleW + col) * 4
            const lum = (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255
            const cx = (col / (sampleW - 1)) * w
            const baseY = ((row + 0.5) / sampleH) * h
            const dist = Math.hypot(cx - px, baseY - py)
            const pull = pointerRef.current.active ? Math.max(0, 1 - dist / 170) * 10 : 0
            const cy = baseY - lum * 9 - pull
            if (col === 0) ctx.moveTo(cx, cy)
            else ctx.lineTo(cx, cy)
          }
          ctx.stroke()
        }
      }
    }

    const img = new window.Image()
    img.src = '/images/about/profile.webp'
    imgRef.current = img
    img.onload = () => {
      raf = window.requestAnimationFrame(draw)
    }

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointerRef.current = {
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height,
        active: true,
      }
      window.cancelAnimationFrame(raf)
      raf = window.requestAnimationFrame(draw)
    }

    const onLeave = () => {
      pointerRef.current.active = false
      window.cancelAnimationFrame(raf)
      raf = window.requestAnimationFrame(draw)
    }

    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    return () => {
      window.cancelAnimationFrame(raf)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
    }
  }, [mode, prefersReduced])

  return (
    <section className={styles.c2} aria-labelledby="c2-title">
      <div className={styles.c2Grid}>
        <div className={styles.c2Left}>
          <div className={styles.c2TopMeta}>
            <span>Raúl Mermans</span>
            <span>Madrid · Applied AI & Product</span>
          </div>

          <h1 id="c2-title" className={styles.c2Title}>
            Human judgment.<br />Computational craft.
          </h1>

          <p className={styles.c2Body}>
            I engineer applied AI systems, governed data pipelines, and internal software—and treat the interface itself as proof of the work.
          </p>

          <div className={styles.c2Modes} role="tablist" aria-label="Portrait rendering mode">
            {([
              ['halftone', 'Halftone Matrix'],
              ['scanline', 'Scanline Relief'],
              ['print', 'Original Portrait'],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={mode === id}
                className={styles.c2ModeBtn}
                onClick={() => setMode(id)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className={styles.c2Actions}>
            <Link href="/#work" className={styles.c2Primary}>Selected projects →</Link>
            <Link href="/cv" className={styles.c2Link}>CV</Link>
            <Link href="/about" className={styles.c2Link}>About</Link>
          </div>
        </div>

        <div className={styles.c2PortraitWrap}>
          {prefersReduced || mode === 'print' ? (
            <Image
              src="/images/about/profile.webp"
              alt="Raúl Mermans holding a camera"
              width={640}
              height={800}
              sizes="(max-width: 900px) 100vw, 44vw"
              className={styles.c2StaticImg}
              priority
            />
          ) : (
            <canvas
              ref={canvasRef}
              width={560}
              height={700}
              className={styles.c2Canvas}
              aria-label="Interactive computational portrait of Raúl Mermans"
            />
          )}
          <span className={styles.c2Hint}>
            {mode === 'print' ? 'Original photograph · Madrid' : 'Move cursor across the portrait to focus the optical matrix'}
          </span>
        </div>
      </div>
    </section>
  )
}
