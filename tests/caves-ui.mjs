// Use a real checkpoint in a disposable browser profile. Reach the hatch and
// the shop with controls, then reload to verify the campaign save.
import { chromium, devices } from 'playwright'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { levels } from '../src/levels.js'
import { traverse } from './sim-route.mjs'
import { SHOP } from '../src/sim.js'

const url = process.argv.slice(2).find((arg) => !arg.startsWith('--')) || 'http://127.0.0.1:5173/'
const shots = process.argv.includes('--screenshots')
const key = 'zloty-szlak.progress.1'
const level = levels[0]
const hatch = level.objects.find((o) => o.type === 'stone')
const centre = hatch.x + hatch.w / 2
const shop = level.objects.find((o) => o.type === 'shop' && o.x > centre)
let flag
traverse(level, {
  onStep(sim) {
    if (!flag && sim.player.floor?.type === 'stone') flag = { index: 0, ...sim.checkpoint() }
  },
})
assert.ok(flag && flag.x < centre)
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const device of ['desktop', 'Pixel 7 landscape', 'iPad Pro 11']) {
    const page = await browser.newPage(devices[device] ?? { viewport: { width: 1280, height: 720 } })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.setDefaultTimeout(10500)
    const button = (action) => page.locator('#ui [data-act="' + action + '"]').first()
    const wait = (fn, value) => page.waitForFunction(fn, value)
    const press = async (id) => device === 'desktop' ? button(id).click() : button(id).tap()
    const resume = async () => {
      await page.reload()
      await wait(() => window.trail?.mode === 'menu')
      await press('play')
      await press('cowboy')
      await wait(() => trail.mode === 'play')
    }
    await page.goto(url)
    await wait(() => window.trail?.mode === 'menu')
    await page.evaluate(({ key, flag }) => {
      localStorage.setItem(key, JSON.stringify({ unlocked: 1, hero: 'cowboy', results: [], flag }))
    }, { key, flag })
    await resume()
    const walk = async (x, right) => {
      const arrow = right ? 'ArrowRight' : 'ArrowLeft'
      await page.keyboard.down(arrow)
      await wait(({ x, right }) => (trail.sim.player.x - x) * (right ? 1 : -1) >= -14, { x, right })
      await page.keyboard.up(arrow)
      await wait(() => !trail.sim.player.vx)
    }
    await walk(centre, true)
    assert.ok(await page.evaluate(() => trail.sim.player.floor.type === 'stone' && !trail.sim.caves[0].revealed))
    if (device === 'desktop') {
      if (shots) {
        await page.mouse.move(2, 2)
        await page.waitForTimeout(360)
        await page.screenshot({path:'screenshots/skala.png'})
      }
      await page.keyboard.down('ArrowDown')
      await page.keyboard.press('c')
      await wait(() => trail.sim.underground && trail.sim.player.grounded)
      await page.keyboard.up('ArrowDown')
    } else {
      const cdp = await page.context().newCDPSession(page)
      const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
      const stick = await page.locator('[data-touch=stick]').boundingBox()
      const bomb = await page.locator('[data-touch=throw]').boundingBox()
      const down = { id: 1, x: stick.x + stick.width / 2, y: stick.y + stick.height * 0.86 }
      const dynamite = { id: 2, x: bomb.x + bomb.width / 2, y: bomb.y + bomb.height / 2 }
      await send('touchStart', [down])
      await wait(() => trail.sim.last.down)
      await send('touchStart', [dynamite])
      await send('touchEnd', [dynamite])
      await wait(() => trail.sim.underground && trail.sim.player.grounded)
      await send('touchEnd', [down])
    }
    await page.waitForTimeout(380)
    await page.screenshot({path:join(tmpdir(), 'szlak-komnata-' + device + '.png')})
    if (shots && device === 'desktop') await page.screenshot({path:'screenshots/po-wybuchu.png'})
    assert.ok(await page.evaluate(() => trail.sim.stones[0].gone && trail.sim.caves[0].revealed))
    assert.equal(await page.evaluate(() => trail.sim.deaths), flag.deaths)
    if (device === 'desktop') {
      await walk(centre + 165, true)
      assert.equal(await page.evaluate(() => trail.sim.player.treasures), flag.treasures + 1)
      await walk(centre, false)
      await page.keyboard.down('ArrowUp')
      await wait(() => !trail.sim.underground && trail.sim.player.grounded)
      await page.keyboard.up('ArrowUp')
      await walk(shop.x, true)
      await page.keyboard.press('e')
      await wait(() => trail.mode === 'shop')
      const before = await page.evaluate(() => trail.sim.player.coins)
      await page.keyboard.press('Digit6')
      assert.ok(await button('buy-frost').isDisabled())
      await resume()
      const restored = await page.evaluate(() => {
        const s = trail.sim
        return [s.player.coins, s.skills.frost, s.stones[0].gone, s.caves[0].revealed, s.player.treasures]
      })
      assert.deepEqual(restored, [before - SHOP.find((o) => o.type === 'frost').price, true, true, true, flag.treasures + 1])
      await page.keyboard.press('Escape')
      await press('restart')
      assert.ok(await page.evaluate(() => trail.sim.skills.frost && !trail.sim.stones[0].gone))
    }
    assert.deepEqual(errors, [])
    console.log(device, 'OK')
    await page.context().close()
  }
} finally {
  await browser.close()
}
