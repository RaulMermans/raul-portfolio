'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const NEBULA_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const NEBULA_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uExpand;
  uniform vec2 uPointer;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = (vUv - 0.5) * 2.0;
    uv -= uPointer * 0.14;

    float r = length(uv);
    float angle = atan(uv.y, uv.x);

    // Organic swirling nebula clouds expanding with uExpand
    vec2 swirl = vec2(
      cos(angle + r * 1.4 - uTime * 0.12),
      sin(angle + r * 1.4 - uTime * 0.12)
    ) * r;

    float n1 = fbm(swirl * 1.6 + vec2(uTime * 0.06, -uTime * 0.04));
    float n2 = fbm(swirl * 2.8 - vec2(uTime * 0.05, uTime * 0.07) + n1 * 0.9);

    float radiusLimit = mix(0.18, 1.85, uExpand);
    float envelope = smoothstep(radiusLimit, 0.04, r);
    float cloud = smoothstep(0.16, 0.76, n1 * 0.62 + n2 * 0.58) * envelope;

    // Expanding cosmic shockwave ring during intro
    float ringWave = smoothstep(0.14, 0.0, abs(r - uExpand * 1.45)) * (1.0 - uExpand * 0.85) * 0.65;

    // Vivid yet refined deep-space palette: royal indigo, cosmic amethyst, luminous cyan-silver
    vec3 deepIndigo = vec3(0.11, 0.24, 0.62);
    vec3 nebulaViolet = vec3(0.42, 0.16, 0.68);
    vec3 starlightCyan = vec3(0.32, 0.76, 0.98);

    vec3 col = mix(deepIndigo, nebulaViolet, smoothstep(0.22, 0.74, n2));
    col = mix(col, starlightCyan, smoothstep(0.48, 0.88, n1 * n2 * 1.75) * 0.8);

    float coreGlow = exp(-r * 1.9) * 0.52 * uExpand;
    vec3 finalCol = col * cloud * 1.25 + vec3(0.52, 0.75, 1.0) * (coreGlow + ringWave);
    float alpha = clamp(cloud * 0.88 + coreGlow + ringWave, 0.0, 0.94);

    gl_FragColor = vec4(finalCol, alpha);
  }
