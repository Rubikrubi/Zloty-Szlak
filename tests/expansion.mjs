// Migration and play through the user interface. The old save belongs to the test profile.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { levels } from '../src/levels.js'
import { traverse } from './sim-route.mjs'
const browser = await chromium.launch({ channel: 'chrome' })
const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
p.setDefaultTimeout(9000)
const errors = []
p.on('pageerror', (e) => {
  console.error(e)
  errors.push(e.message)
})
const click = (k) =>
  p
    .locator('[data-act="' + k + '"]')
    .first()
    .click()
const check = (screen) => p.locator('#frame[data-screen="' + screen + '"]').waitFor()
const active = async (k) => assert.equal(await p.locator('[data-act="' + k + '"]').getAttribute('aria-pressed'), 'true')
async function inspectPanel(name) {
  await p.mouse.move(2, 2)
  await p.waitForTimeout(330)
  const bounds = await p.locator('.panel').evaluate((panel) => {
    const rect = panel.getBoundingClientRect()
    return [
      rect.top,
      innerHeight - rect.bottom,
      rect.bottom - Math.max(...Array.from(panel.querySelectorAll('button'), (b) => b.getBoundingClientRect().bottom)),
    ]
  })
  console.log(name, bounds)
  assert.ok(
    bounds.every((n) => n > 5),
    name + ' has a clipped button',
  )
  await p.screenshot({ path: join(tmpdir(), 'szlak-' + name + '.png') })
}
try {
  await p.goto('http://127.0.0.1:5173/')
  await check('menu')
  const old = {
    hero: 'cowgirl',
    unlocked: 6,
    results: Array.from({ length: 6 }, (_, i) => ({ stars: 2, time: 120 + i, treasures: 7 })),
    options: { music: 20 },
  }
  const reload = async (save) => {
    if (save) await p.evaluate((s) => localStorage.setItem('zloty-szlak.progress.1', JSON.stringify(s)), save)
    await p.reload()
    await check('menu')
  }
  await reload({ ...old, results: old.results.slice(0, 5) })
  assert.equal(await p.evaluate(() => trail.save.unlocked), 6)
  await reload(old)
  assert.deepEqual(
    await p.evaluate(() => [
      trail.save.unlocked,
      trail.save.options.difficulty,
      trail.save.options.music,
      trail.save.results,
    ]),
    [7, 'normal', 20, old.results],
  )
  await click('levels')
  await active('chapter-1')
  await inspectPanel('atlas')
  assert.equal(await p.locator('.level:enabled').count(), 1)
  await p.keyboard.press('PageDown')
  await active('chapter-2')
  assert.equal(await p.locator('.level:enabled').count(), 0)
  await p.keyboard.press('PageUp')
  await click('level-6')
  await check('heroes')
  await active('mode-normal')
  await click('mode-easy')
  await inspectPanel('heroes')
  await click('cowgirl')
  await check('play')
  const stats = () =>
    p.evaluate(() => [
      trail.index,
      trail.sim.difficulty,
      trail.sim.player.maxHp,
      trail.sim.player.ammo,
      trail.sim.player.dynamite,
    ])
  assert.deepEqual(await stats(), [6, 'easy', 6, 42, 5])
  await click('pause')
  await click('settings')
  await active('mode-easy')
  await click('mode-hard')
  await inspectPanel('settings')
  await click('back')
  assert.deepEqual(await stats(), [6, 'easy', 6, 42, 5])
  await click('restart')
  assert.deepEqual(await stats(), [6, 'hard', 4, 24, 2])
  await reload()
  await click('play')
  await active('mode-hard')
  await click('mode-normal')
  await click('cowboy')
  await check('play')
  const flight = await p.evaluate(() => {
    const a = window.trail
    a.game.loop.sleep()
    const sim = a.sim
    let raised = false
    for (let i = 0; i < 720; i++) {
      sim.step(1 / 120, { right: sim.player.x < 522 })
      a.stage.follow(1 / 120)
      if (sim.enemies.some((e) => e.type === 'scout' && e.windup > 0)) raised = true
      const prop = sim.projectiles.find((e) => e.type === 'hatchet' && e.age > 0.31)
      if (prop) {
        a.events.emit('render')
        return [raised, prop.x, prop.y, sim.player.x, sim.player.y]
      }
    }
  })
  console.log('Throw', flight)
  assert.ok(flight?.[0] && flight[1] > flight[3] && flight[2] < flight[4] - 85)
  await p.mouse.move(0, 0)
  await p.screenshot({ path: 'screenshots/13-tropiciel.png' })
  // Follow normal controls until the character lands on the first moving deck.
  await click('pause')
  await click('restart')
  const approach = []
  let arrived = false
  traverse(levels[6], {
    onStep: (s, keys) => {
      if (s.player.floor?.type === 'moving') arrived = true
      if (!arrived) approach.push(keys)
    },
  })
  assert.ok(arrived)
  const onDeck = await p.evaluate((keys) => {
    const a = window.trail
    for (const step of keys) {
      a.sim.step(1 / 120, step)
      a.stage.follow(1 / 120)
    }
    a.events.emit('render')
    return a.sim.player.floor?.type
  }, approach)
  assert.equal(onDeck, 'moving')
  await p.mouse.move(0, 0)
  await p.screenshot({ path: 'screenshots/14-ruchomy-pomost.png' })
  // A v1.0 flag contains no difficulty field. It must still restore inventory and position.
  let oldFlag
  traverse(levels[1], {
    onStep: (s) => {
      if (!oldFlag && s.spawn.type === 'checkpoint') oldFlag = s.checkpoint()
    },
  })
  delete oldFlag.difficulty
  await reload({ ...old, flag: { index: 1, ...oldFlag } })
  await click('play')
  await click('mode-hard')
  await click('cowgirl')
  assert.deepEqual(
    await p.evaluate(() => [
      trail.index,
      trail.sim.spawn.x,
      trail.sim.player.coins,
      trail.sim.player.maxHp,
      trail.sim.player.ammo,
    ]),
    [1, oldFlag.x, oldFlag.coins, 4, oldFlag.ammo],
  )
  await click('pause')
  await click('leave')
  await click('editor')
  await p.locator('.ew-world').waitFor()
  const sky = p.locator('[data-field=background]')
  assert.equal(await sky.locator('option').count(), 30)
  await sky.selectOption('29')
  await p.locator('[data-kind=scout]').click()
  await p.locator('.ew-world').click({ position: { x: 650, y: 315 } })
  await p.keyboard.press('Escape')
  const draft = await p.evaluate(() => JSON.parse(localStorage.getItem('szlak.editor.v1.draft')).level)
  assert.equal(draft.objects.at(-1).type, 'scout')
  assert.equal(draft.background, 29)
  await p.locator('.ew [data-action=test]').first().click()
  await check('play')
  assert.deepEqual(
    await p.evaluate(() => [trail.sim.difficulty, trail.sim.level.background, trail.sim.enemies.at(-1).type]),
    ['hard', 29, 'scout'],
  )
  await click('leave')
  await p.locator('.ew-world').waitFor()
  assert.deepEqual(errors, [])
  console.log('Legacy results & flag, tabs, all three modes, live throw, new scenery and scout in editor OK')
} finally {
  await browser.close()
}
