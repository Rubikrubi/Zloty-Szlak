import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Simulation, SHOP, readSkills } from '../src/sim.js'

const dt = 1 / 120
const tile = (type, x, y = 560, w, h) => ({ type, x, y, w, h })
const ground = tile('ground', 0, 560, 1600, 160)
const shop = tile('shop', 100)
const flag = tile('checkpoint', 100)
const price = (type) => SHOP.find((o) => o.type === type).price
const play = (s, n, input = {}) => {
  for (let k = 0; k < n; k++) s.step(dt, input)
}
function scene(objects, skills = {}, difficulty = 'normal') {
  const events = []
  const s = new Simulation(
    { width: 1600, height: 800, objects: [tile('start', 100), ...objects] },
    (name, data) => events.push({ name, ...data }), difficulty, skills,
  )
  s.events = events
  play(s, 1)
  return s
}

const cellar = [
  tile('stone', 0, 560, 200, 46), tile('ladder', 72, 560, 56, 160),
  tile('platform', 0, 560, 200, 18), tile('ground', 200, 560, 480, 46),
  tile('cave', 0, 606, 680, 114), tile('ground', 0, 720, 680, 80),
  flag, tile('chest', 280, 720), tile('coin', 140, 682),
]

test('Skała blokuje zejście, promień widzenia i pociski, a po rozbiciu otwiera drogę', () => {
  const s = scene([ground, tile('stone', 260, 240, 56, 320), tile('cave', 316, 240, 320, 320)])
  play(s, 90, { right: true, shoot: true })
  assert.equal(s.player.x, 238)
  assert.ok(!s.stones[0].gone && !s.caves[0].revealed)
  assert.ok(!s.clearPath(220, 520, 460, 520))
  play(s, 1, { throw: true })
  play(s, 50)
  assert.ok(s.projectiles.some((b) => b.type === 'bomb' && b.stuck))
  play(s, 95)
  assert.ok(s.stones[0].gone && s.caves[0].revealed)
  assert.ok(s.clearPath(220, 520, 460, 520))
  play(s, 75, { right: true })
  assert.ok(s.player.x > 340 && s.underground)
  assert.equal(s.events.filter((e) => e.name === 'shatter').length, 1)
})

test('Zamkniętego włazu nie można ominąć drabiną ani zeskokiem. Dynamit odkrywa skarb i pozwala wrócić', () => {
  const s = scene(cellar)
  play(s, 25, { down: true })
  assert.equal(s.player.y, 560)
  assert.ok(!s.player.climbing)
  play(s, 80, { down: true, jump: true })
  assert.ok(s.player.y <= 560)
  play(s, 50)
  assert.equal(s.player.floor.type, 'stone')
  play(s, 1, { down: true, throw: true })
  assert.equal(s.player.dynamite, 2)
  play(s, 145)
  assert.equal(s.player.floor.type, 'platform')
  assert.ok(s.caves[0].revealed)
  play(s, 100, { down: true })
  assert.equal(s.player.y, 720)
  play(s, 72, { right: true })
  assert.equal(s.player.treasures, 1)
  assert.equal(s.player.coins, 6)
  play(s, 72, { left: true })
  play(s, 106, { up: true })
  assert.equal(s.player.y, 560)
  assert.equal(s.player.floor.type, 'platform')
  const copy = scene(cellar)
  assert.ok(copy.restoreFlag(JSON.parse(JSON.stringify(s.checkpoint()))))
  assert.ok(copy.caves[0].revealed && copy.stones[0].gone)
  assert.ok(!copy.solids.includes(copy.stones[0]) && !copy.floors.includes(copy.stones[0]))
  play(copy, 100, { down: true })
  play(copy, 78, { right: true })
  assert.equal(copy.player.treasures, 1)
  assert.equal(copy.player.coins, 6)
})

