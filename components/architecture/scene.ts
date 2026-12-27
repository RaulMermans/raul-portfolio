import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  OrthographicCamera,
  Quaternion,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from 'three'
import {
  type DomainId,
  type Relation,
  type Structure,
  type Tone,
  CONDUITS,
  STRUCTURES,
  VIEW,
  framingFor,
  liftFor,
  relatedDomains,
  viewBasis,
} from '@/lib/architecture/geometry'

/**
 * WebGL rendering of lib/architecture/geometry.ts.
 *
 * Costs are bounded: one draw call per material per structure, no
 * post-processing, no textures, no shadow maps, a capped pixel ratio and a loop
 * that stops when the stage is off screen, hidden or paused.
 */
export type ArchitectureScene = {
  setFocus: (id: DomainId | null, framed: DomainId | null) => void
  setPointer: (x: number, y: number) => void
  setRunning: (running: boolean) => void
  resize: () => void
  dispose: () => void
}

const PALETTE = {
  void: 0x090b0e, graphite: 0x171d25, core: 0x3a4655, metal: 0x9aa5b3,
  titanium: 0xe1e5ea, intelligence: 0x779ccb, signal: 0x75b5a1,
}
const TONES = { raw: PALETTE.metal, intelligence: PALETTE.intelligence, signal: PALETTE.signal }
const toneColor = (tone: Tone) => new Color(TONES[tone])

const MAX_PIXEL_RATIO = 2
const FRAME_INTERVAL = 1000 / 40
const PACKETS_PER_RELATION = 3
const PACKET_SPEED = 0.85
const GATE_WAIT = 1.1

const boxShader = {
  vertexShader: /* glsl */ `
    varying vec3 vNormalW; varying vec3 vWorld; varying vec3 vTint; varying float vRise;
    void main() {
      vRise = position.y + 0.5;
      vec4 p = vec4(position, 1.0);
      vTint = vec3(1.0);
      #ifdef USE_INSTANCING
        p = instanceMatrix * p;
        #ifdef USE_INSTANCING_COLOR
          vTint = instanceColor;
        #endif
      #endif
      vNormalW = normal;
      vec4 world = modelMatrix * p;
      vWorld = world.xyz;
      gl_Position = projectionMatrix * viewMatrix * world;
    }`,
  // Architectural light: one key from above, a cooler fill on the left faces.
  fragmentShader: /* glsl */ `
    uniform float uPresence; uniform float uLit; uniform vec3 uTone;
    varying vec3 vNormalW; varying vec3 vWorld; varying vec3 vTint; varying float vRise;
    void main() {
      vec3 n = abs(vNormalW);
      float light = n.y * 1.0 + n.x * 0.34 + n.z * 0.58;
      light *= 0.9 + 0.1 * sin(vWorld.x * 0.35 - vWorld.z * 0.35);
      // Walls darken towards the plate they stand on, so blocks read as resting and not floating.
      light *= mix(mix(0.52, 1.0, smoothstep(0.0, 0.75, vRise)), 1.0, n.y);
      vec3 color = vTint * light;
      color = mix(color, color + uTone * 0.22 * n.y, uLit);
      gl_FragColor = vec4(color, uPresence);
      #include <colorspace_fragment>
    }`,
}

const plateShader = {
  vertexShader: /* glsl */ `
    varying vec3 vLocal; varying vec3 vNormalW; varying vec3 vWorld;
    void main() {
      vLocal = position; vNormalW = normal;
      vec4 world = modelMatrix * vec4(position, 1.0);
      vWorld = world.xyz;
      gl_Position = projectionMatrix * viewMatrix * world;
    }`,
  // Smoked glass: thin in the middle, denser and brighter where the edge catches light.
  fragmentShader: /* glsl */ `
    uniform float uPresence; uniform float uLit; uniform vec3 uTone; uniform vec3 uGlass; uniform vec3 uRim;
    uniform vec3 uSize; uniform vec2 uPointer;
    varying vec3 vLocal; varying vec3 vNormalW; varying vec3 vWorld;
    void main() {
      vec3 n = abs(vNormalW);
      vec2 edge = uSize.xz * 0.5 - abs(vLocal.xz);
      float border = min(edge.x, edge.y);
      vec2 cell = abs(fract(vWorld.xz + 0.5) - 0.5) / max(fwidth(vWorld.xz), vec2(1e-4));
      float grid = 1.0 - min(min(cell.x, cell.y), 1.0);
      float sheen = smoothstep(2.6, 0.0, abs((vWorld.x - vWorld.z) * 0.5 - uPointer.x * 5.0 + 1.5));
      float inner = exp(-border * 1.5);
      vec3 top = uGlass + uRim * (0.045 * grid + 0.05 * sheen + 0.1 * inner);
      top += uTone * uLit * (0.12 + 0.2 * inner);
      vec3 side = mix(uGlass, uRim, 0.3 + 0.28 * n.x);
      side = mix(side, uTone, uLit * 0.7);
      float alpha = mix(0.86, 0.6 + 0.12 * inner, n.y);
      gl_FragColor = vec4(mix(side, top, n.y), alpha * uPresence);
      #include <colorspace_fragment>
    }`,
}

