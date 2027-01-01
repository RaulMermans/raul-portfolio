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
    ctx.fillStyle = '#262626'
    ctx.fillRect(0, 0, 512, 512)
    for (let y = 0; y < 512; y++) {
      const shade = 30 + Math.floor(Math.random() * 20)
      ctx.fillStyle = `rgba(${shade},${shade},${shade},0.28)`
      ctx.fillRect(0, y, 512, 1)
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 3)
  return tex
}

function createFloorGridTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#07080b'
    ctx.fillRect(0, 0, 512, 512)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)'
    ctx.lineWidth = 1
    for (let i = 0; i <= 512; i += 64) {
      ctx.beginPath()
      ctx.moveTo(i, 0)
      ctx.lineTo(i, 512)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, i)
      ctx.lineTo(512, i)
      ctx.stroke()
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(14, 14)
  return tex
}

function createRadialFadeTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124)
    grad.addColorStop(0, 'rgba(255,255,255,1)')
    grad.addColorStop(0.55, 'rgba(255,255,255,0.45)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 256, 256)
  }
  return new THREE.CanvasTexture(canvas)
}

function createContactShadowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 122)
    grad.addColorStop(0, 'rgba(0,0,0,0.88)')
    grad.addColorStop(0.55, 'rgba(0,0,0,0.4)')
    grad.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 256, 256)
  }
  return new THREE.CanvasTexture(canvas)
}

