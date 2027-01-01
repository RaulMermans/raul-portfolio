'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export type HeroStageMode = 'minimal' | 'computational'

function createMineralStoneTexture(baseHex: string, grainStrength: number) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = baseHex
    ctx.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 18000; i++) {
      const x = Math.random() * 512
      const y = Math.random() * 512
      const v = Math.random() > 0.5 ? 255 : 0
      const a = Math.random() * grainStrength
      ctx.fillStyle = `rgba(${v},${v},${v},${a})`
      ctx.fillRect(x, y, 1.5, 1.5)
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(4, 4)
  return tex
}

/**
 * IRIS-Inspired 3D Architectural Orrery Hero.
 * Built with real Three.js PCFSoftShadowMap lighting:
 * - Warm matte charcoal-slate backdrop & stepped concentric relief plates
 * - Central chamfered dark-stone & warm-champagne aperture (the Iris)
 * - Concentric brushed-brass orbital tracks with delicate radial anchor pins
 * - Orbiting matte ivory ceramic spheres & a signature terracotta sphere casting real shadows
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
    renderer.setClearColor(0x100f0d, 1)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.08).texture
    scene.environment = envTexture
    scene.environmentIntensity = 0.35

    const camera = new THREE.PerspectiveCamera(
      34,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      40
    )
    camera.position.set(0, 0, 8.6)

    // Warm directional gallery sunlight raking from top-right (just like IRIS)
    const sunLight = new THREE.DirectionalLight(0xffe6c4, 3.6)
    sunLight.position.set(6.5, 5.2, 5.8)
    sunLight.castShadow = true
    sunLight.shadow.mapSize.width = 2048
    sunLight.shadow.mapSize.height = 2048
    sunLight.shadow.camera.near = 1
    sunLight.shadow.camera.far = 22
    const d = 5.2
    sunLight.shadow.camera.left = -d
    sunLight.shadow.camera.right = d
    sunLight.shadow.camera.top = d
    sunLight.shadow.camera.bottom = -d
    sunLight.shadow.bias = -0.0005
    sunLight.shadow.radius = 4
    scene.add(sunLight)

    // Soft warm corner fill + subtle cool-charcoal shadow lift
    const warmFill = new THREE.PointLight(0xffdfb8, 2.2, 16)
    warmFill.position.set(4.5, 3.8, 3.2)
    scene.add(warmFill)

    const ambient = new THREE.AmbientLight(0x2d2a26, 0.75)
    scene.add(ambient)

    const disposables: Array<{ dispose: () => void }> = []

    const stoneColorTex = createMineralStoneTexture('#1a1917', 0.045)
    const stoneRoughTex = createMineralStoneTexture('#d4d4d4', 0.12)
    disposables.push(stoneColorTex, stoneRoughTex)

    // Materials grounded in IRIS tactile palette
    const slateMat = new THREE.MeshStandardMaterial({
      color: 0x1a1917,
      map: stoneColorTex,
      roughnessMap: stoneRoughTex,
      roughness: 0.9,
      metalness: 0.06,
    })

    const steppedDiskMat = new THREE.MeshStandardMaterial({
      color: 0x201e1b,
      map: stoneColorTex,
      roughnessMap: stoneRoughTex,
      roughness: 0.86,
      metalness: 0.08,
    })

    const apertureRingMat = new THREE.MeshStandardMaterial({
      color: 0x3b3630,
      roughnessMap: stoneRoughTex,
      roughness: 0.52,
      metalness: 0.42,
    })

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xdccab0,
      roughness: 0.34,
      metalness: 0.78,
    })

    const ivoryCeramicMat = new THREE.MeshStandardMaterial({
      color: 0xede2cf,
      roughness: 0.42,
      metalness: 0.04,
    })

    const terracottaMat = new THREE.MeshStandardMaterial({
      color: 0xa24a24,
      roughness: 0.48,
      metalness: 0.06,
    })

    const voidMat = new THREE.MeshBasicMaterial({ color: 0x040404 })

    disposables.push(
      slateMat,
      steppedDiskMat,
      apertureRingMat,
      brassMat,
      ivoryCeramicMat,
      terracottaMat,
      voidMat
    )

    // Master assembly that tilts gently in 3D with pointer movement
    const orreryGroup = new THREE.Group()
    scene.add(orreryGroup)

    // 1. Matte Architectural Slate Wall Backdrop (receives crisp cast shadows)
    const wallGeo = new THREE.PlaneGeometry(24, 16)
    const wallMesh = new THREE.Mesh(wallGeo, slateMat)
    wallMesh.position.z = -0.35
    wallMesh.receiveShadow = true
    orreryGroup.add(wallMesh)
    disposables.push(wallGeo)

    // 2. Stepped Concentric Matte Stone Relief Disks
    const diskSpecs = [
      { r: 2.38, h: 0.04, z: -0.31 },
      { r: 1.88, h: 0.05, z: -0.26 },
      { r: 1.46, h: 0.06, z: -0.2 },
    ]
    diskSpecs.forEach(({ r, h, z }) => {
      const g = new THREE.CylinderGeometry(r, r, h, 96)
      const m = new THREE.Mesh(g, steppedDiskMat)
      m.rotation.x = Math.PI / 2
      m.position.z = z
      m.castShadow = true
      m.receiveShadow = true
      orreryGroup.add(m)
      disposables.push(g)
    })

    // 3. Central Recessed Obsidian Aperture (The Iris)
    const apertureGroup = new THREE.Group()
    orreryGroup.add(apertureGroup)

    const outerBevelGeo = new THREE.TorusGeometry(1.06, 0.145, 40, 128)
    const outerBevel = new THREE.Mesh(outerBevelGeo, apertureRingMat)
    outerBevel.position.z = -0.02
    outerBevel.scale.set(1, 1, 1.35)
    outerBevel.castShadow = true
    outerBevel.receiveShadow = true
    apertureGroup.add(outerBevel)

    const innerRimGeo = new THREE.TorusGeometry(0.95, 0.016, 20, 128)
    const innerRim = new THREE.Mesh(innerRimGeo, brassMat)
    innerRim.position.z = 0.12
    innerRim.castShadow = true
    apertureGroup.add(innerRim)

    const voidGeo = new THREE.CircleGeometry(0.94, 96)
    const voidMesh = new THREE.Mesh(voidGeo, voidMat)
    voidMesh.position.z = -0.1
    apertureGroup.add(voidMesh)
    disposables.push(outerBevelGeo, innerRimGeo, voidGeo)

    // 4. Concentric Precision Brushed-Brass Orbital Tracks
    const trackRadii = [1.46, 1.88, 2.38, 2.74]
    const trackThickness = [0.008, 0.009, 0.011, 0.016]
    const trackZ = [0.02, 0.04, 0.06, 0.09]

    trackRadii.forEach((r, idx) => {
      const g = new THREE.TorusGeometry(r, trackThickness[idx], 18, 160)
      const m = new THREE.Mesh(g, brassMat)
      m.position.z = trackZ[idx]
      m.castShadow = true
      m.receiveShadow = true
      orreryGroup.add(m)
      disposables.push(g)
    })

    // 5. Delicate Architectural Cardinal Anchor Pins & Radial Bridges (like IRIS cover)
    const pinGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.05, 28)
    const bridgeGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.86, 12)
    disposables.push(pinGeo, bridgeGeo)

    const cardinalAngles = [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2]
    cardinalAngles.forEach((ang) => {
      const pin = new THREE.Mesh(pinGeo, ivoryCeramicMat)
      pin.rotation.x = Math.PI / 2
      pin.position.set(Math.cos(ang) * 2.74, Math.sin(ang) * 2.74, 0.1)
      pin.castShadow = true
      pin.receiveShadow = true
      orreryGroup.add(pin)

      const bridge = new THREE.Mesh(bridgeGeo, brassMat)
      const midR = 2.31
      bridge.position.set(Math.cos(ang) * midR, Math.sin(ang) * midR, 0.075)
      bridge.rotation.z = ang - Math.PI / 2
      bridge.castShadow = true
      orreryGroup.add(bridge)
    })

    // 6. Orbiting Tactile Ceramic & Terracotta Spheres (casting real physical shadows!)
    type OrbiterSpec = {
      radius: number
      sphereR: number
      angle: number
      speed: number
      z: number
      mat: THREE.Material
    }

    const orbiterSpecs: OrbiterSpec[] = [
      // Hero large matte ivory sphere (top-left, like IRIS)
      { radius: 1.88, sphereR: 0.17, angle: Math.PI * 0.72, speed: 0.11, z: 0.14, mat: ivoryCeramicMat },
      // Signature matte terracotta sphere (bottom-left)
      { radius: 1.88, sphereR: 0.145, angle: Math.PI * 1.38, speed: 0.085, z: 0.13, mat: terracottaMat },
      // Warm ivory sphere (bottom-right)
      { radius: 2.38, sphereR: 0.125, angle: Math.PI * 1.82, speed: -0.07, z: 0.12, mat: ivoryCeramicMat },
      // Delicate small ivory nodes on inner/outer tracks
      { radius: 1.46, sphereR: 0.068, angle: Math.PI * 1.08, speed: 0.15, z: 0.09, mat: ivoryCeramicMat },
      { radius: 2.38, sphereR: 0.064, angle: Math.PI * 0.42, speed: -0.1, z: 0.1, mat: ivoryCeramicMat },
      { radius: 2.38, sphereR: 0.064, angle: Math.PI * 0.09, speed: 0.09, z: 0.1, mat: ivoryCeramicMat },
    ]

    const orbiters = orbiterSpecs.map((spec) => {
      const g = new THREE.SphereGeometry(spec.sphereR, 40, 40)
      const m = new THREE.Mesh(g, spec.mat)
      m.castShadow = true
      m.receiveShadow = true
      m.position.set(
        Math.cos(spec.angle) * spec.radius,
        Math.sin(spec.angle) * spec.radius,
        spec.z
      )
      orreryGroup.add(m)
      disposables.push(g)
      return { mesh: m, spec }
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
      const restingZ = isPortrait ? 11.8 : 9.8
      const introProgress = prefersReduced ? 1 : Math.min(elapsed / 1.5, 1)
      const introEase = 1 - Math.pow(1 - introProgress, 4)

      smoothPointer.x += (targetPointer.x - smoothPointer.x) * 0.045
      smoothPointer.y += (targetPointer.y - smoothPointer.y) * 0.045

      camera.position.z = prefersReduced ? restingZ : restingZ + 1.6 * (1 - introEase) - scrollRatio * 1.4
      camera.position.x = smoothPointer.x * 0.35
      camera.position.y = smoothPointer.y * 0.25 - scrollRatio * 0.3
      camera.lookAt(0, 0, 0)

      // Subtle tactile tilt + warm raking light shift (so cast shadows visibly glide!)
      orreryGroup.rotation.y = smoothPointer.x * 0.14
      orreryGroup.rotation.x = -smoothPointer.y * 0.12 + scrollRatio * 0.16
      sunLight.position.x = 6.5 + smoothPointer.x * 2.2
      sunLight.position.y = 5.2 + smoothPointer.y * 1.8

      if (!prefersReduced) {
        orbiters.forEach(({ mesh, spec }) => {
          const a = spec.angle + elapsed * spec.speed + scrollRatio * 0.5
          mesh.position.x = Math.cos(a) * spec.radius
          mesh.position.y = Math.sin(a) * spec.radius
        })

        // Gentle breathing of the central iris bevel
        const breath = 1 + Math.sin(elapsed * 0.75) * 0.014
        apertureGroup.scale.setScalar(breath)
        orreryGroup.rotation.z = elapsed * 0.015 + scrollRatio * 0.22
      }

      const overallScale = (0.86 + introEase * 0.14) * (1 + scrollRatio * 0.08)
      orreryGroup.scale.setScalar(overallScale)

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
