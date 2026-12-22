import Phaser from 'phaser'
import './style.css'
import './mobile-menus.css'
import './touch.css'
import { loadArt, prepareBackdrop, world, icon, path, limit } from './world.js'
import { Stage } from './stage.js'
import { TouchControls } from './touch.js'
import { levels, chapters, chapterSize } from './levels.js'
import { Simulation, DIFFICULTIES, SHOP, readSkills } from './sim.js'
import { Soundtrack } from './audio.js'
import { markup, paintHeroes } from './menu.js'
import { createEditor, editorSaveKeys } from './editor.js'
import { t, setLanguage, syncLanguage, languageKey } from './i18n.js'

const ui = document.querySelector('#ui'),
  frame = document.querySelector('#frame'),
  gameRoot = document.querySelector('#game')
const key = 'zloty-szlak.progress.1'
const gameKeys = [key, ...editorSaveKeys]
const root = document.documentElement
root.classList.toggle('touch-device', navigator.maxTouchPoints > 0 || matchMedia('(pointer: coarse)').matches)
const resize = () => root.style.setProperty('--scale', Math.min(innerWidth / 1280, innerHeight / 720))
window.addEventListener('resize', resize)
resize()
for (const [v, k] of Object.entries({
  cover: 'title',
  badge: 'badge',
  paper: 'paper',
  wood: 'timber',
  'menu-gold': 'menu-gold',
  'menu-brown': 'menu-brown',
  'menu-teal': 'menu-teal',
  'menu-red': 'menu-red',
  'menu-round': 'menu-round',
  card: 'card',
}))
  root.style.setProperty('--' + v, 'url("' + path(k) + '")')
