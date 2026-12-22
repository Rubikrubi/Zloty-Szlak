// Real browser page, synthetic standard Gamepad API. All player actions enter
// via DOM events or navigator.getGamepads(). No writes to the model.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
const b = await chromium.launch({ channel: 'chrome' })
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } })
const failures = []
p.on('pageerror', (e) => failures.push(e.message))
const click = (k) =>
  p
    .locator('[data-act="' + k + '"]')
    .first()
    .click()
const pulse = async (k, down = true) =>
  p.evaluate(
    async ([k, down]) => {
      pad.buttons[k].pressed = down
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    },
    [k, down],
  )
const press = async (k) => {
  await pulse(k)
  await pulse(k, false)
}
const mode = () => p.evaluate(() => trail.mode)
const check = async (k) => assert.equal(await mode(), k)
const screenshot = async (k) => {
  await p.waitForTimeout(300)
  await p.screenshot({ path: join(tmpdir(), 'szlak-' + k + '.png') })
}
try {
  await p.addInitScript(() => {
    window.pad = { buttons: Array.from({ length: 18 }, () => ({ pressed: false })), axes: [0, 0] }
    Object.defineProperty(navigator, 'getGamepads', { value: () => [window.pad] })
  })
  await p.goto('http://127.0.0.1:5173/')
  await p.waitForFunction(() => window.trail?.mode === 'menu')
  for (const [width, height] of [
    [1024, 768],
    [2560, 1080],
    [1366, 768],
    [960, 540],
    [1920, 1080],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForFunction(
      () =>
        Math.abs(
          document.querySelector('#frame').getBoundingClientRect().width -
            1280 * Math.min(innerWidth / 1280, innerHeight / 720),
        ) < 0.5,
    )
    for (const k of ['.brand', '[data-act=play]', '[data-act=fullscreen]']) {
      const r = await p.locator(k).boundingBox()
      assert.ok(r.y >= 0 && r.x >= 0 && r.x + r.width <= width + 1 && r.y + r.height <= height + 1)
    }
  }
  await press(0)
  await check('heroes')
  await press(15)
  await press(15)
  await press(0)
  await check('play')
  assert.equal(await p.evaluate(() => trail.save.hero), 'cowgirl')
  await pulse(15)
  await pulse(7)
  await p.waitForFunction(() => trail.sim.player.coins >= 4)
  await pulse(15, false)
  await pulse(7, false)
  await pulse(0)
  await p.waitForTimeout(143)
  await pulse(0, false)
  assert.ok(await p.evaluate(() => !trail.sim.player.grounded && trail.sim.player.y < 560))
  await press(2)
  await press(1)
  assert.ok(await p.evaluate(() => trail.sim.player.ammo < 30 && trail.sim.player.dynamite === 2))
  await press(9)
  await check('pause')
  // B closes the menu. The same press must not throw dynamite, nor A jump.
  const sticks = await p.evaluate(() => trail.sim.player.dynamite)
  await press(1)
  await check('play')
  assert.equal(await p.evaluate(() => trail.sim.player.dynamite), sticks)
  await p.waitForFunction(() => trail.sim.player.grounded && !trail.sim.player.nextBomb)
  await press(9)
  await pulse(0)
  await check('play')
  assert.ok(await p.evaluate(() => trail.sim.player.grounded))
  await pulse(0, false)
  await press(1)
  assert.equal(await p.evaluate(() => trail.sim.player.dynamite), sticks - 1)
  await p.keyboard.press('Escape')
  await check('pause')
  await click('help')
  await screenshot('help')
  await p.keyboard.press('Escape')
  await click('restart')
  await p.keyboard.down('d')
  await p.waitForFunction(() => trail.sim.player.x > 380)
  await p.keyboard.up('d')
  await p.mouse.click(1440, 783)
  await p.waitForTimeout(120)
  assert.ok(await p.evaluate(() => trail.sim.player.ammo < 30))
  await p.keyboard.press('Escape')
  await click('leave')
  // Play a genuine campaign route with the keyboard up to the first store.
  await click('play')
  await click('cowboy')
  await p.keyboard.down('Shift')
  await p.keyboard.down('d')
  await p.keyboard.down('x')
  await p.evaluate(() => {
    window.autojump = setInterval(() => {
      if (!trail.sim) return
      const a = trail.sim.player
      const edge = a.floor && a.floor.x + a.floor.w - a.x
      if (
        a.grounded &&
        (edge < 90 || trail.sim.interactables.some((o) => o.type === 'spikes' && o.x > a.x && o.x - a.x < 130))
      ) {
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }))
        setTimeout(() => window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' })), 490)
      }
      if (trail.sim.prompt) {
        window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyD' }))
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' }))
        clearInterval(window.autojump)
      }
    }, 10)
  })
  await p.waitForFunction(() => trail.mode === 'shop', undefined, { timeout: 42000 })
  await p.keyboard.up('d')
  await p.keyboard.up('Shift')
  await p.keyboard.up('x')
  const inventory = () =>
    p.evaluate(() => {
      const a = trail.sim.player
      return [a.coins, a.ammo, a.dynamite]
    })
  const [coins, ammo, dynamite] = await inventory()
  await screenshot('shop')
  await click('buy-ammo')
  assert.deepEqual(await inventory(), [coins - 4, ammo + 12, dynamite])
  await p.keyboard.press('Digit2')
  assert.deepEqual(await inventory(), [coins - 10, ammo + 12, dynamite + 2])
  await p.keyboard.press('Escape')
  await check('play')
  await p.keyboard.press('p')
  await click('settings')
  await click('opt-shake')
  await p.locator('[data-option=music]').focus()
  await p.keyboard.press('ArrowLeft')
  await p.reload()
  await p.waitForFunction(() => window.trail?.mode === 'menu')
  assert.deepEqual(await p.evaluate(() => [trail.save.options.music, trail.save.options.shake]), [40, false])
  const flag = await p.evaluate(() => trail.save.flag)
  assert.ok(flag.x > 1000 && flag.time > 1)
  await click('play')
  await click('cowboy')
  assert.deepEqual(await p.evaluate(() => [trail.sim.spawn.x, trail.sim.player.coins, trail.sim.player.ammo]), [
    flag.x,
    flag.coins,
    flag.ammo,
  ])
  await p.keyboard.press('Escape')
  await click('restart')
  assert.equal(await p.evaluate(() => trail.sim.spawn.type), 'start')
  assert.equal(await p.evaluate(() => trail.save.flag), null)
  assert.deepEqual(failures, [])
  console.log('Keyboard, mouse, synthetic pad, screen scaling, purchases and settings OK.')
} finally {
  await b.close()
}
