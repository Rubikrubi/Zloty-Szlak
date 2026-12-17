// Exercise the same UI and persistent save on Vite, built files or GitHub Pages.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium, webkit } from 'playwright'
import { createServer } from 'vite'

const args = process.argv.slice(2)
const url = args.find((a) => !a.startsWith('--'))
const server = url ? null : await createServer({ server: { host: '127.0.0.1', port: 5196, watch: null, hmr: false } })
await server?.listen()
const key = 'zloty-szlak.progress.1'
const maps = 'szlak.editor.v1'
const draft = maps + '.draft'
const other = 'unrelated-game.save'
const sample = JSON.parse(await readFile(new URL('../public/przyklad.json', import.meta.url), 'utf8'))
const library = [{ id: 'my-map', level: { ...sample, name: 'Własna plansza' } }]
const sketch = { id: 'my-map', level: { ...sample, name: 'Niezapisany szkic' }, dirty: true }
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
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch })
    const p = await context.newPage()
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
      unlocked: 1,
      hero: 'cowboy',
      results: [],
      skills: {},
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
    const records = () =>
      p.evaluate((keys) => keys.map((k) => JSON.parse(localStorage.getItem(k))), [key, maps, draft, other])
    const editorAction = (id) =>
      p
        .locator('#editorRoot [data-action="' + id + '"]:visible')
        .first()
        .click()
    const checkLibrary = async () => {
      await click('library')
      await p.locator('.ew-library').waitFor()
      assert.deepEqual(await p.locator('.ew-card h3').allTextContents(), [sample.name])
      assert.equal(await p.locator('.ew-card .ew-ribbon').count(), 1)
      assert.equal(await p.locator('[data-action="draft"]').count(), 0)
      await editorAction('back')
      await screen('menu')
    }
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
      ({ key, maps, draft, other, original, library, sketch }) => {
        if (!sessionStorage.getItem('fixtureLoaded')) {
          sessionStorage.setItem('fixtureLoaded', 'yes')
          localStorage.setItem(key, JSON.stringify(original))
          localStorage.setItem(maps, JSON.stringify(library))
          localStorage.setItem(draft, JSON.stringify(sketch))
          localStorage.setItem(other, '42')
        }
      },
      { key, maps, draft, other, original, library, sketch },
    )
    await p.goto(url || server.resolvedUrls.local[0])
    await screen('menu')
    let sibling
    if (!touch) {
      await click('library')
      assert.equal(await p.locator('.ew-card h3').innerText(), library[0].level.name)
      await editorAction('draft')
      assert.equal(await p.locator('[data-field=name]').inputValue(), sketch.level.name)
      await editorAction('back')
      await screen('menu')
      if (!p.url().startsWith('file:')) {
        sibling = await context.newPage()
        sibling.on('pageerror', (e) => errors.push(e.message))
        await sibling.goto(p.url())
        await sibling.locator('#ui [data-act="editor"]').click()
        assert.equal(await sibling.locator('[data-field=name]').inputValue(), sketch.level.name)
        await p.bringToFront()
      }
    }
    const before = await records()
    assert.deepEqual(before[0], original)
    assert.equal(before[1][0].level.name, library[0].level.name)
    assert.equal(before[2].level.name, sketch.level.name)
    await click('settings')
    await inspect('reset-settings')
    await click('reset-settings')
    await screen('reset')
    await inspect('confirm-reset')
    const warning = await p.locator('.reset-options').innerText()
    for (const word of ['postępy', 'umiejętności', 'własne plansze', 'szkic', 'nie można cofnąć'])
      assert.ok(warning.includes(word))
    assert.equal(await p.evaluate(() => document.activeElement.dataset.act), 'cancel-reset')
    if (!touch && args.includes('--screenshots')) await p.screenshot({ path: 'screenshots/reset-ustawien.png' })
    if (touch) await click('cancel-reset')
    else await p.keyboard.press('Escape')
    await screen('settings')
    assert.deepEqual(await records(), before)
    await click('reset-settings')
    if (!touch) {
      // Simulate storage becoming unavailable after the first two deletes.
      await p.evaluate((draft) => {
        const remove = Storage.prototype.removeItem
        Storage.prototype.removeItem = function (k) {
          if (k === draft) {
            Storage.prototype.removeItem = remove
            throw new DOMException('Denied', 'SecurityError')
          }
          return remove.call(this, k)
        }
      }, draft)
      await click('confirm-reset')
      await screen('reset')
      assert.match(await p.locator('#toast').innerText(), /Nie udało/)
      assert.deepEqual(await records(), before)
    }
    await click('confirm-reset')
    await screen('menu')
    assert.match(await p.locator('#toast').innerText(), /Zresetowano/)
    assert.equal(await button('play').innerText(), 'Graj')
    assert.deepEqual(await records(), [null, null, null, 42])
    if (sibling) {
      await sibling.locator('#frame[data-screen=menu]').waitFor()
      assert.equal(await sibling.locator('#ui [data-act=play]').innerText(), 'Graj')
      await sibling.close()
    }
    await checkLibrary()
    assert.deepEqual(await records(), [null, null, null, 42])
    await click('levels')
    assert.equal(await p.locator('.level:enabled').count(), 1)
    await click('back')
    await p.reload()
    await screen('menu')
    const [save, projects, sketchAfter, otherAfter] = await records()
    assert.deepEqual([save, sketchAfter, otherAfter], [null, null, 42])
    assert.deepEqual(
      projects.map(({ level, sample }) => [level.name, sample]),
      [[sample.name, true]],
    )
    await checkLibrary()
    await click('settings')
    assert.equal(await button('opt-allLevels').getAttribute('aria-pressed'), 'false')
    assert.equal(await button('mode-normal').getAttribute('aria-pressed'), 'true')
    assert.equal(await p.locator('[data-option="music"]').inputValue(), '45')
    await click('opt-muted')
    await click('opt-muted')
    assert.deepEqual((await records())[0], expected)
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
      await screen('menu')
      assert.deepEqual(await records(), [null, null, null, 42])
      await click('editor')
      assert.equal(await p.locator('[data-field=name]').inputValue(), sample.name)
      await editorAction('test')
      await screen('play')
      await p.keyboard.press('Escape')
      await screen('pause')
      await click('settings')
      await click('reset-settings')
      await click('confirm-reset')
      await screen('menu')
      assert.deepEqual(await records(), [null, null, null, 42])
      await checkLibrary()
    }
    assert.deepEqual(errors, [])
    console.log(width + 'x' + height, 'OK')
    await context.close()
  }
} finally {
  await browser?.close()
  await server?.close()
}
