// Disposable profiles for the main-menu exit and free level selection.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { levels } from '../src/levels.js'
import { Simulation } from '../src/sim.js'

const key = 'zloty-szlak.progress.1'
const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
const server = await createServer({ server: { host: '127.0.0.1', port: 5194, watch: null, hmr: false } })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const [width, height, touch] of [
    [1280, 720, false],
    [390, 844, true],
    [844, 390, true],
    [320, 568, true],
    [568, 320, true],
    [834, 1194, true],
    [1194, 834, true],
  ]) {
    const p = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    const button = (id) => p.locator('#ui [data-act="' + id + '"]').first()
    const click = (id) => (touch ? button(id).tap() : button(id).click())
    const screen = (mode) => p.waitForFunction((mode) => window.trail?.mode === mode, mode)
    const inspect = async (id) => {
      await p.waitForTimeout(240)
      const bounds = await button(id).boundingBox()
      assert.ok(
        bounds &&
          bounds.x >= 0 &&
          bounds.y >= 0 &&
          bounds.x + bounds.width <= width + 1 &&
          bounds.y + bounds.height <= height + 1 &&
          bounds.height >= 35,
        JSON.stringify({ width, height, id, bounds }),
      )
      const overflow = await p.locator('.veil, .title-screen').evaluate((node) => node.scrollWidth - node.clientWidth)
      assert.ok(overflow <= 1, JSON.stringify({ width, height, id, overflow }))
      if (process.argv.includes('--screenshots')) {
        await p.screenshot({ path: join(tmpdir(), 'szlak-menu-' + width + '-' + id + '.png') })
      }
    }
    await p.addInitScript(() => {
      window.pad = { buttons: Array.from({ length: 18 }, () => ({ pressed: false })), axes: [0, 0] }
      Object.defineProperty(navigator, 'getGamepads', { value: () => [window.pad] })
    })
    const press = async (index) =>
      p.evaluate(async (index) => {
        for (const state of [true, false]) {
          window.pad.buttons[index].pressed = state
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        }
      }, index)
    await p.goto(server.resolvedUrls.local[0])
    await screen('menu')
    await inspect('exit')
    const label = p.locator('.title-screen .game-version')
    assert.equal(await label.textContent(), 'v ' + version.replaceAll('.', ','))
    const versionLayout = await label.evaluate((node) => {
      const box = node.getBoundingClientRect()
      const buttons = [...document.querySelectorAll('.title-screen button')]
      return {
        right: innerWidth - box.right,
        bottom: innerHeight - box.bottom,
        overlaps: buttons.filter((button) => {
          const r = button.getBoundingClientRect()
          return r.left < box.right && r.right > box.left && r.top < box.bottom && r.bottom > box.top
        }).map((button) => button.dataset.act),
        felt: buttons.every((button) => getComputedStyle(button).backgroundImage.includes('/art/menu-')),
      }
    })
    assert.ok(versionLayout.right >= 0 && versionLayout.right <= 25, JSON.stringify(versionLayout))
    assert.ok(versionLayout.bottom >= 0 && versionLayout.bottom <= 25, JSON.stringify(versionLayout))
    assert.deepEqual(versionLayout.overlaps, [])
    assert.ok(versionLayout.felt)
    if (touch) await click('exit')
    else {
      await press(15) // Graj
      await press(14) // Wrap to the last button.
      assert.equal(await p.evaluate(() => document.activeElement.dataset.act), 'exit')
      await press(0)
    }
    await screen('farewell')
    assert.equal(await label.count(), 0)
    assert.ok(await p.evaluate(() => trail.soundtrack.paused))
    if (touch) await click('menu')
    else await press(1)
    await screen('menu')
    assert.ok(await p.evaluate(() => !trail.soundtrack.paused))
    await click('levels')
    assert.equal(await p.locator('.level:enabled').count(), 1)
    await click('back')
    await click('settings')
    await inspect('opt-allLevels')
    assert.equal(await button('opt-allLevels').getAttribute('aria-pressed'), 'false')
    await click('opt-allLevels')
    assert.equal(await button('opt-allLevels').getAttribute('aria-pressed'), 'true')
    await p.reload()
    await screen('menu')
    await click('levels')
    for (let i = 0; i < 5; i++) {
      await click('chapter-' + i)
      assert.equal(await p.locator('.level:enabled').count(), 6)
    }
    await click('level-29')
    await click('cowboy')
    await screen('play')
    assert.equal(await p.evaluate(() => trail.index), 29)
    await click('pause')
    await click('settings')
    await click('opt-allLevels')
    await click('back')
    await click('leave')
    await click('levels')
    assert.equal(await p.locator('.level:enabled').count(), 1)
    if (!touch) {
      const sim = new Simulation(levels[0])
      sim.spawn = sim.objects.find((o) => o.type === 'checkpoint')
      sim.player.coins = 17
      const original = { unlocked: 1, results: [], flag: { index: 0, ...sim.checkpoint() }, skills: { frost: true } }
      await p.evaluate(({ key, original }) => localStorage.setItem(key, JSON.stringify(original)), { key, original })
      await p.reload()
      await screen('menu')
      await click('settings')
      await click('opt-allLevels')
      await click('back')
      await click('levels')
      await click('level-5')
      await click('cowboy')
      await p.evaluate(() => {
        trail.sim.spawn = trail.sim.objects.find((o) => o.type === 'checkpoint')
        trail.event('checkpoint', trail.sim.spawn)
      })
      await p.reload()
      await screen('menu')
      await click('play')
      await click('cowboy')
      assert.equal(await p.evaluate(() => trail.index), 5)
      await p.evaluate(() => trail.event('finish', {}))
      await click('leave')
      await click('settings')
      await click('opt-allLevels')
      await p.reload()
      await screen('menu')
      const saved = await p.evaluate(() => trail.save)
      assert.equal(saved.unlocked, 1)
      assert.deepEqual(saved.flag, original.flag)
      assert.equal(saved.skills.frost, true)
      assert.ok(saved.results[5].stars)
      await click('play')
      await click('cowboy')
      assert.deepEqual(await p.evaluate(() => [trail.index, trail.sim.player.coins]), [0, 17])
    }
    assert.deepEqual(errors, [])
    console.log(width, height, 'OK')
    await p.close()
  }
} finally {
  await browser.close()
  await server.close()
}
