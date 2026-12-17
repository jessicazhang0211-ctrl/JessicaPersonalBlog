import { Box, MouseJoint, Polygon, ShapeCast, ShapeCastInput, ShapeCastOutput, Vec2, World } from 'planck'

// The starting layout uses the centre x and the bottom y above the pencil line.
export const projects = [
  // shape, colour, width, height, x, y, decoration
  ['roof', 'red', 158, 106, 0, 493, 'flag'],
  ['box', 'yellow', 136, 114, 0, 379, 'sun'],
  ['roof', 'blue', 154, 101, -218, 313, 'rays'],
  ['bar', 'green', 266, 73, 0, 306, 'stars'],
  ['dome', 'pink', 156, 94, 218, 323, 'rays'],
  ['box', 'pink', 138, 122, -218, 191, 'flower'],
  ['box', 'blue', 99, 115, -75, 191, 'waves'],
  ['box', 'red', 99, 115, 75, 191, 'dots'],
  ['box', 'yellow', 142, 132, 218, 191, 'planet'],
  ['bar', 'yellow', 305, 70, -158, 121, 'stripes'],
  ['bar', 'blue', 305, 70, 158, 121, 'waves'],
  ['dome', 'green', 147, 91, -351, 0, 'rays'],
  ['arch', 'red', 222, 121, -158, 0, 'dots'],
  ['arch', 'green', 222, 121, 158, 0, 'dots'],
  ['roof', 'yellow', 147, 100, 351, 0, 'rays'],
].map(([shape, color, w, h, x, y, motif], index) => {
  const id = String(index + 1).padStart(2, '0')
  return { id, shape, color, w, h, x, y, motif, href: `#/projects/${id}` }
})

const unit = 100 // drawing units per metre
export const timeStep = 1 / 120
export const tapsToFall = 4
const clamp = (value, limit) => Math.max(-limit, Math.min(value, limit))

// Same wood and depth for all pieces. Planck integrates mass, centre of mass
// and rotational inertia over the solid parts of each silhouette.
const woodDensity = 450 // kg/m³
const thickness = 0.016 // m
const wallLayer = 1
const blockLayer = 2
const freeDamping = { angularDamping: 0.65, linearDamping: 0.15 }
const material = {
  density: woodDensity * thickness, friction: 0.58, restitution: 0.12,
  filterCategoryBits: blockLayer,
}

// Stand the long beams on end in portrait. This gives the side towers
// room to tip over when there is little free floor to slide across.
const portraitProjects = projects.map(p => {
  switch (p.id) {
    case '10': return { ...p, x: -220, y: 0, vertical: true }
    case '11': return { ...p, x: 220, y: 0, vertical: true }
    case '13': return { ...p, x: 0, y: 0 }
    case '14': return { ...p, x: 0, y: 121 }
    case '12': case '15': return p
    case '03': case '05': case '06': case '09':
      return { ...p, x: Math.sign(p.x) * 220, y: p.y + 114 }
    default: return { ...p, y: p.y + 51 }
  }
})

export function isPortrait({ w, h }) {
  return h > w * 0.78
}

function addShape(body, { w, h, shape }) {
  // Allow for the contact skin around a Planck polygon.
  const x = (w / 2 - 0.8) / unit
  const y = (h / 2 - 0.8) / unit
  const attach = part => body.createFixture(part, material)
  if (shape === 'roof') {
    attach(new Polygon([Vec2(-x, -y), Vec2(x, -y), Vec2(0, y)]))
  } else if (shape === 'dome') {
    attach(new Polygon(Array.from({ length: 11 }, (_, i) => {
      const a = i * Math.PI / 10
      return Vec2(x * Math.cos(a), y * (2 * Math.sin(a) - 1))
    })))
  } else if (shape === 'arch') {
    // A lintel and two tapered legs leave the archway open.
    attach(new Box(x, y / 2, Vec2(0, y / 2)))
    for (const side of [-1, 1]) {
      attach(new Polygon([
        Vec2(side * x, -y), Vec2(side * 0.49, -y), Vec2(side * 0.49, -0.36),
        Vec2(side * 0.34, -0.1), Vec2(side * 0.13, 0), Vec2(side * x, 0),
      ]))
    }
  } else {
    attach(new Box(x, y))
  }
}