test('Ulepszenia wymagają sklepu i odpowiedniej liczby monet, każde można kupić tylko raz', () => {
  const away = scene([ground])
  away.player.coins = 200
  assert.equal(away.buy('jump'), false)
  const s = scene([ground, shop, flag])
  for (const o of SHOP.filter((o) => o.skill)) {
    s.player.coins = o.price - 1
    assert.equal(s.buy(o.type), false)
    s.player.coins = o.price * 2
    assert.ok(s.buy(o.type))
    assert.ok(s.skills[o.type])
    assert.equal(s.buy(o.type), false)
    assert.equal(s.player.coins, o.price)
  }
  const resumed = scene([ground, shop, flag])
  assert.ok(resumed.restoreFlag(s.checkpoint()))
  assert.deepEqual(resumed.skills, { jump: true, powder: true, frost: true, magnet: true })
  assert.deepEqual(readSkills({ jump: 'true', extra: true, ammo: true, frost: true }), { frost: true })
  const legacy = s.checkpoint()
  delete legacy.skills
  delete legacy.revealed
  assert.ok(scene([ground, shop, flag]).restoreFlag(legacy))
})

test('Wyższy skok dodaje 30% wysokości i nadal pozwala wykonać krótki skok', () => {
  function height(skill, hold) {
    const s = scene([ground, shop])
    if (skill) {
      s.player.coins = price('jump')
      assert.ok(s.buy('jump'))
    }
    let min = s.player.y
    for (let n = 0; n < 135; n++) {
      s.step(dt, { jump: n === 0 || hold })
      min = Math.min(min, s.player.y)
    }
    return 560 - min
  }
  const ratio = height(true, true) / height(false, true)
  assert.ok(Math.abs(ratio - 1.3) < 0.01)
  assert.ok(height(true, false) < 60)
})

test('Mroźny dotyk przywraca zapadnięty pomost i trwale go wzmacnia', () => {
  const items = [tile('crumble', 0, 560, 300, 28), shop]
  const s = scene(items)
  play(s, 104)
  assert.ok(s.floors[0].gone)
  s.player.coins = price('frost')
  assert.ok(s.buy('frost'))
  assert.ok(s.floors[0].frozen && !s.floors[0].gone)
  s.respawn()
  play(s, 720)
  assert.equal(s.player.floor.type, 'crumble')
  assert.equal(s.player.floor.timer, 0)
  assert.ok(!scene(items).floors[0].frozen)
})

test('Mocniejszy proch działa na dynamit gracza, bez wzmacniania pułapek', () => {
  const items = [ground, tile('stone', 280, 370, 60, 190), tile('boss', 220)]
  for (const [powder, trap] of [[false, false], [true, false], [true, true]]) {
    const s = scene(items, { powder })
    s.explode(100, 510, trap)
    assert.equal(s.stones[0].gone, powder && !trap)
    assert.equal(s.enemies[0].hp, s.enemies[0].maxHp - (powder && !trap ? 6 : 4))
  }
})

test('Magnes przyciąga tylko monety i nie wyciąga nagród przez skały ani z zamkniętych komnat', () => {
  const items = [ground, tile('coin', 245, 535), tile('gem', 242, 535)]
  for (const obstacle of [null, tile('stone', 190, 400, 40, 160), tile('cave', 200, 400, 180, 160)]) {
    const s = scene(obstacle ? [...items, obstacle] : items, { magnet: true })
    play(s, 100)
    assert.equal(s.player.coins, obstacle ? 0 : 1)
    assert.equal(s.player.treasures, 0)
  }
})

test('Skarbiec pod prerią – w przykładzie można zdobyć pięć skarbów, kupić skok i dojść do mety', async () => {
  const example = JSON.parse(await readFile(new URL('../przyklady/ukryta-komnata.json', import.meta.url), 'utf8'))
  const s = new Simulation(example)
  const p = s.player
  const walk = (x) => {
    const right = x > p.x
    for (let frame = 0; frame < 600 && (x - p.x) * (right ? 1 : -1) > 11 && !s.finished; frame++) {
      s.step(dt, { right, left: !right })
    }
    play(s, 15)
    assert.ok(s.finished || Math.abs(p.x - x) < 6, 'Gracz nie dotarł do ' + x)
  }
  const open = () => {
    s.step(dt, { down: true, throw: true })
    play(s, 145)
  }
  walk(760)
  open()
  play(s, 155, { down: true })
  walk(560)
  walk(1000)
  open()
  walk(1470)
  walk(760)
  play(s, 155, { up: true })
  assert.equal(p.treasures, 4)
  walk(1840)
  assert.ok(s.buy('jump'))
  walk(2090)
  play(s, 130, { jump: true })
  assert.equal(p.treasures, 5)
  walk(2340)
  assert.ok(s.finished && !s.deaths)
})
