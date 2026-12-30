import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from 'three'
import {
  type Flow,
  type PartId,
  type Pose,
  type Solid,
  type Structure,
  type Tone,
  type Vec3,
  CONDUITS,
  INNER_FLOWS,
  OVERVIEW_POSE,
  STRUCTURES,
  VIEW,
  footprint,
  liftFor,
  poseFor,
  viewBasis,
} from '@/lib/architecture/geometry'
import { type Hit, OVERVIEW, type View, blendPose, onViewPlane, pick } from '@/lib/architecture/view'

/**
 * WebGL rendering of lib/architecture/geometry.ts.
 *
 * Costs are bounded: instanced solids, no post-processing, no textures, no
 * shadow maps, a capped pixel ratio and a loop that stops when the stage is off
 * screen, hidden or paused. Budgets: docs/DESIGN_SYSTEM.md.
 */
export type ArchitectureScene = {
  setView: (view: View) => void
  setPointer: (x: number, y: number) => void
  /** Turns the structure a little. The angle is limited and returns with the next choice. */
  orbit: (x: number, y: number) => void
  /** What stands at a point of the canvas, in CSS pixels. */
  pick: (x: number, y: number) => Hit | null
  setRunning: (running: boolean) => void
  resize: () => void
  dispose: () => void
}

/** The square inside the canvas that corresponds to the drawing. */
export type StageRect = { x: number; y: number; size: number }

type SceneOptions = {
  measure: () => StageRect
  onFirstFrame: () => void
  /** Called after every frame so that labels can follow the structure. */
  onFrame: (locate: (point: Vec3, structure: Structure) => readonly [number, number]) => void
}

const PALETTE = {
  void: 0x090b0e, graphite: 0x171d25, core: 0x3a4655, metal: 0x9aa5b3,
  titanium: 0xe1e5ea, intelligence: 0x779ccb, signal: 0x75b5a1, fault: 0xc98a6b,
}
const TONES: Record<Tone, Color> = {
  raw: new Color(PALETTE.metal), intelligence: new Color(PALETTE.intelligence),
  signal: new Color(PALETTE.signal), fault: new Color(PALETTE.fault),
}
const TITANIUM = new Color(PALETTE.titanium)

const MAX_PIXEL_RATIO = 1.75
/** The canvas fills the screen, so large screens get a lower ratio and not more work. */
const MAX_PIXELS = 2_800_000
/** Full rate while the view or the pointer moves, calm 20fps for the slow flow of information. */
const INTERVAL = { moving: 1000 / 60, flowing: 1000 / 20 } as const
const PACKET_SPEED = 0.95
const PACKET_SPACING = 2.4
const MOVE_SECONDS = 1.25
const ORBIT = { yaw: 0.42, down: 0.16, up: 0.32 } as const
const PRESENCE = { idle: 1, focus: 1, related: 0.55, dim: 0.2, covered: 0.07 } as const

const solidShader = {
  vertexShader: /* glsl */ `
    attribute float aGlow;
    varying vec3 vNormalW; varying vec3 vWorld; varying vec3 vTint; varying float vRise; varying float vGlow;
    void main() {
      vRise = position.y + 0.5;
      vGlow = aGlow;
      vTint = vec3(1.0);
      vec4 p = vec4(position, 1.0);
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
    uniform float uPresence; uniform float uLit; uniform vec3 uTone; uniform vec2 uPointer;
    varying vec3 vNormalW; varying vec3 vWorld; varying vec3 vTint; varying float vRise; varying float vGlow;
    void main() {
      vec3 n = normalize(vNormalW);
      float up = max(n.y, 0.0);
      float light = up + max(n.x, 0.0) * 0.3 + max(n.z, 0.0) * 0.56 + 0.05;
      // Walls darken towards the plate they stand on, so blocks read as resting and not floating.
      light *= mix(mix(0.46, 1.0, smoothstep(0.0, 0.8, vRise)), 1.0, up);
      // Brushed metal: one broad reflection that follows the pointer.
      float sheen = smoothstep(2.8, 0.0, abs((vWorld.x - vWorld.z) * 0.5 - uPointer.x * 5.0 + 1.0));
      vec3 color = vTint * light * (1.0 + 0.22 * sheen * up);
      color += uTone * uLit * (0.1 * up + 0.03);
      color *= vGlow;
      gl_FragColor = vec4(color, uPresence);
      #include <colorspace_fragment>
    }`,
}

