// Isolated profiles. A mixed save checks old results as well as both diamond outcomes.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium, webkit } from 'playwright'
import { createServer } from 'vite'

const safari = process.argv.includes('--webkit')
const screenshots = process.argv.includes('--screenshots')
const normalize = (s) => s.replace(/\s+/g, ' ').trim()
const mit = normalize(await readFile(new URL('../LICENSE', import.meta.url), 'utf8'))
const server = await createServer({ server: { host: '127.0.0.1', port: 5236, watch: null, hmr: false } })
await server.listen()
let browser
try {
  browser = safari ? await webkit.launch() : await chromium.launch({ channel: 'chrome' })
  for (const [width, height] of [
    [1280, 720],
    [320, 568],
    [568, 320],
    [390, 844],
    [844, 390],
    [834, 1194],
    [1194, 834],
  ]) {
    const touch = width !== 1280
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    page.setDefaultTimeout(9000)
    const button = (id) => page.locator('#ui [data-act="' + id + '"]').first()
    const click = (id) => (touch ? button(id).tap() : button(id).click())
    const check = async (mode) => {
      await page.locator('#frame[data-screen="' + mode + '"]').waitFor()
      await page.locator('.panel').evaluateAll((panels) =>
        Promise.all(panels.flatMap((panel) => panel.getAnimations().map((a) => a.finished))),
      )
      const failures = await page.evaluate(() => {
        const area = document.querySelector('.veil, .title-screen')
        const panel = area.querySelector('.panel') || area
        const bugs = []
        if (area.scrollWidth > area.clientWidth + 1) bugs.push('horizontal overflow')
        if (panel.scrollHeight > panel.clientHeight + 1) bugs.push('panel overflow')
        for (const node of panel.querySelectorAll('button, .merchant, .diamond-result, .credits-art, .mit-text')) {
          const b = node.getBoundingClientRect()
          if (b.left < -1 || b.right > innerWidth + 1 || b.bottom > panel.getBoundingClientRect().bottom + 1)
            bugs.push(node.dataset.act || node.className)
        }
        for (const level of panel.querySelectorAll('.level:enabled')) {
          if (
            level.querySelector('.number').getBoundingClientRect().right >
            level.querySelector('.level-diamonds').getBoundingClientRect().left
          )
            bugs.push('overlap on ' + level.dataset.act)
        }
        return bugs
      })
      assert.deepEqual(failures, [], [width, mode, failures].join(' '))
      if (screenshots) await page.screenshot({ path: join(tmpdir(), 'szlak-' + width + '-' + mode + '.png') })
    }
    await page.goto(server.resolvedUrls.local[0])
    await check('menu')
    await click('credits')
    await check('credits')
    assert.match(await page.locator('.credits').innerText(), /Rubikrubi/)
    assert.equal(await page.locator('.credits-art strong').count(), 2)
    await click('license')
    await check('license')
    assert.equal(normalize(await page.locator('.mit-text').innerText()), mit)
    if (touch) await click('back')
    else await page.keyboard.press('Escape')
    await page.locator('.credits').waitFor()
    await click('back')
    await click('help')
    await check('help')
    assert.match(await page.locator('.help').innerText(), /Diamentowe Błogosławieństwo/)
    await click('back')
    await page.evaluate(() => {
      trail.save.results = Array.from({ length: 6 }, (_, i) => ({
        stars: 3,
        time: 87,
        treasures: 19,
        ...(i === 2 ? {} : { gems: i === 1 ? 2 : 3, vaultOpened: i !== 1 }),
      }))
      trail.save.unlocked = 6
    })
    await click('levels')
    await check('levels')
    assert.match(await button('level-0').innerText(), /100%/)
    assert.match(await button('level-1').innerText(), /2\/3/)
    assert.match(await button('level-2').innerText(), /0\/3/)
    await click('level-0')
    await click('cowboy')
    await page.evaluate(() => {
      trail.sim.player.coins = 100
      trail.show('shop')
    })
    await check('shop')
    assert.ok(await page.locator('.merchant').evaluate((img) => img.naturalWidth > 0))
    for (const gems of [2, 3]) {
      await page.evaluate((gems) => {
        trail.sim.player.gems = gems
        trail.sim.vaultOpened = gems === 3
        trail.stars = 3
        trail.show('results')
      }, gems)
      await check('results')
      const result = await page.locator('.diamond-result').innerText()
      assert.ok(result.includes('Diamenty ' + gems + '/3'))
      assert.equal(result.includes('100%'), gems === 3)
    }
    await page.evaluate(() => trail.show('ending'))
    await check('ending')
    assert.match(await page.locator('.stats').innerText(), /4 \/ 30\s*Odznaki 100%/)
    assert.deepEqual(errors, [])
    await page.close()
    console.log(
      safari ? 'WebKit' : 'Chrome',
      width,
      height,
      'credits, MIT text, controls, old saves, shop and medals OK',
    )
  }
} finally {
  await browser?.close()
  await server.close()
}
