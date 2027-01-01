'use client'

import { useEffect, useRef } from 'react'

export type HeroStageMode = 'minimal' | 'computational'

type RGB = readonly [number, number, number]
type Texture = { canvas: HTMLCanvasElement; width: number; height: number }

const PALETTE: readonly RGB[] = [
  [248, 250, 255], // 0: starWhite
  [162, 202, 255], // 1: iceBlue
  [246, 214, 162], // 2: warmGold
  [184, 140, 255], // 3: softViolet
  [230, 142, 198], // 4: nebulaRose
] as const

const NEBULA_COLORS = {
  sapphire: [96, 132, 255] as RGB,
  indigo: [128, 96, 242] as RGB,
  violet: [176, 112, 248] as RGB,
  gold: [244, 198, 134] as RGB,
  rose: [224, 118, 186] as RGB,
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
 * Offscreen-cached multi-arm cosmic nebula haze (hollow in the center so
 * "Raúl Mermans" sits cleanly in dark negative space while rich galactic
 * clouds sweep around it).
 */
function buildNebulaBackdrop(radius: number, dpr: number): Texture | null {
  const size = Math.ceil(radius * 2.5)
  const tex = makeOffscreen(size, size, dpr)
  if (!tex) return null
  const ctx = tex.canvas.getContext('2d')!
  const c = size / 2
  const rng = mulberry32(0x7c3e9a15)

  ctx.globalCompositeOperation = 'lighter'

  const arms = 3
  for (let i = 0; i < 120; i += 1) {
    const arm = i % arms
    const t = rng()
    const r = radius * (0.34 + t * 0.74)
    const theta = arm * ((Math.PI * 2) / arms) + Math.log(1 + t * 4.2) * 2.05 + (rng() - 0.5) * 0.45
    const x = c + Math.cos(theta) * r
    const y = c + Math.sin(theta) * r
    const cloudR = radius * (0.1 + rng() * 0.18) * (1 - t * 0.3)

    const p = rng()
    const col =
      p < 0.32
        ? NEBULA_COLORS.indigo
        : p < 0.58
          ? NEBULA_COLORS.sapphire
          : p < 0.78
            ? NEBULA_COLORS.violet
            : p < 0.91
              ? NEBULA_COLORS.gold
              : NEBULA_COLORS.rose

    const g = ctx.createRadialGradient(x, y, 0, x, y, cloudR)
    g.addColorStop(0, rgba(col, 0.085 * (1 - t * 0.42)))
    g.addColorStop(0.5, rgba(col, 0.028 * (1 - t * 0.42)))
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(x, y, cloudR, 0, Math.PI * 2)
    ctx.fill()
  }

  return tex
}

type GalaxyStar = {
  // Polar coordinates in the galaxy plane
  arm: number
  t: number
  targetR: number
  targetAngle: number
  startR: number
  startAngle: number
  delay: number
  // Live physics offset caused by cursor gravitational interaction
  ox: number
  oy: number
  vx: number
  vy: number
  size: number
  baseAlpha: number
  colIdx: number
  twinklePhase: number
  twinkleSpeed: number
  gleam: boolean
}

type AstroBody = {
  orbitMul: number
  angle: number
  speed: number
  radius: number
  bodyCol: RGB
  rimCol: RGB
  hasRing?: boolean
  glowEnergy: number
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
 * Self-Forming Interactive Galactic Hero.
 * - On load (0 -> 2.8s), 1,900+ stars spiral inward from primordial space and
 *   coalesce into 3 luminous logarithmic galaxy arms around the title.
 * - The camera stays completely steady (zero nausea/panning with cursor).
 * - Instead, individual stars and orbiting celestial bodies react physically
 *   to your cursor's gravitational field (swirling, brightening, and forming
 *   subtle ephemeral constellation filaments near the pointer).
 */
export default function HeroWebGLStage({ mode = 'minimal' }: { mode?: HeroStageMode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Build 1,900 live spiral-arm stars with primordial start positions for the formation intro
    const starRng = mulberry32(0x52a9f401)
    const arms = 3
    const galaxyStars: GalaxyStar[] = Array.from({ length: 1900 }, (_, i) => {
      const arm = i % arms
      const t = Math.pow(starRng(), 0.78)
      const targetR = 0.31 + t * 0.84 // normalized to galaxyRadius; open 31% core for title
      const scatter = (starRng() - 0.5) * (0.24 + t * 0.72)
      const targetAngle = arm * ((Math.PI * 2) / arms) + Math.log(1 + t * 4.2) * 2.05 + scatter

      // Primordial starting point: scattered farther out and unwound by ~2.4 rad so it visibly spirals in!
      const startR = targetR + 0.55 + starRng() * 0.9
      const startAngle = targetAngle - (1.8 + starRng() * 1.4)
      const delay = t * 0.55 + starRng() * 0.25

      const p = starRng()
      const colIdx = p < 0.48 ? 0 : p < 0.7 ? 1 : p < 0.84 ? 2 : p < 0.94 ? 3 : 4
      const size = 0.45 + Math.pow(starRng(), 2.3) * 1.95
      const baseAlpha = (0.18 + starRng() * 0.78) * (1 - t * 0.42)

      return {
        arm,
        t,
        targetR,
        targetAngle,
        startR,
        startAngle,
        delay,
        ox: 0,
        oy: 0,
        vx: 0,
        vy: 0,
        size,
        baseAlpha,
        colIdx,
        twinklePhase: starRng() * Math.PI * 2,
        twinkleSpeed: 0.6 + starRng() * 1.8,
        gleam: size > 1.85 && baseAlpha > 0.5,
      }
    })

    // 320 distant deep-field background stars
    const bgRng = mulberry32(0x119c4d77)
    const deepStars = Array.from({ length: 320 }, () => ({
      fx: bgRng(),
      fy: bgRng(),
      r: 0.35 + Math.pow(bgRng(), 2) * 1.15,
      a: 0.12 + bgRng() * 0.44,
      phase: bgRng() * Math.PI * 2,
      speed: 0.4 + bgRng() * 1.3,
      colIdx: bgRng() < 0.7 ? 0 : bgRng() < 0.88 ? 1 : 2,
    }))

    // Orbiting celestial bodies (astros) gliding along the outer orbital tracks
    const astros: AstroBody[] = [
      { orbitMul: 0.88, angle: 0.42, speed: 0.048, radius: 5.2, bodyCol: [238, 206, 158], rimCol: [255, 240, 210], hasRing: true, glowEnergy: 0 },
      { orbitMul: 1.06, angle: 2.35, speed: -0.036, radius: 4.2, bodyCol: [148, 188, 255], rimCol: [224, 240, 255], glowEnergy: 0 },
      { orbitMul: 1.22, angle: 4.18, speed: 0.028, radius: 3.6, bodyCol: [198, 154, 255], rimCol: [242, 224, 255], glowEnergy: 0 },
      { orbitMul: 0.74, angle: 5.45, speed: -0.058, radius: 3.0, bodyCol: [246, 249, 255], rimCol: [255, 255, 255], glowEnergy: 0 },
    ]

    let width = 0
    let height = 0
    let dpr = 1
    let galaxyR = 0
    let nebulaTex: Texture | null = null

    const rebuild = () => {
      const parent = canvas.parentElement
      width = parent ? parent.clientWidth : window.innerWidth
      height = parent ? parent.clientHeight : window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(2, Math.floor(width * dpr))
      canvas.height = Math.max(2, Math.floor(height * dpr))
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`

      const nextR = Math.round(clamp(Math.max(width, height) * 0.5, 320, 820))
      if (Math.abs(nextR - galaxyR) > 40) {
        galaxyR = nextR
        nebulaTex = buildNebulaBackdrop(galaxyR, dpr)
      }
    }

    rebuild()
    window.addEventListener('resize', rebuild)

    // Track pointer in canvas-local pixels (NO camera movement — purely for star & astro physics!)
    const pointer = { x: -9999, y: -9999, active: false }
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
      pointer.active = pointer.y >= 0 && pointer.y <= rect.height
    }
    const onPointerLeave = () => {
      pointer.active = false
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerleave', onPointerLeave)

    const shooters: ShootingStar[] = []
    let nextShooterAt = 3.2

    const startTime = performance.now()
    let prevTime = startTime
    let rafId = 0

    const drawFrame = (now: number) => {
      const dt = Math.min((now - prevTime) * 0.001, 0.05)
      prevTime = now
      const t = prefersReduced ? 10 : (now - startTime) * 0.001
      const scrollRatio = Math.min(window.scrollY / Math.max(height, 1), 1)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // 1. Deep nocturnal space backdrop (completely steady, no cursor panning)
      const bg = ctx.createRadialGradient(width * 0.5, height * 0.5, 0, width * 0.5, height * 0.5, Math.max(width, height) * 0.78)
      bg.addColorStop(0, '#0b0c16')
      bg.addColorStop(0.52, '#070810')
      bg.addColorStop(1, '#040509')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, width, height)

      // 2. Distant twinkling deep-field stars
      const globalFade = prefersReduced ? 1 : clamp(t / 1.1, 0, 1)
      for (const s of deepStars) {
        const twinkle = prefersReduced ? 1 : 0.6 + Math.sin(t * s.speed + s.phase) * 0.4
        ctx.fillStyle = rgba(PALETTE[s.colIdx], s.a * twinkle * globalFade)
        ctx.beginPath()
        ctx.arc(s.fx * width, s.fy * height, s.r, 0, Math.PI * 2)
        ctx.fill()
      }

      // Steady locked center (only gentle vertical drift on scroll)
      const cx = width * 0.5
      const cy = height * 0.5 - scrollRatio * 36
      const scale = 1 + scrollRatio * 0.16
      const tiltAngle = -0.24
      const cosTilt = Math.cos(tiltAngle)
      const sinTilt = Math.sin(tiltAngle)
      const squashX = 1.14 * scale
      const squashY = 0.52 * scale
      const spin = t * 0.032 + scrollRatio * 0.32

      // 3. Nebula haze blooming in as the galaxy forms (0.4s -> 2.8s)
      const nebulaBloom = prefersReduced ? 1 : clamp((t - 0.35) / 2.3, 0, 1)
      const nebulaEase = 1 - Math.pow(1 - nebulaBloom, 3)
      if (nebulaTex && nebulaEase > 0.01) {
        const halfW = nebulaTex.width / 2
        const halfH = nebulaTex.height / 2
        ctx.save()
        ctx.globalCompositeOperation = 'screen'
        ctx.globalAlpha = nebulaEase
        ctx.translate(cx, cy)
        ctx.rotate(tiltAngle)
        ctx.scale(squashX * (0.78 + 0.22 * nebulaEase), squashY * (0.78 + 0.22 * nebulaEase))
        ctx.rotate(spin)
        ctx.drawImage(nebulaTex.canvas, -halfW, -halfH, nebulaTex.width, nebulaTex.height)
        ctx.restore()
      }

      // 4. Celestial orbital rings drawing themselves into existence during load (0.6s -> 2.5s)
      const ringProgress = prefersReduced ? 1 : clamp((t - 0.55) / 1.9, 0, 1)
      const ringEase = 1 - Math.pow(1 - ringProgress, 3)
      const minDim = Math.min(width, height)
      const baseRing = minDim * (width < 700 ? 0.56 : 0.44) * scale

      if (ringEase > 0.01) {
        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate(tiltAngle)
        ctx.scale(1.36, 0.55)

        ctx.strokeStyle = `rgba(226, 232, 240, ${(0.12 * ringEase).toFixed(3)})`
        ctx.lineWidth = 0.85
        ctx.beginPath()
        ctx.arc(0, 0, baseRing * 1.22, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * ringEase)
        ctx.stroke()

        ctx.setLineDash([2, 8])
        ctx.strokeStyle = `rgba(246, 214, 162, ${(0.15 * ringEase).toFixed(3)})`
        ctx.lineWidth = 0.8
        ctx.beginPath()
        ctx.arc(0, 0, baseRing * 0.96, Math.PI * 0.5, Math.PI * 0.5 + Math.PI * 2 * ringEase)
        ctx.stroke()
        ctx.setLineDash([])
        ctx.restore()
      }

      // 5. LIVE SELF-FORMING & CURSOR-INTERACTIVE SPIRAL GALAXY STARS
      const interactRadius = 155
      const interactRadiusSq = interactRadius * interactRadius
      const nearbyBright: Array<{ x: number; y: number; dist: number }> = []

      for (let i = 0; i < galaxyStars.length; i += 1) {
        const s = galaxyStars[i]
        // Galaxy formation easing per star (spirals smoothly from primordial space into arms)
        const rawP = prefersReduced ? 1 : clamp((t - s.delay) / 2.05, 0, 1)
        if (rawP <= 0) continue
        const formEase = 1 - Math.pow(1 - rawP, 4)

        const curR = (s.startR + (s.targetR - s.startR) * formEase) * galaxyR
        const curAng = s.startAngle + (s.targetAngle - s.startAngle) * formEase + spin

        // Project from galactic disc into tilted screen coordinates
        const lx = Math.cos(curAng) * curR * squashX
        const ly = Math.sin(curAng) * curR * squashY
        const baseX = cx + lx * cosTilt - ly * sinTilt
        const baseY = cy + lx * sinTilt + ly * cosTilt

        // Cursor gravitational swirl + spring return (without moving the galaxy itself!)
        let boost = 0
        if (pointer.active && !prefersReduced) {
          const dx = baseX + s.ox - pointer.x
          const dy = baseY + s.oy - pointer.y
          const distSq = dx * dx + dy * dy
          if (distSq < interactRadiusSq && distSq > 1) {
            const dist = Math.sqrt(distSq)
            const force = (1 - dist / interactRadius) * 28
            // Combine gentle radial push + tangential orbital swirl!
            const nx = dx / dist
            const ny = dy / dist
            s.vx += (nx * 0.72 - ny * 0.68) * force * dt * 16
            s.vy += (ny * 0.72 + nx * 0.68) * force * dt * 16
            boost = 1 - dist / interactRadius
            if (boost > 0.35 && s.size > 1.05 && nearbyBright.length < 18) {
              nearbyBright.push({ x: baseX + s.ox, y: baseY + s.oy, dist })
            }
          }
        }

        // Elastic spring back to natural orbital slot
        s.vx += -s.ox * 5.2 * dt
        s.vy += -s.oy * 5.2 * dt
        const damp = Math.exp(-3.6 * dt)
        s.vx *= damp
        s.vy *= damp
        s.ox += s.vx * dt
        s.oy += s.vy * dt

        const x = baseX + s.ox
        const y = baseY + s.oy
        if (x < -12 || x > width + 12 || y < -12 || y > height + 12) continue

        const twinkle = prefersReduced ? 1 : 0.72 + Math.sin(t * s.twinkleSpeed + s.twinklePhase) * 0.28
        const alpha = clamp(s.baseAlpha * twinkle * formEase + boost * 0.45, 0, 1)
        const r = s.size * (1 + boost * 0.55)
        const col = PALETTE[s.colIdx]

        ctx.fillStyle = rgba(col, alpha)
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()

        if ((s.gleam || boost > 0.55) && alpha > 0.4) {
          ctx.strokeStyle = rgba(col, alpha * 0.42)
          ctx.lineWidth = 0.65
          const len = r * (3.6 + boost * 2.5)
          ctx.beginPath()
          ctx.moveTo(x - len, y)
          ctx.lineTo(x + len, y)
          ctx.moveTo(x, y - len)
          ctx.lineTo(x, y + len)
          ctx.stroke()
        }
      }

      // 6. Ephemeral constellation filaments connecting stars awakened by the cursor
      if (pointer.active && nearbyBright.length > 1) {
        ctx.save()
        ctx.lineWidth = 0.7
        for (let i = 0; i < nearbyBright.length; i += 1) {
          const a = nearbyBright[i]
          for (let j = i + 1; j < nearbyBright.length; j += 1) {
            const b = nearbyBright[j]
            const d = Math.hypot(a.x - b.x, a.y - b.y)
            if (d < 95) {
              const lineAlpha = (1 - d / 95) * 0.26
              ctx.strokeStyle = `rgba(210, 224, 255, ${lineAlpha.toFixed(3)})`
              ctx.beginPath()
              ctx.moveTo(a.x, a.y)
              ctx.lineTo(b.x, b.y)
              ctx.stroke()
            }
          }
        }
        ctx.restore()
      }

      // 7. Orbiting shaded celestial bodies (astros) that respond & glow when cursor nears
      for (const astro of astros) {
        const a = astro.angle + t * astro.speed + scrollRatio * 0.4
        const rOrbit = baseRing * astro.orbitMul
        const lx = Math.cos(a) * rOrbit * 1.36
        const ly = Math.sin(a) * rOrbit * 0.55
        const ax = cx + lx * cosTilt - ly * sinTilt
        const ay = cy + lx * sinTilt + ly * cosTilt

        const distToPtr = pointer.active ? Math.hypot(ax - pointer.x, ay - pointer.y) : 999
        const targetEnergy = distToPtr < 160 ? 1 - distToPtr / 160 : 0
        astro.glowEnergy += (targetEnergy - astro.glowEnergy) * (1 - Math.exp(-dt * 6))

        const appear = ringEase
        if (appear <= 0.01) continue
        const rad = astro.radius * (1 + astro.glowEnergy * 0.45) * appear

        // Soft atmospheric aura
        const aura = ctx.createRadialGradient(ax, ay, rad * 0.4, ax, ay, rad * (4.5 + astro.glowEnergy * 3.5))
        aura.addColorStop(0, rgba(astro.rimCol, (0.34 + astro.glowEnergy * 0.42) * appear))
        aura.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = aura
        ctx.beginPath()
        ctx.arc(ax, ay, rad * (4.5 + astro.glowEnergy * 3.5), 0, Math.PI * 2)
        ctx.fill()

        // Optional planetary ring
        if (astro.hasRing) {
          ctx.save()
          ctx.translate(ax, ay)
          ctx.rotate(-0.4)
          ctx.scale(1, 0.36)
          ctx.strokeStyle = rgba(astro.rimCol, (0.45 + astro.glowEnergy * 0.4) * appear)
          ctx.lineWidth = 1.1
          ctx.beginPath()
          ctx.arc(0, 0, rad * 2.15, 0, Math.PI * 2)
          ctx.stroke()
          ctx.restore()
        }

        // Shaded sphere body
        const sphereGrad = ctx.createRadialGradient(ax - rad * 0.35, ay - rad * 0.35, rad * 0.1, ax, ay, rad)
        sphereGrad.addColorStop(0, rgba(astro.rimCol, appear))
        sphereGrad.addColorStop(0.65, rgba(astro.bodyCol, appear))
        sphereGrad.addColorStop(1, 'rgba(10, 12, 24, 0.9)')
        ctx.fillStyle = sphereGrad
        ctx.beginPath()
        ctx.arc(ax, ay, rad, 0, Math.PI * 2)
        ctx.fill()
      }

      // 8. Calm dark radial clear-zone directly behind "Raúl Mermans" for crisp contrast
      const titleClear = ctx.createRadialGradient(width * 0.5, height * 0.5, 0, width * 0.5, height * 0.5, Math.min(width, height) * 0.34)
      titleClear.addColorStop(0, 'rgba(6, 7, 14, 0.64)')
      titleClear.addColorStop(0.65, 'rgba(6, 7, 14, 0.2)')
      titleClear.addColorStop(1, 'rgba(6, 7, 14, 0)')
      ctx.fillStyle = titleClear
      ctx.fillRect(0, 0, width, height)

      // 9. Quiet shooting stars across outer quadrants
      if (!prefersReduced && t > 2.2) {
        if (t >= nextShooterAt && shooters.length < 2) {
          nextShooterAt = t + 3.6 + Math.random() * 4.0
          const fromLeft = Math.random() > 0.5
          shooters.push({
            x: fromLeft ? width * (0.06 + Math.random() * 0.32) : width * (0.62 + Math.random() * 0.32),
            y: height * (0.08 + Math.random() * 0.25),
            vx: (fromLeft ? 1 : -1) * (250 + Math.random() * 140),
            vy: 95 + Math.random() * 75,
            life: 0,
            maxLife: 0.85 + Math.random() * 0.45,
            length: 80 + Math.random() * 65,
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
          const alpha = Math.sin(progress * Math.PI) * 0.6
          const speed = Math.hypot(st.vx, st.vy)
          const tx = st.x - (st.vx / speed) * st.length
          const ty = st.y - (st.vy / speed) * st.length
          const grad = ctx.createLinearGradient(st.x, st.y, tx, ty)
          grad.addColorStop(0, `rgba(248, 250, 255, ${alpha.toFixed(3)})`)
          grad.addColorStop(1, 'rgba(248, 250, 255, 0)')
          ctx.strokeStyle = grad
          ctx.lineWidth = 1.3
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
      window.removeEventListener('pointerleave', onPointerLeave)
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