const plateShader = {
  vertexShader: /* glsl */ `
    attribute float aRim;
    varying float vRim; varying vec3 vNormalW; varying vec3 vWorld;
    void main() {
      vRim = aRim; vNormalW = normal;
      vec4 world = modelMatrix * vec4(position, 1.0);
      vWorld = world.xyz;
      gl_Position = projectionMatrix * viewMatrix * world;
    }`,
  // Smoked glass: thin in the middle, denser and brighter where the edge catches light.
  fragmentShader: /* glsl */ `
    uniform float uPresence; uniform float uLit; uniform vec3 uTone; uniform vec3 uGlass; uniform vec3 uRim; uniform vec2 uPointer;
    varying float vRim; varying vec3 vNormalW; varying vec3 vWorld;
    void main() {
      float up = abs(vNormalW.y);
      vec2 cell = abs(fract(vWorld.xz + 0.5) - 0.5) / max(fwidth(vWorld.xz), vec2(1e-4));
      float grid = 1.0 - min(min(cell.x, cell.y), 1.0);
      float sheen = smoothstep(2.8, 0.0, abs((vWorld.x - vWorld.z) * 0.5 - uPointer.x * 5.0 + 1.0));
      float inner = exp(-vRim * 1.5);
      vec3 top = uGlass + uRim * (0.045 * grid + 0.06 * sheen + 0.1 * inner);
      top += uTone * uLit * (0.08 + 0.18 * inner);
      vec3 side = mix(uGlass, uRim, 0.3 + 0.28 * max(vNormalW.x, 0.0));
      side = mix(side, uTone, uLit * 0.7);
      float alpha = mix(0.88, 0.62 + 0.12 * inner, up);
      gl_FragColor = vec4(mix(side, top, up), alpha * uPresence);
      #include <colorspace_fragment>
    }`,
}

/** Where a block meets the glass. Drawn as a soft patch, which costs far less than a shadow map. */
const contactShader = {
  vertexShader: /* glsl */ `
    varying vec2 vUvw;
    void main() { vUvw = position.xz * 2.0; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform float uPresence; varying vec2 vUvw;
    void main() {
      vec2 d = smoothstep(1.0, 0.5, abs(vUvw));
      gl_FragColor = vec4(0.0, 0.0, 0.0, d.x * d.y * 0.42 * uPresence);
    }`,
}

/** A prism of unit size with flat faces, built from the same outline as the drawing. */
function prism(sides: number, size: Vec3 = [1, 1, 1]) {
  const ring = footprint({ size, sides })
  const [top, bottom] = [size[1] / 2, -size[1] / 2]
  const position: number[] = []
  const normal: number[] = []
  const rim: number[] = []
  const reach = Math.min(size[0], size[2]) / 2
  ring.forEach(([ax, az], index) => {
    const [bx, bz] = ring[(index + 1) % sides]
    const length = Math.hypot(bz - az, bx - ax)
    // Outline runs counter-clockwise seen from above, so this normal points outwards.
    const [nx, nz] = [-(bz - az) / length, (bx - ax) / length]
    const out = nx * (ax + bx) + nz * (az + bz) > 0 ? 1 : -1
    position.push(ax, bottom, az, bx, bottom, bz, bx, top, bz, ax, bottom, az, bx, top, bz, ax, top, az)
    for (let i = 0; i < 6; i += 1) { normal.push(nx * out, 0, nz * out); rim.push(0) }
    for (const y of [top, bottom]) {
      position.push(ax, y, az, bx, y, bz, 0, y, 0)
      for (let i = 0; i < 3; i += 1) normal.push(0, y > 0 ? 1 : -1, 0)
      rim.push(0, 0, reach)
    }
  })
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3))
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3))
  geometry.setAttribute('aRim', new BufferAttribute(new Float32Array(rim), 1))
  return geometry
}

/** Visible edges of a set of prisms as one geometry. Round solids have no vertical edges. */
function edgesOf(solids: readonly Pick<Solid, 'at' | 'size' | 'sides'>[]) {
  const position: number[] = []
  for (const { at: [x, y, z], size, sides } of solids) {
    const ring = footprint({ size, sides })
    ring.forEach(([ax, az], index) => {
      const [bx, bz] = ring[(index + 1) % sides]
      for (const h of [-size[1] / 2, size[1] / 2]) position.push(x + ax, y + h, z + az, x + bx, y + h, z + bz)
      if (sides <= 8) position.push(x + ax, y - size[1] / 2, z + az, x + ax, y + size[1] / 2, z + az)
    })
  }
  return position
}

