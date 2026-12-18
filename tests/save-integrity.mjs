// Run in a disposable browser profile. No real localStorage or player data is used.
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { createServer } from 'vite'
import { levels } from '../src/levels.js'
import { Simulation } from '../src/sim.js'

const key = 'zloty-szlak.progress.1'
const server = await createServer({ server: { host: '127.0.0.1', port: 5198, watch: null, hmr: false } })
await server.listen()
const browser = await (process.argv.includes('--webkit')
  ? webkit.launch()
  : chromium.launch({ channel: 'chrome' }))
const ready = (page) => page.waitForFunction(() => window.trail?.mode === 'menu')
const score = { stars: 2, time: 87, treasures: 4 }
const sim = new Simulation(levels[1])
sim.spawn = sim.objects.find((o) => o.type === 'checkpoint')
sim.player.coins = 19
const flag = { index: 1, ...sim.checkpoint() }
const progress = { unlocked: 2, results: [score], flag, skills: { jump: true } }

async function check(name, run) {
  const context = await browser.newContext()
  const errors = []
  context.on('page', (p) =>
    p.on('pageerror', (e) => {
      if (!errors.length) errors.push(e.message)
    }),
  )
  const open = async (seed, blockPad = false) => {
    const p = await context.newPage()
    await p.addInitScript(
      ({ key, seed, blockPad }) => {
        if (seed && !localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(seed))
        if (blockPad)
          Object.defineProperty(navigator, 'getGamepads', {
            value() {
              throw new DOMException('Gamepads disabled by browser policy', 'SecurityError')
            },
          })
      },
      { key, seed, blockPad },
    )
    await p.goto(server.resolvedUrls.local[0])
    await ready(p)
    return p
  }
  try {
    await run(open)
    assert.deepEqual(errors, [])
    console.log(name, 'OK')
  } catch (e) {
    console.error(name, errors[0] || e.message)
    process.exitCode = 1
  } finally {
    await context.close()
  }
}

try {
  await check('Resume the next stage after replaying an earlier one', async (open) => {
    const page = await open(progress)
    const result = await page.evaluate((key) => {
      trail.act('levels')
      trail.act('level-0')
      trail.act('cowboy')
      trail.event('finish', {})
      trail.act('next')
      return [trail.index, trail.sim.player.coins, JSON.parse(localStorage.getItem(key)).flag?.coins]
    }, key)
    assert.deepEqual(result, [1, 19, 19])
    await page.evaluate(() => trail.act('restart'))
    assert.equal(await page.evaluate(() => trail.sim.player.coins), 0)
  })

  await check('Preserve another tab’s campaign when changing sound', async (open) => {
    const first = await open()
    const second = await open()
    await second.evaluate(() => {
      window.received = new Promise((resolve) =>
        addEventListener('storage', () => resolve(true), { once: true }),
      )
    })
    await first.evaluate(({ key, progress }) => localStorage.setItem(key, JSON.stringify(progress)), {
      key,
      progress,
    })
    await second.evaluate(() => window.received)
    await second.locator('[data-act="mute"]').click()
    const saved = await second.evaluate((key) => JSON.parse(localStorage.getItem(key)), key)
    assert.equal(saved.options.muted, true)
    assert.equal(saved.unlocked, 2)
    assert.deepEqual(saved.results, [score])
    assert.deepEqual(saved.skills, progress.skills)
    assert.deepEqual(saved.flag, flag)
  })

  await check('Keep the later checkpoint and upgrades while another tab is playing', async (open) => {
    const first = await open()
    const second = await open()
    await second.evaluate(() => {
      trail.act('play')
      trail.act('cowboy')
      window.received = new Promise((resolve) =>
        addEventListener('storage', () => resolve(true), { once: true }),
      )
    })
    await first.evaluate(({ key, progress }) => localStorage.setItem(key, JSON.stringify(progress)), {
      key,
      progress,
    })
    await second.evaluate(() => window.received)
    const saved = await second.evaluate((key) => {
      trail.sim.spawn = trail.sim.objects.find((o) => o.type === 'checkpoint')
      trail.event('checkpoint', trail.sim.spawn)
      const { x, y } = trail.sim.interactables.find((o) => o.type === 'shop')
      Object.assign(trail.sim.player, { x, y, coins: 30 })
      if (!trail.sim.buy('magnet')) throw new Error('Test purchase failed at the merchant')
      return JSON.parse(localStorage.getItem(key))
    }, key)
    assert.deepEqual(saved.skills, { jump: true, magnet: true })
    assert.deepEqual(saved.flag, flag)
  })

  await check('Recover valid scores and settings from a partially corrupt save', async (open) => {
    const page = await open({
      unlocked: 1,
      results: [{ ...score, stars: -1 }, score, { ...score, treasures: 'broken' }],
      options: { music: 'broken', sfx: 160, muted: 'false', shake: false },
    })
    const saved = await page.evaluate(() => {
      trail.act('levels')
      return trail.save
    })
    assert.deepEqual(saved.results, [null, score, null])
    assert.equal(saved.unlocked, 1)
    assert.equal(saved.options.music, 45)
    assert.equal(saved.options.sfx, 100)
    assert.equal(saved.options.muted, false)
    assert.equal(saved.options.shake, false)
  })

  await check('Keyboard movement with gamepad access denied', async (open) => {
    const page = await open(null, true)
    const x = await page.evaluate(() => {
      trail.act('play')
      trail.act('cowboy')
      return trail.sim.player.x
    })
    await page.keyboard.down('ArrowRight')
    await page.waitForFunction((x) => trail.sim.player.x > x + 5, x, { timeout: 2400 })
    await page.keyboard.up('ArrowRight')
  })
} finally {
  await browser.close()
  await server.close()
}
