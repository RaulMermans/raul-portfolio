'use client'

import { useEffect, useRef } from 'react'

export type HeroStageMode = 'minimal' | 'computational'

type RGB = readonly [number, number, number]
type Texture = { canvas: HTMLCanvasElement; size: number }

const CORE_COLORS = {
  cyan: [166, 124, 255] as RGB,
  amber: [240, 184, 93] as RGB,
  violet: [211, 166, 255] as RGB,
  magenta: [255, 63, 180] as RGB,
  white: [246, 251, 255] as RGB,
  void: [5, 3, 12] as RGB,
} as const

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${clamp(a, 0, 1)})`
const mix = (a: RGB, b: RGB, t: number): RGB => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
  Math.round(a[2] + (b[2] - a[2]) * t),
]
const brighten = (c: RGB, t: number) => mix(c, CORE_COLORS.white, t)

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

const CORE_SEEDS = { stroma: 0x51a7c0de, galaxy: 0x6a1a3e77, pupil: 0x0dd5eed5, stars: 0x1a5f3c2d }

function makeTexture(cssSize: number, dpr: number): Texture | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  const px = Math.max(2, Math.ceil(cssSize * dpr))
  canvas.width = px
  canvas.height = px
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  return { canvas, size: cssSize }
}

function buildStroma(R: number, dpr: number, tone: RGB): Texture | null {
  const tex = makeTexture(R * 2 + 4, dpr)
  if (!tex) return null
  const ctx = tex.canvas.getContext('2d')!
  const c = R + 2
  const rng = mulberry32(CORE_SEEDS.stroma)
  const deep = mix(tone, CORE_COLORS.void, 0.82)
  const mid = mix(tone, CORE_COLORS.violet, 0.28)

  ctx.save()
  ctx.beginPath()
  ctx.arc(c, c, R, 0, Math.PI * 2)
  ctx.clip()

  const base = ctx.createRadialGradient(c, c, 0, c, c, R)
  base.addColorStop(0, 'rgba(0,0,0,1)')
  base.addColorStop(0.27, rgba(deep, 1))
  base.addColorStop(0.36, rgba(brighten(tone, 0.35), 0.95))
  base.addColorStop(0.5, rgba(tone, 0.82))
  base.addColorStop(0.72, rgba(mix(mid, CORE_COLORS.void, 0.35), 0.95))
  base.addColorStop(0.9, rgba(mix(tone, CORE_COLORS.void, 0.7), 1))
  base.addColorStop(1, rgba(CORE_COLORS.void, 1))
  ctx.fillStyle = base
  ctx.fillRect(0, 0, c * 2, c * 2)

  // Radial organic iris fibers
  ctx.globalCompositeOperation = 'lighter'
  const fiberCount = Math.round(clamp(R * 3.8, 420, 1200))
  for (let i = 0; i < fiberCount; i += 1) {
    const angle = rng() * Math.PI * 2
    const r0 = R * (0.29 + rng() * 0.06)
    const r1 = R * (0.55 + rng() * 0.43)
    const pick = rng()
    const color =
      pick < 0.56
        ? brighten(tone, 0.25 + rng() * 0.5)
        : pick < 0.76
          ? CORE_COLORS.violet
          : pick < 0.86
            ? CORE_COLORS.magenta
            : CORE_COLORS.white
    ctx.strokeStyle = rgba(color, 0.045 + rng() * 0.22)
    ctx.lineWidth = 0.35 + rng() * 1.15
    const wobble = (rng() - 0.5) * 0.06
    const freq = 2 + rng() * 4
    ctx.beginPath()
    for (let s = 0; s <= 7; s += 1) {
      const t = s / 7
      const r = r0 + (r1 - r0) * t
      const a = angle + Math.sin(t * freq) * wobble + t * wobble * 0.5
      const px = c + Math.cos(a) * r
      const py = c + Math.sin(a) * r
      if (s === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()
  }

  // Shadow fibers and anatomical crypts for genuine organic depth
  ctx.globalCompositeOperation = 'source-over'
  for (let i = 0; i < fiberCount * 0.35; i += 1) {
    const angle = rng() * Math.PI * 2
    const r0 = R * (0.4 + rng() * 0.2)
    const r1 = r0 + R * (0.08 + rng() * 0.3)
    ctx.strokeStyle = `rgba(0,2,10,${(0.14 + rng() * 0.28).toFixed(3)})`
    ctx.lineWidth = 0.6 + rng() * 1.4
    ctx.beginPath()
    ctx.moveTo(c + Math.cos(angle) * r0, c + Math.sin(angle) * r0)
    ctx.lineTo(c + Math.cos(angle) * r1, c + Math.sin(angle) * r1)
    ctx.stroke()
  }

  for (let i = 0; i < 56; i += 1) {
    const angle = rng() * Math.PI * 2
    const r = R * (0.46 + rng() * 0.36)
    const length = R * (0.05 + rng() * 0.08)
    const width = R * (0.012 + rng() * 0.022)
    ctx.save()
    ctx.translate(c + Math.cos(angle) * r, c + Math.sin(angle) * r)
    ctx.rotate(angle)
    const crypt = ctx.createRadialGradient(0, 0, 0, 0, 0, length)
    crypt.addColorStop(0, `rgba(0,1,8,${(0.48 + rng() * 0.3).toFixed(3)})`)
    crypt.addColorStop(1, 'rgba(0,1,8,0)')
    ctx.fillStyle = crypt
    ctx.beginPath()
    ctx.ellipse(0, 0, length, width, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  // Contraction furrows
  for (const f of [0.7, 0.78, 0.85, 0.92]) {
    let a = rng() * Math.PI * 2
    const end = a + Math.PI * 2
    while (a < end) {
      const span = 0.2 + rng() * 0.7
      ctx.strokeStyle = `rgba(0,2,12,${(0.26 + rng() * 0.25).toFixed(3)})`
      ctx.lineWidth = 0.8 + rng() * 1.2
      ctx.beginPath()
      ctx.arc(c, c, R * f, a, Math.min(end, a + span))
      ctx.stroke()
      a += span + 0.08 + rng() * 0.4
    }
  }

  // Collarette
  ctx.globalCompositeOperation = 'lighter'
  ctx.strokeStyle = rgba(brighten(tone, 0.55), 0.34)
  ctx.lineWidth = 1.35
  ctx.beginPath()
  const points = 180
  for (let i = 0; i <= points; i += 1) {
    const a = (i / points) * Math.PI * 2
    const r = R * (0.44 + Math.sin(a * 13) * 0.012 + (rng() - 0.5) * 0.03)
    const px = c + Math.cos(a) * r
    const py = c + Math.sin(a) * r
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.stroke()

  // Limbal ring
  ctx.globalCompositeOperation = 'source-over'
  const limbus = ctx.createRadialGradient(c, c, R * 0.84, c, c, R)
  limbus.addColorStop(0, 'rgba(0,2,10,0)')
  limbus.addColorStop(0.7, 'rgba(0,2,10,0.58)')
  limbus.addColorStop(1, 'rgba(0,1,6,0.96)')
  ctx.fillStyle = limbus
  ctx.fillRect(0, 0, c * 2, c * 2)
  ctx.restore()

  return tex
}

function buildFiberGlow(R: number, dpr: number): Texture | null {
  const tex = makeTexture(R * 2 + 4, dpr)
  if (!tex) return null
  const ctx = tex.canvas.getContext('2d')!
  const c = R + 2
  const rng = mulberry32(CORE_SEEDS.stroma ^ 0x5bd1e995)
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 210; i += 1) {
    const angle = rng() * Math.PI * 2
    const r0 = R * (0.31 + rng() * 0.08)
    const r1 = R * (0.5 + rng() * 0.38)
    const color = rng() < 0.7 ? CORE_COLORS.white : CORE_COLORS.magenta
    const g = ctx.createLinearGradient(
      c + Math.cos(angle) * r0,
      c + Math.sin(angle) * r0,
      c + Math.cos(angle) * r1,
      c + Math.sin(angle) * r1
    )
    g.addColorStop(0, rgba(color, 0.24 + rng() * 0.22))
    g.addColorStop(1, rgba(color, 0))
    ctx.strokeStyle = g
    ctx.lineWidth = 0.5 + rng() * 0.85
    ctx.beginPath()
    ctx.moveTo(c + Math.cos(angle) * r0, c + Math.sin(angle) * r0)
    ctx.lineTo(c + Math.cos(angle + 0.02) * r1, c + Math.sin(angle + 0.02) * r1)
    ctx.stroke()
  }
  return tex
}

function buildGalaxy(R: number, dpr: number): Texture | null {
  const G = R * 3.1
  const tex = makeTexture(G * 2, dpr)
  if (!tex) return null
  const ctx = tex.canvas.getContext('2d')!
  const c = G
  const rng = mulberry32(CORE_SEEDS.galaxy)
  ctx.globalCompositeOperation = 'lighter'

  const disc = ctx.createRadialGradient(c, c, R * 0.6, c, c, G)
  disc.addColorStop(0, 'rgba(130,155,255,0.22)')
  disc.addColorStop(0.35, 'rgba(120,90,235,0.11)')
  disc.addColorStop(0.7, 'rgba(255,63,180,0.045)')
  disc.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = disc
  ctx.fillRect(0, 0, c * 2, c * 2)

  // Dust lanes along spiral arms
  for (let i = 0; i < 54; i += 1) {
    const arm = i % 2
    const t = rng()
    const r = R * 1.05 + t * (G - R * 1.15)
    const theta = arm * Math.PI + Math.log(r / R) * 2.2 + (rng() - 0.5) * 0.35
    const x = c + Math.cos(theta) * r
    const y = c + Math.sin(theta) * r
    const size = R * (0.12 + rng() * 0.22) * (1 - t * 0.4)
    const color = rng() < 0.6 ? CORE_COLORS.violet : rng() < 0.5 ? CORE_COLORS.cyan : CORE_COLORS.magenta
    const cloud = ctx.createRadialGradient(x, y, 0, x, y, size)
    cloud.addColorStop(0, rgba(color, 0.11 * (1 - t * 0.6)))
    cloud.addColorStop(1, rgba(color, 0))
    ctx.fillStyle = cloud
    ctx.beginPath()
    ctx.arc(x, y, size, 0, Math.PI * 2)
    ctx.fill()
  }

  const count = Math.round(clamp(R * 7.5, 1100, 2200))
  for (let i = 0; i < count; i += 1) {
    const arm = i % 2
    const t = Math.pow(rng(), 0.75)
    const r = R * 1.02 + t * (G - R * 1.05)
    const spread = (rng() - 0.5) * (0.25 + t * 0.55)
    const theta = arm * Math.PI + Math.log(r / R) * 2.2 + spread
    const x = c + Math.cos(theta) * r
    const y = c + Math.sin(theta) * r
    const pick = rng()
    const color =
      pick < 0.5
        ? CORE_COLORS.white
        : pick < 0.75
          ? CORE_COLORS.cyan
          : pick < 0.92
            ? CORE_COLORS.violet
            : CORE_COLORS.magenta
    ctx.fillStyle = rgba(color, (0.16 + rng() * 0.65) * (1 - t * 0.65))
    ctx.beginPath()
    ctx.arc(x, y, 0.35 + rng() * (1.45 - t * 0.6), 0, Math.PI * 2)
    ctx.fill()
  }
  return tex
}

function buildPupilGalaxy(R: number, dpr: number): Texture | null {
  const P = R * 0.34
  const tex = makeTexture(P * 2, dpr)
  if (!tex) return null
  const ctx = tex.canvas.getContext('2d')!
  const c = P
  const rng = mulberry32(CORE_SEEDS.pupil)
  ctx.globalCompositeOperation = 'lighter'

  const core = ctx.createRadialGradient(c, c, 0, c, c, P * 0.38)
  core.addColorStop(0, 'rgba(210,196,255,0.2)')
  core.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = core
  ctx.fillRect(0, 0, c * 2, c * 2)

  for (let i = 0; i < 360; i += 1) {
    const arm = i % 3
    const t = Math.pow(rng(), 0.6)
    const r = P * (0.05 + t * 0.86)
    const theta = arm * ((Math.PI * 2) / 3) + t * 4.2 + (rng() - 0.5) * 0.5
    const color = rng() < 0.6 ? CORE_COLORS.white : rng() < 0.5 ? CORE_COLORS.violet : CORE_COLORS.magenta
    ctx.fillStyle = rgba(color, (0.16 + rng() * 0.48) * (1 - t * 0.6))
    ctx.beginPath()
    ctx.arc(c + Math.cos(theta) * r, c + Math.sin(theta) * r * 0.82, 0.25 + rng() * 0.85, 0, Math.PI * 2)
    ctx.fill()
  }
  return tex
}

/**
 * Authentic Sentient Galactic Iris Core — ported directly from Raúl Mermans's
 * IRIS engine (`packages/ui/src/components/irisCoreRenderer.ts`).
 * Renders the fibrous stroma, crypts, collarette, contraction furrows, inclined
 * spiral galaxy, inner pupil galaxy, corneal catchlight, and 144-tick precision
 * instrumentation shell at 60fps with subtle pointer tracking and scroll expansion.
 */
export default function HeroWebGLStage({ mode = 'minimal' }: { mode?: HeroStageMode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const tone = mode === 'computational' ? CORE_COLORS.amber : CORE_COLORS.cyan

    // Seeded deep-space background starfield
    const starRng = mulberry32(CORE_SEEDS.stars)
    const stars = Array.from({ length: 340 }, () => ({
      fx: starRng(),
      fy: starRng(),
      r: 0.4 + starRng() * 1.25,
      a: 0.14 + starRng() * 0.52,
      phase: starRng() * Math.PI * 2,
      speed: 0.4 + starRng() * 1.4,
      depth: 0.2 + starRng() * 0.8,
    }))

    let width = 0
    let height = 0
    let dpr = 1
    let baseR = 0
    let stroma: Texture | null = null
    let fiberGlow: Texture | null = null
    let galaxy: Texture | null = null
    let pupilGalaxy: Texture | null = null

    const rebuild = () => {
      const parent = canvas.parentElement
      width = parent ? parent.clientWidth : window.innerWidth
      height = parent ? parent.clientHeight : window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(2, Math.floor(width * dpr))
      canvas.height = Math.max(2, Math.floor(height * dpr))
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`

      const nextR = Math.round(clamp(Math.min(width, height) * 0.265, 115, 250))
      if (nextR !== baseR) {
        baseR = nextR
        stroma = buildStroma(baseR, dpr, tone)
        fiberGlow = buildFiberGlow(baseR, dpr)
        galaxy = buildGalaxy(baseR, dpr)
        pupilGalaxy = buildPupilGalaxy(baseR, dpr)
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

    const startTime = performance.now()
    let rafId = 0

    const drawFrame = (now: number) => {
      const t = prefersReduced ? 0 : (now - startTime) * 0.001
      const scrollRatio = Math.min(window.scrollY / Math.max(height, 1), 1)

      smoothPointer.x += (targetPointer.x - smoothPointer.x) * 0.055
      smoothPointer.y += (targetPointer.y - smoothPointer.y) * 0.055

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // Deep cosmos void backdrop
      const bg = ctx.createRadialGradient(width * 0.5, height * 0.5, 0, width * 0.5, height * 0.5, Math.max(width, height) * 0.72)
      bg.addColorStop(0, '#0d091c')
      bg.addColorStop(0.55, '#070511')
      bg.addColorStop(1, '#040309')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, width, height)

      // Twinkling deep-space stars with gentle parallax
      for (const s of stars) {
        const twinkle = prefersReduced ? 1 : 0.65 + Math.sin(t * s.speed + s.phase) * 0.35
        const sx = s.fx * width - smoothPointer.x * 16 * s.depth
        const sy = s.fy * height - smoothPointer.y * 12 * s.depth
        ctx.fillStyle = `rgba(232,236,255,${(s.a * twinkle).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2)
        ctx.fill()
      }

      const cx = width * 0.5 + smoothPointer.x * 18
      const cy = height * 0.5 + smoothPointer.y * 14 - scrollRatio * 42
      const scale = 1 + scrollRatio * 0.16
      const R = baseR * scale
      const glow = 1.05 + (1 - Math.min(Math.hypot(smoothPointer.x, smoothPointer.y), 1)) * 0.18

      // 1. Inclined spiral galaxy behind the iris
      if (galaxy) {
        const G = galaxy.size / 2
        ctx.save()
        ctx.globalCompositeOperation = 'screen'
        ctx.translate(cx, cy)
        ctx.rotate(-0.32 + smoothPointer.x * 0.04)
        ctx.scale(scale, scale * 0.48)
        ctx.rotate(t * 0.025 + scrollRatio * 0.35)
        ctx.drawImage(galaxy.canvas, -G, -G, G * 2, G * 2)
        ctx.restore()
      }

      // 2. Soft halo radiating into space
      const halo = ctx.createRadialGradient(cx, cy, R * 0.85, cx, cy, R * 2.35)
      halo.addColorStop(0, rgba(brighten(tone, 0.3), 0.18 * glow))
      halo.addColorStop(0.35, rgba(mix(tone, CORE_COLORS.violet, 0.5), 0.075 * glow))
      halo.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = halo
      ctx.beginPath()
      ctx.arc(cx, cy, R * 2.35, 0, Math.PI * 2)
      ctx.fill()

      // 3. Fibrous stroma
      const drift = Math.sin(t * 0.12) * 0.03
      if (stroma) {
        const half = stroma.size / 2
        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate(drift)
        ctx.scale(scale, scale)
        ctx.drawImage(stroma.canvas, -half, -half, half * 2, half * 2)
        ctx.restore()
      }

      // 4. Living counter-drifting luminous fibers
      if (fiberGlow) {
        const half = fiberGlow.size / 2
        ctx.save()
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = (0.28 + Math.sin(t * 0.55) * 0.1) * glow
        ctx.translate(cx, cy)
        ctx.rotate(-t * 0.012 + drift * 0.5)
        ctx.scale(scale, scale)
        ctx.drawImage(fiberGlow.canvas, -half, -half, half * 2, half * 2)
        ctx.restore()
      }

      // 5. Event-horizon pupil opening onto an inner 3-arm galaxy (subtle eye-tracking offset!)
      const px = cx + smoothPointer.x * (R * 0.055)
      const py = cy + smoothPointer.y * (R * 0.045)
      const breathe = 1 + Math.sin(t * 0.45) * 0.035
      const rp = R * 0.29 * breathe

      const ruff = ctx.createRadialGradient(px, py, rp * 0.92, px, py, rp * 1.38)
      ruff.addColorStop(0, rgba(brighten(tone, 0.6), 0.58 * glow))
      ruff.addColorStop(0.26, rgba(mix(tone, CORE_COLORS.magenta, 0.35), 0.24 * glow))
      ruff.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = ruff
      ctx.beginPath()
      ctx.arc(px, py, rp * 1.38, 0, Math.PI * 2)
      ctx.fill()

      const pupil = ctx.createRadialGradient(px, py, 0, px, py, rp)
      pupil.addColorStop(0, 'rgba(0,0,2,1)')
      pupil.addColorStop(0.84, 'rgba(2,3,10,1)')
      pupil.addColorStop(1, 'rgba(6,10,26,1)')
      ctx.fillStyle = pupil
      ctx.beginPath()
      ctx.arc(px, py, rp, 0, Math.PI * 2)
      ctx.fill()

      if (pupilGalaxy) {
        const P = pupilGalaxy.size / 2
        ctx.save()
        ctx.beginPath()
        ctx.arc(px, py, rp * 0.94, 0, Math.PI * 2)
        ctx.clip()
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = 0.62
        ctx.translate(px, py)
        ctx.rotate(t * 0.045)
        const s = (rp / P) * 0.96
        ctx.scale(s, s)
        ctx.drawImage(pupilGalaxy.canvas, -P, -P, P * 2, P * 2)
        ctx.restore()
      }

      ctx.strokeStyle = rgba(brighten(tone, 0.5), 0.55 * glow)
      ctx.lineWidth = 1.1
      ctx.beginPath()
      ctx.arc(px, py, rp, 0, Math.PI * 2)
      ctx.stroke()

      // 6. Corneal specular reflection & catchlight
      ctx.save()
      ctx.translate(cx - R * 0.36, cy - R * 0.4)
      ctx.rotate(-0.62)
      const spec = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.24)
      spec.addColorStop(0, 'rgba(255,255,255,0.22)')
      spec.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = spec
      ctx.scale(1, 0.55)
      ctx.beginPath()
      ctx.arc(0, 0, R * 0.24, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      ctx.fillStyle = 'rgba(255,255,255,0.58)'
      ctx.beginPath()
      ctx.arc(px - rp * 0.52, py - rp * 0.58, Math.max(1.4, R * 0.018), 0, Math.PI * 2)
      ctx.fill()

      // 7. Limbal rim + Precision 144-tick instrumentation shell
      const line = brighten(tone, 0.45)
      ctx.strokeStyle = rgba(brighten(tone, 0.35), 0.24 * glow)
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.arc(cx, cy, R * 1.012, 0, Math.PI * 2)
      ctx.stroke()

      const ticks = 144
      const r1 = R * 1.1
      const spin = t * 0.012 + scrollRatio * 0.25
      ctx.save()
      ctx.strokeStyle = rgba(line, 0.3)
      ctx.lineWidth = 0.85
      ctx.beginPath()
      for (let i = 0; i < ticks; i += 1) {
        const a = spin + (i / ticks) * Math.PI * 2
        const len = i % 12 === 0 ? R * 0.052 : R * 0.018
        ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1)
        ctx.lineTo(cx + Math.cos(a) * (r1 + len), cy + Math.sin(a) * (r1 + len))
      }
      ctx.stroke()

      // Counter-rotating bracket arcs
      const r2 = R * 1.21
      const arcs: Array<[number, number]> = [
        [0.1, 1.25],
        [2.2, 2.9],
        [3.7, 5.35],
      ]
      const counter = -t * 0.02 - scrollRatio * 0.3
      ctx.strokeStyle = rgba(mix(line, CORE_COLORS.magenta, 0.25), 0.38)
      ctx.lineWidth = 1.2
      for (const [start, end] of arcs) {
        ctx.beginPath()
        ctx.arc(cx, cy, r2, counter + start, counter + end)
        ctx.stroke()
        for (const a of [counter + start, counter + end]) {
          ctx.beginPath()
          ctx.moveTo(cx + Math.cos(a) * (r2 - R * 0.024), cy + Math.sin(a) * (r2 - R * 0.024))
          ctx.lineTo(cx + Math.cos(a) * (r2 + R * 0.024), cy + Math.sin(a) * (r2 + R * 0.024))
          ctx.stroke()
        }
      }

      // Fine outer dashed guide
      ctx.setLineDash([2, 7])
      ctx.strokeStyle = rgba(line, 0.14)
      ctx.lineWidth = 0.75
      ctx.beginPath()
      ctx.arc(cx, cy, R * 1.33, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.restore()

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
