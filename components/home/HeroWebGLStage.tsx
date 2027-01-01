'use client'

import { useEffect, useRef } from 'react'

export type HeroStageMode = 'minimal' | 'computational'

type RGB = readonly [number, number, number]
type Texture = { canvas: HTMLCanvasElement; width: number; height: number }

const PALETTE = {
  starWhite: [246, 249, 255] as RGB,
  warmGold: [242, 212, 168] as RGB,
  iceBlue: [164, 198, 255] as RGB,
  deepIndigo: [122, 108, 232] as RGB,
  softViolet: [176, 132, 248] as RGB,
  dustRose: [212, 134, 188] as RGB,
} as const

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))
const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${clamp(a, 0, 1).toFixed(4)})`

function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function makeOffscreen(w: number, h: number, dpr: number): Texture | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(2, Math.ceil(w * dpr))
  canvas.height = Math.max(2, Math.ceil(h * dpr))
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  return { canvas, width: w, height: h }
}

/**
 * Pre-renders an ultra-fine, wide-field spiral galaxy ring with an open, calm
 * dark core so typography sits cleanly in the center while rich astronomical
 * spiral arms, dust clouds, and pinpoint star clusters sweep AROUND the title.
 */
function buildPeripheralGalaxy(radius: number, dpr: number): Texture | null {
  const size = Math.ceil(radius * 2.4)
  const tex = makeOffscreen(size, size, dpr)
  if (!tex) return null
  const ctx = tex.canvas.getContext('2d')!
  const c = size / 2
  const rng = mulberry32(0x9a4c7e21)

  ctx.globalCompositeOperation = 'lighter'

  // 1. Wide, whisper-soft peripheral nebula haze along the spiral ring (hollow center!)
  const arms = 3
  for (let i = 0; i < 84; i += 1) {
    const arm = i % arms
    const t = rng()
    const r = radius * (0.36 + t * 0.68)
    const theta = arm * ((Math.PI * 2) / arms) + Math.log(1 + t * 3.8) * 1.95 + (rng() - 0.5) * 0.42
    const x = c + Math.cos(theta) * r
    const y = c + Math.sin(theta) * r
    const cloudR = radius * (0.09 + rng() * 0.16) * (1 - t * 0.35)

    const pick = rng()
    const col =
      pick < 0.38
        ? PALETTE.deepIndigo
        : pick < 0.66
          ? PALETTE.iceBlue
          : pick < 0.86
            ? PALETTE.warmGold
            : PALETTE.dustRose

    const g = ctx.createRadialGradient(x, y, 0, x, y, cloudR)
    g.addColorStop(0, rgba(col, 0.055 * (1 - t * 0.45)))
    g.addColorStop(0.55, rgba(col, 0.018 * (1 - t * 0.45)))
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(x, y, cloudR, 0, Math.PI * 2)
    ctx.fill()
  }

  // 2. Thousands of razor-sharp astronomical pinpoint stars distributed along sweeping outer arms
  const starCount = Math.round(clamp(radius * 5.2, 2200, 3600))
  for (let i = 0; i < starCount; i += 1) {
    const arm = i % arms
    const t = Math.pow(rng(), 0.82)
    // Keep inner 32% calm and open for the title; concentrate beauty in the sweeping ring around it
    const r = radius * (0.32 + t * 0.78)
    const scatter = (rng() - 0.5) * (0.28 + t * 0.72)
    const theta = arm * ((Math.PI * 2) / arms) + Math.log(1 + t * 3.8) * 1.95 + scatter
    const x = c + Math.cos(theta) * r
    const y = c + Math.sin(theta) * r

    const pick = rng()
    const col =
      pick < 0.52
        ? PALETTE.starWhite
        : pick < 0.74
          ? PALETTE.iceBlue
          : pick < 0.9
            ? PALETTE.warmGold
            : PALETTE.softViolet

    const edgeFade = smoothstep(0.32, 0.48, r / radius) * (1 - t * 0.55)
    const alpha = (0.14 + rng() * 0.72) * edgeFade
    const sr = 0.35 + Math.pow(rng(), 2.2) * 1.6

    ctx.fillStyle = rgba(col, alpha)
    ctx.beginPath()
    ctx.arc(x, y, sr, 0, Math.PI * 2)
    ctx.fill()

    // Subtle 4-point diffraction gleam on rare brightest stars
    if (sr > 1.55 && alpha > 0.45) {
      ctx.strokeStyle = rgba(col, alpha * 0.38)
      ctx.lineWidth = 0.65
      const len = sr * 4.2
      ctx.beginPath()
      ctx.moveTo(x - len, y)
      ctx.lineTo(x + len, y)
      ctx.moveTo(x, y - len)
      ctx.lineTo(x, y + len)
      ctx.stroke()
    }
  }

  return tex
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

type ShootingStar = {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  length: number
}

/**
 * Original Galactic Horizon & Celestial Astrolabe Hero.
 * Leaves calm, dark breathing room behind "Raúl Mermans" while sweeping
 * spiral galaxy arms, pinpoint star clusters, wide precision astrolabe arcs,
 * orbiting starlight nodes, and quiet shooting stars move around the periphery.
 */
export default function HeroWebGLStage({ mode = 'minimal' }: { mode?: HeroStageMode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Seeded deep-field background stars (multi-plane parallax)
    const bgRng = mulberry32(0x31f82c11)
    const deepStars = Array.from({ length: 420 }, () => {
      const p = bgRng()
      return {
        fx: bgRng(),
        fy: bgRng(),
        r: 0.35 + Math.pow(bgRng(), 2) * 1.35,
        a: 0.12 + bgRng() * 0.56,
        phase: bgRng() * Math.PI * 2,
        speed: 0.5 + bgRng() * 1.5,
        depth: 0.25 + bgRng() * 0.85,
        col: p < 0.62 ? PALETTE.starWhite : p < 0.82 ? PALETTE.iceBlue : PALETTE.warmGold,
      }
    })

    // Subtle peripheral orbiting celestial markers (wide outside the title)
    const orbitNodes = [
      { rMul: 0.44, angle: 0.45, speed: 0.045, size: 2.6, col: PALETTE.warmGold },
      { rMul: 0.44, angle: 3.6, speed: 0.045, size: 2.0, col: PALETTE.starWhite },
      { rMul: 0.58, angle: 2.15, speed: -0.032, size: 2.4, col: PALETTE.iceBlue },
      { rMul: 0.58, angle: 5.3, speed: -0.032, size: 1.8, col: PALETTE.warmGold },
      { rMul: 0.72, angle: 1.1, speed: 0.022, size: 2.1, col: PALETTE.starWhite },
    ]

    let width = 0
    let height = 0
    let dpr = 1
    let galaxyRadius = 0
    let galaxyTex: Texture | null = null

    const rebuild = () => {
      const parent = canvas.parentElement
      width = parent ? parent.clientWidth : window.innerWidth
      height = parent ? parent.clientHeight : window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(2, Math.floor(width * dpr))
      canvas.height = Math.max(2, Math.floor(height * dpr))
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`

      const nextR = Math.round(clamp(Math.max(width, height) * 0.52, 340, 860))
      if (Math.abs(nextR - galaxyRadius) > 40) {
        galaxyRadius = nextR
        galaxyTex = buildPeripheralGalaxy(galaxyRadius, dpr)
      }
    }

    rebuild()
    window.addEventListener('resize', rebuild)

    const targetPointer = { x: 0, y: 0 }
    const smoothPointer = { x: 0, y: 0 }
    const onPointerMove = (e: PointerEvent) => {
      targetPointer.x = (e.clientX / Math.max(width, 1)) * 2 - 1
      targetPointer.y = (e.clientY / Math.max(height, 1)) * 2 - 1
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    // Occasional quiet shooting stars gliding across outer quadrants
    const shooters: ShootingStar[] = []
    let nextShooterAt = 2.4

    const startTime = performance.now()
    let prevTime = startTime
    let rafId = 0

    const drawFrame = (now: number) => {
      const dt = Math.min((now - prevTime) * 0.001, 0.05)
      prevTime = now
      const t = prefersReduced ? 0 : (now - startTime) * 0.001
      const scrollRatio = Math.min(window.scrollY / Math.max(height, 1), 1)

      smoothPointer.x += (targetPointer.x - smoothPointer.x) * 0.045
      smoothPointer.y += (targetPointer.y - smoothPointer.y) * 0.045

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // 1. Deep nocturnal obsidian-indigo cosmos backdrop
      const bg = ctx.createRadialGradient(
        width * (0.5 - smoothPointer.x * 0.04),
        height * (0.48 - smoothPointer.y * 0.04),
        0,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.78
      )
      bg.addColorStop(0, '#0a0b12')
      bg.addColorStop(0.55, '#07080e')
      bg.addColorStop(1, '#040508')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, width, height)

      // 2. Deep-space starfield with multi-depth parallax
      for (const s of deepStars) {
        const twinkle = prefersReduced ? 1 : 0.62 + Math.sin(t * s.speed + s.phase) * 0.38
        const sx = (s.fx * width - smoothPointer.x * 22 * s.depth + width) % width
        const sy = (s.fy * height - smoothPointer.y * 16 * s.depth - scrollRatio * 45 * s.depth + height) % height
        ctx.fillStyle = rgba(s.col, s.a * twinkle)
        ctx.beginPath()
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2)
        ctx.fill()
      }

      const cx = width * 0.5 + smoothPointer.x * 20
      const cy = height * 0.5 + smoothPointer.y * 14 - scrollRatio * 40
      const scale = 1 + scrollRatio * 0.18

      // 3. Sweeping inclined peripheral spiral galaxy (framed AROUND the title!)
      if (galaxyTex) {
        const halfW = galaxyTex.width / 2
        const halfH = galaxyTex.height / 2
        ctx.save()
        ctx.globalCompositeOperation = 'screen'
        ctx.translate(cx, cy)
        ctx.rotate(-0.24 + smoothPointer.x * 0.035)
        ctx.scale(scale * 1.12, scale * 0.52)
        ctx.rotate(t * 0.022 + scrollRatio * 0.3)
        ctx.drawImage(galaxyTex.canvas, -halfW, -halfH, galaxyTex.width, galaxyTex.height)
        ctx.restore()
      }

      // 4. Wide celestial astrolabe rings & precision periphery ticks framing the viewport
      const minDim = Math.min(width, height)
      const baseRing = minDim * (width < 700 ? 0.56 : 0.44) * scale

      ctx.save()
      ctx.translate(cx, cy)

      // Tilted elliptical orbit path sweeping cleanly around the title
      ctx.save()
      ctx.rotate(-0.22 + smoothPointer.x * 0.03)
      ctx.scale(1.38, 0.56)

      // Outer faint guide ring
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.11)'
      ctx.lineWidth = 0.85
      ctx.beginPath()
      ctx.arc(0, 0, baseRing * 1.28, 0, Math.PI * 2)
      ctx.stroke()

      // Middle dashed celestial track
      ctx.setLineDash([2, 9])
      ctx.strokeStyle = 'rgba(242, 212, 168, 0.14)'
      ctx.lineWidth = 0.8
      ctx.beginPath()
      ctx.arc(0, 0, baseRing * 0.98, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])

      // Precision horology / astrolabe arcs with tick marks on the far perimeter
      const arcSpin = t * 0.015 + scrollRatio * 0.25
      const arcs: Array<[number, number]> = [
        [0.18, 1.05],
        [2.05, 2.88],
        [3.6, 4.48],
        [5.1, 5.85],
      ]
      ctx.strokeStyle = 'rgba(246, 249, 255, 0.18)'
      ctx.lineWidth = 1.05
      for (const [a0, a1] of arcs) {
        ctx.beginPath()
        ctx.arc(0, 0, baseRing * 1.13, arcSpin + a0, arcSpin + a1)
        ctx.stroke()
      }

      // Orbiting starlight nodes gliding smoothly along the wide outer ellipses
      for (const node of orbitNodes) {
        const a = node.angle + t * node.speed + scrollRatio * 0.45
        const r = baseRing * (node.rMul / 0.44)
        const nx = Math.cos(a) * r
        const ny = Math.sin(a) * r

        const nodeGlow = ctx.createRadialGradient(nx, ny, 0, nx, ny, node.size * 5)
        nodeGlow.addColorStop(0, rgba(node.col, 0.42))
        nodeGlow.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = nodeGlow
        ctx.beginPath()
        ctx.arc(nx, ny, node.size * 5, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = rgba(node.col, 0.92)
        ctx.beginPath()
        ctx.arc(nx, ny, node.size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
      ctx.restore()

      // 5. Calm dark radial vignette directly behind the title so typography stays sovereign & ultra-legible
      const titleClear = ctx.createRadialGradient(width * 0.5, height * 0.5, 0, width * 0.5, height * 0.5, Math.min(width, height) * 0.36)
      titleClear.addColorStop(0, 'rgba(6, 7, 12, 0.62)')
      titleClear.addColorStop(0.65, 'rgba(6, 7, 12, 0.22)')
      titleClear.addColorStop(1, 'rgba(6, 7, 12, 0)')
      ctx.fillStyle = titleClear
      ctx.fillRect(0, 0, width, height)

      // 6. Quiet occasional shooting stars in the outer sky
      if (!prefersReduced) {
        if (t >= nextShooterAt && shooters.length < 2) {
          nextShooterAt = t + 3.8 + Math.random() * 4.2
          const fromLeft = Math.random() > 0.5
          shooters.push({
            x: fromLeft ? width * (0.08 + Math.random() * 0.35) : width * (0.58 + Math.random() * 0.34),
            y: height * (0.08 + Math.random() * 0.26),
            vx: (fromLeft ? 1 : -1) * (240 + Math.random() * 140),
            vy: 95 + Math.random() * 75,
            life: 0,
            maxLife: 0.85 + Math.random() * 0.45,
            length: 75 + Math.random() * 65,
          })
        }

        for (let i = shooters.length - 1; i >= 0; i -= 1) {
          const st = shooters[i]
          st.life += dt
          st.x += st.vx * dt
          st.y += st.vy * dt
          if (st.life >= st.maxLife) {
            shooters.splice(i, 1)
            continue
          }
          const progress = st.life / st.maxLife
          const alpha = Math.sin(progress * Math.PI) * 0.55
          const speed = Math.hypot(st.vx, st.vy)
          const tx = st.x - (st.vx / speed) * st.length
          const ty = st.y - (st.vy / speed) * st.length
          const grad = ctx.createLinearGradient(st.x, st.y, tx, ty)
          grad.addColorStop(0, `rgba(246, 249, 255, ${alpha.toFixed(3)})`)
          grad.addColorStop(1, 'rgba(246, 249, 255, 0)')
          ctx.strokeStyle = grad
          ctx.lineWidth = 1.25
          ctx.beginPath()
          ctx.moveTo(st.x, st.y)
          ctx.lineTo(tx, ty)
          ctx.stroke()
        }
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(drawFrame)
      }
    }

    rafId = requestAnimationFrame(drawFrame)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', rebuild)
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [mode])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  )
}
