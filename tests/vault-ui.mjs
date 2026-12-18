// Real input for the hidden gate, room and exit. The separate 90-route suite
// walks to every gem, so this UI check starts at the last flag on the prairie.
import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
const web = process.argv.includes('--webkit')
const shots = process.argv.includes('--screenshots')
const url = process.argv.slice(2).find((a) => !a.startsWith('--')) || 'http://127.0.0.1:5173/'
const browser = web ? await webkit.launch() : await chromium.launch({ channel: 'chrome' })
async function exercise(model) {
  const page = await browser.newPage(model ? { ...devices[model], deviceScaleFactor: 1 } : { viewport: { width: 1280, height: 720 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => { if (r.status() >= 400) errors.push(r.url()) })
  page.setDefaultTimeout(7500)
  const wait = (fn) => page.waitForFunction(fn)
  const shot = async (name) => {
    if (!shots || web) return
    await page.waitForTimeout(300)
    if (!model || (name === 'skarbiec' && model === 'Pixel 7'))
      await page.screenshot({path: 'screenshots/' + name + (model ? '-dotyk' : '') + '.png'})
  }
  const act = (id) => {
    const b = page.locator('[data-act="' + id + '"]').first()
    return model ? b.tap() : b.click()
  }
  const use = async (word) => {
    await page.waitForFunction((word) => window.trail.sim.action === word, word)
    if (model) await page.locator('[data-touch=interact][aria-label="' + word + '"]').tap()
    else await page.keyboard.press('e')
    await page.waitForTimeout(85)
  }
  const walk = async (dir, action) => {
    // Holding directions from the keyboard also works in a touch profile.
    await page.keyboard.down(dir)
    await page.waitForFunction((word) => window.trail.sim.action === word, action)
    await page.keyboard.up(dir)
    await page.waitForTimeout(160)
  }
  try {
    await page.goto(url)
    await act('play')
    await act('cowboy')
    await wait(() => window.trail?.mode === 'play')
    await page.evaluate(() => {
      const { sim: s, stage } = window.trail
      const flag = s.objects.findLast((o) => o.type === 'checkpoint')
      Object.assign(s.player, { x: flag.x, y: flag.y, floor: null, grounded: false })
      s.landAtSpawn()
      s.step(1 / 120)
      const gems = s.objects.filter((o) => o.type === 'gem')
      s.collect(gems[0])
      s.collect(gems[1])
      s.hurt(s.player, true)
      // The gate is in a cellar under a cracked stone. Open it as dynamite would.
      const cap = s.stones.find((o) => o.vault)
      s.breakStones(cap.x + cap.w / 2, cap.y + 4, 8)
      Object.assign(s.player, { ...s.level.vaultGate, floor: null, grounded: false })
      s.landAtSpawn()
      stage.follow(0, true)
    })
    await wait(() => window.trail.sim.prompt.includes('2/3'))
    await page.keyboard.down('e')
    await wait(() => window.trail.sim.last.interact)
    await page.keyboard.up('e')
    await wait(() => !window.trail.sim.last.interact)
    assert.ok(await page.evaluate(() => !window.trail.sim.inVault))
    await page.evaluate(() => {
      const s = window.trail.sim
      s.collect(s.objects.find((o) => o.type === 'gem' && !o.taken))
    })
    await shot('brama')
    await use('Wejdź')
    await wait(() => window.trail.sim.inVault)
    await walk('ArrowRight', 'Otwórz')
    await shot('skarbiec')
    await use('Otwórz')
    await wait(() => window.trail.sim.vaultOpened)
    await shot('odznaka')
    assert.deepEqual(await page.evaluate(() => {
      const s = window.trail.sim, p = s.player, save = JSON.parse(localStorage.getItem('zloty-szlak.progress.1'))
      return [p.gems, p.blessings, save.flag.blessings, save.flag.vaultOpened, p.coins]
    }), [3, 2, 2, true, 30])
    // The vault keeps only the chest. The merchant is no longer inside.
    await page.keyboard.down('ArrowRight')
    await page.waitForTimeout(900)
    await page.keyboard.up('ArrowRight')
    assert.ok(await page.evaluate(() => !window.trail.sim.atShop && !window.trail.sim.prompt.includes('Sklep')))
    await walk('ArrowLeft', 'Wróć')
    await use('Wróć')
    await wait(() => !window.trail.sim.inVault)
    // Back in the cellar: walk to the ladder, climb out and head for the finish.
    await page.keyboard.down('ArrowLeft')
    await wait(() => {
      const s = window.trail.sim, p = s.player
      return s.ladders.some((l) => l.y + l.h === p.y && Math.abs(l.x + l.w / 2 - p.x) < 14)
    })
    await page.keyboard.up('ArrowLeft')
    await page.keyboard.down('ArrowUp')
    await wait(() => {
      const s = window.trail.sim, p = s.player
      return p.grounded && p.y < s.level.vaultGate.y - 100
    })
    await page.keyboard.up('ArrowUp')
    await page.keyboard.down('ArrowRight')
    await wait(() => window.trail.mode === 'results')
    await page.keyboard.up('ArrowRight')
    await shot('wynik-diamenty')
    assert.match(await page.locator('.diamond-result').innerText(), /Diamenty 3\/3/)
    assert.match(await page.locator('.diamond-result').innerText(), /100%/)
    await page.reload()
    await act('levels')
    assert.match(await page.locator('[data-act="level-0"]').innerText(), /100%/)
    assert.deepEqual(errors, [])
    console.log(model || 'desktop', web ? 'WebKit' : 'Chrome', 'hidden gate, rescue, room, reward, finish, saved badge OK')
  } catch (e) {
    console.error(errors, await page.evaluate(() => [window.trail?.mode, window.trail?.sim?.player.x, window.trail?.sim?.action]))
    throw e
  } finally { await page.close() }
}
try {
  for (const model of web ? ['iPhone 13', 'iPad Pro 11 landscape'] : [null, 'Pixel 7', 'Galaxy Tab S4 landscape']) await exercise(model)
} finally { await browser.close() }