const defaultSave = {
  unlocked: 1,
  hero: 'cowboy',
  results: [],
  skills: {},
  options: {
    allLevels: false,
    difficulty: 'normal',
    hd: !root.classList.contains('touch-device'),
    shake: true,
    particles: true,
    sfx: 75,
    music: 45,
    sfxOff: false,
    musicOff: false,
    muted: false,
  },
}
const toast = document.querySelector('#toast')
let toastTimer
function notice(s) {
  toast.textContent = s
  toast.hidden = false
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.hidden = true), 3700)
}
// A late stage played by free choice must not advance the campaign past unfinished stages.
// This also opens chapter II for saves that ended at the first fort in v1.0.
function campaignProgress(unlocked, results) {
  let count = limit(unlocked, 1, levels.length)
  while (count < levels.length && results[count - 1]?.stars) count++
  return count
}
function readResult(r) {
  if (
    !Number.isInteger(r?.stars) ||
    r.stars < 1 ||
    r.stars > 3 ||
    !Number.isFinite(r.time) ||
    r.time < 0 ||
    !Number.isSafeInteger(r.treasures) ||
    r.treasures < 0
  )
    return null
  const result = { stars: r.stars, time: r.time, treasures: r.treasures }
  if (Number.isInteger(r.gems)) result.gems = limit(r.gems, 0, 3)
  if (typeof r.vaultOpened === 'boolean') result.vaultOpened = r.vaultOpened
  return result
}
function readOptions(raw) {
  const options = { ...defaultSave.options }
  for (const [name, fallback] of Object.entries(options)) {
    const value = raw?.[name]
    if (typeof fallback === 'boolean' && typeof value === 'boolean') options[name] = value
    if (typeof fallback === 'number' && Number.isFinite(value)) options[name] = limit(value, 0, 100)
  }
  if (typeof raw?.difficulty === 'string' && Object.hasOwn(DIFFICULTIES, raw.difficulty)) {
    options.difficulty = raw.difficulty
  }
  return options
}
function restore(raw) {
  try {
    const a = JSON.parse(raw)
    if (a && Array.isArray(a.results) && Number.isInteger(a.unlocked)) {
      const results = a.results.slice(0, levels.length).map(readResult)
      const unlocked = campaignProgress(a.unlocked, results)
      return {
        unlocked,
        hero: a.hero === 'cowgirl' ? 'cowgirl' : 'cowboy',
        results,
        skills: readSkills(a.skills),
        options: readOptions(a.options),
        flag: Number.isInteger(a.flag?.index) && a.flag.index >= 0 && a.flag.index < unlocked ? a.flag : null,
        freeFlag:
          Number.isInteger(a.freeFlag?.index) &&
          a.freeFlag.index >= unlocked &&
          a.freeFlag.index < levels.length
            ? a.freeFlag
            : null,
      }
    }
  } catch {
    notice(t('Nie udało się odczytać zapisu gry.', 'Could not read the saved game.'))
  }
  return structuredClone(defaultSave)
}
function clearGameData() {
  // Pages on the same origin can belong to other games. Leave all their data alone.
  const store = window.localStorage
  const previous = gameKeys.map((k) => [k, store.getItem(k)])
  const removed = []
  try {
    for (const [k, value] of previous) {
      if (value === null) continue
      store.removeItem(k)
      removed.push([k, value])
    }
  } catch (error) {
    for (const [k, value] of removed) store.setItem(k, value)
    throw error
  }
}
const interval = 1 / 120
class Trail extends Phaser.Scene {
  constructor() {
    super('trail')
  }
  create() {
    this.mode = 'loading'
    this.desktop = /Electron\//.test(navigator.userAgent)
    this.save = structuredClone(defaultSave)
    this.readProgress()
    this.soundtrack = new Soundtrack()
    this.volume()
    this.held = new Set()
    this.pressed = new Set()
    this.pad = {}
    this.padHeld = new Set()
    this.pointer = { down: false }
    this.touch = new TouchControls(this.game.canvas)
    this.accum = 0
    this.editor = createEditor({
      root: document.querySelector('#editorRoot'),
      render: world,
      icon,
      onTest: (l) => this.startLevel(l, 'test'),
      onPlay: (l) => this.startLevel(l, 'custom'),
      onExit: () => this.menu(),
      sound: (n) => this.soundtrack.sfx(n),
    })
    this.attach()
    this.events.on(Phaser.Scenes.Events.RENDER, () => {
      if (!this.stage || gameRoot.hidden) return
      if (this.mode !== 'play' && !this.redraw) return
      this.redraw = false
      const c = this.game.canvas.getContext('2d')
      c.save()
      const r = c.canvas.width / 1280
      c.setTransform(r, 0, 0, r, 0, 0)
      this.stage.render(c)
      c.restore()
    })
    Promise.all([
      loadArt(),
      document.fonts.load('400 24px Rye'),
      document.fonts.load('900 23px Nunito'),
      document.fonts.load('700 26px Alegreya'),
    ])
      .then(() => {
        this.resolution()
        this.menu()
        if (import.meta.env.DEV) window.trail = this
      })
      .catch((e) => {
        console.error(e)
        ui.textContent = t(
          'Nie udało się otworzyć dekoracji. Sprawdź kompletność katalogu gry i odśwież stronę.',
          'Could not load the scenery. Check that the game folder is complete and reload the page.',
        )
      })
  }
  readProgress() {
    let raw
    try {
      raw = localStorage.getItem(key)
    } catch {
      if (this.savedText === undefined) notice(t('Zapis jest niedostępny w tym trybie przeglądarki.', 'Saving is unavailable in this browser mode.'))
      this.savedText = null
      return false
    }
    // A full reset is handled separately, after the editor keys have also been removed.
    if (raw === this.savedText || raw === null) return false
    this.savedText = raw
    const previous = this.save.options
    this.save = restore(raw)
    if (!this.soundtrack) return true
    this.volume()
    if (previous.hd !== this.save.options.hd) this.resolution()
    if (this.mode === 'heroes' && this.fromHero === 'menu') this.resumeFlag = this.flagFor(this.requested)
    if (this.stage) this.stage.options = this.save.options
    if (this.sim && this.kind === 'campaign') {
      if (this.save.skills.frost && !this.sim.skills.frost) this.sim.freezePlatforms()
      Object.assign(this.sim.skills, this.save.skills)
    }
    return true
  }
  write() {
    try {
      const raw = JSON.stringify(this.save)
      localStorage.setItem(key, raw)
      this.savedText = raw
      return true
    } catch {
      notice(t('Nie można zapisać postępów. Sprawdź miejsce na dysku i ustawienia przeglądarki.', 'Cannot save progress. Check disk space and browser settings.'))
      return false
    }
  }
  get availableLevels() {
    return this.save.options.allLevels ? levels.length : this.save.unlocked
  }
  get continueFlag() {
    return (this.save.options.allLevels && this.save.freeFlag) || this.save.flag
  }
  flagFor(index) {
    return [this.save.flag, this.save.freeFlag].find((flag) => flag?.index === index)
  }
  get flagKey() {
    // Another tab can advance the campaign while this stage is running.
    if (this.index >= this.save.unlocked) return 'freeFlag'
    return this.save.flag?.index > this.index ? null : 'flag'
  }
  volume() {
    const a = this.save.options
    this.soundtrack.setVolume(
      a.muted || a.musicOff ? 0 : a.music * 0.01,
      a.muted || a.sfxOff ? 0 : a.sfx * 0.01,
    )
  }
  resolution() {
    const r = this.save.options.hd ? 1.5 : 1
    this.scale.resize(1280 * r, 720 * r)
    this.redraw = true
  }
  show(mode, select = '') {
    const scroll = mode === this.mode ? ui.querySelector('.veil')?.scrollTop : 0
    this.mode = mode
    this.redraw = true
    this.held.clear()
    this.pressed.clear()
    this.pointer.down = false
    // The button that closed a menu must not also jump or throw dynamite.
    if (mode === 'play')
      this.padHeld = new Set(['jump', 'throw', 'shoot', 'interact'].filter((k) => this.pad[k]))
    ui.innerHTML = markup(this)
    if (scroll && ui.querySelector('.veil')) ui.querySelector('.veil').scrollTop = scroll
    frame.dataset.screen = mode
    gameRoot.hidden = !this.stage
    frame.hidden = mode === 'editor'
    this.touch.show(mode === 'play' ? this.stage : null)
    if (mode === 'heroes') paintHeroes(0)
    if (select) ui.querySelector('[data-act="' + select + '"]:enabled')?.focus({ preventScroll: true })
  }
  menu() {
    this.editor.hide()
    this.sim = null
    this.stage = null
    this.index = -1
    this.soundtrack.play('menu')
    this.soundtrack.pause(false)
    this.show('menu')
  }
  resetSession() {
    this.editor.reset()
    this.savedText = null
    this.save = structuredClone(defaultSave)
    this.resumeFlag = null
    this.kind = null
    this.chapter = 0
    this.volume()
    this.resolution()
    if (document.fullscreenElement) this.full()
    this.menu()
    notice(t('Zresetowano grę. Możesz zacząć od pierwszego poziomu.', 'The game has been reset. You can start from the first level.'))
  }
  edit(view) {
    this.sim = this.stage = null
    this.soundtrack.play('menu')
    this.soundtrack.pause(false)
    this.show('editor')
    this.editor[view]()
  }
  startLevel(level, kind = 'campaign', flag = null) {
    this.editor.hide()
    this.kind = kind
    this.index = kind === 'campaign' ? levels.indexOf(level) : -1
    this.sim = new Simulation(
      level,
      (n, e) => this.event(n, e),
      this.save.options.difficulty,
      kind === 'campaign' ? this.save.skills : {},
      this.save.hero,
    )
    const restored = flag && this.sim.restoreFlag(flag)
    if (!restored && this.save[this.flagKey]?.index === this.index) {
      this.save[this.flagKey] = null
      this.write()
    }
    const title =
      kind === 'test'
        ? t('Test planszy', 'Level test')
        : kind === 'custom'
          ? t('Moje poziomy', 'My levels')
          : this.index + 1 + '. ' + t(level.name)
    this.stage = new Stage(this.sim, this.save.hero, title, this.save.options)
    if (restored) this.stage.notice(t('Wyprawa wznowiona', 'Journey resumed') + '  •  ' + t(level.name), 3.8)
    else if (this.index === 0)
      this.stage.notice(
        this.touch.enabled && !this.lastPad
          ? t('Wychyl drążek do końca, żeby biec.', 'Push the stick all the way to run.')
          : this.lastPad
            ? t('Ruch  ← / →     •     Bieg  RT     •     Skok  A', 'Move  ← / →     •     Run  RT     •     Jump  A')
            : t('Ruch  A / D     •     Bieg  Shift     •     Skok  Spacja', 'Move  A / D     •     Run  Shift     •     Jump  Space'),
        5.5,
      )
    this.accum = 0
    this.soundtrack.play(level.music)
    this.soundtrack.pause(false)
    this.show('play')
  }
  event(n, e) {
    this.stage.event(n, e)
    if (n !== 'hint') this.soundtrack.sfx(n)
    if (n === 'boss') this.soundtrack.play('boss')
    if (n === 'respawn' || (n === 'defeat' && e.type === 'boss')) this.soundtrack.play(this.sim.level.music)
    if (n === 'shop') this.show('shop')
    if (this.kind === 'campaign') {
      const purchase = n === 'buy'
      const caveLoot = this.sim.underground && ['chest', 'secret', 'gem', 'coin'].includes(n)
      if (['checkpoint', 'shatter', 'gem', 'blessing', 'vaultChest'].includes(n) || purchase || caveLoot) {
        this.readProgress()
        if (purchase) this.save.skills = { ...this.sim.skills }
        const flag = this.sim.checkpoint()
        if (flag && this.flagKey) {
          this.save[this.flagKey] = { index: this.index, ...flag }
          if (this.flagKey === 'flag') this.save.freeFlag = null
        }
        if (flag || purchase) this.write()
      }
    }
    if (n === 'finish') {
      const { time, player: p, totalTreasures, deaths } = this.sim
      this.stars = 1 + Number(p.treasures * 2 >= totalTreasures) + Number(!deaths)
      if (this.kind === 'campaign') {
        this.readProgress()
        if (this.save[this.flagKey]?.index === this.index) this.save[this.flagKey] = null
        const r = this.save.results[this.index]
        this.save.results[this.index] = {
          stars: Math.max(this.stars, r?.stars || 0),
          time: Math.min(time, r?.time ?? Infinity),
          treasures: Math.max(p.treasures, r?.treasures || 0),
          gems: Math.max(p.gems, r?.gems || 0),
          vaultOpened: this.sim.vaultOpened || !!r?.vaultOpened,
        }
        this.save.unlocked = campaignProgress(this.save.unlocked, this.save.results)
        // Promote a free-play checkpoint once the campaign reaches its level.
        if (this.save.freeFlag?.index === this.save.unlocked - 1 && !this.save.flag)
          this.save.flag = this.save.freeFlag
        if (this.save.freeFlag?.index < this.save.unlocked) this.save.freeFlag = null
        this.write()
      }
      this.soundtrack.pause(true)
      this.show('results')
    }
  }
  async full() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await root.requestFullscreen()
    } catch {
      notice(t('Pełny ekran jest niedostępny w tym oknie.', 'Full screen is unavailable in this window.'))
    }
  }
  act(id) {
    if (!id) return
    this.readProgress()
    const a = this.save.options
    if (id === 'fullscreen') {
      this.full()
      return
    }
    if (id === 'exit') {
      if (this.desktop || window.opener) window.close()
      if (!this.desktop) {
        this.soundtrack.pause(true)
        if (document.fullscreenElement) this.full()
        this.show('farewell')
      }
      return
    }
    if (id === 'mute') {
      a.muted = !a.muted
      this.volume()
      this.write()
      this.show('menu')
      return
    }
    if (id === 'menu') {
      this.menu()
      return
    }
    if (id.startsWith('lang-')) {
      if (setLanguage(id.slice(5))) this.show(this.mode, id)
      return
    }
    if (id === 'play' || id.startsWith('level-')) {
      this.resumeFlag = id === 'play' ? this.continueFlag : null
      this.requested =
        id === 'play' ? (this.resumeFlag?.index ?? this.save.unlocked - 1) : Number(id.slice(6))
      if (this.requested >= this.availableLevels) return
      prepareBackdrop(levels[this.requested].background)
      this.fromHero = this.mode
      this.show('heroes')
      return
    }
    if (id === 'cowboy' || id === 'cowgirl') {
      if (this.requested >= this.availableLevels) return this.act('levels')
      this.save.hero = id
      this.write()
      this.startLevel(levels[this.requested], 'campaign', this.resumeFlag)
      return
    }
    if (id === 'levels') {
      if (this.stage) this.menu()
      this.chapter = Math.floor((this.save.unlocked - 1) / chapterSize)
      this.show('levels')
      return
    }
    if (id.startsWith('chapter-')) {
      this.chapter = limit(Number(id.slice(8)), 0, chapters.length - 1)
      this.show('levels', id)
      return
    }
    if (id.startsWith('mode-')) {
      const value = id.slice(5)
      if (!Object.hasOwn(DIFFICULTIES, value)) return
      a.difficulty = value
      this.write()
      this.show(this.mode, id)
      return
    }
    if (id === 'editor' || id === 'library') {
      this.edit(id === 'editor' ? 'open' : 'library')
      return
    }
    if (id === 'leave') {
      if (this.kind === 'campaign') this.menu()
      else this.edit(this.kind === 'test' ? 'resume' : 'library')
      return
    }
    if (id === 'restart') {
      this.startLevel(this.sim.level, this.kind)
      return
    }
    if (id === 'next') {
      if (this.index === levels.length - 1) {
        this.soundtrack.play('menu')
        this.soundtrack.pause(false)
        this.show('ending')
      } else if (this.index + 1 < this.availableLevels) {
        const next = this.index + 1
        this.startLevel(levels[next], 'campaign', this.flagFor(next))
      } else this.act('levels')
      return
    }
    if (id === 'pause' && this.mode === 'play') {
      this.soundtrack.pause(true)
      this.show('pause')
      return
    }
    if (id === 'resume') {
      this.soundtrack.pause(false)
      this.show('play')
      return
    }
    if (id === 'license') {
      this.show('license')
      return
    }
    if (id === 'settings' || id === 'help' || id === 'credits') {
      this.fromPanel = this.mode
      this.show(id)
      return
    }
    if (id === 'reset-settings' && this.mode === 'settings') {
      this.show('reset', 'cancel-reset')
      return
    }
    if (id === 'confirm-reset' && this.mode === 'reset') {
      try {
        clearGameData()
      } catch {
        notice(t('Nie udało się zresetować gry. Sprawdź dostęp do pamięci lokalnej.', 'Could not reset the game. Check access to local storage.'))
        return
      }
      this.resetSession()
      return
    }
    if (id.startsWith('opt-')) {
      const prop = id.slice(4)
      a[prop] = !a[prop]
      if (prop === 'hd') this.resolution()
      this.write()
      this.volume()
      this.show('settings', id)
      return
    }
    if (id.startsWith('buy-')) {
      if (this.sim.buy(id.slice(4))) this.show('shop', id)
      return
    }
    if (id === 'back' || id === 'cancel-reset') {
      switch (this.mode) {
        case 'play':
          this.act('pause')
          break
        case 'pause':
        case 'shop':
          this.act('resume')
          break
        case 'heroes':
          this.show(this.fromHero)
          break
        case 'license':
          this.show('credits', 'license')
          break
        case 'reset':
          this.show('settings', 'reset-settings')
          break
        case 'credits':
        case 'help':
        case 'settings':
          this.show(this.fromPanel)
          break
        case 'levels':
        case 'farewell':
        case 'ending':
          this.menu()
          break
        case 'results':
          this.act(this.index === levels.length - 1 ? 'next' : 'leave')
          break
      }
    }
  }
  moveFocus(dir) {
    const choices = [...ui.querySelectorAll('button:enabled:not(.closeButton),input')]
    if (!choices.length) return
    const i = choices.indexOf(document.activeElement)
    if (i >= 0 && document.activeElement.type === 'range' && ['left', 'right'].includes(dir)) {
      const range = document.activeElement
      if (dir === 'right') range.stepUp()
      else range.stepDown()
      range.dispatchEvent(new Event('input', { bubbles: true }))
      return
    }
    const step =
      this.mode === 'levels' &&
      document.activeElement?.classList.contains('level') &&
      ['up', 'down'].includes(dir)
        ? 3
        : 1
    const target =
      i < 0 ? 0 : (i + (['up', 'left'].includes(dir) ? -step : step) + choices.length) % choices.length
    ui.querySelectorAll('.chosen').forEach((b) => b.classList.remove('chosen'))
    choices[target].focus({ preventScroll: true })
    choices[target].scrollIntoView({ block: 'nearest', inline: 'nearest' })
    choices[target].classList.add('chosen')
  }
  confirm() {
    const b = ui.contains(document.activeElement)
      ? document.activeElement
      : ui.querySelector('button:enabled:not(.closeButton)')
    b?.click()
  }
  attach() {
    // Discard stale sessions before another tab can save a deleted campaign or draft again.
    window.addEventListener('storage', (event) => {
      if (event.storageArea !== localStorage) return
      if (event.key === languageKey) {
        if (syncLanguage() && ['menu', 'levels', 'heroes', 'settings', 'credits', 'help'].includes(this.mode))
          this.show(this.mode, document.activeElement?.dataset.act)
        return
      }
      if (event.key === key && event.newValue !== null) {
        if (this.readProgress() && ['menu', 'levels', 'heroes', 'settings', 'shop'].includes(this.mode)) {
          this.show(this.mode, document.activeElement?.dataset.act)
        }
        return
      }
      // localStorage.clear() in another tab reports key === null.
      if (event.key !== null && (event.newValue !== null || !gameKeys.includes(event.key))) return
      if (gameKeys.every((k) => localStorage.getItem(k) === null)) this.resetSession()
    })
    const unlock = () => {
      this.lastPad = false
      this.soundtrack.unlock()
    }
    window.addEventListener(
      'pointerdown',
      (event) => {
        unlock()
        if (event.pointerType === 'touch' && !this.touch.enabled) {
          root.classList.add('touch-device')
          if (this.mode === 'play') this.touch.show(this.stage)
        }
      },
      { capture: true },
    )
    ui.addEventListener('click', (e) => {
      const b = e.target.closest('button:enabled')
      if (!b) return
      this.soundtrack.sfx('click')
      this.act(b.dataset.act)
    })
    ui.addEventListener('pointermove', () =>
      ui.querySelectorAll('.chosen').forEach((b) => b.classList.remove('chosen')),
    )
    ui.addEventListener('input', (e) => {
      const v = e.target.dataset.option
      if (!v) return
      this.readProgress()
      this.save.options[v] = Number(e.target.value)
      e.target.nextElementSibling.textContent = e.target.value + '%'
      this.volume()
      this.write()
    })
    window.addEventListener('keydown', (e) => {
      if (!e.repeat) unlock()
      if (e.code === 'F11') {
        e.preventDefault()
        if (!e.repeat) this.full()
        return
      }
      if (['editor', 'loading'].includes(this.mode) || e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.code
      if (this.mode === 'levels' && (k === 'PageUp' || k === 'PageDown')) {
        e.preventDefault()
        this.act('chapter-' + limit(this.chapter + (k === 'PageUp' ? -1 : 1), 0, chapters.length - 1))
        return
      }
      if (k === 'Escape' || (k === 'KeyP' && (this.mode === 'play' || this.mode === 'pause'))) {
        e.preventDefault()
        if (!e.repeat) this.act('back')
        return
      }
      if (this.mode === 'play') {
        if (!e.repeat) this.pressed.add(k)
        this.held.add(k)
        if (k === 'Space' || k.startsWith('Arrow')) e.preventDefault()
      } else if (k.startsWith('Arrow')) {
        e.preventDefault()
        this.moveFocus(k.slice(5).toLowerCase())
      } else if (k === 'Enter' || k === 'Space') {
        e.preventDefault()
        if (!e.repeat) this.confirm()
      } else if (this.mode === 'shop' && /^(Digit|Numpad)[1-9]$/.test(k) && !e.repeat) {
        const item = SHOP[Number(k.at(-1)) - 1]
        if (item) this.act('buy-' + item.type)
      }
    })
    window.addEventListener('keyup', (e) => this.held.delete(e.code))
    const aim = (e) => {
      const b = this.game.canvas.getBoundingClientRect()
      this.pointer.x = ((e.clientX - b.left) * 1280) / b.width
      this.pointer.y = ((e.clientY - b.top) * 720) / b.height
    }
    this.game.canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch' && e.button === 0 && this.mode === 'play') {
        aim(e)
        this.pointer.down = true
        this.pressed.add('Mouse')
      }
    })
    window.addEventListener('pointermove', (e) => {
      if (this.pointer.down && e.pointerType !== 'touch') aim(e)
    })
    for (const type of ['pointerup', 'pointercancel'])
      window.addEventListener(type, (e) => {
        if (e.pointerType !== 'touch') this.pointer.down = false
      })
    const freeze = () => {
      this.held.clear()
      this.pressed.clear()
      this.pointer.down = false
      if (this.mode === 'play') this.act('pause')
    }
    window.addEventListener('blur', freeze)
    window.addEventListener('pagehide', freeze)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) freeze()
    })
  }
  gamepad() {
    if (this.padBlocked) return
    let gp
    try {
      gp = Array.from(navigator.getGamepads?.() || []).find(Boolean)
    } catch (error) {
      if (error.name !== 'SecurityError') throw error
      // An embedded game may be denied access by the host's Permissions Policy.
      this.padBlocked = true
      this.lastPad = false
      this.pad = {}
      return
    }
    if (!gp) {
      this.pad = {}
      return
    }
    const b = (n) => !!gp.buttons[n]?.pressed
    const a = {
      left: b(14) || gp.axes[0] < -0.35,
      right: b(15) || gp.axes[0] > 0.35,
      up: b(12) || gp.axes[1] < -0.35,
      down: b(13) || gp.axes[1] > 0.35,
      jump: b(0),
      throw: b(1),
      shoot: b(2),
      interact: b(3),
      run: b(5) || b(7),
      pause: b(9),
    }
    const prev = this.pad
    this.pad = a
    for (const k of this.padHeld) if (!a[k]) this.padHeld.delete(k)
    const edge = (k) => a[k] && !prev[k]
    if (Object.keys(a).some(edge)) {
      this.lastPad = true
      this.soundtrack.unlock()
    }
    if (this.mode === 'editor' || this.mode === 'loading') return
    if (edge('pause') && ['play', 'pause'].includes(this.mode)) {
      this.act('back')
      return
    }
    if (this.mode !== 'play') {
      for (const dir of ['left', 'right', 'up', 'down']) if (edge(dir)) this.moveFocus(dir)
      if (edge('jump')) this.confirm()
      else if (edge('throw')) this.act('back')
    }
  }
  inputState() {
    const k = (...ids) => ids.some((key) => this.held.has(key) || this.pressed.has(key))
    const g = { ...this.pad }
    for (const key of this.padHeld) g[key] = false
    const i = {
      left: g.left || k('ArrowLeft', 'KeyA'),
      right: g.right || k('ArrowRight', 'KeyD'),
      up: g.up || k('ArrowUp', 'KeyW'),
      down: g.down || k('ArrowDown', 'KeyS'),
      jump: g.jump || k('Space'),
      shoot: g.shoot || k('KeyX'),
      throw: g.throw || k('KeyC'),
      interact: g.interact || k('KeyE'),
      run: g.run || k('ShiftLeft', 'ShiftRight'),
    }
    if (this.pointer.down || k('Mouse')) {
      i.shoot = true
      i.aimX = this.pointer.x + this.stage.cx
      i.aimY = this.pointer.y + this.stage.cy
    }
    this.touch.apply(i)
    return i
  }
  update(time, delta) {
    this.gamepad()
    if (this.mode === 'heroes') paintHeroes(time / 1000)
    if (this.mode !== 'play') return
    this.accum += Math.min(0.1, delta / 1000)
    while (this.accum >= interval && this.mode === 'play') {
      this.sim.step(interval, this.inputState())
      this.stage.usingPad = this.lastPad
      this.stage.follow(interval)
      this.pressed.clear()
      this.accum -= interval
    }
    this.touch.refresh()
  }
}
new Phaser.Game({
  type: Phaser.CANVAS,
  width: 1920,
  height: 1080,
  parent: 'game',
  transparent: true,
  banner: false,
  scene: Trail,
  audio: { noAudio: true },
  input: { keyboard: false, mouse: false, touch: false },
  render: { clearBeforeRender: false, antialias: true },
  fps: { target: 60, smoothStep: false },
  scale: { mode: Phaser.Scale.NONE, autoCenter: Phaser.Scale.NO_CENTER },
})
