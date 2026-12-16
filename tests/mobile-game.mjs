// Black-box tests work on the deployed game, the local preview and file:// builds.
import { chromium, webkit, devices } from 'playwright'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const url = process.argv.slice(2).find((arg) => !arg.startsWith('--')) || 'http://127.0.0.1:5173/'
const safariEngine = process.argv.includes('--webkit')
const saveShots = process.argv.includes('--screenshots')
if (saveShots) await mkdir('screenshots/dotyk', { recursive: true })
const browser = safariEngine ? await webkit.launch() : await chromium.launch({ channel: 'chrome' })
async function run(model, key) {
  const page = await browser.newPage({ ...devices[model], deviceScaleFactor: 1 })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push([r.status(), r.url()])
  })
  page.setDefaultTimeout(15000)
  const button = (k) => page.locator('#ui [data-act="' + k + '"]').first()
  const touch = (k) => page.locator('[data-touch="' + k + '"]')
  const tap = (k) => button(k).tap()
  const shot = async (name) => {
    if (!saveShots) return
    await page.waitForTimeout(300)
    await page.screenshot({ path: 'screenshots/dotyk/' + key + '-' + name + '.png' })
  }
  async function checkLayout() {
    await touch('jump').waitFor()
    const invalid = await page.evaluate(() => {
      const all = [...document.querySelectorAll('#touch-controls [data-touch]:not([hidden]), #ui .pauseButton')]
      return all
        .filter((el) => {
          const r = el.getBoundingClientRect()
          return (
            r.left < 0 ||
            r.top < 0 ||
            r.right > innerWidth + 1 ||
            r.bottom > innerHeight + 1 ||
            r.width < 36 ||
            r.height < 36 ||
            !el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
          )
        })
        .map((el) => el.outerHTML.slice(0, 100))
    })
    assert.deepEqual(invalid, [])
  }
  try {
    await page.goto(url)
    await button('play').waitFor()
    await tap('help')
    await page.locator('.gestures').waitFor()
    await tap('back')
    await tap('levels')
    await tap('chapter-4')
    assert.match(await button('level-29').innerText(), /Ostatni bastion/)
    await tap('chapter-0')
    await tap('level-0')
    await tap('mode-easy')
    await tap('cowgirl')
    await checkLayout()
    await shot('pion')
    await touch('shoot').tap()
    await page.waitForFunction(() => document.querySelector('[data-stat=ammo]').textContent === '41')
    await touch('throw').tap()
    await page.waitForFunction(() => document.querySelector('[data-stat=dynamite]').textContent === '4')
    await tap('pause')
    await tap('restart')
    await page.setViewportSize(devices[model + ' landscape'].viewport)
    await page.waitForTimeout(300)
    if (await button('resume').isVisible()) await tap('resume')
    await checkLayout()
    await shot('poziom')
    await touch('jump').tap()
    const canvas = await page.locator('#game canvas').boundingBox()
    await page.touchscreen.tap(canvas.x + canvas.width * 0.52, canvas.y + canvas.height * 0.45)
    await page.waitForFunction(() => document.querySelector('[data-stat=ammo]').textContent === '41')
    await tap('pause')
    await tap('leave')
    await page.reload()
    await tap('play')
    assert.equal(await button('mode-easy').getAttribute('aria-pressed'), 'true')
    assert.deepEqual(errors, [])
    console.log(
      model,
      safariEngine ? 'WebKit' : 'Chrome',
      'help, level select, play, HUD, aim, actions, rotate, restart, pause, persistence OK',
    )
  } finally {
    await page.close()
  }
}
try {
  await run(safariEngine ? 'iPhone 13' : 'Pixel 7', 'telefon')
  await run(safariEngine ? 'iPad Pro 11' : 'Galaxy Tab S4', 'tablet')
} finally {
  await browser.close()
}
