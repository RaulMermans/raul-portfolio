'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/**
 * Studio-lit Three.js liquid-obsidian chrome sculpture for the full-viewport Hero.
 * Uses PMREMGenerator + RoomEnvironment for realistic metallic softbox reflections,
 * cursor-reactive organic vertex displacement, subtle scroll parallax, and a smooth camera intro.
 */
export default function HeroWebGLStage() {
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
    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()

    // Studio softbox environment reflections for realistic liquid-chrome highlights
    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = envTexture

    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100
    )
    camera.position.set(0, 0, 7.6)

    // Restrained studio lighting: warm silver key + cool slate rim + pointer specular light
    const keyLight = new THREE.DirectionalLight(0xfff8f0, 2.4)
    keyLight.position.set(5, 6, 6)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0x94a3b8, 1.8)
    rimLight.position.set(-6, -4, 3)
    scene.add(rimLight)

    const pointerLight = new THREE.PointLight(0xe2e8f0, 2.6, 16)
    pointerLight.position.set(0, 1.5, 4.5)
    scene.add(pointerLight)

    const group = new THREE.Group()
    scene.add(group)

    // Refined proportions: fits cleanly inside 100svh with generous breathing room
    const coreGeo = new THREE.TorusKnotGeometry(1.1, 0.31, 240, 56, 2, 3)
    const basePositions = new Float32Array(coreGeo.attributes.position.array)

    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x16181d,
      metalness: 0.96,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.35,
    })
    const coreMesh = new THREE.Mesh(coreGeo, coreMat)
    group.add(coreMesh)

    // Two razor-thin precision concentric orbital rings (clean architectural accent)
    const ringGeoA = new THREE.TorusGeometry(2.15, 0.0045, 16, 160)
    const ringMatA = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.16,
    })
    const ringA = new THREE.Mesh(ringGeoA, ringMatA)
    ringA.rotation.x = Math.PI * 0.42
    ringA.rotation.y = Math.PI * 0.14
    group.add(ringA)

    const ringGeoB = new THREE.TorusGeometry(2.42, 0.0035, 16, 160)
    const ringMatB = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.08,
    })
    const ringB = new THREE.Mesh(ringGeoB, ringMatB)
    ringB.rotation.x = -Math.PI * 0.36
    ringB.rotation.y = -Math.PI * 0.22
    group.add(ringB)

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

      // Smooth cubic-out camera pull-in intro (1.4s), responsive to portrait vs landscape
      const isPortrait = container.clientWidth < container.clientHeight
      const restingZ = isPortrait ? 9.2 : 7.1
      const introProgress = prefersReduced ? 1 : Math.min(elapsed / 1.4, 1)
      const introEase = 1 - Math.pow(1 - introProgress, 4)
      camera.position.z = prefersReduced ? restingZ : restingZ + 2.4 * (1 - introEase) + scrollRatio * 0.9

      smoothPointer.x += (targetPointer.x - smoothPointer.x) * 0.045
      smoothPointer.y += (targetPointer.y - smoothPointer.y) * 0.045

      pointerLight.position.x = smoothPointer.x * 4.5
      pointerLight.position.y = smoothPointer.y * 3.5 + 1.2

      if (!prefersReduced) {
        const pos = coreGeo.attributes.position as THREE.BufferAttribute
        const arr = pos.array as Float32Array
        const pointerInfluence = 0.045 + Math.hypot(smoothPointer.x, smoothPointer.y) * 0.045

        for (let i = 0; i < arr.length; i += 3) {
          const bx = basePositions[i]
          const by = basePositions[i + 1]
          const bz = basePositions[i + 2]
          const wave =
            Math.sin(bx * 2.2 + elapsed * 0.95) *
            Math.cos(by * 2.0 - elapsed * 0.75) *
            Math.sin(bz * 1.9 + elapsed * 0.65)
          const scale = 1 + wave * pointerInfluence
          arr[i] = bx * scale
          arr[i + 1] = by * scale
          arr[i + 2] = bz * scale
        }
        pos.needsUpdate = true
        coreGeo.computeVertexNormals()

        group.rotation.y = elapsed * 0.14 + smoothPointer.x * 0.42 + scrollRatio * 0.6
        group.rotation.x = Math.sin(elapsed * 0.22) * 0.1 - smoothPointer.y * 0.3
        group.position.y = -scrollRatio * 0.45
        ringA.rotation.z = elapsed * 0.12
        ringB.rotation.z = -elapsed * 0.09
      }

      const targetScale = 0.82 + introEase * 0.18
      group.scale.setScalar(targetScale)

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
      coreGeo.dispose()
      coreMat.dispose()
      ringGeoA.dispose()
      ringMatA.dispose()
      ringGeoB.dispose()
      ringMatB.dispose()
      envTexture.dispose()
      pmrem.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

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
