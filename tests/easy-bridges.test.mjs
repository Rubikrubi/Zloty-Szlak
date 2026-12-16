import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Simulation } from '../src/sim.js'
import { levels } from '../src/levels.js'

const dt = 1 / 120
const bridges = []
for (const [index, level] of levels.entries()) {
  const floors = level.objects
    .filter((o) => ['ground', 'platform', 'moving', 'crumble'].includes(o.type))
    .sort((a, b) => a.x - b.x)
  for (const [i, left] of floors.entries()) {
    const right = floors[i + 1]
    if (left.type === 'crumble' && right?.type === 'crumble') {
      bridges.push({ number: index + 1, level, left, right })
    }
  }
}
const uphill = bridges.find((b) => b.number === 30 && b.left.x === 22266 && b.right.x === 22779)

// Keep the campaign geometry and collapse delays, isolating the jump from enemies and other platforms.
function onBridge({ level, left, right }, difficulty = 'easy') {
  const start = { type: 'start', x: left.x + left.w / 2, y: left.y }
  const sim = new Simulation({ ...level, objects: [start, left, right] }, undefined, difficulty)
  sim.step(dt) // First contact starts the collapse timer.
  assert.equal(sim.player.floor, sim.floors[0])
  return sim
}

function land(sim, input) {
  for (let frame = 0; frame < 240 && !sim.player.grounded && !sim.player.dead; frame++) {
    sim.step(dt, input)
  }
  return sim.player.floor?.x
}

function jumpRight(sim, run = false, hold = false) {
  sim.step(dt, { right: true, run, jump: true })
  assert.ok(sim.player.vy < 0)
  return land(sim, { right: true, run, jump: hold })
}

test('Łatwy – krótki skok z miejsca ze środka deski wystarcza na wszystkich 45 parach w kampanii', () => {
  assert.equal(bridges.length, 45)
  const misses = bridges
    .filter((bridge) => jumpRight(onBridge(bridge)) !== bridge.right.x)
    .map(({ number, left, right }) => `Poziom ${number}, x=${left.x} → ${right.x}`)
  assert.deepEqual(misses, [])
})

for (const edge of [false, true]) {
  for (const run of [false, true]) {
    for (const hold of [false, true]) {
      const position = edge ? 'przy krawędzi' : 'ze środka'
      test(`Łatwy – poziom 30, ${hold ? 'pełny' : 'krótki'} skok ${position} ${run ? 'z biegiem' : 'bez biegu'}`, () => {
        const sim = onBridge(uphill)
        if (edge) {
          const launch = uphill.left.x + uphill.left.w - 24
          for (let n = 0; n < 120 && sim.player.x < launch; n++) sim.step(dt, { right: true, run })
          assert.ok(sim.player.x >= launch)
          assert.equal(sim.player.floor, sim.floors[0])
        }
        assert.equal(jumpRight(sim, run, hold), uphill.right.x)
      })
    }
  }
}

test('Łatwy – można nacisnąć kierunek chwilę po krótkim skoku', () => {
  const sim = onBridge(uphill)
  sim.step(dt, { jump: true })
  for (let n = 0; n < 9; n++) sim.step(dt)
  assert.equal(land(sim, { right: true }), uphill.right.x)
})

test('Łatwy – można odbić się tuż po zapadnięciu się deski', () => {
  const sim = onBridge(uphill)
  for (let n = 0; n < 240 && sim.player.grounded; n++) sim.step(dt)
  assert.ok(sim.floors[0].gone)
  for (let n = 0; n < 15; n++) sim.step(dt)
  assert.equal(jumpRight(sim), uphill.right.x)
})

test('Łatwy – można też przeskoczyć w lewo na wyższą deskę', () => {
  const downhill = bridges.find((b) => b.number === 30 && b.left.x === 11643)
  const sim = onBridge({ ...downhill, left: downhill.right, right: downhill.left })
  sim.step(dt, { left: true, jump: true })
  assert.equal(land(sim, { left: true }), downhill.left.x)
})

test('Łatwy – zwykły pomost między dwiema kruchymi deskami wyłącza pomoc w skoku', () => {
  const between = { type: 'platform', x: uphill.left.x + uphill.left.w + 45, y: uphill.left.y, w: 80, h: 24 }
  const start = { type: 'start', x: uphill.left.x + uphill.left.w / 2, y: uphill.left.y }
  const sim = new Simulation({ ...uphill.level, objects: [start, uphill.left, between, uphill.right] }, undefined, 'easy')
  assert.equal(jumpRight(sim), uphill.left.x)
})

test('Łatwy – po wybiciu do przodu można zawrócić w powietrzu', () => {
  const sim = onBridge(uphill)
  for (let n = 0; n < 8; n++) sim.step(dt, { right: true, jump: true })
  assert.ok(sim.player.vx > 0)
  for (let n = 0; n < 54; n++) sim.step(dt, { left: true, jump: true })
  assert.ok(!sim.player.grounded && !sim.player.dead)
  assert.ok(sim.player.vx < 0)
})

test('Łatwy – pionowy skok z kruchej deski nie przesuwa postaci na bok', () => {
  const sim = onBridge(uphill)
  const x = sim.player.x
  for (let n = 0; n < 60; n++) {
    sim.step(dt, { jump: true })
    assert.equal(sim.player.x, x)
  }
  assert.ok(sim.player.y < uphill.left.y)
})

test('Łatwy – deska na poziomie 30 wytrzymuje półtorej sekundy, potem się łamie', () => {
  const sim = onBridge(uphill)
  for (let n = 0; n < 179; n++) {
    sim.step(dt)
    assert.equal(sim.player.floor, sim.floors[0])
  }
  for (let n = 0; n < 2; n++) sim.step(dt)
  assert.ok(sim.floors[0].gone)
})

for (const difficulty of ['normal', 'hard']) {
  test(`${difficulty} – skok z kruchej deski ma taki sam tor jak ze zwykłej platformy`, () => {
    const bridge = onBridge(uphill, difficulty)
    const regular = onBridge({ ...uphill, left: { ...uphill.left, type: 'platform' } }, difficulty)
    for (let n = 0; n < 90; n++) {
      const input = { right: true, jump: true }
      bridge.step(dt, input)
      regular.step(dt, input)
      assert.equal(bridge.player.x, regular.player.x)
      assert.equal(bridge.player.y, regular.player.y)
    }
    assert.ok(bridge.floors[0].gone)
  })
}