function lineGeometry(position: number[]) {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3))
  return geometry
}

const damp = (current: number, target: number, rate: number, dt: number) =>
  Math.abs(target - current) < 0.0005 ? target : current + (target - current) * (1 - Math.exp(-rate * dt))
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))

type Level = {
  structure: Structure
  group: Group
  lift: number
  presence: number
  lit: number
  materials: ShaderMaterial[]
  edges: LineBasicMaterial[]
  /** Brightness of each part, so that one of them can stand out. */
  glow: Map<PartId | undefined, number>
  solids: { attribute: InstancedBufferAttribute; parts: (PartId | undefined)[] }[]
}

type Stream = { flow: Flow; inner: boolean; nodes: Vector3[]; lengths: Float32Array; totalLength: number; turnDistance: number; strength: number; first: number; packets: number; firstPacket: number }

export function createArchitectureScene(canvas: HTMLCanvasElement, { measure, onFirstFrame, onFrame }: SceneOptions): ArchitectureScene {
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
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 160)
  const matrix = new Matrix4()
  const still = new Quaternion()
  const pointerUniform = { value: [0, 0] as [number, number] }

  /* ---------- Structures ---------- */
  const unit = new Map<number, BufferGeometry>()
  const unitPrism = (sides: number) => {
    if (!unit.has(sides)) unit.set(sides, prism(sides))
    return unit.get(sides)!
  }
  const patch = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2)

  const levels: Level[] = STRUCTURES.map((structure, order) => {
    const group = new Group()
    const tone = TONES[structure.tone]
    const level: Level = { structure, group, lift: 0, presence: 1, lit: 0, materials: [], edges: [], glow: new Map(), solids: [] }
    const shared = () => ({ uPresence: { value: 1 }, uLit: { value: 0 }, uTone: { value: tone }, uPointer: pointerUniform })

    if (structure.plate) {
      const { at, size, sides } = structure.plate
      const material = new ShaderMaterial({
        ...plateShader, transparent: true, depthWrite: false, side: DoubleSide,
        uniforms: { ...shared(), uGlass: { value: new Color(PALETTE.graphite) }, uRim: { value: TITANIUM } },
      })
      const plate = new Mesh(prism(sides, size), material)
      plate.position.set(...at)
      plate.renderOrder = order * 10
      group.add(plate)

      const floor = at[1] + size[1] / 2
      const resting = structure.solids.filter((solid) => Math.abs(solid.at[1] - solid.size[1] / 2 - floor) < 0.12)
      const contact = new ShaderMaterial({ ...contactShader, transparent: true, depthWrite: false, uniforms: { uPresence: { value: 1 }, uLit: { value: 0 } } })
      const patches = new InstancedMesh(patch, contact, resting.length)
      resting.forEach((solid, index) => patches.setMatrixAt(index, matrix.compose(
        new Vector3(solid.at[0], floor + 0.012, solid.at[2]), still, new Vector3(solid.size[0] + 0.7, 1, solid.size[2] + 0.7))))
      patches.renderOrder = order * 10 + 1
      patches.frustumCulled = false
      group.add(patches)
      level.materials.push(material, contact)
    }

    const material = new ShaderMaterial({ ...solidShader, transparent: true, side: DoubleSide, uniforms: shared() })
    level.materials.push(material)
    for (const sides of new Set(structure.solids.map((solid) => solid.sides))) {
      const members = structure.solids.filter((solid) => solid.sides === sides)
      const geometry = unitPrism(sides).clone()
      const attribute = new InstancedBufferAttribute(new Float32Array(members.length).fill(1), 1)
      geometry.setAttribute('aGlow', attribute)
      const mesh = new InstancedMesh(geometry, material, members.length)
      members.forEach((solid, index) => {
        mesh.setMatrixAt(index, matrix.compose(new Vector3(...solid.at), still, new Vector3(...solid.size)))
        mesh.setColorAt(index, solid.role === 'accent' ? tone : new Color(PALETTE[solid.role]))
      })
      mesh.renderOrder = order * 10 + 2
      mesh.frustumCulled = false
      group.add(mesh)
      level.solids.push({ attribute, parts: members.map((solid) => solid.part) })
    }
    for (const { part } of structure.solids) level.glow.set(part, 1)

    const addLines = (position: number[], color: Color, opacity: number) => {
      const line = new LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false })
      line.userData.opacity = opacity
      const lines = new LineSegments(lineGeometry(position), line)
      lines.renderOrder = order * 10 + 3
      group.add(lines)
      level.edges.push(line)
    }
    const isFrame = structure.id === 'reliability'
    if (structure.plate) addLines(edgesOf([structure.plate]), TITANIUM, 0.42)
    if (!isFrame) addLines(edgesOf(structure.solids), TITANIUM, 0.2)
    if (structure.lines.length) addLines(structure.lines.flat(2), isFrame ? TITANIUM : tone, isFrame ? 0.34 : 0.6)
    scene.add(group)
    return level
  })
  const levelOf = new Map(levels.map((level) => [level.structure.id, level]))

  /* ---------- Information in motion ---------- */
  const unitBox = new BoxGeometry(1, 1, 1)
  const streams: Stream[] = []
  let segments = 0
  let packetCount = 0
  for (const flow of [...CONDUITS, ...INNER_FLOWS]) {
    const length = flow.path.slice(1).reduce((sum, { at }, index) => sum + Math.hypot(...at.map((value, axis) => value - flow.path[index].at[axis])), 0)
    const packets = clamp(Math.round(length / PACKET_SPACING), 1, 4)
    streams.push({
      flow,
      inner: INNER_FLOWS.includes(flow),
      nodes: flow.path.map(() => new Vector3()),
      lengths: new Float32Array(Math.max(1, flow.path.length - 1)),
      totalLength: length,
      turnDistance: 0,
      strength: 0,
      first: segments,
      packets,
      firstPacket: packetCount,
    })
    segments += flow.path.length - 1
    packetCount += packets
  }
  const streamMaterial = new ShaderMaterial({ ...solidShader, transparent: true, uniforms: { uPresence: { value: 1 }, uLit: { value: 0 }, uTone: { value: TITANIUM }, uPointer: pointerUniform } })
  const instanced = (count: number, order: number) => {
    const geometry = unitBox.clone()
    geometry.setAttribute('aGlow', new InstancedBufferAttribute(new Float32Array(count).fill(1), 1))
    const mesh = new InstancedMesh(geometry, streamMaterial, count)
    mesh.frustumCulled = false
    mesh.renderOrder = order
    scene.add(mesh)
    return mesh
  }
  const pipes = instanced(segments, 70)
  const packets = instanced(packetCount, 71)
  const forward = new Vector3(0, 0, 1)
  const direction = new Vector3()
  const middle = new Vector3()
  const scale = new Vector3()
  const turnTo = new Quaternion()
  const color = new Color()
  const at = new Vector3()

  const layStreams = () => {
    for (const stream of streams) {
      const { flow, inner, nodes, lengths, strength, first } = stream
      flow.path.forEach(({ at: [x, y, z], on }, index) => nodes[index].set(x, y + levelOf.get(on)!.lift, z))
      let total = 0
      let turnDist = 0
      const turnAt = flow.turn?.at ?? 0
      for (let i = 0; i < nodes.length - 1; i += 1) {
        const length = direction.subVectors(nodes[i + 1], nodes[i]).length()
        lengths[i] = length
        total += length
        if (i < turnAt) turnDist += length
        turnTo.setFromUnitVectors(forward, direction.divideScalar(length || 1))
        const thick = (inner ? 0.028 : 0.05) * Math.min(1, strength * 1.5)
        pipes.setMatrixAt(first + i, matrix.compose(middle.lerpVectors(nodes[i], nodes[i + 1], 0.5), turnTo, scale.set(thick, thick, length)))
        const tone = flow.turn && i >= flow.turn.at ? flow.turn.tone : flow.tone
        pipes.setColorAt(first + i, color.copy(TONES[tone]).multiplyScalar(0.35 + 0.6 * strength))
      }
      stream.totalLength = total
      stream.turnDistance = turnDist
    }
    pipes.instanceMatrix.needsUpdate = true
    if (pipes.instanceColor) pipes.instanceColor.needsUpdate = true
  }

  const movePackets = (time: number) => {
    for (const { flow, inner, nodes, lengths, totalLength, turnDistance, strength, packets: count, firstPacket } of streams) {
      const speed = inner ? PACKET_SPEED * 0.8 : PACKET_SPEED
      const wait = flow.turn?.wait ?? 0
      const cycle = totalLength / speed + wait
      const segmentCount = nodes.length - 1
      for (let i = 0; i < count; i += 1) {
        const elapsed = (time + (i * cycle) / count) % cycle
        // Information stops where its state is decided, then continues with the new state.
        const travelled = wait ? Math.min(elapsed * speed, turnDistance) + Math.max(0, (elapsed - turnDistance / speed - wait) * speed) : elapsed * speed
        let rest = Math.min(travelled, totalLength - 0.001)
        let segment = 0
        while (segment < segmentCount - 1 && rest > lengths[segment]) { rest -= lengths[segment]; segment += 1 }
        const [a, b] = [nodes[segment], nodes[segment + 1]]
        at.lerpVectors(a, b, lengths[segment] ? rest / lengths[segment] : 0)
        turnTo.setFromUnitVectors(forward, direction.subVectors(b, a).normalize())
        const tone = flow.turn && travelled > turnDistance ? flow.turn.tone : flow.tone
        const fade = clamp(Math.min(travelled, totalLength - travelled) * 4, 0, 1) * strength * (inner ? 0.72 : 1)
        const thin = 0.15 * fade
        // Raw records are loose cubes. Once they have a known form they travel as bars.
        packets.setMatrixAt(firstPacket + i, matrix.compose(at, turnTo, scale.set(thin, thin, (tone === 'raw' || tone === 'fault' ? 0.16 : 0.44) * fade)))
        packets.setColorAt(firstPacket + i, color.copy(TONES[tone]).lerp(TITANIUM, 0.25))
      }
    }
    packets.instanceMatrix.needsUpdate = true
    if (packets.instanceColor) packets.instanceColor.needsUpdate = true
  }

  /* ---------- State ---------- */
  let view: View = OVERVIEW
  let pose: Pose = OVERVIEW_POSE
  let from: Pose = OVERVIEW_POSE
  let goal: Pose = OVERVIEW_POSE
  let progress = 1
  const pointer = { x: 0, y: 0, easedX: 0, easedY: 0 }
  const turn = { yaw: 0, pitch: 0, easedYaw: 0, easedPitch: 0 }
  let rect = measure()
  let running = false
  let frame = 0
  let last = 0
  let clock = 0
  let pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
  let slowFrames = 0
  let painted = false
  let disposed = false

  const placeCamera = () => {
    const { up, toward } = viewBasis(pose.yaw, pose.pitch)
    camera.up.set(...up)
    camera.position.set(...pose.target).addScaledVector(direction.set(...toward), 60)
    camera.lookAt(at.set(...pose.target))
    // Zoom is part of the bounds because `camera.zoom` would enlarge around the canvas and not around the stage.
    const perPixel = VIEW.size / rect.size / pose.zoom
    const [cx, cy] = [rect.x + rect.size / 2, rect.y + rect.size / 2]
    camera.left = -cx * perPixel
    camera.right = (canvas.clientWidth - cx) * perPixel
    camera.top = cy * perPixel
    camera.bottom = -(canvas.clientHeight - cy) * perPixel
    camera.updateProjectionMatrix()
  }

  let streamsDirty = true

  const update = (dt: number) => {
    for (const level of levels) {
      const state = view.domains[level.structure.id]
      const nextLift = damp(level.lift, liftFor(level.structure, view.framed), 4.5, dt)
      if (nextLift !== level.lift) { level.lift = nextLift; streamsDirty = true }
      level.presence = damp(level.presence, PRESENCE[state], 5, dt)
      level.lit = damp(level.lit, state === 'focus' ? 1 : 0, 6, dt)
      level.group.position.y = level.lift
      level.group.visible = level.presence > 0.01
      for (const material of level.materials) {
        material.uniforms.uPresence.value = level.presence
        material.uniforms.uLit.value = level.lit
        // Faded levels must not hide what is behind them.
        if (material.side === DoubleSide && material.fragmentShader === solidShader.fragmentShader) material.depthWrite = level.presence > 0.5
      }
      for (const material of level.edges) material.opacity = Math.min(1, material.userData.opacity * level.presence * (1 + level.lit * 0.9))
      let changed = false
      for (const [part, value] of level.glow) {
        const next = damp(value, view.part && state === 'focus' ? (part === view.part ? 1.3 : 0.42) : 1, 7, dt)
        if (next !== value) { level.glow.set(part, next); changed = true }
      }
      if (changed) {
        for (const { attribute, parts } of level.solids) {
          parts.forEach((part, index) => attribute.setX(index, level.glow.get(part)!))
          attribute.needsUpdate = true
        }
      }
    }
    for (const stream of streams) {
      const state = view.domains[stream.flow.from]
      const active = stream.inner
        ? state === 'focus' ? 1 : state === 'idle' ? 0.55 : 0
        : view.flows.has(stream.flow.id) ? 1 : 0.1
      const nextStrength = damp(stream.strength, active, 5, dt)
      if (nextStrength !== stream.strength) { stream.strength = nextStrength; streamsDirty = true }
    }
    if (progress < 1) progress = Math.min(1, progress + dt / MOVE_SECONDS)
    pointer.easedX = damp(pointer.easedX, pointer.x, 3, dt)
    pointer.easedY = damp(pointer.easedY, pointer.y, 3, dt)
    turn.easedYaw = damp(turn.easedYaw, turn.yaw, 9, dt)
    turn.easedPitch = damp(turn.easedPitch, turn.pitch, 9, dt)
    pointerUniform.value[0] = pointer.easedX
    pointerUniform.value[1] = pointer.easedY
    const base = blendPose(from, goal, progress)
    pose = {
      ...base,
      yaw: base.yaw - pointer.easedX * 0.055 + turn.easedYaw,
      pitch: base.pitch + pointer.easedY * 0.03 + turn.easedPitch,
    }
    placeCamera()
    if (streamsDirty) { layStreams(); streamsDirty = false }
    movePackets(clock)
  }

  const locate = (point: Vec3, structure: Structure): readonly [number, number] => {
    const [x, y] = onViewPlane([point[0], point[1] + levelOf.get(structure.id)!.lift, point[2]], pose)
    const perUnit = (rect.size / VIEW.size) * pose.zoom
    return [rect.size / 2 + x * perUnit, rect.size / 2 - y * perUnit]
  }
  const draw = () => { renderer.render(scene, camera); onFrame(locate) }

  const resize = (shouldDraw = true) => {
    if (!canvas.clientWidth) return
    rect = measure()
    renderer.setPixelRatio(Math.min(pixelRatio, Math.sqrt(MAX_PIXELS / (canvas.clientWidth * canvas.clientHeight))))
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
    placeCamera()
    if (shouldDraw) draw()
  }

  const tick = (now: number) => {
    if (!running || disposed) return
    frame = window.requestAnimationFrame(tick)
    const elapsed = now - last
    const moving = progress < 1 || pointer.easedX !== pointer.x || pointer.easedY !== pointer.y || turn.easedYaw !== turn.yaw
    if (elapsed < (moving ? INTERVAL.moving : INTERVAL.flowing) - 4) return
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
    draw()
    if (!painted) { painted = true; onFirstFrame() }
  }

  /** A stopped scene still answers: it shows the new state in one frame. */
  const settle = () => { if (!running && painted && !disposed) { progress = 1; update(10); draw() } }

  function setRunning(next: boolean) {
    if (next && canvas.dataset.degraded === 'true') return
    if (next === running) return
    running = next
    window.cancelAnimationFrame(frame)
    if (next) { last = performance.now(); frame = window.requestAnimationFrame(tick) } else settle()
  }

  resize(false)
  update(0)

  return {
    setView(next) {
      const target = poseFor(next.framed, next.part)
      if (next.framed !== view.framed || next.part !== view.part) {
        from = blendPose(from, goal, progress)
        goal = target
        progress = 0
        turn.yaw = 0
        turn.pitch = 0
      }
      view = next
      settle()
    },
    setPointer(x, y) { pointer.x = x; pointer.y = y },
    orbit(x, y) {
      turn.yaw = clamp(turn.yaw - x * 0.006, -ORBIT.yaw, ORBIT.yaw)
      turn.pitch = clamp(turn.pitch + y * 0.004, -ORBIT.down, ORBIT.up)
      settle()
    },
    pick(x, y) {
      const perUnit = (rect.size / VIEW.size) * pose.zoom
      return pick((x - rect.x - rect.size / 2) / perUnit, (rect.y + rect.size / 2 - y) / perUnit, pose, view.framed)
    },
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
      for (const geometry of [...unit.values(), unitBox, patch]) geometry.dispose()
      renderer.dispose()
    },
  }
}