type Part = {
  structure: Structure
  group: Group
  lift: number
  presence: number
  lit: number
  materials: ShaderMaterial[]
  edges: LineBasicMaterial[]
}

const damp = (current: number, target: number, rate: number, dt: number) =>
  Math.abs(target - current) < 0.0005 ? target : current + (target - current) * (1 - Math.exp(-rate * dt))

/** The twelve edges of a set of boxes as one geometry. */
function boxEdges(boxes: readonly { at: readonly number[]; size: readonly number[] }[]) {
  const position: number[] = []
  for (const { at, size } of boxes) {
    const corner = (i: number) => [0, 1, 2].map((axis) => at[axis] + ((i >> axis) & 1 ? 0.5 : -0.5) * size[axis])
    for (let a = 0; a < 8; a += 1) {
      for (const bit of [1, 2, 4]) if (!(a & bit)) position.push(...corner(a), ...corner(a | bit))
    }
  }
  return position
}

function lineGeometry(position: number[]) {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3))
  return geometry
}

export function createArchitectureScene(canvas: HTMLCanvasElement, onFirstFrame: () => void): ArchitectureScene {
  const attributes: WebGLContextAttributes = {
    antialias: true, alpha: true, powerPreference: 'low-power',
    // Software rendering would burn the visitor's CPU. The drawing is the better experience there.
    failIfMajorPerformanceCaveat: true,
  }
  // Asked for here because Three.js reports a refusal as console errors. A refusal is expected and has a fallback.
  const context = canvas.getContext('webgl2', attributes)
  if (!context) throw new Error('WebGL is not available')
  const renderer = new WebGLRenderer({ canvas, context, ...attributes })
  renderer.setClearColor(PALETTE.void, 0)

  const scene = new Scene()
  const half = VIEW.size / 2
  const camera = new OrthographicCamera(-half, half, half, -half, 0.1, 80)
  const target = new Vector3(...VIEW.target)
  const framing = framingFor(null, true)
  const centre = new Vector3()
  const placeCamera = (yaw: number, pitch: number) => {
    const { right, up, toward } = viewBasis(yaw, pitch)
    centre.copy(target)
      .addScaledVector(camera.position.set(...right), framing.x - half)
      .addScaledVector(camera.position.set(...up), half - framing.y)
    camera.position.set(...toward).multiplyScalar(40).add(centre)
    camera.lookAt(centre)
    if (camera.zoom !== framing.zoom) { camera.zoom = framing.zoom; camera.updateProjectionMatrix() }
  }
  placeCamera(VIEW.yaw, VIEW.pitch)

  const unitBox = new BoxGeometry(1, 1, 1)
  const matrix = new Matrix4()
  const quaternion = new Quaternion()
  const pointer = { x: 0, y: 0, easedX: 0, easedY: 0 }
  const sharedPointer = { value: [0, 0] as [number, number] }

  const parts: Part[] = STRUCTURES.map((structure, order) => {
    const group = new Group()
    const tone = toneColor(structure.tone)
    const materials: ShaderMaterial[] = []
    const edges: LineBasicMaterial[] = []

    if (structure.plate) {
      const { at, size } = structure.plate
      const material = new ShaderMaterial({
        ...plateShader, transparent: true, depthWrite: false,
        uniforms: {
          uPresence: { value: 1 }, uLit: { value: 0 }, uTone: { value: tone }, uPointer: sharedPointer,
          uGlass: { value: new Color(PALETTE.graphite) }, uRim: { value: new Color(PALETTE.titanium) },
          uSize: { value: new Vector3(...size) },
        },
      })
      const plate = new Mesh(new BoxGeometry(...size), material)
      plate.position.set(...at)
      plate.renderOrder = order * 10
      group.add(plate)
      materials.push(material)
    }

    const boxMaterial = new ShaderMaterial({
      ...boxShader, transparent: true, side: DoubleSide,
      uniforms: { uPresence: { value: 1 }, uLit: { value: 0 }, uTone: { value: tone } },
    })
    const solids = new InstancedMesh(unitBox, boxMaterial, structure.boxes.length)
    structure.boxes.forEach((item, index) => {
      solids.setMatrixAt(index, matrix.compose(new Vector3(...item.at), quaternion, new Vector3(...item.size)))
      solids.setColorAt(index, item.role === 'accent' ? tone : new Color(PALETTE[item.role]))
    })
    solids.renderOrder = order * 10 + 1
    solids.frustumCulled = false
    group.add(solids)
    materials.push(boxMaterial)

    const addLines = (position: number[], color: Color, opacity: number, offset: number) => {
      const material = new LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false })
      material.userData.opacity = opacity
      const lines = new LineSegments(lineGeometry(position), material)
      lines.renderOrder = order * 10 + offset
      group.add(lines)
      edges.push(material)
    }
    const titanium = new Color(PALETTE.titanium)
    if (structure.plate) addLines(boxEdges([structure.plate]), titanium, 0.42, 2)
    if (structure.id !== 'reliability') addLines(boxEdges(structure.boxes), titanium, 0.2, 2)
    if (structure.lines.length) {
      const isFrame = structure.id === 'reliability'
      addLines(structure.lines.flat(2), isFrame ? titanium : tone, isFrame ? 0.3 : 0.75, 2)
    }

    scene.add(group)
    return { structure, group, lift: 0, presence: 1, lit: 0, materials, edges }
  })
  const partOf = new Map(parts.map((part) => [part.structure.id, part]))

  type Conduit = { relation: Relation; line: LineSegments<BufferGeometry, LineBasicMaterial>; nodes: Vector3[]; strength: number }
  const conduits: Conduit[] = CONDUITS.map((relation) => {
    const material = new LineBasicMaterial({ color: toneColor(relation.tone), transparent: true, opacity: 0.6, depthWrite: false })
    const line = new LineSegments(lineGeometry(new Array((relation.path.length - 1) * 6).fill(0)), material)
    line.frustumCulled = false
    line.renderOrder = 70
    scene.add(line)
    return { relation, line, nodes: relation.path.map(() => new Vector3()), strength: 1 }
  })

  const layConduits = () => {
    for (const { relation, line, nodes } of conduits) {
      relation.path.forEach(({ at, on }, index) => nodes[index].set(at[0], at[1] + partOf.get(on)!.lift, at[2]))
      const position = line.geometry.getAttribute('position') as BufferAttribute
      for (let i = 0; i < nodes.length - 1; i += 1) {
        position.setXYZ(i * 2, nodes[i].x, nodes[i].y, nodes[i].z)
        position.setXYZ(i * 2 + 1, nodes[i + 1].x, nodes[i + 1].y, nodes[i + 1].z)
      }
      position.needsUpdate = true
    }
  }

  const packetMaterial = new ShaderMaterial({
    ...boxShader, transparent: true,
    uniforms: { uPresence: { value: 1 }, uLit: { value: 1 }, uTone: { value: new Color(PALETTE.titanium) } },
  })
  const packets = new InstancedMesh(unitBox, packetMaterial, CONDUITS.length * PACKETS_PER_RELATION)
  packets.frustumCulled = false
  packets.renderOrder = 71
  scene.add(packets)
  const packetScale = new Vector3()
  const packetAt = new Vector3()
  const packetColor = new Color()
  const intelligence = toneColor('intelligence')
  const signal = toneColor('signal')
  const raw = toneColor('raw')

  const movePackets = (time: number) => {
    let index = 0
    for (const { relation, nodes, strength } of conduits) {
      const lengths = nodes.slice(1).map((node, i) => node.distanceTo(nodes[i]))
      const length = lengths.reduce((sum, value) => sum + value, 0)
      const wait = relation.gateAt === undefined ? 0 : GATE_WAIT
      const gate = lengths.slice(0, relation.gateAt ?? 0).reduce((sum, value) => sum + value, 0)
      const cycle = length / PACKET_SPEED + wait
      for (let i = 0; i < PACKETS_PER_RELATION; i += 1, index += 1) {
        const elapsed = (time + (i * cycle) / PACKETS_PER_RELATION) % cycle
        // A proposal stops at the gate, then continues as an approved action.
        const beforeGate = Math.min(elapsed * PACKET_SPEED, gate)
        const travelled = wait ? beforeGate + Math.max(0, (elapsed - gate / PACKET_SPEED - wait) * PACKET_SPEED) : elapsed * PACKET_SPEED
        let rest = Math.min(travelled, length - 0.001)
        let segment = 0
        while (segment < lengths.length - 1 && rest > lengths[segment]) { rest -= lengths[segment]; segment += 1 }
        const [a, b] = [nodes[segment], nodes[segment + 1]]
        packetAt.lerpVectors(a, b, lengths[segment] ? rest / lengths[segment] : 0)
        const fade = Math.min(1, travelled * 3, (length - travelled) * 3) * strength
        const long = 0.42 * fade
        const thin = 0.13 * fade
        packetScale.set(a.x === b.x ? thin : long, a.y === b.y ? thin : long, a.z === b.z ? thin : long)
        packets.setMatrixAt(index, matrix.compose(packetAt, quaternion, packetScale))
        packets.setColorAt(index, packetColor.copy(wait ? (travelled > gate ? signal : intelligence) : toneOf(relation)))
      }
    }
    packets.instanceMatrix.needsUpdate = true
    if (packets.instanceColor) packets.instanceColor.needsUpdate = true
  }
  const toneOf = (relation: Relation) => (relation.tone === 'signal' ? signal : relation.tone === 'raw' ? raw : intelligence)

  let focus: DomainId | null = null
  let framed: DomainId | null = null
  let running = false
  let frame = 0
  let last = 0
  let clock = 0
  let pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
  let slowFrames = 0
  let painted = false
  let disposed = false

  const update = (dt: number) => {
    const related = focus ? relatedDomains(focus) : []
    for (const part of parts) {
      const { id } = part.structure
      const isFocus = id === focus
      const presence = !focus || isFocus ? 1 : related.includes(id) ? 0.62 : 0.26
      part.lift = damp(part.lift, liftFor(part.structure, focus), 5, dt)
      part.presence = damp(part.presence, presence, 6, dt)
      part.lit = damp(part.lit, isFocus ? 1 : 0, 6, dt)
      part.group.position.y = part.lift
      for (const material of part.materials) {
        material.uniforms.uPresence.value = part.presence
        material.uniforms.uLit.value = part.lit
      }
      for (const material of part.edges) {
        material.opacity = Math.min(1, material.userData.opacity * part.presence * (1 + part.lit * 1.2))
      }
    }
    for (const conduit of conduits) {
      const active = !focus || conduit.relation.from === focus || conduit.relation.to === focus
      conduit.strength = damp(conduit.strength, active ? 1 : 0.12, 6, dt)
      conduit.line.material.opacity = 0.7 * conduit.strength
    }
    const goal = framingFor(framed, true)
    framing.zoom = damp(framing.zoom, goal.zoom, 4, dt)
    framing.x = damp(framing.x, goal.x, 4, dt)
    framing.y = damp(framing.y, goal.y, 4, dt)
    pointer.easedX = damp(pointer.easedX, pointer.x, 3, dt)
    pointer.easedY = damp(pointer.easedY, pointer.y, 3, dt)
    sharedPointer.value[0] = pointer.easedX
    sharedPointer.value[1] = pointer.easedY
    placeCamera(VIEW.yaw - pointer.easedX * 0.035, VIEW.pitch + pointer.easedY * 0.02)
    layConduits()
    movePackets(clock)
  }

  const resize = () => {
    const size = canvas.clientWidth
    if (!size) return
    renderer.setPixelRatio(pixelRatio)
    renderer.setSize(size, canvas.clientHeight, false)
    renderer.render(scene, camera)
  }

  const tick = (now: number) => {
    if (!running || disposed) return
    frame = window.requestAnimationFrame(tick)
    const elapsed = now - last
    if (elapsed < FRAME_INTERVAL - 2) return
    last = now
    // Two steps down for slow devices: fewer pixels first, then a still image.
    slowFrames = elapsed > 55 && elapsed < 1000 ? slowFrames + 1 : Math.max(0, slowFrames - 1)
    if (slowFrames > 30) {
      slowFrames = 0
      if (pixelRatio > 1) { pixelRatio = 1; resize() } else { canvas.dataset.degraded = 'true'; setRunning(false) }
    }
    const dt = Math.min(elapsed / 1000, 0.1)
    clock += dt
    update(dt)
    renderer.render(scene, camera)
    if (!painted) { painted = true; onFirstFrame() }
  }

  function setRunning(next: boolean) {
    if (next && canvas.dataset.degraded === 'true') return
    if (next === running) return
    running = next
    window.cancelAnimationFrame(frame)
    if (next) { last = performance.now(); frame = window.requestAnimationFrame(tick) }
  }

  update(0)
  resize()

  return {
    setFocus(id, view) {
      focus = id
      framed = view
      // A paused scene still answers: it jumps to the new state in one frame.
      if (!running) { update(10); renderer.render(scene, camera) }
    },
    setPointer(x, y) { pointer.x = x; pointer.y = y },
    setRunning,
    resize,
    dispose() {
      disposed = true
      setRunning(false)
      scene.traverse((object) => {
        if (object instanceof Mesh || object instanceof LineSegments) {
          object.geometry.dispose()
          for (const material of [object.material].flat()) material.dispose()
        }
        if (object instanceof InstancedMesh) object.dispose()
      })
      renderer.dispose()
    },
  }
}
