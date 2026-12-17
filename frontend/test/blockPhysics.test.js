import test from 'node:test'
import assert from 'node:assert/strict'
import { createPlayground, projectDrop, position, projects, timeStep } from '../src/blockPhysics.js'

const desktop = { w: 1650, h: 690 }
const phone = { w: 1070, h: 1100 }
const cube = { ...projects[1], x: 0, y: 0 }
const beam = { ...projects[9], x: 0, y: cube.h }

function settle(simulation) {
  for (let i = 0; i < 12 / timeStep; i++) {
    if (!simulation.step()) return
  }
  assert.fail('The pile did not come to rest')
}

test('both starting castles support their own weight and have 15 distinct links', () => {
  for (const bounds of [desktop, phone]) {
    const sim = createPlayground(bounds)
    const start = sim.blocks.map(position)
    assert.equal(new Set(sim.blocks.map(b => b.href)).size, 15)
    settle(sim)
    sim.blocks.forEach((b, i) => {
      const { x, y, angle } = position(b)
      assert.ok(Math.hypot(x - start[i].x, y - start[i].y) < 3)
      assert.ok(Math.abs(angle - start[i].angle) < 1)
    })
  }
})

test('shape determines mass, centre of mass and rotational inertia', () => {
  const { blocks } = createPlayground(desktop, [cube, { ...cube, shape: 'roof' }, beam])
  const [box, triangle, bar] = blocks.map(b => b.body)
  assert.ok(Math.abs(triangle.getMass() / box.getMass() - 0.5) < 0.01)
  assert.ok(triangle.getLocalCenter().y < box.getLocalCenter().y)
  assert.ok(bar.getInertia() > box.getInertia())
  const arch = createPlayground(desktop).blocks[12].body
  for (let f = arch.getFixtureList(); f; f = f.getNext()) {
    assert.equal(f.testPoint(arch.getWorldPoint({ x: 0, y: -0.3 })), false)
  }
})

test('a centred beam stays level, and pulling its support makes it fall', () => {
  const sim = createPlayground(desktop, [cube, beam])
  const [base, top] = sim.blocks
  settle(sim)
  assert.ok(Math.abs(position(top).angle) < 1)
  sim.grab(base)
  sim.drag(-460, 230)
  for (let i = 0; i < 120; i++) sim.step()
  assert.ok(position(top).y < beam.h / 2 + 2)
  assert.ok(Math.abs(projectDrop(sim.blocks, base, desktop).drop - (230 - cube.h / 2)) < 3)
  sim.release()
  settle(sim)
  assert.ok(Math.abs(position(base).y - cube.h / 2) < 2)
})

test('a beam supported at just one corner tips to either side under gravity', () => {
  for (const sign of [-1, 1]) {
    const sim = createPlayground(desktop, [cube, { ...beam, x: sign * 205 }])
    const top = sim.blocks[1]
    const start = position(top)
    for (let i = 0; i < 12; i++) sim.step()
    const rocking = position(top)
    assert.ok(sign * rocking.angle > 1 && sign * rocking.angle < 15)
    settle(sim)
    assert.ok(sign * position(top).angle > 15)
    assert.ok(position(top).y < start.y - 40)
  }
})

test('opposite corners stay pinned and the mass swings below the pointer', () => {
  for (const sign of [-1, 1]) {
    const sim = createPlayground(desktop, [cube])
    const [block] = sim.blocks
    const anchor = sim.pickPoint(block, sign * cube.w * 0.4, cube.h * 0.9)
    sim.grab(block, anchor)
    const targetX = sign * 400
    const targetY = desktop.h - 35
    sim.drag(targetX, targetY)
    for (let i = 0; i < 4 / timeStep; i++) sim.step()
    const pin = block.body.getWorldPoint(anchor)
    const centre = block.body.getWorldCenter()
    assert.ok(Math.hypot(pin.x * 100 - targetX, pin.y * 100 - targetY) < 1)
    assert.ok(Math.abs(pin.x - centre.x) < 0.03 && pin.y - centre.y > 0.65)
    assert.ok(position(block).angle * sign < -40)
    sim.release()
    settle(sim)
    assert.ok(position(block).y < cube.w)
  }
})

test('a rotated beam can be picked up at the same local point and moved near the top edge', () => {
  const sim = createPlayground(phone, [{ ...beam, y: 0, vertical: true }])
  const [block] = sim.blocks
  const anchor = sim.pickPoint(block, -25, beam.w - 12)
  assert.ok(Math.abs(anchor.x * 100 - (beam.w / 2 - 12)) < 0.01)
  assert.ok(Math.abs(anchor.y * 100 - 25) < 0.01)
  sim.grab(block, anchor)
  sim.drag(300, phone.h - 30)
  for (let i = 0; i < 4 / timeStep; i++) sim.step()
  const pin = block.body.getWorldPoint(anchor)
  assert.ok(Math.abs(pin.y * 100 - (phone.h - 30)) < 1)
  assert.ok(Math.abs(pin.x - block.body.getWorldCenter().x) < 0.04)
})

test('four taps rock the existing tower, then collisions drive a continuous fall', () => {
  for (const bounds of [desktop, phone]) {
    const sim = createPlayground(bounds)
    const initial = sim.blocks.map(position)
    for (let i = 0; i < 4; i++) sim.tap()
    assert.deepEqual(sim.blocks.map(position), initial)
    let previous = initial
    let left = false
    let right = false
    for (let i = 0; i < 360; i++) {
      sim.step()
      const poses = sim.blocks.map(position)
      if (i < 65) {
        left ||= poses[0].x < -3
        right ||= poses[0].x > 3
        assert.ok(poses[0].y > initial[0].y - 25)
      }
      poses.forEach(({ x, y }, j) => {
        assert.ok(Math.hypot(x - previous[j].x, y - previous[j].y) < 16)
        assert.ok(Math.abs(x) < bounds.w / 2 && y > 0 && y < bounds.h)
      })
      previous = poses
    }
    assert.ok(left && right)
    settle(sim)
    assert.ok(position(sim.blocks[0]).y < initial[0].y - 100)
    assert.ok(sim.blocks.some((b, i) => Math.abs(position(b).angle - initial[i].angle) > 15))
  }
})
