import { clock } from './stage.js'
import { path, limit } from './world.js'
import { t, language } from './i18n.js'

// Keyboard hints from the level data, retold for the touch controls.
const hints = new Map([
  ['Przytrzymaj spację, żeby skoczyć wyżej.', ['Przytrzymaj Skok, żeby skoczyć wyżej.', 'Hold Jump to jump higher.']],
  ['Strzelaj klawiszem X lub skocz na bandytę.', ['Dotknij przycisku Strzał lub skocz na bandytę.', 'Tap Shoot or jump on an outlaw.']],
  ['Przytrzymaj Shift podczas biegu, by skakać dalej.', ['Wychyl drążek do końca, żeby skakać dalej z rozbiegu.', 'Push the stick all the way to jump farther from a run.']],
  ['Na drabinie użyj ↑ lub ↓. Szukaj błysku w kryjówkach!', ['Na drabinie przesuń drążek w górę lub w dół.', 'On a ladder, move the stick up or down.']],
  ['Zejdź z pomostu skrótem ↓ i spacja.', ['Skieruj drążek w dół i dotknij przycisku Skok.', 'Point the stick down and tap Jump.']],
  ['Pęknięta skała  •  ↓ + dynamit', ['Drążek w dół + Dynamit', 'Stick down + Dynamite']],
  ['Ukryte przejście! Zejdź po drabinie ↓', ['Przesuń drążek w dół, żeby zejść po drabinie.', 'Move the stick down to climb down the ladder.']],
])
// The stage passes on messages already translated, the simulation in Polish.
function touchHint(note) {
  for (const [source, [pl, en]] of hints) if (note === source || note === t(source)) return t(pl, en)
  return t(note)
}
const picture = (name) => '<img draggable="false" alt="" src="' + path(name) + '">'
const svg = (shapes) =>
  '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  shapes +
  '</svg>'
const action = (id, [pl, en], art) =>
  '<button class="pad-action" data-touch="' +
  id +
  '" type="button" aria-label="' +
  t(pl, en) +
  '" tabindex="-1">' +
  art +
  '<span>' +
  t(pl, en) +
  '</span></button>'
const stat = (name) => '<span class="pad-stat">' + picture(name) + '<b data-stat="' + name + '"></b></span>'
function layout() {
  const jump = svg(
    '<path d="M7 20 20 6l13 14h-8v10H15V20Z" fill="currentColor"/><path d="M13 35h14M5 26l3 3m27-3-3 3"/>',
  )
  const shoot = svg(
    '<circle cx="20" cy="20" r="13"/><path d="M20 2v8m0 20v8M2 20h8m20 0h8"/><circle cx="20" cy="20" r="2" fill="currentColor"/>',
  )
  return (
    '<div class="pad-top"><div class="pad-name">' +
    picture('badge') +
    '<strong data-stat="title"></strong></div>' +
    '<div class="pad-status"><div class="pad-info"><span class="pad-lives"></span>' +
    stat('ammo') +
    stat('dynamite') +
    '</div><div class="pad-info">' +
    stat('coin') +
    '<span class="pad-stat">' + picture('gem') + '<span class="pad-gems"><b data-stat="gem"></b><i data-stat="blessings"><i></i><i></i><i></i></i></span></span>' +
    stat('clock') +
    '</div></div></div>' +
    '<div class="pad-boss" hidden><span data-stat="phase"></span><meter min="0" max="1" value="1" aria-label="' + t('Zdrowie herszta', "Boss's health") + '"></meter></div>' +
    '<div class="pad-hint" hidden></div>' +
    '<div class="pad-stick" data-touch="stick" role="group" aria-label="' + t('Drążek ruchu i wspinaczki', 'Move and climb stick') + '">' +
    '<div class="pad-directions"><i></i><i></i><i></i><i></i></div><div class="pad-knob"></div><span class="pad-run">' + t('Bieg', 'Run') + '</span></div>' +
    '<div class="pad-buttons">' +
    action('shoot', ['Strzał', 'Shoot'], shoot) +
    action('jump', ['Skok', 'Jump'], jump) +
    action('throw', ['Dynamit', 'Dynamite'], picture('dynamite')) +
    '</div>' +
    action('interact', ['Sklep', 'Shop'], picture('coin'))
  )
}

