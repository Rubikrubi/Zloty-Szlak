// Play the exact same input trace in the integrated game. Skip real-time waits,
// never change coordinates, inventory, enemy state, progression or hit points.
import { chromium } from 'playwright'
import { levels, chapters, chapterSize } from '../src/levels.js'
import { traverse } from './sim-route.mjs'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
assert.equal(levels.length, 30)
assert.equal(chapters.length, 5)
assert.equal(chapterSize, 6)
const where = 'screenshots'
await mkdir(path.join(where, 'kampania'), { recursive: true })
const originalViews = ['preria', 'kanion', 'kopalnia', 'miasteczko', 'wawoz', 'twierdza']
const slug = (name) =>
  name
    .toLowerCase()
    .replaceAll('ł', 'l')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
const levelView = (level, i) => {
  const prefix = String(i + 1).padStart(2, '0') + '-'
  return i < chapterSize ? prefix + originalViews[i] : path.join('kampania', prefix + slug(level.name))
}
const b = await chromium.launch({ channel: 'chrome' })
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } })
const failures = []
p.on('pageerror', (e) => {
  console.error(e.message)
  failures.push(e.message)
})
const shot = async (n) => {
  await p.mouse.move(3, 3)
  await p.waitForTimeout(330)
  await p.screenshot({ path: path.join(where, n + '.png') })
}
const click = (k) =>
  p
    .locator('[data-act="' + k + '"]')
    .first()
    .click()
const mode = () => p.evaluate(() => trail.mode)
const checkChapter = async (chapter) => {
  assert.equal(await mode(), 'levels')
  assert.equal(await p.evaluate(() => trail.chapter), chapter)
  const start = chapter * chapterSize
  const cards = p.locator('.level:visible')
  assert.equal(await cards.count(), chapterSize)
  assert.equal(await p.locator('.level:visible:enabled').count(), chapterSize)
  assert.deepEqual(
    await cards.evaluateAll((buttons) => buttons.map((button) => button.dataset.act)),
    Array.from({ length: chapterSize }, (_, j) => 'level-' + (start + j)),
  )
}
const advance = async (start, end) => {
  await p.evaluate(
    ({ start, end }) => {
      const a = window.trail
      for (let i = start; i < end; i++) {
        a.sim.step(1 / 120, window.trace[i])
        a.stage.follow(1 / 120)
        if (i % 120 === 0) a.events.emit('render')
      }
      a.events.emit('render')
    },
    { start, end },
  )
}
try {
  await p.goto('http://127.0.0.1:5173/')
  await p.waitForFunction(() => window.trail?.mode === 'menu')
  await p.evaluate(() => {
    trail.game.loop.sleep()
    trail.soundtrack.sfx = () => {}
  })
  await shot('00-menu')
  await click('editor')
  await p.locator('.ew-world').waitFor()
  await shot('07-edytor')
  await p.locator('.ew [data-action=back]').first().click()
  await click('play')
  await shot('08-postacie')
  await click('cowboy')
  for (const [i, l] of levels.entries()) {
    const trace = []
    let bossFrame = null
    let warningFrame = null
    // Replay with the same hero, so Bruno's talents match the game.
    const result = traverse(l, {
      hero: 'cowboy',
      onStep: (s, keys) => {
        if (s.boss && s.boss.phase === 2 && !bossFrame) bossFrame = trace.length
        if (
          i === 6 &&
          warningFrame === null &&
          s.time < 3.8 &&
          s.enemies.some((e) => e.type === 'scout' && e.windup > 0 && e.windup < 0.45)
        ) {
          warningFrame = trace.length
        }
        trace.push(keys)
      },
    })
    assert.equal(result.finished, true, l.name)
    assert.equal(result.deaths, 0, l.name)
    assert.deepEqual(result.phases, (i + 1) % chapterSize === 0 ? [2, 3] : [], l.name)
    assert.equal(await mode(), 'play')
    assert.equal(await p.evaluate(() => trail.index), i)
    // The test freezes Phaser's render loop, so wait for the full-size cloth
    // before capturing a frame instead of leaving a placeholder on screen.
    await p.evaluate(async (a) => {
      const { prepareBackdrop } = await import('/src/world.js')
      await prepareBackdrop(trail.sim.level.background)
      window.trace = JSON.parse(a)
    }, JSON.stringify(trace))
    const frame =
      warningFrame ??
      [
        29, 41, 57, 38, 40, 44, 104, 35, 83, 53, 26, 61, 46, 125, 68, 47, 159, 83, 59, 231, 43, 107, 124, 77, 68, 51,
        79, 45, 37, 91,
      ][i]
    await advance(0, frame)
    await shot(levelView(l, i))
    if (i === chapterSize - 1) {
      assert.ok(bossFrame > frame, l.name)
      await advance(frame, bossFrame + 141)
      await shot('09-herszt')
      await advance(bossFrame + 141, trace.length)
    } else await advance(frame, trace.length)
    assert.equal(await mode(), 'results')
    assert.equal(await p.evaluate(() => trail.sim.deaths), 0)
    const save = await p.evaluate(() => JSON.parse(localStorage.getItem('zloty-szlak.progress.1')))
    assert.equal(save.unlocked, Math.min(levels.length, i + 2))
    assert.ok(save.results[i].time > 60)
    console.log(l.name, trace.length, save.results[i])
    if (i === chapterSize - 1) await shot('10-wynik')
    await click('next')
  }
  assert.equal(await mode(), 'ending')
  await shot('11-final')
  await click('menu')
  await p.reload()
  await p.waitForFunction(() => window.trail?.mode === 'menu')
  await click('levels')
  await checkChapter(chapters.length - 1)
  assert.equal(await p.evaluate(() => trail.save.results.filter(Boolean).length), levels.length)
  for (const chapter of chapters.keys()) {
    await click('chapter-' + chapter)
    await checkChapter(chapter)
  }
  await shot('12-wybor-poziomu')
  assert.deepEqual(failures, [])
  console.log('All 30 stages, five chapter pages, ending, persistence and screenshots OK')
} finally {
  await b.close()
}
