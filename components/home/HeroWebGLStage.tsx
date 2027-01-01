'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

/**
 * Interactive Three.js architectural sculpture for the full-viewport Hero.
 * Renders a sculptural dark-chrome / architectural wireframe-and-solid monolith
 * with real-time cursor-reactive vertex displacement and a smooth camera intro.
 * Gracefully no-ops under prefers-reduced-motion or when WebGL is unavailable.
 */
export default function HeroWebGLStage() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch {
      return
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    renderer.setPixelRatio(dpr)
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setClearColor(0x000000, 0)
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100
    )
    camera.position.set(0, 0, 7.2)

    // Sculptural lighting: crisp gallery key + cool rim + warm fill
    const ambient = new THREE.AmbientLight(0xffffff, 0.85)
    scene.add(ambient)

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2)
    keyLight.position.set(4, 5, 6)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xcbd5e1, 1.4)
    rimLight.position.set(-5, -3, 3)
    scene.add(rimLight)

    const accentLight = new THREE.PointLight(0xffffff, 1.6, 18)
    accentLight.position.set(0, 2, 4)
    scene.add(accentLight)

    // Main sculptural group
    const group = new THREE.Group()
    scene.add(group)

    // Inner organic-architectural liquid-chrome torus knot (smooth, high-resolution)
    const coreGeo = new THREE.TorusKnotGeometry(1.35, 0.42, 220, 48, 2, 3)
    const basePositions = new Float32Array(coreGeo.attributes.position.array)

    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x262930,
      metalness: 0.92,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 1.0,
    })
    const coreMesh = new THREE.Mesh(coreGeo, coreMat)
    group.add(coreMesh)

    // Delicate silver architectural wireframe cage orbiting the sculpture
    const cageGeo = new THREE.IcosahedronGeometry(2.45, 2)
    const cageMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.07,
    })
    const cageMesh = new THREE.Mesh(cageGeo, cageMat)
    group.add(cageMesh)

    // Thin precision silver orbital ring
    const ringGeo = new THREE.TorusGeometry(2.85, 0.007, 16, 140)
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.18,
    })
    const ringMesh = new THREE.Mesh(ringGeo, ringMat)
    ringMesh.rotation.x = Math.PI * 0.38
    ringMesh.rotation.y = Math.PI * 0.12
    group.add(ringMesh)

    // Pointer tracking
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

      // Cinematic intro ease (0 -> 1 over 1.3s)
      const introProgress = prefersReduced ? 1 : Math.min(elapsed / 1.35, 1)
      const introEase = 1 - Math.pow(1 - introProgress, 4)

      // Camera pulls smoothly from close-up into architectural framing
      camera.position.z = prefersReduced ? 5.6 : 8.4 - introEase * 2.8

      // Smooth pointer interpolation
      smoothPointer.x += (targetPointer.x - smoothPointer.x) * 0.055
      smoothPointer.y += (targetPointer.y - smoothPointer.y) * 0.055

      // Subtle light follows pointer
      accentLight.position.x = smoothPointer.x * 4
      accentLight.position.y = smoothPointer.y * 3 + 1

      // Real-time organic architectural wave displacement on core vertices
      if (!prefersReduced) {
        const pos = coreGeo.attributes.position as THREE.BufferAttribute
        const arr = pos.array as Float32Array
        const pointerInfluence = 0.08 + Math.hypot(smoothPointer.x, smoothPointer.y) * 0.07

        for (let i = 0; i < arr.length; i += 3) {
          const bx = basePositions[i]
          const by = basePositions[i + 1]
          const bz = basePositions[i + 2]
          const wave =
            Math.sin(bx * 2.1 + elapsed * 1.15) *
            Math.cos(by * 2.1 - elapsed * 0.9) *
            Math.sin(bz * 1.8 + elapsed * 0.7)
          const scale = 1 + wave * pointerInfluence
          arr[i] = bx * scale
          arr[i + 1] = by * scale
          arr[i + 2] = bz * scale
        }
        pos.needsUpdate = true
        coreGeo.computeVertexNormals()

        group.rotation.y = elapsed * 0.16 + smoothPointer.x * 0.45
        group.rotation.x = Math.sin(elapsed * 0.25) * 0.12 - smoothPointer.y * 0.35
        cageMesh.rotation.y = -elapsed * 0.1
        cageMesh.rotation.z = elapsed * 0.06
        ringMesh.rotation.z = elapsed * 0.18
      }

      const targetScale = 0.72 + introEase * 0.28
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
      cageGeo.dispose()
      cageMat.dispose()
      ringGeo.dispose()
      ringMat.dispose()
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
