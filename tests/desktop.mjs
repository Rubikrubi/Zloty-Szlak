import { _electron as electron } from 'playwright'
import { resolve, join } from 'node:path'
import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import assert from 'node:assert/strict'
const profile = await mkdtemp(join(tmpdir(), 'szlak-test-'))
const app = await electron.launch({
  executablePath: resolve('Windows/ZlotySzlak.exe'),
  args: ['--user-data-dir=' + profile, '--lang=pl'],
  timeout: 30000,
})
try {
  const p = await app.firstWindow()
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  p.setDefaultTimeout(11000)
  const click = (k) =>
    p
      .locator('[data-act="' + k + '"]')
      .first()
      .click()
  const screen = (k) => p.locator('#frame[data-screen=' + k + ']').waitFor()
  await screen('menu')
  console.log('Menu', await p.title(), await p.evaluate(() => document.querySelector('.brand').naturalWidth))
  await click('levels')
  assert.equal(await p.locator('.chapterNav .tab').count(), 5)
  await click('chapter-4')
  assert.equal(await p.locator('[data-act=level-29]').isDisabled(), true)
  assert.match(await p.locator('[data-act=level-29]').innerText(), /Ostatni bastion/)
  await p.keyboard.press('Escape')
  await p.keyboard.press('F11')
  await p.waitForFunction(() => document.fullscreenElement !== null)
  await p.waitForTimeout(300)
  console.log('Pełny ekran', await p.evaluate(() => [innerWidth, innerHeight]))
  await click('play')
  await click('mode-easy')
  assert.equal(await p.locator('[data-act=mode-easy]').getAttribute('aria-pressed'), 'true')
  await click('cowgirl')
  await screen('play')
  await p.waitForTimeout(500)
  assert.equal(await p.locator('#game canvas').evaluate((c) => c.width), 1920)
  await p.keyboard.down('d')
  await p.keyboard.down('Shift')
  await p.waitForTimeout(740)
  await p.keyboard.down('Space')
  await p.waitForTimeout(320)
  await p.keyboard.up('Space')
  await p.keyboard.up('Shift')
  await p.keyboard.up('d')
  await p.keyboard.press('x')
  await p.mouse.click(711, 412)
  await p.keyboard.press('c')
  await p.waitForTimeout(450)
  const stats = await p.evaluate(async () => {
    const c = document.querySelector('#game canvas').getContext('2d')
    const paint = c.drawImage
    let hud = 0
    c.drawImage = function (image, ...args) {
      if (image.src?.endsWith('/clock.webp')) hud++
      return paint.call(this, image, ...args)
    }
    const d = [],
      start = performance.now()
    let last = start
    while (last - start < 5000) {
      const t = await new Promise((r) => requestAnimationFrame(r))
      if (t > last) d.push(t - last)
      last = t
    }
    const a = d.slice().sort((x, y) => x - y)
    c.drawImage = paint
    return {
      frames: d.length,
      gameFrames: hud,
      seconds: (last - start) / 1000,
      fps: (1000 * hud) / (last - start),
      p95: a[Math.floor(d.length * 0.95)],
      max: a.at(-1),
    }
  })
  console.log('Próbka renderowania', stats)
  await p.keyboard.press('p')
  await screen('pause')
  await click('settings')
  await click('mode-hard')
  await click('opt-hd')
  await click('opt-musicOff')
  await p.keyboard.press('Escape')
  await click('restart')
  await screen('play')
  assert.equal(await p.locator('#game canvas').evaluate((c) => c.width), 1280)
  await p.keyboard.press('Escape')
  await click('leave')
  await screen('menu')
  await click('editor')
  await p.locator('.ew-world').waitFor()
  assert.equal(await p.locator('[data-kind=scout]').count(), 1)
  assert.equal(await p.locator('[data-field=background] option').count(), 30)
  await p.locator('[data-action="test"]').first().click()
  await screen('play')
  await click('leave')
  await p.locator('.ew-world').waitFor()
  await p.locator('[data-field=name]').fill('Test resetu w Windows')
  await p.locator('[data-field=name]').press('Enter')
  await p.locator('[data-action="save"]:visible').first().click()
  await p.locator('[data-action="back"]:visible').first().click()
  await screen('menu')
  const keys = ['zloty-szlak.progress.1', 'szlak.editor.v1', 'szlak.editor.v1.draft']
  const records = () => p.evaluate((keys) => keys.map((k) => localStorage.getItem(k)), keys)
  const before = await records()
  assert.equal(JSON.parse(before[0]).options.difficulty, 'hard')
  assert.match(before[1], /Test resetu w Windows/)
  assert.match(before[2], /Test resetu w Windows/)
  await click('settings')
  await click('reset-settings')
  await p.keyboard.press('Enter')
  await screen('settings')
  assert.deepEqual(await records(), before)
  await click('reset-settings')
  await click('confirm-reset')
  await screen('menu')
  assert.deepEqual(await records(), [null, null, null])
  await p.waitForFunction(() => !document.fullscreenElement)
  assert.equal(await p.locator('#game canvas').evaluate((c) => c.width), 1920)
  await p.reload()
  await screen('menu')
  const [campaign, projects, draft] = await records()
  assert.deepEqual([campaign, draft], [null, null])
  assert.deepEqual(JSON.parse(projects).map((doc) => doc.sample), [true])
  console.log('Pełny reset gry i edytora na profilu testowym Windows OK')
  assert.deepEqual(errors, [])
  console.log('Windows x64 OK')
} finally {
  await app.close()
}