/**
 * True 3-Plane 3D Architectural Studio Stage.
 * Eliminates flat "object-on-black" look via:
 * 1) Real perspective studio floor plane with architectural grid & contact shadow.
 * 2) Background 3D monolithic studio light columns casting spatial depth.
 * 3) Mid-ground iridescent liquid-chrome sculpture + machined orbital rings.
 * 4) Foreground floating chrome micro-elements moving faster in 3D parallax.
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
    renderer.setClearColor(0x06070a, 1)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.2
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x06070a, 0.055)

    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.035).texture
    scene.environment = envTexture

    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      60
    )
    camera.position.set(0, 0.45, 6.8)

    // Physical architectural studio lighting
    const keyLight = new THREE.DirectionalLight(0xfff0da, 4.0)
    keyLight.position.set(5, 7, 5)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xbfd8ff, 3.2)
    rimLight.position.set(-6, 1.5, -5)
    scene.add(rimLight)

    const underBounce = new THREE.PointLight(0x94a3b8, 2.4, 10)
    underBounce.position.set(0, -1.9, 1.2)
    scene.add(underBounce)

    const pointerLight = new THREE.PointLight(0xffffff, 4.5, 16)
    pointerLight.position.set(0, 1.4, 4.5)
    scene.add(pointerLight)

    const disposables: Array<{ dispose: () => void }> = []

    // 1. REAL 3D STUDIO FLOOR PLANE (creates unmistakable ground perspective & depth)
    const floorGridTex = createFloorGridTexture()
    const floorFadeTex = createRadialFadeTexture()
    const floorGeo = new THREE.PlaneGeometry(34, 34)
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorGridTex,
      alphaMap: floorFadeTex,
      transparent: true,
      roughness: 0.28,
      metalness: 0.72,
      envMapIntensity: 0.9,
    })
    const floorMesh = new THREE.Mesh(floorGeo, floorMat)
    floorMesh.rotation.x = -Math.PI / 2
    floorMesh.position.y = -2.18
    scene.add(floorMesh)
    disposables.push(floorGridTex, floorFadeTex, floorGeo, floorMat)

    // Grounded soft contact shadow directly beneath the floating sculpture
    const shadowTex = createContactShadowTexture()
    const shadowGeo = new THREE.PlaneGeometry(4.4, 4.4)
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    })
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat)
    shadowMesh.rotation.x = -Math.PI / 2
    shadowMesh.position.y = -2.16
    scene.add(shadowMesh)
    disposables.push(shadowTex, shadowGeo, shadowMat)

    // 2. BACKGROUND 3D ARCHITECTURAL MONOLITHS & STUDIO LIGHT SLITS (deep Z plane)
    const bgGroup = new THREE.Group()
    scene.add(bgGroup)

    const pillarGeo = new THREE.BoxGeometry(0.9, 9, 0.9)
    const pillarMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b0d12,
      metalness: 0.85,
      roughness: 0.35,
      clearcoat: 0.4,
    })
    const slitGeo = new THREE.PlaneGeometry(0.035, 7.6)
    const slitMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.26,
    })
    disposables.push(pillarGeo, pillarMat, slitGeo, slitMat)

    const pillarCoords = [
      [-5.6, -0.2, -6.2],
      [-2.8, 0.2, -8.8],
      [2.9, 0.2, -8.6],
      [5.7, -0.2, -6.0],
    ] as const
    pillarCoords.forEach(([x, y, z]) => {
      const p = new THREE.Mesh(pillarGeo, pillarMat)
      p.position.set(x, y, z)
      p.rotation.y = x > 0 ? -0.28 : 0.28
      bgGroup.add(p)

      const s = new THREE.Mesh(slitGeo, slitMat)
      s.position.set(x * 0.96, y, z + 0.52)
      bgGroup.add(s)
    })

    // 3. MID-GROUND HERO SCULPTURE + MACHINED RINGS
    const coreGroup = new THREE.Group()
    coreGroup.position.y = 0.08
    scene.add(coreGroup)

    const roughTex = createMicroRoughnessTexture()
    disposables.push(roughTex)

    let knotGeo: THREE.TorusKnotGeometry | null = null
    let basePositions: Float32Array | null = null
    let ringA: THREE.Mesh | null = null
    let ringB: THREE.Mesh | null = null
    const phaseRings: THREE.Mesh[] = []

    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: 0x161922,
      metalness: 0.97,
      roughness: 0.1,
      roughnessMap: roughTex,
      clearcoat: 1.0,
      clearcoatRoughness: 0.035,
      iridescence: 0.78,
      iridescenceIOR: 1.48,
      iridescenceThicknessRange: [150, 440],
      envMapIntensity: 1.75,
    })
    const brushedRingMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      metalness: 0.95,
      roughness: 0.2,
      clearcoat: 0.7,
      transparent: true,
      opacity: 0.52,
    })
    disposables.push(chromeMat, brushedRingMat)

    if (mode === 'minimal') {
      knotGeo = new THREE.TorusKnotGeometry(1.14, 0.3, 256, 60, 2, 3)
      basePositions = new Float32Array(knotGeo.attributes.position.array)
      coreGroup.add(new THREE.Mesh(knotGeo, chromeMat))
      disposables.push(knotGeo)

      const rGeoA = new THREE.TorusGeometry(2.08, 0.011, 20, 200)
      ringA = new THREE.Mesh(rGeoA, brushedRingMat)
      ringA.rotation.x = Math.PI * 0.42
      ringA.rotation.y = Math.PI * 0.14
      coreGroup.add(ringA)
      disposables.push(rGeoA)

      const rGeoB = new THREE.TorusGeometry(2.44, 0.007, 20, 200)
      ringB = new THREE.Mesh(rGeoB, brushedRingMat)
      ringB.rotation.x = -Math.PI * 0.35
      ringB.rotation.y = -Math.PI * 0.2
      coreGroup.add(ringB)
      disposables.push(rGeoB)
    } else {
      const radii = [1.82, 1.38, 0.96]
      const tubes = [0.065, 0.085, 0.12]
      const tilts = [
        [Math.PI * 0.36, Math.PI * 0.12],
        [-Math.PI * 0.28, Math.PI * 0.44],
        [Math.PI * 0.18, -Math.PI * 0.34],
      ]
      radii.forEach((r, idx) => {
        const g = new THREE.TorusGeometry(r, tubes[idx], 48, 180)
        const m = new THREE.Mesh(g, chromeMat)
        m.rotation.x = tilts[idx][0]
        m.rotation.y = tilts[idx][1]
        coreGroup.add(m)
        phaseRings.push(m)
        disposables.push(g)
      })
      const coreSphereGeo = new THREE.OctahedronGeometry(0.42, 3)
      coreGroup.add(new THREE.Mesh(coreSphereGeo, chromeMat))
      disposables.push(coreSphereGeo)
    }

    // 4. FOREGROUND DEPTH PLANE: Floating specular chrome micro-prisms (near camera for strong 3D parallax)
    const fgGroup = new THREE.Group()
    scene.add(fgGroup)
    const shardGeo = new THREE.OctahedronGeometry(0.055, 0)
    disposables.push(shardGeo)
    const fgShards: Array<{ mesh: THREE.Mesh; baseY: number; speed: number; phase: number }> = []
    const shardSpecs = [
      [-2.5, 1.15, 2.7],
      [2.65, -0.85, 2.9],
      [-1.8, -1.1, 3.2],
      [2.1, 1.25, 2.4],
      [0.45, -1.45, 3.0],
      [-3.1, -0.1, 2.2],
    ] as const
    shardSpecs.forEach(([x, y, z], i) => {
      const m = new THREE.Mesh(shardGeo, brushedRingMat)
      m.position.set(x, y, z)
      m.scale.setScalar(0.75 + (i % 3) * 0.35)
      fgGroup.add(m)
      fgShards.push({ mesh: m, baseY: y, speed: 0.6 + i * 0.15, phase: i * 1.3 })
    })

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
      const restingZ = isPortrait ? 9.1 : 6.7
      const introProgress = prefersReduced ? 1 : Math.min(elapsed / 1.5, 1)
      const introEase = 1 - Math.pow(1 - introProgress, 4)

      smoothPointer.x += (targetPointer.x - smoothPointer.x) * 0.045
      smoothPointer.y += (targetPointer.y - smoothPointer.y) * 0.045

      // True 3D perspective camera swing across floor, pillars, sculpture & foreground shards
      const camZ = prefersReduced ? restingZ : restingZ + 2.0 * (1 - introEase) - scrollRatio * 1.65
      camera.position.x = smoothPointer.x * 1.65
      camera.position.y = 0.42 + smoothPointer.y * 0.72 - scrollRatio * 0.45
      camera.position.z = Math.max(camZ, 3.8)
      camera.lookAt(0, -0.12 - scrollRatio * 0.15, 0)

      pointerLight.position.x = smoothPointer.x * 5.2
      pointerLight.position.y = smoothPointer.y * 3.4 + 1.4

      if (!prefersReduced) {
        if (knotGeo && basePositions) {
          const pos = knotGeo.attributes.position as THREE.BufferAttribute
          const arr = pos.array as Float32Array
          const pointerInfluence = 0.036 + Math.hypot(smoothPointer.x, smoothPointer.y) * 0.034
          for (let i = 0; i < arr.length; i += 3) {
            const bx = basePositions[i]
            const by = basePositions[i + 1]
            const bz = basePositions[i + 2]
            const wave =
              Math.sin(bx * 2.15 + elapsed * 0.9) *
              Math.cos(by * 1.95 - elapsed * 0.7) *
              Math.sin(bz * 1.85 + elapsed * 0.6)
            const scale = 1 + wave * pointerInfluence
            arr[i] = bx * scale
            arr[i + 1] = by * scale
            arr[i + 2] = bz * scale
          }
          pos.needsUpdate = true
          knotGeo.computeVertexNormals()
        }

        const floatY = Math.sin(elapsed * 0.85) * 0.08
        coreGroup.position.y = 0.08 + floatY
        shadowMesh.scale.setScalar(1 - floatY * 0.6)

        if (ringA && ringB) {
          ringA.rotation.z = elapsed * 0.14 + scrollRatio * 0.8
          ringB.rotation.z = -elapsed * 0.11 - scrollRatio * 0.65
        }
        if (phaseRings.length > 0) {
          phaseRings[0].rotation.z = elapsed * 0.22 + scrollRatio * 0.8
          phaseRings[1].rotation.x = -Math.PI * 0.28 + elapsed * 0.16
          phaseRings[2].rotation.y = -Math.PI * 0.34 - elapsed * 0.28
        }

        fgShards.forEach((s) => {
          s.mesh.position.y = s.baseY + Math.sin(elapsed * s.speed + s.phase) * 0.16
          s.mesh.rotation.x = elapsed * 0.4 + s.phase
          s.mesh.rotation.y = elapsed * 0.55
        })

        coreGroup.rotation.y = elapsed * 0.14 + smoothPointer.x * 0.4 + scrollRatio * 0.9
        coreGroup.rotation.x = Math.sin(elapsed * 0.22) * 0.07 - smoothPointer.y * 0.22 + scrollRatio * 0.22
      }

      const coreScale = (0.84 + introEase * 0.16) * (1 + scrollRatio * 0.12)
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