export function createPlayground(bounds, pieces = isPortrait(bounds) ? portraitProjects : projects) {
  const world = new World(Vec2(0, -21))
  const floor = world.createBody()
  floor.createFixture(new Box(100, 1, Vec2(0, -1)), { friction: 0.62 })
  const left = world.createBody()
  const right = world.createBody()
  const ceiling = world.createBody()
  left.createFixture(new Box(1, 100))
  right.createFixture(new Box(1, 100))
  ceiling.createFixture(new Box(100, 1))
  function resize({ w, h }) {
    bounds = { w, h }
    left.setPosition(Vec2(-w / (2 * unit) - 1, 0))
    right.setPosition(Vec2(w / (2 * unit) + 1, 0))
    ceiling.setPosition(Vec2(0, h / unit + 1))
  }
  resize(bounds)

  const blocks = pieces.map(p => {
    const body = world.createDynamicBody({
      position: Vec2(p.x / unit, (p.y + (p.vertical ? p.w : p.h) / 2) / unit),
      angle: p.vertical ? Math.PI / 2 : 0,
      ...freeDamping, bullet: true,
    })
    addShape(body, p)
    return { ...p, body }
  })
  let grip, shake
  let slipTime = 0
  world.on('pre-solve', contact => {
    if (slipTime > 0) contact.setFriction(0.09)
    else contact.resetFriction()
  })

  // Remember the exact spot on the piece, even if it rotates between
  // pointer-down and crossing the drag threshold.
  function pickPoint({ body }, x, y) {
    return body.getLocalPoint(Vec2(x / unit, y / unit))
  }

  function grab({ body }, localPoint = body.getLocalCenter()) {
    shake = null
    // Lift it out of the stack while keeping the boundary collisions active.
    for (let f = body.getFixtureList(); f; f = f.getNext()) f.setFilterMaskBits(wallLayer)
    // Dampen the pendulum without prescribing an angle. Gravity turns the
    // centre of mass underneath the grip, including for asymmetric shapes.
    body.setAngularDamping(11)
    body.setLinearDamping(1.6)
    grip = world.createJoint(new MouseJoint({
      bodyA: floor, bodyB: body, collideConnected: true, target: body.getWorldPoint(localPoint),
      maxForce: 420 * body.getMass(), frequencyHz: 14, dampingRatio: 0.95,
    }))
    body.setAwake(true)
  }

  function drag(x, y) {
    // Only limit the pointer. The walls constrain the rotated silhouette.
    grip.setTarget(Vec2(clamp(x, bounds.w / 2) / unit, Math.min(bounds.h, Math.max(0, y)) / unit))
  }

  function release() {
    if (!grip) return
    const body = grip.getBodyB()
    const held = blocks.find(b => b.body === body)
    const { dx, drop } = projectDrop(blocks, held, bounds)
    if (drop < 0 || dx !== 0) {
      const { x, y } = body.getPosition()
      body.setPosition(Vec2(x + dx / unit, y - Math.min(drop, 0) / unit))
    }
    for (let f = body.getFixtureList(); f; f = f.getNext()) f.setFilterMaskBits(wallLayer | blockLayer)
    world.destroyJoint(grip)
    grip = null
    body.setAngularDamping(freeDamping.angularDamping)
    body.setLinearDamping(freeDamping.linearDamping)
    const v = body.getLinearVelocity()
    body.setLinearVelocity(Vec2(clamp(v.x, 1.6), clamp(v.y, 1.6)))
    body.setAngularVelocity(clamp(body.getAngularVelocity(), 1.6))
  }

  function tap() {
    if (grip || slipTime > 0 || shake?.count === tapsToFall) return
    shake = { count: (shake?.count ?? 0) + 1, age: 0 }
    return shake.count
  }

  function rock() {
    const { age, count } = shake
    const collapse = count === tapsToFall
    const t = age / 0.6
    if (t < 1) {
      const wave = Math.sin(4 * Math.PI * t) * Math.sin(Math.PI * t)
      for (const { body, h } of blocks) {
        const centre = body.getWorldCenter()
        const acceleration = wave * (collapse ? 42 : 13 + count * 3)
        body.applyForce(Vec2(body.getMass() * acceleration, 0), Vec2(centre.x, centre.y + h * 0.35 / unit))
      }
    } else if (collapse) {
      // Briefly break static friction. The sideways impulse varies with
      // height so even an off-centre stack shears between adjacent layers.
      // Gravity and contacts alone determine vertical motion and landing.
      slipTime = 0.32
      for (const { body } of blocks) {
        const centre = body.getWorldCenter()
        const direction = Math.tanh(centre.x * 2)
        const speed = direction * 2 + Math.sin(centre.y * 2.35) * 5.5
        body.applyLinearImpulse(Vec2(body.getMass() * speed, 0), centre)
      }
      shake = null
      return
    }
    shake.age += timeStep
    if (shake.age > 0.9) shake = null
  }

  function step() {
    if (slipTime > 0) slipTime -= timeStep
    if (shake) rock()
    world.step(timeStep, 12, 6)
    return Boolean(shake || slipTime > 0 || blocks.some(({ body }) => body.isAwake()))
  }

  return { blocks, pickPoint, grab, drag, release, resize, tap, step, get rocking() { return Boolean(shake) } }
}

