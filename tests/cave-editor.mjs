// Build and play a sealed chamber entirely through the editor and game UI.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const server = process.argv[2] ? null : await createServer({
  server: { host: '127.0.0.1', port: 5191, strictPort: true, hmr: false, watch: null },
  logLevel: 'error',
})
let browser
try {
  await server?.listen()
  browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(12000)
  await page.goto(process.argv[2] || server.resolvedUrls.local[0])
  const game = (key) => page.locator('#ui [data-act="' + key + '"]:visible').first().click()
  const editor = (key) => page.locator('#editorRoot [data-action="' + key + '"]:visible').first().click()
  const canvas = page.locator('.ew-world')
  const sheet = () => page.evaluate(() => trail.editor.exportLevel())
  const add = async (type, props) => {
    await page.locator('[data-kind="' + type + '"]').click()
    await canvas.click({ position: { x: 420, y: 170 } })
    for (const [key, value] of Object.entries(props)) {
      const field = page.locator('[data-field="' + key + '"]')
      await field.fill(String(value))
      await field.press('Enter')
    }
    assert.deepEqual((await sheet()).objects.at(-1), { type, ...props })
    await page.keyboard.press('Escape')
  }
  await game('editor')
  await canvas.waitFor()
  await add('stone', { x: 230, y: 340, w: 60, h: 220 })
  await add('cave', { x: 290, y: 400, w: 220, h: 160 })
  await add('chest', { x: 363, y: 560 })
  const level = await sheet()
  await editor('save')
  const pending = page.waitForEvent('download')
  await editor('export')
  const file = await (await pending).path()
  assert.deepEqual(JSON.parse(await readFile(file, 'utf8')), level)
  await page.reload()
  await game('library')
  await editor('edit')
  await canvas.waitFor()
  assert.deepEqual(await sheet(), level)
  await editor('test')
  await page.locator('.editReturn').waitFor()
  const status = () => page.evaluate(() => {
    const s = trail.sim
    return [s.stones[0].gone, !!s.caves[0].revealed, s.player.treasures]
  })
  assert.deepEqual(await status(), [false, false, 0])
  await page.keyboard.press('c')
  await page.waitForFunction(() => trail.sim.stones[0].gone)
  assert.deepEqual(await status(), [true, true, 0])
  await page.keyboard.down('ArrowRight')
  await page.waitForFunction(() => trail.sim.player.treasures === 1)
  await page.keyboard.up('ArrowRight')
  await game('leave')
  await canvas.waitFor()
  assert.deepEqual(await sheet(), level)
  await editor('library')
  const chooser = page.waitForEvent('filechooser')
  await editor('import')
  await (await chooser).setFiles({ name: 'komnata.json', mimeType: 'application/json', buffer: await readFile(file) })
  await canvas.waitFor()
  assert.deepEqual(await sheet(), level)
  await editor('save')
  await editor('library')
  const example = await readFile(new URL('../przyklady/ukryta-komnata.json', import.meta.url))
  const picker = page.waitForEvent('filechooser')
  await editor('import')
  await (await picker).setFiles({ name: 'ukryta-komnata.json', mimeType: 'application/json', buffer: example })
  await canvas.waitFor()
  assert.deepEqual(await sheet(), JSON.parse(example.toString()))
  assert.deepEqual(await page.evaluate(() => trail.editor.validate()), [])
  await editor('test')
  await page.locator('.editReturn').waitFor()
  assert.deepEqual(await page.evaluate(() => [trail.sim.caves.length, trail.sim.stones.length]), [2, 2])
  assert.deepEqual(errors, [])
  console.log('Cave editor OK: placement, dimensions, save, JSON round-trip, reload, blast, treasure and return.')
} finally {
  await browser?.close()
  await server?.close()
}