`

/**
 * Studio-lit Three.js liquid-obsidian chrome sculpture surrounded by an
 * expanding galactic nebula shader and 3D spiral starfield.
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
    renderer.toneMappingExposure = 1.15
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()

    // Studio softbox environment reflections for liquid-chrome sculpture
    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = envTexture

    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100
    )
    camera.position.set(0, 0, 8.6)

    // Galactic-tinted studio lighting reflecting off the liquid-chrome knot
    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 2.5)
    keyLight.position.set(5, 6, 6)
    scene.add(keyLight)

    const nebulaRim = new THREE.DirectionalLight(0xa78bfa, 2.1)
    nebulaRim.position.set(-6, -3, 3)
    scene.add(nebulaRim)

    const pointerLight = new THREE.PointLight(0xbae6fd, 3.0, 18)
    pointerLight.position.set(0, 1.5, 4.5)
    scene.add(pointerLight)

    // 1. Expanding Volumetric Galactic Nebula Shader Backdrop
    const nebulaUniforms = {
      uTime: { value: 0 },
      uExpand: { value: prefersReduced ? 1 : 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }
    const nebulaGeo = new THREE.PlaneGeometry(24, 18)
    const nebulaMat = new THREE.ShaderMaterial({
      vertexShader: NEBULA_VERTEX,
      fragmentShader: NEBULA_FRAGMENT,
      uniforms: nebulaUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const nebulaMesh = new THREE.Mesh(nebulaGeo, nebulaMat)
    nebulaMesh.position.z = -3.4
    scene.add(nebulaMesh)

    // 2. 3D Expanding Spiral Galaxy Starfield (1,100 subtle micro-stars)
    const starCount = 2200
    const starBase = new Float32Array(starCount * 3)
    const starPositions = new Float32Array(starCount * 3)
    const starColors = new Float32Array(starCount * 3)
    const palette = [
      new THREE.Color(0xf8fafc),
      new THREE.Color(0xbae6fd),
      new THREE.Color(0xc4b5fd),
      new THREE.Color(0x93c5fd),
    ]

    for (let i = 0; i < starCount; i++) {
      const arm = i % 3
      const dist = 1.2 + Math.pow(Math.random(), 1.2) * 9.5
      const spiralAngle = dist * 0.85 + (arm * Math.PI * 2) / 3 + (Math.random() - 0.5) * 1.15
      const spreadY = (Math.random() - 0.5) * (0.9 + dist * 0.25)

      const x = Math.cos(spiralAngle) * dist
      const y = Math.sin(spiralAngle) * dist * 0.65 + spreadY * 0.35
      const z = -2.6 - Math.random() * 5.2

      starBase[i * 3] = x
      starBase[i * 3 + 1] = y
      starBase[i * 3 + 2] = z

      starPositions[i * 3] = prefersReduced ? x : x * 0.15
      starPositions[i * 3 + 1] = prefersReduced ? y : y * 0.15
      starPositions[i * 3 + 2] = prefersReduced ? z : z * 0.15

      const col = palette[i % palette.length]
      starColors[i * 3] = col.r
      starColors[i * 3 + 1] = col.g
      starColors[i * 3 + 2] = col.b
    }

    const starGeo = new THREE.BufferGeometry()
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3))

    // Soft circular radial-glow star sprite (no harsh square pixels)
    const starCanvas = document.createElement('canvas')
    starCanvas.width = 64
    starCanvas.height = 64
    const sCtx = starCanvas.getContext('2d')
    if (sCtx) {
      const grad = sCtx.createRadialGradient(32, 32, 0, 32, 32, 32)
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
      grad.addColorStop(0.28, 'rgba(220, 238, 255, 0.75)')
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)')
      sCtx.fillStyle = grad
      sCtx.fillRect(0, 0, 64, 64)
    }
    const starTex = new THREE.CanvasTexture(starCanvas)

    const starMat = new THREE.PointsMaterial({
      size: 0.085,
      map: starTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const starField = new THREE.Points(starGeo, starMat)
    scene.add(starField)

    // 3. Central Liquid-Chrome Sculptural Monolith + Orbital Rings
    const group = new THREE.Group()
    scene.add(group)

    const coreGeo = new THREE.TorusKnotGeometry(1.1, 0.31, 240, 56, 2, 3)
    const basePositions = new Float32Array(coreGeo.attributes.position.array)

    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x151822,
      metalness: 0.96,
      roughness: 0.13,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.4,
    })
    const coreMesh = new THREE.Mesh(coreGeo, coreMat)
    group.add(coreMesh)

    const ringGeoA = new THREE.TorusGeometry(2.18, 0.0045, 16, 160)
    const ringMatA = new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.22,
    })
    const ringA = new THREE.Mesh(ringGeoA, ringMatA)
    ringA.rotation.x = Math.PI * 0.42
    ringA.rotation.y = Math.PI * 0.14
    group.add(ringA)

    const ringGeoB = new THREE.TorusGeometry(2.48, 0.0035, 16, 160)
    const ringMatB = new THREE.MeshBasicMaterial({
      color: 0xc4b5fd,
      transparent: true,
      opacity: 0.14,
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

      const isPortrait = container.clientWidth < container.clientHeight
      const restingZ = isPortrait ? 9.2 : 7.1
      const introProgress = prefersReduced ? 1 : Math.min(elapsed / 1.65, 1)
      const introEase = 1 - Math.pow(1 - introProgress, 4)

      camera.position.z = prefersReduced ? restingZ : restingZ + 2.4 * (1 - introEase) + scrollRatio * 0.9

      smoothPointer.x += (targetPointer.x - smoothPointer.x) * 0.045
      smoothPointer.y += (targetPointer.y - smoothPointer.y) * 0.045

      pointerLight.position.x = smoothPointer.x * 4.5
      pointerLight.position.y = smoothPointer.y * 3.5 + 1.2

      // Update expanding galactic nebula shader
      nebulaUniforms.uTime.value = elapsed
      nebulaUniforms.uExpand.value = introEase
      nebulaUniforms.uPointer.value.set(smoothPointer.x, smoothPointer.y)

      if (!prefersReduced) {
        // Expand starfield radially from center during intro, then drift
        if (introProgress < 1) {
          const sPos = starGeo.attributes.position as THREE.BufferAttribute
          const sArr = sPos.array as Float32Array
          const expandScale = 0.12 + introEase * 0.88
          for (let i = 0; i < sArr.length; i++) {
            sArr[i] = starBase[i] * expandScale
          }
          sPos.needsUpdate = true
        }
        starField.rotation.z = elapsed * 0.025 + smoothPointer.x * 0.08
        starField.rotation.x = smoothPointer.y * 0.06
        starField.position.y = -scrollRatio * 0.8

        // Organic liquid-chrome wave displacement on sculpture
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

      const targetScale = 0.62 + introEase * 0.38 + Math.hypot(smoothPointer.x, smoothPointer.y) * 0.045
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
      nebulaGeo.dispose()
      nebulaMat.dispose()
      starGeo.dispose()
      starTex.dispose()
      starMat.dispose()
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
