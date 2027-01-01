'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const STAR_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vDepth;
  uniform float uPixelRatio;
  uniform float uExpand;

  void main() {
    vColor = aColor;
    vec3 pos = position * mix(0.18, 1.0, uExpand);
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(-mvPosition.z, 0.5);
    vDepth = smoothstep(32.0, 2.0, dist);
    vAlpha = aAlpha * smoothstep(0.05, 0.85, uExpand);
    gl_PointSize = clamp(aSize * uPixelRatio * (18.0 / dist), 1.0, 38.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`

const STAR_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vDepth;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c) * 2.0;
    if (d > 1.0) discard;

    // Realistic astronomical point spread: bright sharp core + soft exponential halo
    float core = exp(-d * d * 10.0);
    float halo = exp(-d * 3.2) * 0.42;
    float intensity = core + halo;

    gl_FragColor = vec4(vColor * (0.75 + vDepth * 0.5), intensity * vAlpha);
  }
`

function createMicroRoughnessTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#383838'
    ctx.fillRect(0, 0, 512, 512)
    // Subtle anisotropic brushed-metal & mineral grain
    for (let y = 0; y < 512; y++) {
      const shade = 44 + Math.floor(Math.random() * 28)
      ctx.fillStyle = `rgba(${shade},${shade},${shade},0.35)`
      ctx.fillRect(0, y, 512, 1)
    }
    for (let i = 0; i < 4000; i++) {
      const x = Math.random() * 512
      const y = Math.random() * 512
      const s = 30 + Math.floor(Math.random() * 60)
      ctx.fillStyle = `rgba(${s},${s},${s},0.22)`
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
 * Photorealistic 3D volumetric space & dark brushed-titanium monolith hero.
 * True depth via 3D perspective camera orbit, exponential fog, 3-layer volumetric
 * spiral galaxy + foreground bokeh dust + Fresnel rim atmosphere (zero flat 2D planes).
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
    renderer.setClearColor(0x040508, 1)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x040508, 0.042)

    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.06).texture
    scene.environment = envTexture

    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      80
    )
    camera.position.set(0, 0.4, 8.6)

    // Cinematic 3-point physical lighting (warm starlight key + cold deep-space rim)
    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.8)
    keyLight.position.set(6, 5, 5)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0x7ca6e8, 2.2)
    rimLight.position.set(-6, -3, -4)
    scene.add(rimLight)

    const pointerLight = new THREE.PointLight(0xeef5ff, 3.2, 16)
    pointerLight.position.set(0, 1.5, 4)
    scene.add(pointerLight)

    // Shared uniforms for true 3D volumetric star shader
    const starUniforms = {
      uPixelRatio: { value: dpr },
      uExpand: { value: prefersReduced ? 1 : 0 },
    }

    // 1. True 3D Tilted Volumetric Spiral Galaxy & Accretion Disk (5,200 particles)
    const galaxyGroup = new THREE.Group()
    galaxyGroup.rotation.x = 1.18
    galaxyGroup.rotation.z = -0.24
    scene.add(galaxyGroup)

    const galaxyCount = 5200
    const gPos = new Float32Array(galaxyCount * 3)
    const gCol = new Float32Array(galaxyCount * 3)
    const gSize = new Float32Array(galaxyCount)
    const gAlpha = new Float32Array(galaxyCount)

    const warmCore = new THREE.Color(0xffe6c2)
    const pureStar = new THREE.Color(0xf4f7ff)
    const coolArm = new THREE.Color(0x7da4db)
    const deepDust = new THREE.Color(0x3a4d70)
    const tmpCol = new THREE.Color()

    for (let i = 0; i < galaxyCount; i++) {
      const arm = i % 4
      const t = Math.pow(Math.random(), 1.55)
      const radius = 1.72 + t * 10.5
      const spin = radius * 0.62
      const angle = (arm * Math.PI * 2) / 4 + spin + (Math.random() - 0.5) * (0.45 + t * 1.25)

      const scatter = (Math.random() - 0.5) * (0.12 + t * 1.15)
      const x = Math.cos(angle) * radius + (Math.random() - 0.5) * 0.45
      const z = Math.sin(angle) * radius + (Math.random() - 0.5) * 0.45
      const y = scatter * Math.exp(-t * 0.55)

      gPos[i * 3] = x
      gPos[i * 3 + 1] = y
      gPos[i * 3 + 2] = z

      // Realistic blackbody-inspired radial gradient (warm luminous inner ring -> cool outer dust)
      if (t < 0.22) {
        tmpCol.copy(warmCore).lerp(pureStar, t / 0.22)
      } else if (t < 0.65) {
        tmpCol.copy(pureStar).lerp(coolArm, (t - 0.22) / 0.43)
      } else {
        tmpCol.copy(coolArm).lerp(deepDust, (t - 0.65) / 0.35)
      }
      gCol[i * 3] = tmpCol.r
      gCol[i * 3 + 1] = tmpCol.g
      gCol[i * 3 + 2] = tmpCol.b

      gSize[i] = t < 0.18 ? 1.4 + Math.random() * 2.2 : 0.7 + Math.random() * 1.9
      gAlpha[i] = (1.0 - t * 0.55) * (0.35 + Math.random() * 0.65)
    }

    const galaxyGeo = new THREE.BufferGeometry()
    galaxyGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3))
    galaxyGeo.setAttribute('aColor', new THREE.BufferAttribute(gCol, 3))
    galaxyGeo.setAttribute('aSize', new THREE.BufferAttribute(gSize, 1))
    galaxyGeo.setAttribute('aAlpha', new THREE.BufferAttribute(gAlpha, 1))

    const galaxyMat = new THREE.ShaderMaterial({
      vertexShader: STAR_VERTEX,
      fragmentShader: STAR_FRAGMENT,
      uniforms: starUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const galaxyPoints = new THREE.Points(galaxyGeo, galaxyMat)
    galaxyGroup.add(galaxyPoints)

    // 2. Deep Background Starfield + Close Foreground Depth Dust (1,800 particles)
    const fieldCount = 1800
    const fPos = new Float32Array(fieldCount * 3)
    const fCol = new Float32Array(fieldCount * 3)
    const fSize = new Float32Array(fieldCount)
    const fAlpha = new Float32Array(fieldCount)

    for (let i = 0; i < fieldCount; i++) {
      const isForeground = i < 160
      if (isForeground) {
        // Close bokeh dust motes for dramatic parallax depth
        fPos[i * 3] = (Math.random() - 0.5) * 11
        fPos[i * 3 + 1] = (Math.random() - 0.5) * 7
        fPos[i * 3 + 2] = 1.6 + Math.random() * 3.4
        fSize[i] = 2.2 + Math.random() * 3.2
        fAlpha[i] = 0.16 + Math.random() * 0.24
      } else {
        // Infinite deep-space background stars
        const theta = Math.random() * Math.PI * 2
        const phi = Math.acos(2 * Math.random() - 1)
        const r = 13 + Math.random() * 20
        fPos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
        fPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
        fPos[i * 3 + 2] = -Math.abs(r * Math.cos(phi)) - 3
        fSize[i] = 0.8 + Math.random() * 1.8
        fAlpha[i] = 0.3 + Math.random() * 0.6
      }

      const tint = Math.random()
      tmpCol.copy(tint < 0.25 ? warmCore : tint < 0.7 ? pureStar : coolArm)
      fCol[i * 3] = tmpCol.r
      fCol[i * 3 + 1] = tmpCol.g
      fCol[i * 3 + 2] = tmpCol.b
    }

    const fieldGeo = new THREE.BufferGeometry()
    fieldGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3))
    fieldGeo.setAttribute('aColor', new THREE.BufferAttribute(fCol, 3))
    fieldGeo.setAttribute('aSize', new THREE.BufferAttribute(fSize, 1))
    fieldGeo.setAttribute('aAlpha', new THREE.BufferAttribute(fAlpha, 1))

    const fieldPoints = new THREE.Points(fieldGeo, galaxyMat)
    scene.add(fieldPoints)

    // 3. Central Liquid-Chrome TorusKnot Sculpture + Dual Precision Orbital Rings
    const coreGroup = new THREE.Group()
    scene.add(coreGroup)

    const roughTex = createMicroRoughnessTexture()
    const coreGeo = new THREE.TorusKnotGeometry(1.12, 0.31, 240, 56, 2, 3)
    const basePositions = new Float32Array(coreGeo.attributes.position.array)

    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x16181f,
      metalness: 0.96,
      roughness: 0.14,
      roughnessMap: roughTex,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.38,
    })
    const coreMesh = new THREE.Mesh(coreGeo, coreMat)
    coreGroup.add(coreMesh)

    const ringGeoA = new THREE.TorusGeometry(2.18, 0.0045, 16, 180)
    const ringMatA = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.22,
    })
    const ringA = new THREE.Mesh(ringGeoA, ringMatA)
    ringA.rotation.x = Math.PI * 0.42
    ringA.rotation.y = Math.PI * 0.14
    coreGroup.add(ringA)

    const ringGeoB = new THREE.TorusGeometry(2.48, 0.0035, 16, 180)
    const ringMatB = new THREE.MeshBasicMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.14,
    })
    const ringB = new THREE.Mesh(ringGeoB, ringMatB)
    ringB.rotation.x = -Math.PI * 0.36
    ringB.rotation.y = -Math.PI * 0.22
    coreGroup.add(ringB)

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
      const restingZ = isPortrait ? 9.4 : 7.0
      const introProgress = prefersReduced ? 1 : Math.min(elapsed / 1.8, 1)
      const introEase = 1 - Math.pow(1 - introProgress, 4)

      starUniforms.uExpand.value = introEase

      smoothPointer.x += (targetPointer.x - smoothPointer.x) * 0.04
      smoothPointer.y += (targetPointer.y - smoothPointer.y) * 0.04

      // True 3D camera orbit parallax: camera physically moves around the scene
      const camZ = prefersReduced ? restingZ : restingZ + 2.8 * (1 - introEase) + scrollRatio * 1.4
      camera.position.x = smoothPointer.x * 1.35
      camera.position.y = 0.35 + smoothPointer.y * 0.85 - scrollRatio * 0.9
      camera.position.z = camZ
      camera.lookAt(0, -scrollRatio * 0.25, 0)

      pointerLight.position.x = smoothPointer.x * 4.5
      pointerLight.position.y = smoothPointer.y * 3.5 + 1.5

      if (!prefersReduced) {
        galaxyPoints.rotation.y = elapsed * 0.055 + scrollRatio * 0.35

        const pos = coreGeo.attributes.position as THREE.BufferAttribute
        const arr = pos.array as Float32Array
        const pointerInfluence = 0.04 + Math.hypot(smoothPointer.x, smoothPointer.y) * 0.04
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

        coreGroup.rotation.y = elapsed * 0.14 + smoothPointer.x * 0.36 + scrollRatio * 0.55
        coreGroup.rotation.x = Math.sin(elapsed * 0.22) * 0.08 - smoothPointer.y * 0.25
        ringA.rotation.z = elapsed * 0.12
        ringB.rotation.z = -elapsed * 0.09
      }

      const coreScale = 0.78 + introEase * 0.22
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
      roughTex.dispose()
      galaxyGeo.dispose()
      galaxyMat.dispose()
      fieldGeo.dispose()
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
