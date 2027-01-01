'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export type HeroStageMode = 'minimal' | 'computational'

function createMicroRoughnessTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#323232'
    ctx.fillRect(0, 0, 512, 512)
    for (let y = 0; y < 512; y++) {
      const shade = 38 + Math.floor(Math.random() * 24)
      ctx.fillStyle = `rgba(${shade},${shade},${shade},0.32)`
      ctx.fillRect(0, y, 512, 1)
    }
    for (let i = 0; i < 3200; i++) {
      const x = Math.random() * 512
      const y = Math.random() * 512
      const s = 28 + Math.floor(Math.random() * 52)
      ctx.fillStyle = `rgba(${s},${s},${s},0.18)`
      ctx.fillRect(x, y, 2, 1)
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 3)
  return tex
}

/**
 * Sprint 09 Hero WebGL Stage.
 * - mode="minimal" (Direction A — Sculptural Minimalism): signature liquid-chrome
 *   TorusKnot in a pure studio-lit obsidian void. Zero particles, zero orbital clutter.
 * - mode="computational" (Direction B — Computational Sculpture): interlocking
 *   machined-titanium phase rings representing deterministic feedback & governance loops.
 */
export default function HeroWebGLStage({ mode = 'minimal' }: { mode?: HeroStageMode }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    renderer.setPixelRatio(dpr)
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setClearColor(0x07080b, 1)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.045).texture
    scene.environment = envTexture

    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      50
    )
    camera.position.set(0, 0.25, 7.2)

    // Controlled 3-point gallery studio lighting
    const keyLight = new THREE.DirectionalLight(0xfff4e6, 3.4)
    keyLight.position.set(5.5, 5.5, 5)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xd6e4f8, 2.5)
    rimLight.position.set(-5.5, -2.5, -4)
    scene.add(rimLight)

    const bounceLight = new THREE.DirectionalLight(0x2a303c, 1.1)
    bounceLight.position.set(0, -5, 3)
    scene.add(bounceLight)

    const pointerLight = new THREE.PointLight(0xffffff, 3.4, 15)
    pointerLight.position.set(0, 1.2, 4.2)
    scene.add(pointerLight)

    const coreGroup = new THREE.Group()
    scene.add(coreGroup)

    const roughTex = createMicroRoughnessTexture()
    const disposables: Array<{ dispose: () => void }> = [roughTex]

    let knotGeo: THREE.TorusKnotGeometry | null = null
    let basePositions: Float32Array | null = null
    const phaseRings: THREE.Mesh[] = []

    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: 0x14161c,
      metalness: 0.97,
      roughness: 0.13,
      roughnessMap: roughTex,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.5,
    })
    disposables.push(chromeMat)

    if (mode === 'minimal') {
      knotGeo = new THREE.TorusKnotGeometry(1.16, 0.30, 240, 56, 2, 3)
      basePositions = new Float32Array(knotGeo.attributes.position.array)
      const knotMesh = new THREE.Mesh(knotGeo, chromeMat)
      coreGroup.add(knotMesh)
      disposables.push(knotGeo)
    } else {
      // Direction B: Computational Sculpture — deterministic interlocking machined manifolds
      const radii = [1.85, 1.42, 0.98]
      const tubes = [0.065, 0.085, 0.12]
      const tilts = [
        [Math.PI * 0.36, Math.PI * 0.12],
        [-Math.PI * 0.28, Math.PI * 0.44],
        [Math.PI * 0.18, -Math.PI * 0.34],
      ]
      const graphiteMat = new THREE.MeshPhysicalMaterial({
        color: 0x1d2028,
        metalness: 0.92,
        roughness: 0.22,
        roughnessMap: roughTex,
        clearcoat: 0.7,
        clearcoatRoughness: 0.12,
        envMapIntensity: 1.35,
      })
      disposables.push(graphiteMat)

      radii.forEach((r, idx) => {
        const g = new THREE.TorusGeometry(r, tubes[idx], 48, 180)
        const m = new THREE.Mesh(g, idx === 2 ? chromeMat : graphiteMat)
        m.rotation.x = tilts[idx][0]
        m.rotation.y = tilts[idx][1]
        coreGroup.add(m)
        phaseRings.push(m)
        disposables.push(g)
      })

      const coreSphereGeo = new THREE.OctahedronGeometry(0.42, 3)
      const coreSphere = new THREE.Mesh(coreSphereGeo, chromeMat)
      coreGroup.add(coreSphere)
      disposables.push(coreSphereGeo)
    }

    const targetPointer = { x: 0, y: 0 }
    const smoothPointer = { x: 0, y: 0 }

    const onPointerMove = (e: PointerEvent) => {
      targetPointer.x = (e.clientX / window.innerWidth) * 2 - 1
      targetPointer.y = -(e.clientY / window.innerHeight) * 2 + 1
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    const onResize = () => {
      if (!container) return
      const w = container.clientWidth
      const h = Math.max(container.clientHeight, 1)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    const startTime = performance.now()
    let rafId = 0

    const renderFrame = (now: number) => {
      const elapsed = (now - startTime) * 0.001
      const scrollRatio = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1)

      const isPortrait = container.clientWidth < container.clientHeight
      const restingZ = isPortrait ? 9.2 : 6.7
      const introProgress = prefersReduced ? 1 : Math.min(elapsed / 1.5, 1)
      const introEase = 1 - Math.pow(1 - introProgress, 4)

      smoothPointer.x += (targetPointer.x - smoothPointer.x) * 0.045
      smoothPointer.y += (targetPointer.y - smoothPointer.y) * 0.045

      // Subtle architectural camera orbit + scroll-linked spatial recession
      const camZ = prefersReduced ? restingZ : restingZ + 2.0 * (1 - introEase) + scrollRatio * 1.9
      camera.position.x = smoothPointer.x * 0.95
      camera.position.y = 0.2 + smoothPointer.y * 0.65 - scrollRatio * 0.85
      camera.position.z = camZ
      camera.lookAt(0, -scrollRatio * 0.35, 0)

      pointerLight.position.x = smoothPointer.x * 4.2
      pointerLight.position.y = smoothPointer.y * 3.2 + 1.2

      if (!prefersReduced) {
        if (knotGeo && basePositions) {
          const pos = knotGeo.attributes.position as THREE.BufferAttribute
          const arr = pos.array as Float32Array
          const pointerInfluence = 0.032 + Math.hypot(smoothPointer.x, smoothPointer.y) * 0.032
          for (let i = 0; i < arr.length; i += 3) {
            const bx = basePositions[i]
            const by = basePositions[i + 1]
            const bz = basePositions[i + 2]
            const wave =
              Math.sin(bx * 2.1 + elapsed * 0.85) *
              Math.cos(by * 1.9 - elapsed * 0.65) *
              Math.sin(bz * 1.8 + elapsed * 0.55)
            const scale = 1 + wave * pointerInfluence
            arr[i] = bx * scale
            arr[i + 1] = by * scale
            arr[i + 2] = bz * scale
          }
          pos.needsUpdate = true
          knotGeo.computeVertexNormals()
        }

        if (phaseRings.length > 0) {
          phaseRings[0].rotation.z = elapsed * 0.22 + scrollRatio * 0.8
          phaseRings[1].rotation.x = -Math.PI * 0.28 + elapsed * 0.16
          phaseRings[2].rotation.y = -Math.PI * 0.34 - elapsed * 0.28
        }

        coreGroup.rotation.y = elapsed * 0.12 + smoothPointer.x * 0.32 + scrollRatio * 0.65
        coreGroup.rotation.x = Math.sin(elapsed * 0.2) * 0.06 - smoothPointer.y * 0.22 + scrollRatio * 0.18
      }

      const coreScale = (0.84 + introEase * 0.16) * (1 - scrollRatio * 0.12)
      coreGroup.scale.setScalar(coreScale)

      renderer.render(scene, camera)
      if (!prefersReduced) {
        rafId = requestAnimationFrame(renderFrame)
      }
    }

    rafId = requestAnimationFrame(renderFrame)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('resize', onResize)
      disposables.forEach((d) => d.dispose())
      envTexture.dispose()
      pmrem.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [mode])

  return (
    <div
      ref={containerRef}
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