// Each pointer owns one control until lift/cancel. Short taps survive until the
// next 120 Hz physics step even if the whole tap fits between rendered frames.
export class TouchControls {
  constructor(canvas) {
    this.canvas = canvas
    this.root = document.documentElement
    this.el = document.querySelector('#touch-controls')
    this.build()
    this.slots = new Map()
    this.taps = new Set()
    this.axes = {}
    this.active = false
    for (const area of [this.el, canvas]) {
      area.addEventListener('pointerdown', (e) => this.start(e))
      area.addEventListener('pointermove', (e) => this.move(e))
      area.addEventListener('pointerup', (e) => this.end(e, false))
      for (const type of ['pointercancel', 'lostpointercapture']) area.addEventListener(type, (e) => this.end(e, true))
      area.addEventListener('contextmenu', (e) => {
        if (this.active) e.preventDefault()
      })
    }
    const resize = () => {
      if (!this.active) return
      this.clear()
      this.place()
    }
    window.addEventListener('resize', resize)
    window.addEventListener('orientationchange', resize)
    window.addEventListener('pagehide', () => this.clear())
  }
  // Rebuilt when the player switches the language in the menu.
  build() {
    this.language = language
    this.el.innerHTML = layout()
    this.controls = Object.fromEntries([...this.el.querySelectorAll('[data-touch]')].map((b) => [b.dataset.touch, b]))
    this.stat = Object.fromEntries([...this.el.querySelectorAll('[data-stat]')].map((b) => [b.dataset.stat, b]))
    this.knob = this.el.querySelector('.pad-knob')
    this.buttons = this.el.querySelector('.pad-buttons')
    this.hearts = this.el.querySelector('.pad-lives')
    this.boss = this.el.querySelector('.pad-boss')
    this.meter = this.boss.querySelector('meter')
    this.hint = this.el.querySelector('.pad-hint')
    this.controls.interact.hidden = true
    // The shop replaces the controls as soon as the pointer goes down.
    // Suppress the subsequent synthetic click on the item under that finger.
    this.controls.interact.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false })
  }
  get enabled() {
    return this.root.classList.contains('touch-device')
  }
  show(stage) {
    this.clear()
    if (this.language !== language) this.build()
    this.stage = stage
    this.active = !!stage && this.enabled
    this.el.hidden = !this.active
    this.root.classList.toggle('touch-playing', this.active)
    if (!this.active) return
    const p = stage.sim.player
    this.hearts.innerHTML = picture('heart').repeat(p.maxHp)
    this.lastHp = -1
    // Custom maps can have fewer gems even when the remaining saves are the same.
    delete this.stat.blessings.dataset.left
    this.stat.title.textContent = stage.label
    this.place()
    this.refresh()
  }
  place() {
    const box = this.el.getBoundingClientRect()
    const { width: w, height: h } = box
    if (!w || !h) return
    // Keep a wider field of view on tablets. On a narrow portrait screen the
    // camera pans over a smaller part of the world without stretching the art.
    const upright = h > w && h - (w * 9) / 16 > 234
    const side = limit(w * 0.027, 10, 46)
    const wideStick = limit(Math.min(h * 0.32, w * 0.18), 92, 166)
    let view = upright ? limit(Math.round(w * 1.6), 970, 1280) : 1280
    let scale = Math.min(w / view, h / 720)
    // On a 16:9 phone, the initial spawn would sit underneath the thumb.
    // Keep room for both hands and move the camera bounds with the viewport.
    if (!upright && h - 720 * scale < wideStick * 0.75) {
      const gutter = Math.max(0, side + wideStick + 18 - 174 * scale)
      view = limit(Math.floor((w - 2 * gutter) / scale), 970, 1280)
      scale = Math.min(scale, Math.max(w * 0.72, w - 2 * gutter) / view)
    }
    const spare = h - 720 * scale
    const y = upright ? limit(spare * 0.32, 79, 158) : spare * 0.18
    this.el.classList.toggle('stacked', upright)
    this.el.classList.toggle('narrow', w < 615)
    const set = (key, value) => this.root.style.setProperty('--pad-' + key, value + 'px')
    set('x', box.left + (w - view * scale) / 2)
    set('y', box.top + y)
    set('top', y)
    set('view', view)
    set('side', side)
    const stick = upright ? Math.min(limit(w * 0.36, 100, 182), (spare - y) * 0.77) : wideStick
    const size = upright
      ? Math.min(limit(w * 0.164, 50, 82), stick * 0.49)
      : limit(Math.min(h * 0.169, w * 0.09), 46, 81)
    set('stick', stick)
    set('button', size)
    const base = upright ? limit((spare - y - stick) * 0.43, 10, 118) : limit(h * 0.045, 9, 28)
    set('base', base)
    // Reserve room for the action button. Longer signs can move up by the
    // extra height of their wrapped lines without measuring text each frame.
    const controlsTop = h - base - Math.max(stick, size * 2.1)
    const bottom = Math.min(y + 720 * scale, controlsTop - Math.max(72, size + 16))
    set('bottom', bottom)
    set('hint-room', controlsTop - bottom - 20)
    this.metrics = { w, h, view, y, scale, stick, base, side, size, upright }
    this.root.style.setProperty('--pad-scale', scale)
    this.stage.viewWidth = view
    this.stage.follow(0, true)
  }
  start(e) {
    if (!this.active || e.button !== 0) return
    const manual = e.currentTarget === this.canvas
    if (manual && e.pointerType !== 'touch') return
    const node = manual ? this.canvas : e.target.closest('[data-touch]')
    if (!node || node.hidden) return
    e.preventDefault()
    const name = manual ? 'aim' : node.dataset.touch
    if ([...this.slots.values()].includes(name)) return
    this.slots.set(e.pointerId, name)
    node.setPointerCapture(e.pointerId)
    if (!manual) node.classList.add('held')
    if (name !== 'stick') this.taps.add(name)
    this.move(e)
  }
  move(e) {
    const name = this.slots.get(e.pointerId)
    if (!name) return
    if (name === 'aim') {
      const box = this.canvas.getBoundingClientRect()
      this.target = { x: ((e.clientX - box.left) * 1280) / box.width, y: ((e.clientY - box.top) * 720) / box.height }
    } else if (name === 'stick') {
      const stick = this.controls.stick
      const box = stick.getBoundingClientRect()
      const x = ((e.clientX - box.left) * 2) / box.width - 1,
        y = ((e.clientY - box.top) * 2) / box.height - 1
      const dx = Math.abs(x),
        dy = Math.abs(y)
      const horizontal = dx > 0.23 && dx > dy * 0.58
      const vertical = dy > 0.28 && dy > dx * 0.78
      this.axes = {
        left: horizontal && x < 0,
        right: horizontal && x > 0,
        up: vertical && y < 0,
        down: vertical && y > 0,
        run: horizontal && dx > 0.65,
      }
      const radius = (box.width * 0.31) / Math.max(1, Math.hypot(x, y))
      this.knob.style.transform = 'translate(' + x * radius + 'px,' + y * radius + 'px)'
      stick.classList.toggle('running', this.axes.run)
    }
  }
  end(e, cancelled) {
    const key = this.slots.get(e.pointerId)
    if (!key) return
    this.slots.delete(e.pointerId)
    if (cancelled) this.taps.delete(key)
    this.controls[key]?.classList.remove('held')
    if (key === 'stick') this.center()
  }
  center() {
    this.axes = {}
    this.controls.stick.classList.remove('running')
    this.knob.style.transform = ''
  }
  clear() {
    for (const [id, key] of this.slots) {
      const element = this.controls[key] || this.canvas
      if (element.hasPointerCapture(id)) element.releasePointerCapture(id)
      element.classList.remove('held')
    }
    this.slots.clear()
    this.taps.clear()
    this.target = null
    this.center()
  }
  apply(input) {
    if (!this.active) return
    for (const key in this.axes) if (this.axes[key]) input[key] = true
    const add = (key) => {
      if (key === 'aim' && this.target) {
        input.shoot = true
        input.aimX = this.target.x + this.stage.cx
        input.aimY = this.target.y + this.stage.cy
      } else if (key !== 'stick') input[key] = true
    }
    for (const key of this.slots.values()) add(key)
    for (const key of this.taps) add(key)
    this.taps.clear()
  }
  refresh() {
    if (!this.active) return
    const { sim: s, message, until } = this.stage
    const { player: p } = s
    const { w, h, view, y, scale, stick, base, side, size, upright } = this.metrics
    const px = (p.x - this.stage.cx - view / 2) * scale + w / 2
    const py = (p.y - this.stage.cy) * scale + y
    this.buttons.classList.toggle(
      'over-player',
      !upright && px > w - side - size * 2.15 - 18 && py > h - base - size * 2.1,
    )
    this.controls.stick.classList.toggle('over-player', !upright && px < side + stick + 14 && py > h - base - stick)
    const set = (node, value) => {
      if (node.textContent !== String(value)) node.textContent = value
    }
    if (this.lastHp !== p.hp) {
      this.lastHp = p.hp
      ;[...this.hearts.children].forEach((el, i) => el.classList.toggle('empty', i >= p.hp))
    }
    set(this.stat.ammo, p.ammo)
    set(this.stat.dynamite, p.dynamite)
    set(this.stat.coin, p.coins)
    set(this.stat.gem, p.gems + '/' + s.totalGems)
    if (this.stat.blessings.dataset.left !== String(p.blessings)) {
      this.stat.blessings.dataset.left = p.blessings
      this.stat.blessings.setAttribute('aria-label', t('Pozostałe ratunki {n}', 'Rescues left {n}', { n: p.blessings }))
      for (const [i, mark] of Array.from(this.stat.blessings.children).entries()) {
        mark.classList.toggle('ready', i < p.blessings)
        mark.hidden = i >= s.totalGems
      }
    }
    set(this.stat.clock, clock(s.time))
    this.stat.ammo.classList.toggle('loading-round', !!p.reloading)
    this.controls.throw.classList.toggle('spent', !p.dynamite || p.nextBomb > 0)
    this.controls.shoot.classList.toggle('spent', !p.ammo || !!p.reloading)
    const action = s.action && !p.dead ? s.action : ''
    const button = this.controls.interact
    if (button.hidden === !!action) button.hidden = !action
    if (action && button.getAttribute('aria-label') !== t(action)) {
      button.setAttribute('aria-label', t(action))
      set(button.querySelector('span'), t(action))
      const art = { 'Wejdź': 'gate-open', 'Otwórz': 'chest', 'Wróć': 'gate-open', 'Sklep': 'coin' }
      button.querySelector('img').src = path(art[action])
    }
    const boss = s.boss && !s.inVault
    if (this.boss.hidden === !!boss) this.boss.hidden = !boss
    if (boss) {
      set(this.stat.phase, t('Herszt', 'Boss') + ' · ' + s.boss.phase + '/3')
      const hp = s.boss.hp / s.boss.maxHp
      if (this.meter.value !== hp) this.meter.value = hp
    }
    const titleHidden = !!s.boss || s.time > 4.2
    this.el.classList.toggle('hide-title', titleHidden)
    const note = p.dead
      ? s.spawn.type === 'checkpoint'
        ? t('Powrót do chorągwi…', 'Back to the flag…')
        : t('Powrót na początek…', 'Back to the start…')
      : action
        ? ''
        : s.prompt || (s.time < until ? message : '')
    if (this.hint.hidden === !!note) this.hint.hidden = !note
    this.hint.classList.toggle('above-cave', s.underground || s.inVault)
    set(this.hint, note && touchHint(note))
  }
}
