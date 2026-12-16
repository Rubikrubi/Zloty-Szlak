// Use a Vite preview in development mode. Earn the coins via pickups on a short
// custom map, then buy everything through the same controls as during a campaign.
import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { SHOP } from '../src/sim.js'

const safari = process.argv.includes('--webkit')
const url = process.argv.slice(2).find((arg) => !arg.startsWith('--')) || 'http://127.0.0.1:5173/'
const browser = safari ? await webkit.launch() : await chromium.launch({ channel: 'chrome' })
const skills = SHOP.filter((item) => item.skill)

async function exercise(model, startLandscape = false) {
  const touch = !!model
  const page = await browser.newPage(
    touch
      ? { ...devices[model], deviceScaleFactor: 1, ...(startLandscape ? { viewport: { width: 920, height: 455 } } : {}) }
      : { viewport: { width: 1280, height: 720 } },
  )
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.setDefaultTimeout(12000)
  const button = (action) => page.locator('#ui [data-act="' + action + '"]').first()
  const press = (action) => (touch ? button(action).tap() : button(action).click())
  const wallet = () => page.evaluate(() => trail.sim.player.coins)
  const pad = (index) =>
    page.evaluate(async (index) => {
      for (const pressed of [true, false]) {
        window.pad.buttons[index].pressed = pressed
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      }
    }, index)
  const checkLayout = async () => {
    await page.waitForTimeout(245)
    const clipped = await page.evaluate(() => {
      const panel = document.querySelector('.panel').getBoundingClientRect()
      return [...document.querySelectorAll('.merch, .purse, .shop-grid, .gestures, .help table, .buttons')]
        .filter((node) => {
          const r = node.getBoundingClientRect()
          return (
            r.left < 0 ||
            r.right > innerWidth + 1 ||
            r.bottom > panel.bottom + 1 ||
            node.scrollWidth > node.clientWidth + 1 ||
            node.scrollHeight > node.clientHeight + 1 ||
            (node.matches('.merch') && r.height < 44)
          )
        })
        .map((node) => node.dataset.act || node.className)
    })
    assert.deepEqual(clipped, [])
  }
  try {
    if (!touch)
      await page.addInitScript(() => {
        window.pad = { buttons: Array.from({ length: 18 }, () => ({ pressed: false })), axes: [0, 0] }
        Object.defineProperty(navigator, 'getGamepads', { value: () => [window.pad] })
      })
    await page.goto(url)
    await page.waitForFunction(() => window.trail?.mode === 'menu')
    await press('help')
    assert.match(await page.locator('.help').innerText(), /pęknięt/)
    await checkLayout()
    await press('back')
    const funds = skills.reduce((sum, item) => sum + item.price, 0)
    await page.evaluate((coins) => {
      trail.startLevel(
        {
          name: 'Sklep testowy',
          width: 1800,
          height: 720,
          theme: 0,
          background: 0,
          music: 0,
          objects: [
            { type: 'ground', x: 0, y: 560, w: 1800, h: 160 },
            { type: 'start', x: 220, y: 560 },
            { type: 'shop', x: 225, y: 560 },
            ...Array.from({ length: coins }, () => ({ type: 'coin', x: 225, y: 540 })),
            { type: 'finish', x: 1600, y: 560 },
          ],
        },
        'custom',
      )
    }, funds)
    await page.waitForFunction(() => trail.sim.atShop)
    if (touch) await page.locator('[data-touch="interact"]').tap()
    else await pad(3)
    await page.locator('.store').waitFor()
    assert.equal(await page.locator('button.merch').count(), SHOP.length)
    assert.equal(await page.locator('.skill-icon').count(), skills.length)
    assert.equal(await button('buy-heart').isDisabled(), true)
    assert.equal(await wallet(), funds)
    await checkLayout()
    // A tap on the in-game shop button must not also pay for the item
    // that appears at the same coordinates on a landscape phone.
    assert.equal(await page.locator('.acquired').count(), 0)
    assert.equal(await wallet(), funds)
    let remaining = funds
    for (const [i, item] of skills.entries()) {
      const id = 'buy-' + item.type
      assert.equal(await button(id).isEnabled(), true)
      if (touch) await press(id)
      else if (i === 0) await page.keyboard.press('Digit4')
      else if (i === 1) await page.keyboard.press('Numpad5')
      else if (i === 2) {
        for (
          let step = 0;
          step < SHOP.length && !(await button(id).evaluate((b) => b === document.activeElement));
          step++
        ) {
          await pad(15)
        }
        assert.ok(await button(id).evaluate((b) => b === document.activeElement))
        await pad(0)
      } else await press(id)
      remaining -= item.price
      assert.equal(await wallet(), remaining)
      assert.equal(await button(id).isDisabled(), true)
      assert.match(await button(id).innerText(), /Kupiono/)
      await page.keyboard.press('Digit' + (i + 4))
      assert.equal(await wallet(), remaining)
      if (touch && i === 1) {
        await page.setViewportSize(devices[startLandscape ? model : model + ' landscape'].viewport)
        await checkLayout()
      }
    }
    assert.equal(await page.locator('button.merch:enabled').count(), 0)
    assert.equal(await page.locator('.acquired').count(), skills.length)
    assert.deepEqual(await page.evaluate(() => trail.save.skills), {})
    await checkLayout()
    await press('back')
    await page.waitForFunction(() => trail.mode === 'play')
    assert.deepEqual(errors, [])
    console.log(model || 'Desktop', startLandscape ? '(landscape)' : '', '– purchases, prices, duplicate protection, layout and return to level OK')
  } finally {
    await page.close()
  }
}
try {
  if (!safari) await exercise()
  await exercise(safari ? 'iPhone 13' : 'Pixel 7')
  await exercise(safari ? 'iPhone 13' : 'Pixel 7', true)
  await exercise(safari ? 'iPad Pro 11' : 'Galaxy Tab S4')
} finally {
  await browser.close()
}
