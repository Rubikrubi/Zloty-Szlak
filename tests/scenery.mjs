// node tests/scenery.mjs [screenshots/scenery.jpg]
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { createServer as httpServer } from 'node:http'
import { dirname } from 'node:path'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const output = process.argv[2]
const vite = await createServer({ server: { middlewareMode: true, watch: null, hmr: false } })
const server = httpServer(vite.middlewares)
let browser
try {
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve))
  browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch())
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => { if (r.status() >= 400) errors.push(r.url()) })
  // Same origin as the art, without booting Phaser or touching a real save.
  await page.route('**/__scenery__', (r) => r.fulfill({
    contentType: 'text/html', body: '<!doctype html><link rel="icon" href="data:,">',
  }))
  await page.goto('http://127.0.0.1:' + server.address().port + '/__scenery__')
  const report = await page.evaluate(async (preview) => {
    const { levels } = await import('/src/levels.js')
    const { world, loadArt, prepareBackdrop, pictures, backdrops, sparkle, glow } = await import('/src/world.js')
    const { miningArt } = await import('/src/mining.js')
    const { Simulation } = await import('/src/sim.js')
    await loadArt()
    const mine = miningArt(pictures, sparkle, glow)
    if (backdrops.length !== 30 || new Set(backdrops).size !== 30)
      throw Error('Kampania powinna mieć 30 osobnych teł')
    const canvas = (width, height) => Object.assign(document.createElement('canvas'), { width, height })
    const w = 1280, h = 720
    const ctx = canvas(w, h).getContext('2d', { willReadFrequently: true })
    const sheet = preview && canvas(5 * 384, Math.ceil(levels.length / 5) * 242).getContext('2d')
    const starts = new Map(), issues = []
    let views = 0
    for (const [i, level] of levels.entries()) {
      const sim = new Simulation(level)
      const empty = { ...level, objects: [] }
      const name = (i + 1) + '. ' + level.name
      // Check the whole unbroken face, including the corners over the hidden ladder.
      for (const o of sim.stones) {
        ctx.clearRect(0, 0, o.w, o.h)
        ctx.save()
        ctx.translate(-o.x, -o.y)
        mine.stone(ctx, o, 0)
        ctx.restore()
        const rgba = ctx.getImageData(0, 0, o.w, o.h).data
        let gold = 0
        for (let j = 0; j < rgba.length; j += 4) {
          if (rgba[j + 3] !== 255) throw Error(name + ' — prześwit w skale przy x=' + o.x)
          if (rgba[j] > 170 && rgba[j + 1] > 95 && rgba[j + 2] < 85) gold++
        }
        if (gold < o.w * o.h * 0.02) issues.push(name + ' — niewidoczna żyła złota przy x=' + o.x)
      }
      await prepareBackdrop(level.background)
      if (!(pictures[backdrops[level.background]]?.naturalWidth >= 1200))
        throw Error(name + ' — nie załadowano tła HD')
      const positions = new Set()
      for (const fraction of [0, 0.5, 1]) {
        const x = fraction * (level.width - w)
        const y = Math.max(0, Math.min(level.height - h, sim.spawn.y - 551))
        // Check before terrain is drawn so even single-pixel gaps are visible.
        ctx.clearRect(0, 0, w, h)
        world(ctx, empty, x, y, w, h)
        const bg = ctx.getImageData(0, 0, w, h).data
        let signature = '', lo = 255, hi = 0
        for (let j = 3; j < bg.length; j += 4) {
          if (bg[j] !== 255) {
            const px = j >> 2
            issues.push(name + ' — prześwit przy x kamery ' + x + ', piksel ' + px % w +
              ',' + Math.floor(px / w) + ', alfa ' + bg[j])
            break
          }
        }
        for (let j = 0; j < bg.length; j += 4 * 1013) {
          const light = (bg[j] + 2 * bg[j + 1] + bg[j + 2]) / 4
          lo = Math.min(lo, light)
          hi = Math.max(hi, light)
          signature += String.fromCharCode(light >> 3)
        }
        if (hi - lo < 35) issues.push(name + ' — zbyt jednolite tło')
        positions.add(signature)
        if (!fraction) {
          if (starts.has(signature)) issues.push(name + ' — takie samo tło jak ' + starts.get(signature))
          starts.set(signature, name)
        }
        ctx.clearRect(0, 0, w, h)
        world(ctx, level, x, y, w, h, sim)
        const game = ctx.getImageData(0, 0, w, h).data
        let visible = 0
        for (let j = 0; j < game.length; j += 4 * 37)
          if (Math.abs(game[j] - bg[j]) > 12) visible++
        if (visible < 100) issues.push(name + ' — niewidoczny pierwszy plan przy x kamery ' + x)
        if (sheet && !fraction) {
          const left = (i % 5) * 384, top = Math.floor(i / 5) * 242
          sheet.fillStyle = '#37241b'
          sheet.fillRect(left, top, 384, 242)
          sheet.drawImage(ctx.canvas, left, top, 384, 216)
          sheet.fillStyle = '#ffeac5'
          sheet.font = 'bold 15px sans-serif'
          sheet.fillText(name, left + 10, top + 234)
        }
        views++
      }
      if (positions.size !== 3) issues.push(name + ' — tło nie przesuwa się za kamerą')
    }
    return { views, issues, jpeg: sheet && sheet.canvas.toDataURL('image/jpeg', 0.93).split(',')[1] }
  }, !!output)
  if (output) {
    await mkdir(dirname(output), { recursive: true })
    await writeFile(output, Buffer.from(report.jpeg, 'base64'))
  }
  assert.deepEqual([...errors, ...report.issues], [])
  assert.equal(report.views, 90)
  console.log('30 różnych kompozycji, 90 widoków z pełnym tłem i widocznym pierwszym planem.')
} finally {
  await browser?.close()
  server.close()
  await vite.close()
}
