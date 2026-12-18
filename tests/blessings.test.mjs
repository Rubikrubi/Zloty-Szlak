import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Simulation } from '../src/sim.js'
import { vault } from '../src/treasury.js'

const dt = 1 / 120
const step = (s, n, input = {}) => {
  for (let k = 0; k < n; k++) s.step(dt, input)
}
const item = (type, x, y = 520, w = 0, h = 0) => ({ type, x, y, w, h })
function scene(count = 3, bridge = 'platform') {
  const events = []
  const s = new Simulation({
    width: 1850, height: 720, vaultGate: { x: 1240, y: 520 },
    objects: [
      item('start', 100), item('ground', 0, 520, 360, 200), item('checkpoint', 135),
      ...Array.from({ length: count }, (_, n) => item('gem', 170 + 30 * n, 502)),
      item(bridge, 490, 520, 188, 26), item('ground', 920, 520, 930, 200), item('finish', 1500),
    ],
  }, (name) => events.push(name))
  s.events = events
  step(s, 75, { right: true })
  return s
}
function stand(s, x) {
  Object.assign(s.player, { x, y: 520, floor: null, grounded: false, vx: 0, vy: 0 })
  s.landAtSpawn()
  step(s, 1)
}
function use(s) {
  step(s, 1, { interact: true })
  step(s, 2)
}
test('Każdy diament chroni raz, także przed przepaścią. Drobne obrażenia nie zużywają ratunku', () => {
  const s = scene(), p = s.player
  assert.deepEqual([p.coins, p.gems, p.blessings], [0, 3, 3])
  s.hurt({ x: 0 })
  assert.equal(p.blessings, 3)
  step(s, 260)
  stand(s, 561)
  p.hp = 1
  s.hurt({ x: 0 })
  assert.equal(p.hp, 1)
  assert.equal(p.blessings, 2)
  assert.equal(p.x, 561)
  assert.ok(p.invuln && p.grounded)
  s.hurt({ x: 0 })
  assert.equal(p.blessings, 2)
  for (let n = 1; n >= 0; n--) {
    step(s, 65, { right: true })
    step(s, 82)
    assert.ok(p.grounded && p.floor.type === 'platform' && p.x >= 490 && p.x < 678)
    assert.deepEqual([p.hp, p.blessings, p.gems, s.deaths], [1, n, 3, 0])
  }
  s.hurt(p, true)
  assert.ok(p.dead && s.deaths === 1)
  assert.equal(s.events.filter((k) => k === 'blessing').length, 3)
})
test('Złamana platforma i kolce nie są bezpiecznym miejscem powrotu', () => {
  const s = scene(2, 'crumble')
  stand(s, 560)
  step(s, 220)
  assert.ok(s.player.grounded && s.player.floor.type === 'ground')
  assert.ok(s.player.x < 360 && s.player.hp === 1 && s.player.blessings === 1)
  s.hazards.push(item('spikes', 979, 485, 132, 35))
  stand(s, 1030)
  s.hurt(s.player, true)
  assert.ok(s.player.x < 360 && s.player.blessings === 0)
})
test('Ruchoma platforma przewozi punkt ratunku', () => {
  const s = scene(1, 'moving'), f = s.dynamic[0]
  stand(s, f.x + 82)
  const offset = s.player.x - f.x
  step(s, 45, { jump: true })
  s.hurt(s.player, true)
  assert.equal(s.player.floor, f)
  assert.ok(Math.abs(s.player.x - f.x - offset) < 1)
})
test('Brama wymaga trzech diamentów, ale zwykła meta pozostaje dostępna', () => {
  const s = scene(2)
  stand(s, 1240)
  use(s)
  assert.equal(s.inVault, false)
  assert.match(s.prompt, /2\/3/)
  stand(s, 1500)
  assert.ok(s.finished && !s.vaultOpened)
})
test('Ratunek nie zamyka bramy. Skrzynia działa raz i zachowuje stan po wznowieniu', () => {
  const s = scene()
  for (let i = 0; i < 3; i++) s.hurt(s.player, true)
  assert.equal(s.player.blessings, 0)
  stand(s, 1240)
  use(s)
  assert.ok(s.inVault)
  s.player.x = vault.chest.x
  use(s)
  use(s)
  assert.equal(s.events.filter((e) => e === 'vaultChest').length, 1)
  assert.deepEqual([s.player.coins, s.player.ammo, s.player.dynamite], [30, 48, 6])
  // The vault holds only the chest. There is no merchant inside any more.
  s.player.x = 960
  use(s)
  assert.ok(!s.atShop && !s.buy('jump'))
  const copy = scene()
  assert.ok(copy.restoreFlag(JSON.parse(JSON.stringify(s.checkpoint()))))
  assert.deepEqual([copy.player.gems, copy.player.blessings, copy.vaultOpened], [3, 0, true])
  assert.ok(!copy.skills.jump && !copy.inVault)
  stand(copy, 1240)
  use(copy)
  copy.player.x = vault.chest.x
  use(copy)
  assert.equal(copy.player.coins, 30)
  copy.player.x = vault.exit.x
  use(copy)
  assert.ok(!copy.inVault && copy.player.grounded && copy.player.x === 1240)
})
