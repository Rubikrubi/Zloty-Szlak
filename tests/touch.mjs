// Use Chrome's native touch input path, including distinct finger IDs and cancellation.
// Run with a local Vite server. The game model is read only, except for loading short
// custom test maps through the same startLevel method as the editor.
import { chromium, devices } from 'playwright'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ channel: 'chrome' })
const url = process.argv[2] || 'http://127.0.0.1:5173/'

async function exercise(model, horizontal) {
  const device = (landscape) => devices[model + (landscape ? ' landscape' : '')]
  const page = await browser.newPage(device(horizontal))
  const cdp = await page.context().newCDPSession(page)
  page.setDefaultTimeout(8500)
  const failures = []
  page.on('pageerror', (e) => failures.push(e.message))
  const state = (name) => page.locator('#frame[data-screen="' + name + '"]').waitFor()
  const button = (name) => page.locator('#ui [data-act="' + name + '"]').first()
  const control = (name) => page.locator('#touch-controls [data-touch="' + name + '"]')
  const slots = page.locator('#touch-controls [data-stat="blessings"] i:visible')
  const tap = (name) => button(name).tap()
  const waitFor = (predicate) => page.waitForFunction(predicate)
  const idle = async () => {
    await waitFor(() => {
      const last = window.trail.sim.last
      return ['up', 'down', 'left', 'right', 'jump', 'run', 'shoot', 'throw', 'interact'].every((key) => !last[key])
    })
  }
  const center = async (target) => {
    await target.waitFor({ state: 'visible' })
    const r = await target.boundingBox()
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
  }
  const fingers = new Map()
  const dispatch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points })
  const down = async (id, point) => {
    assert.ok(!fingers.has(id))
    fingers.set(id, { id, ...point })
    await dispatch('touchStart', [fingers.get(id)])
  }
  const press = async (id, name) => down(id, await center(control(name)))
  const move = async (id, point) => {
    assert.ok(fingers.has(id))
    fingers.set(id, { id, ...point })
    await dispatch('touchMove', [fingers.get(id)])
  }
  const up = async (id) => {
    assert.ok(fingers.has(id))
    await dispatch('touchEnd', [fingers.get(id)])
    fingers.delete(id)
  }
  const cancel = async () => {
    await dispatch('touchCancel', [])
    fingers.clear()
  }
  const stick = async (dx, dy) => {
    const r = await control('stick').boundingBox()
    await move(1, { x: r.x + (0.5 + dx) * r.width, y: r.y + (0.5 + dy) * r.height })
  }
  const layout = async () => {
    await state('play')
    for (const name of ['stick', 'jump', 'shoot', 'throw', 'pause']) {
      const target = name === 'pause' ? button(name) : control(name)
      await target.waitFor({ state: 'visible' })
      const result = await target.evaluate((el) => {
        const r = el.getBoundingClientRect()
        const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
        const fits = r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1
        return { fits, reachable: el.contains(hit), size: Math.min(r.width, r.height) }
      })
      assert.ok(result.fits && result.reachable && result.size >= 24, name + ' ' + JSON.stringify(result))
    }
  }
  const loadMap = async (extra, y = 560) => {
    await page.evaluate(
      ({ extra, y }) => {
        window.trail.startLevel(
          {
            name: 'Próba dotyku',
            width: 1800,
            height: 720,
            theme: 0,
            background: 0,
            music: 0,
            objects: [
              { type: 'ground', x: 0, y: 560, w: 1800, h: 160 },
              { type: 'start', x: 220, y },
              { type: 'finish', x: 1650, y: 560 },
              ...extra,
            ],
          },
          'custom',
        )
      },
      { extra, y },
    )
    await waitFor(() => window.trail.sim.time > 0.06)
  }

  try {
    await page.goto(url)
    await waitFor(() => window.trail?.mode === 'menu')
    assert.equal(await control('stick').isVisible(), false)
    await tap('play')
    await tap('cowgirl')
    await layout()
    assert.equal(await slots.count(), 3)
    assert.equal(await control('interact').isVisible(), false)

    // One stick, one jump and one automatic shot held at the same time.
    await press(1, 'stick')
    await stick(0.2, 0)
    await waitFor(() => trail.sim.last.right && !trail.sim.last.run && trail.sim.player.vx > 145)
    await stick(0.45, 0)
    await waitFor(() => trail.sim.last.run && trail.sim.player.vx > 350)
    await press(2, 'jump')
    await press(3, 'shoot')
    await waitFor(() => {
      const { last, player } = trail.sim
      return last.right && last.run && last.jump && last.shoot && !player.grounded && player.ammo < 30
    })
    await up(2)
    await waitFor(() => !trail.sim.last.jump && trail.sim.last.right && trail.sim.last.shoot)
    await up(3)
    await waitFor(() => !trail.sim.last.shoot && trail.sim.last.right)
    await stick(-0.45, 0)
    await waitFor(() => trail.sim.last.left && !trail.sim.last.right)
    await cancel()
    await idle()
    await waitFor(() => trail.sim.player.grounded && !trail.sim.player.nextShot && !trail.sim.player.vx)

    // A real finger on the board sends world coordinates. Releasing another
    // finger must not cancel, steal or drag the manual aim.
    const canvas = await page.locator('#game canvas').boundingBox()
    const point = (x, y) => ({ x: canvas.x + canvas.width * x, y: canvas.y + canvas.height * y })
    const before = await page.evaluate(() => trail.sim.player.ammo)
    await down(4, point(0.54, 0.35))
    await waitFor(() => trail.sim.last.shoot && Number.isFinite(trail.sim.last.aimX))
    await move(4, point(0.68, 0.46))
    await waitFor(() => Math.abs(trail.sim.last.aimX - trail.stage.cx - 0.68 * 1280) < 6)
    await press(2, 'jump')
    await up(2)
    await waitFor(() => !trail.sim.last.jump && trail.sim.last.shoot && Number.isFinite(trail.sim.last.aimX))
    assert.ok((await page.evaluate(() => trail.sim.player.ammo)) < before)
    await up(4)
    await idle()
    await press(5, 'throw')
    await waitFor(() => trail.sim.player.dynamite === 2)
    await waitFor(() => trail.sim.player.nextBomb === 0)
    assert.equal(await page.evaluate(() => trail.sim.player.dynamite), 2)
    await up(5)
    await idle()

    // Pause from the UI, then simulate an interruption during a two-finger gesture.
    await tap('pause')
    await state('pause')
    assert.equal(await control('stick').isVisible(), false)
    await tap('resume')
    await state('play')
    await press(1, 'stick')
    await stick(0.45, 0)
    await press(3, 'shoot')
    await waitFor(() => trail.sim.last.right && trail.sim.last.shoot)
    await page.evaluate(() => window.dispatchEvent(new Event('blur')))
    await state('pause')
    await cancel()
    await tap('resume')
    await state('play')
    await idle()
    await waitFor(() => trail.sim.player.vx === 0)

    await page.setViewportSize(device(!horizontal).viewport)
    await page.waitForTimeout(300)
    if (await button('resume').isVisible()) await tap('resume')
    await layout()
    await idle()
    await press(2, 'jump')
    await waitFor(() => trail.sim.last.jump && !trail.sim.player.grounded)
    await up(2)

    const deck = { type: 'platform', x: 90, y: 400, w: 260, h: 24 }
    await loadMap([deck, { type: 'ladder', x: 190, y: 400, w: 60, h: 160 }])
    assert.equal(await slots.count(), 0)
    await press(1, 'stick')
    await stick(0, -0.43)
    await waitFor(() => trail.sim.last.up && trail.sim.player.climbing && trail.sim.player.y < 497)
    await stick(0, 0.43)
    await waitFor(() => trail.sim.last.down && trail.sim.player.grounded && trail.sim.player.y === 560)
    await up(1)
    await idle()
    await loadMap([deck, { type: 'gem', x: 1420, y: 504 }], 400)
    assert.equal(await slots.count(), 1)
    await press(1, 'stick')
    await stick(0, 0.43)
    await waitFor(() => trail.sim.last.down)
    await press(2, 'jump')
    await waitFor(() => trail.sim.player.y > 410 && trail.sim.player.vy > 0)
    await up(2)
    await up(1)
    await waitFor(() => trail.sim.player.grounded && trail.sim.player.y === 560)

    await loadMap([
      { type: 'shop', x: 225, y: 560 },
      { type: 'chest', x: 195, y: 560 },
    ])
    await control('interact').waitFor({ state: 'visible' })
    if (model === 'Pixel 7') {
      // Short portrait viewport with the browser's toolbars visible.
      await page.setViewportSize({ width: 390, height: 540 })
      await waitFor(() => trail.touch.metrics.w === 390 && trail.touch.metrics.h === 540)
      const shop = await control('interact').boundingBox()
      for (const name of ['stick', 'throw']) {
        const pad = await control(name).boundingBox()
        assert.ok(shop.y + shop.height <= pad.y, 'Shop overlaps ' + name)
      }
    }
    const inventory = () => page.evaluate(() => [trail.sim.player.coins, trail.sim.player.ammo])
    const [coins, ammo] = await inventory()
    assert.ok(coins >= 4)
    await control('interact').tap()
    await state('shop')
    await tap('buy-ammo')
    assert.deepEqual(await inventory(), [coins - 4, ammo + 12])
    await tap('back')
    await state('play')
    await idle()
    await press(1, 'stick')
    await stick(0.45, 0)
    await waitFor(() => trail.sim.player.x > 365)
    await up(1)
    await control('interact').waitFor({ state: 'hidden' })
    await idle()
    if (model === 'Pixel 7') {
      // The embroidered ends leave less space for text on a small phone.
      await page.setViewportSize({ width: 320, height: 568 })
      await waitFor(() => trail.touch.metrics.w === 320 && trail.touch.metrics.h === 568)
      const text = 'Stań na pękniętej skale. Przytrzymaj ↓ i użyj dynamitu, potem zejdź po drabinie.'
      await loadMap([{ type: 'sign', x: 265, y: 560, text }])
      const hint = page.locator('.pad-hint')
      await hint.waitFor({ state: 'visible' })
      assert.equal(await hint.textContent(), text)
      const box = await hint.boundingBox()
      assert.ok(box.x >= 0 && box.x + box.width <= 320)
      for (const name of ['stick', 'throw']) {
        const pad = await control(name).boundingBox()
        assert.ok(box.y + box.height <= pad.y, 'Sign overlaps ' + name)
      }
    }
    assert.deepEqual(failures, [])
    console.log(
      model +
        ': three simultaneous fingers, movement, weapons, aim, cancel, pause, rotation, ladder, drop and shop passed.',
    )
  } catch (error) {
    console.error(
      model,
      await page
        .evaluate(() => {
          const a = window.trail
          const p = a?.sim?.player
          return { mode: a?.mode, input: a?.sim?.last, x: p?.x, y: p?.y, vx: p?.vx, ammo: p?.ammo, coins: p?.coins }
        })
        .catch(() => null),
      failures,
    )
    throw error
  } finally {
    await page.close()
  }
}

try {
  await exercise('Pixel 7', true)
  await exercise('iPad Pro 11', false)
} finally {
  await browser.close()
}
