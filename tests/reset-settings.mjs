// Exercise the same UI and persistent save on Vite, built files or GitHub Pages.
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { createServer } from 'vite'

const args = process.argv.slice(2)
const url = args.find((a) => !a.startsWith('--'))
const server = url ? null : await createServer({ server: { host: '127.0.0.1', port: 5196, watch: null, hmr: false } })
await server?.listen()
const key = 'zloty-szlak.progress.1'
const maps = 'szlak.editor.v1'
const library = JSON.stringify([{ name: 'Test resetu' }])
const progress = {
  unlocked: 2,
  hero: 'cowgirl',
  results: [{ stars: 3, time: 76, treasures: 7, gems: 3, vaultOpened: true }],
  skills: { jump: true, frost: true },
  flag: { index: 1, coins: 7 },
  freeFlag: { index: 10, coins: 19 },
}
let browser
try {
  browser = args.includes('--webkit') ? await webkit.launch() : await chromium.launch({ channel: 'chrome' })
  for (const [width, height, touch] of [
    [1280, 720, false],
    [320, 568, true],
    [568, 320, true],
    [390, 844, true],
    [844, 390, true],
    [834, 1194, true],
    [1194, 834, true],
  ]) {
    const p = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    const original = {
      ...progress,
      options: {
        allLevels: true,
        difficulty: 'hard',
        hd: touch,
        shake: false,
        particles: false,
        sfx: 15,
        music: 5,
        sfxOff: true,
        musicOff: true,
        muted: true,
      },
    }
    const expected = {
      ...progress,
      options: {
        allLevels: false,
        difficulty: 'normal',
        hd: !touch,
        shake: true,
        particles: true,
        sfx: 75,
        music: 45,
        sfxOff: false,
        musicOff: false,
        muted: false,
      },
    }
    const screen = (mode) => p.locator('#frame[data-screen="' + mode + '"]').waitFor()
    const button = (id) => p.locator('#ui [data-act="' + id + '"]').first()
    const click = (id) => (touch ? button(id).tap() : button(id).click())
    const saved = () => p.evaluate((key) => JSON.parse(localStorage.getItem(key)), key)
    const inspect = async (id) => {
      await p.waitForTimeout(260)
      // Short phones use the same vertically scrollable panel as the other settings.
      if (touch && height < 720) await button(id).scrollIntoViewIfNeeded()
      const box = await button(id).boundingBox()
      assert.ok(
        box &&
          box.x >= -1 &&
          box.x + box.width <= width + 1 &&
          box.y >= -1 &&
          box.y + box.height <= height + 1 &&
          box.height >= 35,
        JSON.stringify({ width, height, id, box }),
      )
      assert.ok(await button(id).evaluate((b) => b.scrollWidth <= b.clientWidth + 1))
      assert.ok(await p.locator('.veil').evaluate((v) => v.scrollWidth <= v.clientWidth + 1))
    }
    await p.addInitScript(
      ({ key, maps, original, library }) => {
        if (localStorage.getItem(key) === null) {
          localStorage.setItem(key, JSON.stringify(original))
          localStorage.setItem(maps, library)
        }
      },
      { key, maps, original, library },
    )
    await p.goto(url || server.resolvedUrls.local[0])
    await screen('menu')
    await click('settings')
    await inspect('reset-settings')
    await click('reset-settings')
    await screen('reset')
    await inspect('confirm-reset')
    assert.equal(await p.evaluate(() => document.activeElement.dataset.act), 'cancel-reset')
    if (!touch && args.includes('--screenshots')) await p.screenshot({ path: 'screenshots/reset-ustawien.png' })
    if (touch) await click('cancel-reset')
    else await p.keyboard.press('Escape')
    await screen('settings')
    assert.deepEqual(await saved(), original)
    await click('reset-settings')
    await click('confirm-reset')
    await screen('settings')
    assert.deepEqual(await saved(), expected)
    assert.match(await p.locator('#toast').innerText(), /Przywrócono/)
    await p.reload()
    await screen('menu')
    await click('settings')
    assert.equal(await button('opt-allLevels').getAttribute('aria-pressed'), 'false')
    assert.equal(await button('mode-normal').getAttribute('aria-pressed'), 'true')
    assert.equal(await p.locator('[data-option="music"]').inputValue(), '45')
    assert.deepEqual(await saved(), expected)
    assert.equal(await p.evaluate((maps) => localStorage.getItem(maps), maps), library)
    if (!touch) {
      await inspect('reset-settings')
      if (args.includes('--screenshots')) await p.screenshot({ path: 'screenshots/ustawienia.png' })
      await click('back')
      await screen('menu')
      await click('levels')
      await click('level-0')
      await click('cowgirl')
      await screen('play')
      await p.keyboard.press('Escape')
      await screen('pause')
      await click('settings')
      await click('opt-hd')
      await click('mode-hard')
      await click('reset-settings')
      await click('confirm-reset')
      assert.deepEqual((await saved()).options, expected.options)
      await click('back')
      await screen('pause')
      await click('resume')
      await screen('play')
    }
    assert.deepEqual(errors, [])
    console.log(width + 'x' + height, 'OK')
    await p.close()
  }
} finally {
  await browser?.close()
  await server?.close()
}
