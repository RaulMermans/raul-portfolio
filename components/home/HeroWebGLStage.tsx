'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export type HeroStageMode = 'minimal' | 'computational'

/**
 * Refined Dark-Studio Sculpture Hero.
 * Pure neutral obsidian-chrome TorusKnot (no artificial rainbow iridescence, no fake
 * grey Blender floor/pillars) lit by a high-contrast studio softbox rig + razor-thin
 * orbital rings + gentle atmospheric depth.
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
    renderer.toneMappingExposure = 1.05
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()

    // Clean neutral studio softbox environment (pure silver/white reflections, zero plastic tint)
    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = envTexture

    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      50
    )
    camera.position.set(0, 0.15, 6.8)

    // Neutral luxury studio lighting (pure white key + crisp cool rim + interactive highlight)
    const keyLight = new THREE.DirectionalLight(0xffffff, 3.2)
    keyLight.position.set(5, 6, 5)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xdbeafe, 2.4)
    rimLight.position.set(-6, -2, -5)
    scene.add(rimLight)

    const pointerLight = new THREE.PointLight(0xffffff, 2.8, 16)
    pointerLight.position.set(0, 1.2, 4.5)
    scene.add(pointerLight)

    const coreGroup = new THREE.Group()
    scene.add(coreGroup)

    const disposables: Array<{ dispose: () => void }> = []

    let knotGeo: THREE.TorusKnotGeometry | null = null
    let basePositions: Float32Array | null = null
    let ringA: THREE.Mesh | null = null
    let ringB: THREE.Mesh | null = null
    const phaseRings: THREE.Mesh[] = []

    // Pure polished dark obsidian-chrome (clean neutral metallic reflections, zero rainbow plastic)
    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: 0x111318,
      metalness: 0.96,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.35,
    })
    disposables.push(chromeMat)

    if (mode === 'minimal') {
      knotGeo = new THREE.TorusKnotGeometry(1.12, 0.3, 256, 64, 2, 3)
      basePositions = new Float32Array(knotGeo.attributes.position.array)
      coreGroup.add(new THREE.Mesh(knotGeo, chromeMat))
      disposables.push(knotGeo)

      // Razor-thin precision orbital hairlines
      const ringMatA = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.16,
      })
      const ringGeoA = new THREE.TorusGeometry(2.14, 0.004, 16, 200)
      ringA = new THREE.Mesh(ringGeoA, ringMatA)
      ringA.rotation.x = Math.PI * 0.42
      ringA.rotation.y = Math.PI * 0.14
      coreGroup.add(ringA)

      const ringMatB = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.09,
      })
      const ringGeoB = new THREE.TorusGeometry(2.48, 0.003, 16, 200)
      ringB = new THREE.Mesh(ringGeoB, ringMatB)
      ringB.rotation.x = -Math.PI * 0.35
      ringB.rotation.y = -Math.PI * 0.22
      coreGroup.add(ringB)

      disposables.push(ringMatA, ringGeoA, ringMatB, ringGeoB)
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
      const restingZ = isPortrait ? 9.1 : 6.8
      const introProgress = prefersReduced ? 1 : Math.min(elapsed / 1.4, 1)
      const introEase = 1 - Math.pow(1 - introProgress, 4)

      smoothPointer.x += (targetPointer.x - smoothPointer.x) * 0.045
      smoothPointer.y += (targetPointer.y - smoothPointer.y) * 0.045

      const camZ = prefersReduced ? restingZ : restingZ + 1.8 * (1 - introEase) - scrollRatio * 1.35
      camera.position.x = smoothPointer.x * 1.05
      camera.position.y = 0.15 + smoothPointer.y * 0.6 - scrollRatio * 0.4
      camera.position.z = Math.max(camZ, 4.2)
      camera.lookAt(0, -scrollRatio * 0.12, 0)

      pointerLight.position.x = smoothPointer.x * 4.5
      pointerLight.position.y = smoothPointer.y * 3.2 + 1.2

      if (!prefersReduced) {
        if (knotGeo && basePositions) {
          const pos = knotGeo.attributes.position as THREE.BufferAttribute
          const arr = pos.array as Float32Array
          const pointerInfluence = 0.026 + Math.hypot(smoothPointer.x, smoothPointer.y) * 0.026
          for (let i = 0; i < arr.length; i += 3) {
            const bx = basePositions[i]
            const by = basePositions[i + 1]
            const bz = basePositions[i + 2]
            const wave =
              Math.sin(bx * 2.1 + elapsed * 0.8) *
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

        if (ringA && ringB) {
          ringA.rotation.z = elapsed * 0.11 + scrollRatio * 0.55
          ringB.rotation.z = -elapsed * 0.08 - scrollRatio * 0.45
        }
        if (phaseRings.length > 0) {
          phaseRings[0].rotation.z = elapsed * 0.22 + scrollRatio * 0.8
          phaseRings[1].rotation.x = -Math.PI * 0.28 + elapsed * 0.16
          phaseRings[2].rotation.y = -Math.PI * 0.34 - elapsed * 0.28
        }

        coreGroup.rotation.y = elapsed * 0.12 + smoothPointer.x * 0.32 + scrollRatio * 0.7
        coreGroup.rotation.x = Math.sin(elapsed * 0.2) * 0.06 - smoothPointer.y * 0.2 + scrollRatio * 0.18
      }

      const coreScale = (0.85 + introEase * 0.15) * (1 + scrollRatio * 0.08)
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