// The SVG rotates about its box centre, which need not be its centre of mass.
export function position({ body }) {
  const { x, y } = body.getPosition()
  return { x: x * unit, y: y * unit, angle: -body.getAngle() * 180 / Math.PI }
}

// A vertical sweep marks first contact only. The piece may still tip or roll.
export function projectDrop(blocks, held, bounds) {
  const { body } = held
  const input = new ShapeCastInput()
  const output = new ShapeCastOutput()
  const lift = bounds.h / unit + 2
  const reach = lift + body.getPosition().y + 2
  input.translationB.set(0, -reach)
  input.transformB.set(body.getTransform())
  input.transformB.p.y += lift
  let bottom = Infinity, top = -Infinity, left = Infinity, right = -Infinity
  for (let part = body.getFixtureList(); part; part = part.getNext()) {
    input.proxyB.set(part.getShape(), 0)
    for (let i = 0; i < input.proxyB.getVertexCount(); i++) {
      const { x, y } = body.getWorldPoint(input.proxyB.getVertex(i))
      bottom = Math.min(bottom, y)
      top = Math.max(top, y)
      left = Math.min(left, x)
      right = Math.max(right, x)
    }
  }

  // When a stack fills the available height, show the nearest clear side
  // in the preview rather than wedging a new body through the ceiling.
  const halfWidth = bounds.w / (2 * unit)
  for (let i = 0; i < 2 * bounds.w / 16; i++) {
    const dx = Math.ceil(i / 2) * (i % 2 ? -16 : 16)
    if (dx && (left + dx / unit < -halfWidth || right + dx / unit > halfWidth)) continue
    input.transformB.p.x = body.getPosition().x + dx / unit
    let distance = bottom
    for (let part = body.getFixtureList(); part; part = part.getNext()) {
      input.proxyB.set(part.getShape(), 0)
      for (const other of blocks) {
        if (other === held) continue
        input.transformA.set(other.body.getTransform())
        for (let f = other.body.getFixtureList(); f; f = f.getNext()) {
          input.proxyA.set(f.getShape(), 0)
          if (ShapeCast(output, input)) distance = Math.min(distance, reach * output.lambda - lift)
        }
      }
    }
    if (top - distance <= bounds.h / unit) return { dx, drop: distance * unit }
  }
  return { dx: 0, drop: 0 }
}
