'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export type HeroStageMode = 'minimal' | 'computational'

const DUST_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  varying float vAlpha;
  uniform float uPixelRatio;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float dist = max(-mvPosition.z, 1.0);
    vAlpha = aAlpha * smoothstep(26.0, 4.0, dist);
    gl_PointSize = clamp(aSize * uPixelRatio * (16.0 / dist), 1.0, 22.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`

const DUST_FRAGMENT = /* glsl */ `
  precision highp float;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c) * 2.0;
    if (d > 1.0) discard;
    float glow = exp(-d * d * 7.5);
    gl_FragColor = vec4(0.92, 0.94, 0.98, glow * vAlpha);
  }
`

function createMicroRoughnessTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#2c2c2c'
    ctx.fillRect(0, 0, 512, 512)
    for (let y = 0; y < 512; y++) {
      const shade = 34 + Math.floor(Math.random() * 22)
      ctx.fillStyle = `rgba(${shade},${shade},${shade},0.3)`
      ctx.fillRect(0, y, 512, 1)
    }
    for (let i = 0; i < 3200; i++) {
      const x = Math.random() * 512
      const y = Math.random() * 512
      const s = 24 + Math.floor(Math.random() * 50)
      ctx.fillStyle = `rgba(${s},${s},${s},0.16)`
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
 * Signature Hero WebGL Stage.
 * Iridescent liquid-chrome TorusKnot sculpture + dual precision machined rings +
 * subtle 3D gallery-lit atmospheric dust with scroll zoom-through choreography.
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
    renderer.toneMappingExposure = 1.18
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x06070a, 0.036)

    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = envTexture

    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      60
    )
    camera.position.set(0, 0.2, 6.8)

    // 4-point luxury gallery lighting: warm champagne key, cool steel rim, lower bounce, pointer sweep
    const keyLight = new THREE.DirectionalLight(0xfff1dc, 3.8)
    keyLight.position.set(5.5, 5.5, 5.5)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xc2d8ff, 3.0)
    rimLight.position.set(-6, -2.5, -4)
    scene.add(rimLight)

    const accentRim = new THREE.DirectionalLight(0xf5d7b8, 1.5)
    accentRim.position.set(4, -4.5, -2)
    scene.add(accentRim)

    const pointerLight = new THREE.PointLight(0xffffff, 4.2, 16)
    pointerLight.position.set(0, 1.2, 4.2)
    scene.add(pointerLight)

    const coreGroup = new THREE.Group()
    scene.add(coreGroup)

    const roughTex = createMicroRoughnessTexture()
    const disposables: Array<{ dispose: () => void }> = [roughTex]

    let knotGeo: THREE.TorusKnotGeometry | null = null
    let basePositions: Float32Array | null = null
    let ringA: THREE.Mesh | null = null
    let ringB: THREE.Mesh | null = null
    const phaseRings: THREE.Mesh[] = []

    // Iridescent liquid-chrome obsidian material
    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: 0x151820,
      metalness: 0.96,
      roughness: 0.11,
      roughnessMap: roughTex,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      iridescence: 0.72,
      iridescenceIOR: 1.45,
      iridescenceThicknessRange: [140, 420],
      envMapIntensity: 1.65,
    })
    disposables.push(chromeMat)

    const brushedRingMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8dee9,
      metalness: 0.94,
      roughness: 0.24,
      clearcoat: 0.6,
      transparent: true,
      opacity: 0.42,
    })
    disposables.push(brushedRingMat)

    if (mode === 'minimal') {
      knotGeo = new THREE.TorusKnotGeometry(1.18, 0.31, 256, 60, 2, 3)
      basePositions = new Float32Array(knotGeo.attributes.position.array)
      const knotMesh = new THREE.Mesh(knotGeo, chromeMat)
      coreGroup.add(knotMesh)
      disposables.push(knotGeo)

      // Dual precision gyroscopic machined rings
      const rGeoA = new THREE.TorusGeometry(2.15, 0.008, 20, 200)
      ringA = new THREE.Mesh(rGeoA, brushedRingMat)
      ringA.rotation.x = Math.PI * 0.41
      ringA.rotation.y = Math.PI * 0.14
      coreGroup.add(ringA)
      disposables.push(rGeoA)

      const rGeoB = new THREE.TorusGeometry(2.52, 0.0055, 20, 200)
      ringB = new THREE.Mesh(rGeoB, brushedRingMat)
      ringB.rotation.x = -Math.PI * 0.34
      ringB.rotation.y = -Math.PI * 0.22
      coreGroup.add(ringB)
      disposables.push(rGeoB)
    } else {
      const radii = [1.85, 1.42, 0.98]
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

    // Whisper-fine 3D gallery atmospheric dust (420 particles for genuine 3D parallax depth)
    const dustCount = 420
    const dPos = new Float32Array(dustCount * 3)
    const dSize = new Float32Array(dustCount)
    const dAlpha = new Float32Array(dustCount)
    for (let i = 0; i < dustCount; i++) {
      dPos[i * 3] = (Math.random() - 0.5) * 18
      dPos[i * 3 + 1] = (Math.random() - 0.5) * 11
      dPos[i * 3 + 2] = -10 + Math.random() * 14
      dSize[i] = 1.0 + Math.random() * 2.4
      dAlpha[i] = 0.12 + Math.random() * 0.36
    }
    const dustGeo = new THREE.BufferGeometry()
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3))
    dustGeo.setAttribute('aSize', new THREE.BufferAttribute(dSize, 1))
    dustGeo.setAttribute('aAlpha', new THREE.BufferAttribute(dAlpha, 1))
    const dustMat = new THREE.ShaderMaterial({
      vertexShader: DUST_VERTEX,
      fragmentShader: DUST_FRAGMENT,
      uniforms: { uPixelRatio: { value: dpr } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const dustPoints = new THREE.Points(dustGeo, dustMat)
    scene.add(dustPoints)
    disposables.push(dustGeo, dustMat)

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
      const restingZ = isPortrait ? 9.1 : 6.6
      const introProgress = prefersReduced ? 1 : Math.min(elapsed / 1.6, 1)
      const introEase = 1 - Math.pow(1 - introProgress, 4)

      smoothPointer.x += (targetPointer.x - smoothPointer.x) * 0.045
      smoothPointer.y += (targetPointer.y - smoothPointer.y) * 0.045

      // Dramatic scroll zoom-through + smooth 3D orbit parallax
      const camZ = prefersReduced ? restingZ : restingZ + 2.2 * (1 - introEase) - scrollRatio * 1.65
      camera.position.x = smoothPointer.x * 1.25
      camera.position.y = 0.2 + smoothPointer.y * 0.8 - scrollRatio * 0.5
      camera.position.z = Math.max(camZ, 3.8)
      camera.lookAt(0, -scrollRatio * 0.15, 0)

      pointerLight.position.x = smoothPointer.x * 4.8
      pointerLight.position.y = smoothPointer.y * 3.6 + 1.2

      if (!prefersReduced) {
        dustPoints.rotation.y = elapsed * 0.025 + smoothPointer.x * 0.08
        dustPoints.rotation.x = smoothPointer.y * 0.04

        if (knotGeo && basePositions) {
          const pos = knotGeo.attributes.position as THREE.BufferAttribute
          const arr = pos.array as Float32Array
          const pointerInfluence = 0.038 + Math.hypot(smoothPointer.x, smoothPointer.y) * 0.036
          for (let i = 0; i < arr.length; i += 3) {
            const bx = basePositions[i]
            const by = basePositions[i + 1]
            const bz = basePositions[i + 2]
            const wave =
              Math.sin(bx * 2.15 + elapsed * 0.92) *
              Math.cos(by * 1.95 - elapsed * 0.72) *
              Math.sin(bz * 1.85 + elapsed * 0.62)
            const scale = 1 + wave * pointerInfluence
            arr[i] = bx * scale
            arr[i + 1] = by * scale
            arr[i + 2] = bz * scale
          }
          pos.needsUpdate = true
          knotGeo.computeVertexNormals()
        }

        if (ringA && ringB) {
          ringA.rotation.z = elapsed * 0.14 + scrollRatio * 0.8
          ringB.rotation.z = -elapsed * 0.11 - scrollRatio * 0.65
        }

        if (phaseRings.length > 0) {
          phaseRings[0].rotation.z = elapsed * 0.22 + scrollRatio * 0.8
          phaseRings[1].rotation.x = -Math.PI * 0.28 + elapsed * 0.16
          phaseRings[2].rotation.y = -Math.PI * 0.34 - elapsed * 0.28
        }

        coreGroup.rotation.y = elapsed * 0.14 + smoothPointer.x * 0.38 + scrollRatio * 0.9
        coreGroup.rotation.x = Math.sin(elapsed * 0.22) * 0.07 - smoothPointer.y * 0.24 + scrollRatio * 0.25
      }

      const coreScale = (0.82 + introEase * 0.18) * (1 + scrollRatio * 0.14)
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
