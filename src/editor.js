import './editor.css'
import { skies } from './backdrops.js'
import { t } from './i18n.js'

// Coordinates use a floor anchor for actors and top left for rectangular tiles.
const themes = () => [
  t('Preria', 'Prairie'),
  t('Kanion', 'Canyon'),
  t('Kopalnia', 'Mine'),
  t('Miasteczko', 'Town'),
  t('Wąwóz', 'Gorge'),
  t('Twierdza', 'Fortress'),
]
const scores = () => [
  t('Poranna rosa', 'Morning Dew'),
  t('Ostre skały', 'Sharp Rocks'),
  t('Złota żyła', 'Gold Vein'),
  t('Na rynku', 'Market Square'),
  t('Ostatni promień', 'Last Light'),
  t('Nocna warta', 'Night Watch'),
]
const groups = [
  ['Teren', 'ground', 'stone', 'cave'],
  ['Platformy', 'platform', 'moving', 'crumble'],
  ['Drabiny', 'ladder'],
  ['Dekoracje', 'cactus', 'rock', 'fence', 'wagon', 'house', 'barrel', 'sign', 'lantern'],
  ['Przeciwnicy', 'patrol', 'shooter', 'scout', 'scorpion', 'vulture', 'brute', 'boss'],
  ['Skarby', 'coin', 'gem', 'chest', 'secret'],
  ['Przedmioty', 'heart', 'ammo', 'dynamite'],
  ['Pułapki', 'spikes', 'tnt'],
  ['Obiekty specjalne', 'start', 'finish', 'checkpoint', 'shop'],
]
// Group and element names stay Polish in the tables above; English is picked at render time.
const groupNames = {
  Teren: 'Terrain',
  Platformy: 'Platforms',
  Drabiny: 'Ladders',
  Dekoracje: 'Decorations',
  Przeciwnicy: 'Enemies',
  Skarby: 'Treasure',
  Przedmioty: 'Items',
  Pułapki: 'Traps',
  'Obiekty specjalne': 'Special objects',
}
const groupName = (group) => t(group, groupNames[group])
const labels = {
  ground: 'Ziemia',
  stone: 'Skała',
  cave: 'Komnata',
  platform: 'Pomost',
  moving: 'Ruchoma',
  crumble: 'Krucha',
  ladder: 'Drabina',
  cactus: 'Kaktus',
  rock: 'Głaz',
  fence: 'Płot',
  wagon: 'Wóz',
  house: 'Dom',
  barrel: 'Beczka',
  sign: 'Drogowskaz',
  lantern: 'Latarnia',
  patrol: 'Bandyta',
  shooter: 'Strzelec',
  scout: 'Tropiciel',
  scorpion: 'Skorpion',
  vulture: 'Sęp',
  brute: 'Siłacz',
  boss: 'Herszt',
  coin: 'Moneta',
  gem: 'Diament',
  chest: 'Skrzynia',
  secret: 'Sekret',
  heart: 'Serce',
  ammo: 'Naboje',
  dynamite: 'Dynamit',
  spikes: 'Kolce',
  tnt: 'Ładunek',
  start: 'Start',
  finish: 'Meta',
  checkpoint: 'Chorągiew',
  shop: 'Sklep',
}
const englishLabels = {
  ground: 'Ground',
  stone: 'Rock',
  cave: 'Chamber',
  platform: 'Ledge',
  moving: 'Moving ledge',
  crumble: 'Crumbling ledge',
  ladder: 'Ladder',
  cactus: 'Cactus',
  rock: 'Boulder',
  fence: 'Fence',
  wagon: 'Wagon',
  house: 'House',
  barrel: 'Barrel',
  sign: 'Signpost',
  lantern: 'Lantern',
  patrol: 'Outlaw',
  shooter: 'Gunman',
  scout: 'Tracker',
  scorpion: 'Scorpion',
  vulture: 'Vulture',
  brute: 'Brute',
  boss: 'Boss',
  coin: 'Coin',
  gem: 'Diamond',
  chest: 'Chest',
  secret: 'Secret',
  heart: 'Heart',
  ammo: 'Bullets',
  dynamite: 'Dynamite',
  spikes: 'Spikes',
  tnt: 'Explosive',
  start: 'Start',
  finish: 'Finish',
  checkpoint: 'Flag',
  shop: 'Shop',
}
const label = (type) => t(labels[type], englishLabels[type])
const sizes = {
  ground: [280, 160],
  stone: [120, 100],
  cave: [320, 140],
  platform: [200, 24],
  moving: [160, 24],
  crumble: [140, 24],
  ladder: [60, 180],
  spikes: [80, 40],
  start: [80, 104],
  finish: [191, 173],
  checkpoint: [85, 135],
  shop: [190, 165],
  coin: [35, 36],
  gem: [62, 51],
  chest: [74, 60],
  secret: [48, 46],
  heart: [40, 37],
  ammo: [43, 44],
  dynamite: [37, 46],
  tnt: [57, 65],
  cactus: [88, 135],
  rock: [105, 59],
  fence: [154, 83],
  wagon: [185, 140],
  house: [320, 260],
  barrel: [58, 72],
  sign: [84, 85],
  lantern: [40, 65],
  patrol: [75, 101],
  shooter: [84, 105],
  scout: [84, 105],
  scorpion: [74, 49],
  vulture: [104, 67],
  brute: [90, 127],
  boss: [120, 156],
}
const rates = { patrol: 68, shooter: 44, scout: 60, scorpion: 94, brute: 55, vulture: 88, boss: 80 }
const singleton = (t) => t === 'start' || t === 'finish'
const terrain = (t) => ['ground', 'stone', 'cave', 'platform', 'moving', 'crumble', 'ladder', 'spikes'].includes(t)
const MAX = 1400,
  GRID = 20
const STORAGE = 'szlak.editor.v1',
  DRAFT = STORAGE + '.draft'
export const editorSaveKeys = [STORAGE, DRAFT]
const clamp = (n, lo, hi) => Math.max(lo, Math.min(n, hi))
const copy = (o) => JSON.parse(JSON.stringify(o))
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const uid = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2)
const snap = (n, free = false) => (free ? Math.round(n) : Math.round(n / GRID) * GRID)
const tile = (type, x, y, props = {}) => {
  const [w, h] = sizes[type]
  const o = { type, x, y }
  if (terrain(type)) Object.assign(o, { w, h })
  if (type === 'moving') Object.assign(o, { range: 120, speed: 90, axis: 'x' })
  if (type === 'crumble') o.delay = 0.85
  if (type === 'tnt') Object.assign(o, { range: 135, delay: 1.4 })
  if (type === 'sign') o.text = ''
  if (rates[type])
    Object.assign(o, {
      range: type === 'boss' ? 190 : type === 'vulture' ? 145 : 110,
      speed: rates[type],
      delay: 2.2,
    })
  return Object.assign(o, props)
}
const at = (t, x, y, w, h) => tile(t, x, y, w ? { w, h } : {})
const base = (name = t('Nowa przygoda', 'New Adventure')) => ({
  name,
  width: 3200,
  height: 720,
  theme: 0,
  background: 0,
  music: 0,
  objects: [
    at('ground', 0, 560, 760, 160),
    at('ground', 2440, 560, 760, 160),
    at('start', 140, 560),
    at('finish', 3020, 560),
  ],
})

// The same editable document is supplied as an example JSON export.
function example() {
  return {
    ...base(t('Most nad suchą rzeką', 'Bridge over the Dry River')),
    width: 3600,
    objects: [
      at('ground', 0, 560, 760, 160),
      at('ground', 1020, 560, 700, 160),
      at('ground', 1960, 520, 560, 200),
      at('ground', 2820, 560, 780, 160),
      at('fence', 100, 560),
      at('cactus', 400, 560),
      at('rock', 660, 560),
      tile('sign', 248, 560, {
        text: t(
          'Po diament wejdź po drabinie. Potem wskocz na ruchomy most!',
          'Climb the ladder for the diamond. Then hop onto the moving bridge!',
        ),
      }),
      at('cactus', 1500, 560),
      at('start', 140, 560),
      at('platform', 420, 400, 240, 24),
      at('ladder', 460, 400, 60, 160),
      at('coin', 280, 480),
      at('coin', 340, 460),
      at('coin', 400, 440),
      at('gem', 580, 360),
      tile('moving', 800, 480, { range: 100, speed: 75 }),
      at('coin', 820, 400),
      at('coin', 900, 380),
      at('coin', 980, 400),
      at('platform', 1120, 420, 220, 24),
      at('chest', 1240, 420),
      at('patrol', 1340, 560),
      at('heart', 1580, 500),
      at('crumble', 1760, 460, 160, 24),
      at('coin', 1840, 380),
      at('checkpoint', 2040, 520),
      at('wagon', 2220, 520),
      at('ammo', 2180, 480),
      at('spikes', 2340, 480, 80, 40),
      at('platform', 2260, 380, 220, 24),
      at('coin', 2340, 320),
      at('coin', 2420, 320),
      tile('moving', 2580, 460, { axis: 'y', range: 80, speed: 70 }),
      at('gem', 2660, 320),
      at('scorpion', 3000, 560),
      at('barrel', 3220, 560),
      at('chest', 3260, 560),
      at('fence', 3480, 560),
      at('finish', 3440, 560),
    ],
  }
}

// Enforce a narrow input format before any imported values reach renderers or physics.
export function readLevel(raw) {
  const bad = (msg) => {
    throw new Error(msg)
  }
  const num = (v, a, b, n) =>
    typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b
      ? v
      : bad(t('Sprawdź pole „{n}”. Dozwolony zakres od {a} do {b}.', 'Check the “{n}” field. Allowed range is {a} to {b}.', { n, a, b }))
  if (!raw || typeof raw.name !== 'string' || !raw.name.trim() || !Array.isArray(raw.objects))
    bad(t('To nie jest plik planszy. Wybierz poziom wyeksportowany z edytora.', "This isn't a level file. Pick a level exported from the editor."))
  if (raw.objects.length > MAX) bad(t('Plansza może zawierać do {n} elementów.', 'A level can hold up to {n} objects.', { n: MAX }))
  const level = {
    name: raw.name.trim().slice(0, 48),
    width: Math.round(num(raw.width, 1280, 60000, t('Szerokość', 'Width'))),
    height: Math.round(num(raw.height, 720, 5400, t('Wysokość', 'Height'))),
  }
  for (const key of ['theme', 'background', 'music'])
    level[key] = Math.round(
      num(raw[key] ?? raw.theme ?? 0, 0, key === 'background' ? skies.length - 1 : 5, t('Motyw, tło i muzyka', 'Theme, background and music')),
    )
  level.objects = raw.objects.map((item, i) => {
    if (!item || typeof item.type !== 'string' || !Object.hasOwn(labels, item.type))
      bad(t('Nieznany element nr {n}.', 'Unknown object no. {n}.', { n: i + 1 }))
    const o = tile(item.type, Math.round(num(item.x, -60000, 120000, 'X')), Math.round(num(item.y, -5400, 10800, 'Y')))
    for (const [key, min, max] of [
      ['w', 12, 60000],
      ['h', 8, 5400],
      ['speed', 10, 500],
      ['range', 0, 2000],
      ['delay', 0.15, 30],
    ]) {
      if (key in o && item[key] != null) o[key] = num(item[key], min, max, label(o.type) + ' • ' + key)
    }
    if (o.axis) o.axis = item.axis === 'y' ? 'y' : 'x'
    if (o.type === 'sign' && typeof item.text === 'string') o.text = item.text.trim().slice(0, 84)
    return o
  })
  return level
}

const box = (o) => {
  if (terrain(o.type)) return { x: o.x, y: o.y, w: o.w, h: o.h }
  const [w, h] = sizes[o.type]
  return { x: o.x - w / 2, y: o.y - h, w, h }
}
const overlaps = (a, b) => a.x + a.w >= b.x && a.x <= b.x + b.w && a.y + a.h >= b.y && a.y <= b.y + b.h
const contains = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h
const travel = (o) => {
  const b = box(o)
  if (o.type === 'moving') {
    const d = o.axis === 'x' ? 'x' : 'y'
    b[d] -= o.range
    b[d === 'x' ? 'w' : 'h'] += 2 * o.range
  }
  return b
}

/** Optimistic directed jump graph. Warnings advise playtesting, never bar creative routes. */
export function validateLevel(level) {
  const issues = [],
    objects = level.objects,
    append = (text, obj = null, warn = false) => issues.push({ text, index: objects.indexOf(obj), warn })
  const start = objects.find((o) => o.type === 'start'),
    finish = objects.find((o) => o.type === 'finish')
  for (const type of ['start', 'finish']) {
    const list = objects.filter((o) => o.type === type)
    if (!list.length)
      append(
        type === 'start'
          ? t('Wstaw start gracza z grupy „Obiekty specjalne”.', 'Place the player start from the “Special objects” group.')
          : t('Dodaj metę z grupy „Obiekty specjalne”.', 'Add a finish from the “Special objects” group.'),
      )
    if (list.length > 1) append(t('Zostaw tylko jeden obiekt „{x}”.', 'Keep only one “{x}”.', { x: label(type) }), list[1])
  }
  for (const o of objects) {
    const r = travel(o)
    if (r.x < 0 || r.y < 0 || r.x + r.w > level.width || r.y + r.h > level.height)
      append(
        t(
          '{x} ({px}, {py}) wychodzi poza planszę. Przesuń element lub powiększ planszę.',
          '{x} ({px}, {py}) sticks out of the level. Move it or make the level bigger.',
          { x: label(o.type), px: o.x, py: o.y },
        ),
        o,
      )
  }
  if (!start || !finish) return issues
  const surfaces = objects
    .filter((o) => ['ground', 'stone', 'platform', 'moving', 'crumble', 'ladder'].includes(o.type))
    .map((o) => {
      const r = travel(o)
      return {
        o,
        l: r.x,
        r: r.x + r.w,
        t: r.y,
        b: r.y + (o.type === 'ladder' ? r.h : o.type === 'moving' && o.axis === 'y' ? 2 * o.range : 0),
      }
    })
  const solid = objects.filter((o) => o.type === 'ground' || o.type === 'stone')
  const embedded = (o) =>
    solid.some((r) => r.x < o.x + 22 && r.x + r.w > o.x - 22 && r.y < o.y - 2 && r.y + r.h > o.y - 78)
  for (const o of [start, finish]) {
    if (embedded(o)) append(t('{x} jest wewnątrz bloku. Ustaw go na powierzchni.', '{x} is inside a block. Put it on a surface.', { x: label(o.type) }), o)
  }
  const landings = surfaces.filter((s) => start.x >= s.l - 16 && start.x <= s.r + 16 && start.y <= s.b + 2)
  if (!landings.length) append(t('Pod startem brakuje podłoża. Dodaj ziemię lub pomost.', "There's no floor under the start. Add ground or a ledge."), start)
  const seen = new Set(landings),
    queue = [...landings]
  for (let i = 0; i < queue.length; i++) {
    const a = queue[i]
    for (const b of surfaces) {
      if (seen.has(b)) continue
      const rise = a.t - b.b,
        gap = Math.max(0, b.l - a.r, a.l - b.r)
      if (rise > 183) continue
      const flight = (805 + Math.sqrt(Math.max(0, 805 * 805 - 3680 * rise))) / 1840
      if (gap <= 395 * flight + 58) {
        seen.add(b)
        queue.push(b)
      }
    }
  }
  const reachable = (o) =>
    queue.some((r) => o.x >= r.l - 382 && o.x <= r.r + 382 && o.y >= r.t - 215 && o.y <= r.b + 125)
  const wall = solid.find(
    (o) =>
      o.type === 'ground' &&
      o.y < 78 &&
      o.y + o.h >= level.height &&
      o.x >= Math.min(start.x, finish.x) &&
      o.x + o.w <= Math.max(start.x, finish.x),
  )
  if (wall) append(
      t(
        'Przejście do mety zasłania pełna ściana. Skróć blok ziemi albo przesuń metę.',
        'A solid wall blocks the way to the finish. Shorten the ground block or move the finish.',
      ),
      wall,
      true,
    )
  else if (!reachable(finish))
    append(
      t(
        'Meta może być poza zasięgiem. Dodaj pomost, windę lub drabinę i przetestuj trasę.',
        'The finish may be out of reach. Add a ledge, lift or ladder and test the route.',
      ),
      finish,
      true,
    )
  for (const o of objects) {
    if (o.type === 'cave') {
      if (solid.some((s) => s.type === 'ground' && s.x <= o.x && s.x + s.w >= o.x + o.w && s.y <= o.y && s.y + s.h >= o.y + o.h))
        append(
          t(
            'Ziemia wypełnia komnatę. Zostaw w niej pustą przestrzeń i zbuduj ściany po bokach.',
            'Ground fills the chamber. Leave empty space inside and build walls at the sides.',
          ),
          o,
          true,
        )
      else if (o.h < 78 || o.w < 44)
        append(
          t(
            'Komnata jest za ciasna dla bohatera. Potrzebuje co najmniej 44 × 78 pikseli.',
            'The chamber is too tight for the hero. It needs at least 44 × 78 pixels.',
          ),
          o,
          true,
        )
    }
    if (['checkpoint', 'gem', 'chest', 'secret', 'shop'].includes(o.type) && !reachable(o))
      append(
        t(
          '{x} ({px}, {py}) może być poza zasięgiem skoku. Sprawdź drogę do tego miejsca.',
          '{x} ({px}, {py}) may be out of jumping reach. Check the way there.',
          { x: label(o.type), px: o.x, py: o.y },
        ),
        o,
        true,
      )
  }
  return issues
}

const iconPaths = {
  back: 'M20 12H4 M10 5l-7 7 7 7',
  new: 'M12 5v14 M5 12h14',
  minus: 'M5 12h14',
  save: 'M4 3h13l4 4v14H3V3z M7 3v6h9V3 M7 21v-8h10v8',
  library: 'M2 5h8l2 3h10v12H2z M2 11h20',
  test: 'M6 4l14 8-14 8z',
  help: 'M9 9a3 3 0 1 1 4 2.8Q12 12 12 14 M12 17v.2 M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  undo: 'M3 9h11a6 6 0 1 1 0 12h-2 M9 3 3 9l6 6',
  redo: 'M21 9H10a6 6 0 1 0 0 12h2 M15 3l6 6-6 6',
  copy: 'M5 15H3V3h12v2 M8 8h13v13H8z',
  delete: 'M4 6h16M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7m4-7v7',
  hand: 'M8 11V5a1.6 1.6 0 0 1 3.2 0v5-7a1.6 1.6 0 0 1 3.2 0v7-5a1.6 1.6 0 0 1 3.2 0v6-3a1.6 1.6 0 0 1 3.2 0v6q0 8-7 8-5 0-7-4l-4-7q0-3 3-1l2.2 3z',
  select: 'M4 3l6 18 2-8 8-2z M13 14l6 6',
  erase: 'M3 14 14 3l7 7-11 11H9z M8 9l7 7 M10 21h11',
  grid: 'M3 3h18v18H3z M9 3v18m6-18v18M3 9h18M3 15h18',
  fit: 'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6 M8 9h8v6H8z',
  export: 'M12 3v12M7 10l5 5 5-5 M4 15v6h16v-6',
  import: 'M12 15V3m-5 5 5-5 5 5 M4 15v6h16v-6',
  collapse: 'M5 9l7 7 7-7',
  ok: 'M5 12l5 5L20 6',
  close: 'M5 5l14 14M19 5 5 19',
  warn: 'M12 3 2 21h20zM12 9v5m0 3v.1',
  edit: 'M3 21l5-1 13-13-4-4L4 16z M14 6l4 4 M4 16l4 4',
  search: 'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M16 16l6 6',
  terrain: 'M2 19l7-12 5 8 3-5 5 9z M6 12l3 2 3-2',
  map: 'M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2z M9 3v15m6-12v15',
  music: 'M9 18V5l12-2v13 M9 18a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0 M21 16a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0',
  settings:
    'M3 6h6m4 0h8M3 12h11m4 0h3M3 18h4m4 0h10 M13 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M18 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M11 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  layers: 'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
}
const svg = (name) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + iconPaths[name] + '"/></svg>'
function btn(action, title, label = '', symbol = action, cls = '') {
  return (
    '<button type="button" class="ew-btn ' +
    cls +
    '" data-action="' +
    action +
    '" title="' +
    esc(title) +
    '" aria-label="' +
    esc(title) +
    '">' +
    (symbol ? svg(symbol) : '') +
    (label ? '<span>' + esc(label) + '</span>' : '') +
    '</button>'
  )
}
const field = (key, label, value, opts = '') =>
  '<label class="ew-field"><span>' +
  label +
  '</span><input data-field="' +
  key +
  '" value="' +
  esc(value) +
  '" ' +
  opts +
  '></label>'
const numField = (k, label, v, min, max, step = 1) =>
  field(k, label, v, 'type="number" step="' + step + '" min="' + min + '" max="' + max + '"')
const select = (key, label, values, current, symbol) =>
  '<label class="ew-field"><span>' +
  (symbol ? svg(symbol) : '') +
  label +
  '</span><select data-field="' +
  key +
  '">' +
  values
    .map((n, i) => '<option value="' + i + '"' + (i === current ? ' selected' : '') + '>' + n + '</option>')
    .join('') +
  '</select></label>'
const picture = (type, size = 62) =>
  '<canvas width="' +
  2 * size +
  '" height="' +
  2 * size +
  '" style="width:' +
  size +
  'px" data-art="' +
  type +
  '"></canvas>'
const hintKey = (key, label) => '<div><kbd>' + key + '</kbd><span>' + label + '</span></div>'
const actionsHelp = () => [
  [
    t('Kliknięcie', 'Click'),
    t(
      'Wybierz element z palety i kliknij planszę, aby go wstawić. Możesz też przeciągać elementy z palety.',
      'Pick an object from the palette and click the level to place it. You can also drag objects from the palette.',
    ),
  ],
  [
    'V · H · G',
    t(
      'Wskaźnik, przesuwanie widoku, gumka. Prawy przycisk myszy zawsze usuwa element.',
      'Pointer, pan view, eraser. The right mouse button always deletes an object.',
    ),
  ],
  [
    t('Shift + klik', 'Shift + click'),
    t(
      'Dodaj element do zaznaczenia. Przeciągnij po pustym miejscu, aby zaznaczyć obszar.',
      'Add an object to the selection. Drag across empty space to select an area.',
    ),
  ],
  [
    t('Przeciąganie', 'Drag'),
    t(
      'Przesuwaj zaznaczenie. Uchwyt w rogu zmienia rozmiar terenu, drabiny, kolców i platformy.',
      'Move the selection. The corner handle resizes terrain, ladders, spikes and ledges.',
    ),
  ],
  [
    'Alt',
    t(
      'Przytrzymaj, aby ustawiać elementy poza siatką. Klawisz R włącza lub wyłącza siatkę.',
      'Hold to place objects off the grid. R turns the grid on or off.',
    ),
  ],
  [
    t('WASD · strzałki', 'WASD · arrows'),
    t(
      'Przesuwaj widok. Możesz też chwycić planszę środkowym przyciskiem myszy lub spacją i myszą.',
      'Pan the view. You can also grab the level with the middle mouse button or with Space and the mouse.',
    ),
  ],
  [
    t('Kółko · + / −', 'Wheel · + / −'),
    t(
      'Przybliżaj i oddalaj. Klawisz 0 pokazuje całą planszę. Kliknij mapkę u dołu, aby zmienić widok.',
      'Zoom in and out. 0 shows the whole level. Click the minimap at the bottom to jump there.',
    ),
  ],
  [
    'Ctrl + C / V / D',
    t(
      'Kopiuj, wklej, duplikuj. Start i meta występują tylko raz. Ctrl + A zaznacza wszystko.',
      'Copy, paste, duplicate. There is only one start and one finish. Ctrl + A selects everything.',
    ),
  ],
  [
    'Delete',
    t(
      'Usuń zaznaczone obiekty. Esc wraca do wskaźnika lub zamyka okno.',
      'Delete the selected objects. Esc returns to the pointer or closes a window.',
    ),
  ],
  [
    'Ctrl + Z / Y',
    t('Cofnij lub ponów zmianę. Działa też Ctrl + Shift + Z.', 'Undo or redo a change. Ctrl + Shift + Z works too.'),
  ],
  [
    'Ctrl + S · T',
    t(
      'Zapisz w „Moich poziomach” lub rozpocznij test. W trakcie testu wróć do edytora przez pauzę.',
      'Save to “My Levels” or start a test run. During a test, return to the editor from the pause menu.',
    ),
  ],
]
const touchHelp = () => [
  [
    t('Elementy', 'Objects'),
    t(
      'Wybierz element, potem dotknij planszy. Przesuń palec przed puszczeniem, aby poprawić położenie.',
      'Pick an object, then tap the level. Slide your finger before letting go to adjust the spot.',
    ),
  ],
  [
    t('Wskaźnik', 'Pointer'),
    t(
      'Dotknij obiektu i przeciągnij go. Przeciągnięcie po pustym miejscu zaznacza kilka elementów.',
      'Touch an object and drag it. Dragging across empty space selects several objects.',
    ),
  ],
  [
    t('Opcje', 'Options'),
    t(
      'Zaznacz obiekt, aby zmienić jego parametry. Ikona mapy otwiera ustawienia planszy.',
      'Select an object to change its settings. The map icon opens the level settings.',
    ),
  ],
  [
    t('Dwa palce', 'Two fingers'),
    t(
      'Przesuwaj planszę lub rozsuwaj i zsuwaj palce, żeby zmienić powiększenie. Dotknij mapki, aby przeskoczyć do wybranego miejsca.',
      'Pan the level, or pinch to zoom. Tap the minimap to jump to that spot.',
    ),
  ],
  [
    t('Rozmiar', 'Size'),
    t(
      'Przeciągnij turkusowy uchwyt w prawym dolnym rogu zaznaczonego podestu, drabiny lub terenu.',
      'Drag the turquoise handle in the bottom right corner of the selected ledge, ladder or terrain.',
    ),
  ],
  [
    t('Zapis i test', 'Save and test'),
    t(
      'Dyskietka zapisuje poziom w bibliotece, a trójkąt uruchamia test. Po teście wrócisz do tego samego szkicu.',
      "The floppy disk saves the level to your library and the triangle starts a test. After the test you'll be back in the same draft.",
    ),
  ],
]
const tips = () => ({
  ground: t('Pełny blok. Złap za dolny róg, aby zmienić rozmiar.', 'A solid block. Grab the bottom corner to resize it.'),
  stone: t(
    'Pełny blok z pęknięciami. Zamknij nim przejście. Gracz rozbije go dynamitem.',
    'A solid cracked block. Use it to close a passage. The player can blast it with dynamite.',
  ),
  cave: t(
    'Ukrywa wnętrze do czasu wejścia lub rozbicia skały przy komnacie. Umieść ją w pustej przestrzeni. Dodaj podłogę, ściany, skarb i drogę powrotną.',
    'Hides its inside until the player enters or blasts the rock next to it. Place it in empty space. Add a floor, walls, treasure and a way back.',
  ),
  rock: t(
    'Dekoracja. Do zamknięcia przejścia użyj skały z grupy „Teren”.',
    'Decoration. To close a passage, use the rock from the “Terrain” group.',
  ),
  moving: t(
    'Platforma porusza się w obie strony. Po zaznaczeniu dwa turkusowe punkty pokazują krańce ruchu.',
    'The ledge moves back and forth. When selected, two turquoise dots show the ends of its path.',
  ),
  scout: t(
    'Tropiciel podnosi toporek i rzuca nim po łuku. Kierunek rzutu ustala, gdy pojawi się wykrzyknik.',
    'The tracker raises a hatchet and throws it in an arc. He picks his aim when the exclamation mark appears.',
  ),
  crumble: t('Po wejściu gracza pomost znika na chwilę.', 'The ledge vanishes for a moment once the player steps on it.'),
  platform: t('Na pomost można wskoczyć od dołu.', 'You can jump onto a ledge from below.'),
  ladder: t('Połącz szczeble z powierzchnią górnego podestu.', 'Line the rungs up with the top of the upper ledge.'),
  start: t(
    'Tu rozpoczyna się przygoda. Postaw bohatera na ziemi lub na pomoście.',
    'The adventure starts here. Stand the hero on ground or on a ledge.',
  ),
  finish: t('Dotknij mety, aby zakończyć poziom.', 'Touch the finish to complete the level.'),
  tnt: t('Ładunek uaktywnia się, gdy gracz podejdzie w jego zasięg.', 'The explosive goes live when the player comes within range.'),
  checkpoint: t(
    'Chorągiew zapisuje miejsce powrotu po utracie zdrowia.',
    'The flag saves a respawn point for when the player runs out of health.',
  ),
  shop: t('Sklep otwiera się po podejściu i naciśnięciu E.', 'Walk up to the shop and press E to open it.'),
  secret: t('Ukryty skarb ujawnia się z bliska.', 'Hidden treasure shows itself up close.'),
})

export function createEditor({ root, render, icon, onTest, onPlay, onExit, sound = () => {} }) {
  let level,
    docId,
    savedVersion,
    dirty = false,
    mode = '',
    activeTool = 'select',
    brush = '',
    selected = new Set(),
    clipboard = []
  let history = [],
    redo = [],
    currentIssues = [],
    modalAction = null,
    fromEditor = false
  let cam = { x: 0, y: 0, z: 1 },
    grid = true,
    keys = new Set(),
    gesture = null,
    hover = null
  let view,
    overview,
    cw = 0,
    ch = 0,
    lastTick = 0,
    renderId = 0,
    panId = 0,
    noticeId = 0
  let zoomed = false,
    manualZoom = false,
    fitToWindow = false,
    activePanel = 'level',
    collapsed = new Set(),
    saved = [],
    draft = null,
    storageOK = true
  const $ = (s) => root.querySelector(s),
    $$ = (s) => [...root.querySelectorAll(s)]
  root.classList.add('ew')
  const touchLayout = () => document.documentElement.classList.contains('touch-device')
  const contacts = new Map()
  let pendingTouch = null,
    pinch = null
  function drawer(panel = '') {
    root.dataset.drawer = panel
    for (const which of ['palette', 'inspector']) {
      $('[data-action="' + which + '"]')?.setAttribute('aria-expanded', String(which === panel))
    }
  }
  const get = (k, fallback) => {
    try {
      const raw = localStorage.getItem(k)
      return raw ? JSON.parse(raw) : fallback
    } catch {
      storageOK = false
      return fallback
    }
  }
  const put = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v))
      storageOK = true
      return true
    } catch {
      storageOK = false
      return false
    }
  }
  const seed = { id: uid(), level: example(), sample: true }
  function readLibrary() {
    const items = get(STORAGE, null)
    if (!Array.isArray(items)) return null
    const projects = []
    for (const entry of items) {
      try {
        projects.push({ id: String(entry.id), level: readLevel(entry.level), sample: !!entry.sample })
      } catch {
        /* damaged entry */
      }
    }
    return projects
  }
  saved = readLibrary()
  if (!saved) {
    saved = [seed]
    put(STORAGE, saved)
  }
  try {
    const prev = get(DRAFT, null)
    if (prev?.dirty) draft = { id: prev.id, level: readLevel(prev.level), dirty: true }
    else if (prev) draft = saved.find((s) => s.id === prev.id) || null
  } catch {
    /* Open the example if a draft was corrupted. */
  }
  function writeDraft() {
    draft = { id: docId, level: copy(level), dirty }
    put(DRAFT, draft)
  }
  function showMode(next) {
    mode = next
    root.hidden = false
    root.style.removeProperty('display')
    root.dataset.screen = next
    root.dataset.drawer = ''
    root.innerHTML = ''
    currentIssues = []
    activePanel = 'level'
    stopDrag()
    observer.disconnect()
    clearTimeout(noticeId)
    modalAction = null
  }
  function hide() {
    stopDrag()
    if (mode === 'editor') writeDraft()
    observer.disconnect()
    mode = ''
    root.hidden = true
    root.style.display = 'none'
    cancelAnimationFrame(renderId)
    renderId = 0
  }
  function reset() {
    // A reset from another tab can arrive while a draft is open. Never autosave it on exit.
    mode = ''
    hide()
    root.replaceChildren()
    level = docId = draft = modalAction = view = overview = null
    savedVersion = undefined
    dirty = fromEditor = false
    saved = [seed]
    history = []
    redo = []
    clipboard = []
    selected.clear()
    collapsed.clear()
    grid = true
    storageOK = true
  }
  function toast(msg, bad = false) {
    $('.ew-toast')?.remove()
    clearTimeout(noticeId)
    const el = document.createElement('div')
    el.className = 'ew-toast' + (bad ? ' ew-error' : '')
    el.role = 'status'
    el.textContent = msg
    root.append(el)
    noticeId = setTimeout(() => el.remove(), bad ? 4500 : 2400)
  }
  function modal(title, content, confirm = '', cb = null) {
    $('.ew-shade')?.remove()
    modalAction = cb
    stopDrag()
    const el = document.createElement('div')
    el.className = 'ew-shade'
    el.innerHTML =
      '<section role="dialog" aria-modal="true" aria-label="' +
      esc(title) +
      '" class="ew-modal ew-paper"><header><h2>' +
      esc(title) +
      '</h2>' +
      btn('dismiss', t('Zamknij', 'Close'), '', 'close') +
      '</header><div class="ew-mbody">' +
      content +
      '</div>' +
      (confirm
        ? '<footer>' +
          btn('dismiss', t('Anuluj', 'Cancel'), t('Anuluj', 'Cancel'), '') +
          btn('confirm', confirm, confirm, 'ok', 'ew-primary') +
          '</footer>'
        : '') +
      '</section>'
    root.append(el)
    el.querySelector('button').focus()
  }
  function dismiss() {
    modalAction = null
    $('.ew-shade')?.remove()
  }
  function paintIcons() {
    for (const can of $$('canvas[data-art]')) {
      if (can.dataset.drawn) continue
      can.dataset.drawn = 'true'
      icon(can.getContext('2d'), can.dataset.art, can.width / 2, can.height / 2, can.width * 0.87)
    }
  }
  function newDoc(item) {
    docId = item?.id || uid()
    level = copy(item?.level || base())
    savedVersion = JSON.stringify(saved.find((entry) => entry.id === docId)?.level)
    dirty = savedVersion !== JSON.stringify(level)
    history = []
    redo = []
    selected.clear()
    activePanel = 'level'
    brush = ''
    activeTool = 'select'
    zoomed = false
    manualZoom = false
    fitToWindow = false
    editor()
    writeDraft()
  }
  function open() {
    if (level) return editor()
    newDoc(draft || saved.find((s) => s.sample) || { level: example() })
  }
  function save() {
    // Merge into the current library. Another tab may have saved a different
    // project, or a newer version of this very map, while we were editing.
    const latest = readLibrary() ?? saved
    const stored = JSON.stringify(latest.find((s) => s.id === docId)?.level)
    const current = JSON.stringify(level)
    const conflict = stored !== savedVersion && stored !== current
    const entry = { id: conflict ? uid() : docId, level: copy(level) }
    const next = [entry, ...latest.filter((s) => s.id !== entry.id)]
    if (!put(STORAGE, next)) {
      toast(t('Zapis niedostępny. Wyeksportuj planszę do pliku JSON.', "Saving isn't available. Export the level to a JSON file."), true)
      return
    }
    saved = next
    docId = entry.id
    savedVersion = current
    dirty = false
    writeDraft()
    refreshStatus()
    toast(
      conflict
        ? t('Plansza zmieniła się w innej karcie. Zapisano osobną kopię.', 'The level changed in another tab. Saved a separate copy.')
        : t('Zapisano w „Moich poziomach”.', 'Saved to “My Levels”.'),
    )
  }
  function download(doc) {
    const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = (doc.name.replace(/[^\p{L}\d_-]+/gu, '-').replace(/^-+|-+$/g, '') || t('poziom', 'level')) + '.json'
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }
  function importDoc() {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json,application/json'
    input.onchange = async () => {
      try {
        const file = input.files[0]
        if (!file) return
        if (file.size > 1024 * 1024) throw new Error(t('Zbyt duży plik. Limit wynosi 1 MB.', 'File too big. The limit is 1 MB.'))
        let raw
        try {
          raw = JSON.parse(await file.text())
        } catch {
          throw new Error(t('Nie można odczytać JSON. Wybierz plik wyeksportowany z edytora.', "Can't read the JSON. Pick a file exported from the editor."))
        }
        if (!mode) return
        const incoming = readLevel(raw)
        safeSwitch(() => {
          newDoc({ level: incoming })
          toast(t('Wczytano kopię. Wybierz „Zapisz”, aby dodać ją do biblioteki.', 'Copy loaded. Choose “Save” to add it to your library.'))
        })
      } catch (e) {
        modal(t('Błąd importu', 'Import error'), '<p>' + esc(e.message) + '</p>')
      }
    }
    input.click()
  }
  function safeSwitch(next) {
    if (level ? dirty : draft?.dirty) {
      modal(
        t('Zastąpić bieżący szkic?', 'Replace the current draft?'),
        '<p>' +
          t(
            '„{x}” ma niezapisane zmiany. Zapisz planszę przed przejściem do innej, jeśli chcesz je zachować.',
            '“{x}” has unsaved changes. Save the level before switching if you want to keep them.',
            { x: esc((level || draft.level).name) },
          ) +
          '</p>',
        t('Zastąp szkic', 'Replace draft'),
        next,
      )
    } else next()
  }
  function library() {
    saved = readLibrary() ?? saved
    if (mode === 'editor') {
      fromEditor = true
      writeDraft()
    } else if (mode !== 'library') fromEditor = false
    showMode('library')
    root.innerHTML =
      '<div class="ew-library"><header class="ew-header">' +
      btn('back', t('Wróć', 'Back'), '', 'back', 'ew-round') +
      '<h1>' +
      svg('library') +
      t('Moje poziomy', 'My Levels') +
      '</h1><div class="ew-grow"></div>' +
      btn('import', t('Importuj plik JSON', 'Import a JSON file'), t('Importuj', 'Import'), 'import', 'ew-ghost') +
      btn('new', t('Utwórz planszę', 'Create a level'), t('Nowy poziom', 'New level'), 'new', 'ew-primary') +
      '</header><div class="ew-content"><div class="ew-library-top"><h2>' +
      t('Własne przygody', 'Your Adventures') +
      '</h2>' +
      ((level && dirty) || (!level && draft?.dirty)
        ? btn('draft', t('Otwórz bieżący szkic', 'Open the current draft'), t('Wróć do szkicu', 'Back to draft'), 'edit', 'ew-primary')
        : '') +
      '</div>' +
      '<div class="ew-cards">' +
      saved
        .map(
          (item, i) =>
            '<article class="ew-card ew-paper" data-item="' +
            i +
            '"><div class="ew-cover"><canvas width="704" height="396"></canvas>' +
            (item.sample ? '<div class="ew-ribbon">' + t('Przykład', 'Example') + '</div>' : '') +
            '</div><h3>' +
            esc(item.level.name) +
            '</h3><p>' +
            themes()[item.level.theme] +
            '  ·  ' +
            item.level.width +
            ' × ' +
            item.level.height +
            ' px</p><div class="ew-actions">' +
            btn('play', t('Uruchom planszę', 'Play this level'), t('Graj', 'Play'), 'test', 'ew-primary') +
            btn('edit', t('Edytuj planszę', 'Edit this level'), t('Edytuj', 'Edit'), 'edit', 'ew-light') +
            '<div class="ew-grow"></div>' +
            btn('duplicate', t('Duplikuj planszę', 'Duplicate this level'), '', 'copy') +
            btn('export', t('Eksportuj do JSON', 'Export to JSON')) +
            btn('remove', t('Usuń planszę', 'Delete this level'), '', 'delete', 'ew-danger') +
            '</div></article>',
        )
        .join('') +
      '</div>' +
      (!saved.length
        ? '<div class="ew-empty ew-paper"><h2>' +
          t('Tu trafią Twoje plansze', 'Your levels will show up here') +
          '</h2><p>' +
          t(
            'Stwórz pierwszy poziom, wczytaj plik JSON lub zacznij od przykładu.',
            'Build your first level, load a JSON file or start from the example.',
          ) +
          '</p>' +
          btn('sample', t('Otwórz przykładową planszę', 'Open the example level'), t('Otwórz przykład', 'Open example'), 'map', 'ew-primary') +
          '</div>'
        : '') +
      '</div></div>'
    for (const can of $$('.ew-cover canvas')) {
      const doc = saved[+can.closest('article').dataset.item].level
      const start = doc.objects.find((o) => o.type === 'start')
      const ctx = can.getContext('2d')
      ctx.scale(can.width / 1280, can.height / 720)
      render(
        ctx,
        doc,
        clamp((start?.x || 0) - 290, 0, doc.width - 1280),
        clamp((start?.y || 560) - 540, 0, doc.height - 720),
        1280,
        720,
      )
    }
    if (!storageOK) toast(t('Pamięć lokalna niedostępna. Zachowuj plansze przez eksport.', 'Local storage is unavailable. Keep your levels by exporting them.'), true)
  }
  function libraryAction(action, idx) {
    const item = saved[idx]
    if (action === 'back') {
      if (fromEditor && level) editor()
      else {
        hide()
        onExit()
      }
    }
    if (action === 'draft') {
      if (level) editor()
      else if (draft) newDoc(draft)
    }
    if (action === 'sample') safeSwitch(() => newDoc({ level: example() }))
    if (!item) return
    if (action === 'export') download(item.level)
    if (action === 'play') {
      const problems = validateLevel(item.level).filter((p) => !p.warn)
      if (problems.length) {
        modal(t('Najpierw popraw planszę', 'Fix the level first'), '<p>' + esc(problems[0].text) + '</p>', t('Edytuj', 'Edit'), () =>
          safeSwitch(() => newDoc(item)),
        )
        return
      }
      hide()
      onPlay(copy(item.level))
    }
    if (action === 'edit') {
      if (docId === item.id && level && (dirty || savedVersion === JSON.stringify(item.level))) editor()
      else if (draft?.id === item.id && draft.dirty) newDoc(draft)
      else safeSwitch(() => newDoc(item))
    }
    if (action === 'duplicate') {
      const dupe = copy(item.level)
      dupe.name = dupe.name.slice(0, 39) + t(' (kopia)', ' (copy)')
      const next = [{ id: uid(), level: dupe }, ...(readLibrary() ?? saved)]
      if (!put(STORAGE, next)) {
        toast(t('Brak miejsca na kopię. Wyeksportuj ją do pliku.', 'No room for a copy. Export it to a file.'), true)
        return
      }
      saved = next
      library()
      toast(t('Utworzono kopię poziomu.', 'Level copied.'))
    }
    if (action === 'remove') {
      modal(
        t('Usunąć poziom?', 'Delete this level?'),
        '<p>' +
          t(
            'Plansza „{x}” zniknie z tego urządzenia. Tej operacji nie można cofnąć.',
            '“{x}” will be removed from this device. This cannot be undone.',
            { x: esc(item.level.name) },
          ) +
          '</p>',
        t('Usuń poziom', 'Delete level'),
        () => {
          const latest = readLibrary() ?? saved
          const target = latest.find((s) => s.id === item.id)
          if (!target || JSON.stringify(target.level) !== JSON.stringify(item.level)) {
            library()
            toast(t('Biblioteka zmieniła się w innej karcie. Sprawdź aktualną listę plansz.', 'The library changed in another tab. Check the current list of levels.'), true)
            return
          }
          const next = latest.filter((s) => s.id !== item.id)
          if (!put(STORAGE, next)) {
            toast(t('Nie udało się zapisać zmiany.', "Couldn't save the change."), true)
            return
          }
          saved = next
          if (docId === item.id) {
            level = null
            docId = null
            dirty = false
          }
          if (draft?.id === item.id) {
            draft = null
            put(DRAFT, null)
          }
          library()
          toast(t('Usunięto poziom.', 'Level deleted.'))
        },
      )
    }
  }

  function editor() {
    showMode('editor')
    if (selected.size) activePanel = 'selection'
    root.innerHTML =
      '<div class="ew-shell"><header class="ew-header">' +
      btn('back', t('Wróć do menu głównego', 'Back to main menu'), '', 'back', 'ew-round') +
      '<h1>' +
      t('Edytor poziomów', 'Level Editor') +
      '</h1><div class="ew-grow"></div>' +
      btn('new', t('Utwórz nową planszę', 'Create a new level'), t('Nowa', 'New'), 'new', 'ew-ghost ew-compact') +
      btn('library', t('Otwórz własne plansze', 'Open your levels'), t('Moje poziomy', 'My Levels'), 'library', 'ew-ghost') +
      btn('save', t('Zapisz (Ctrl + S)', 'Save (Ctrl + S)'), t('Zapisz', 'Save'), 'save', 'ew-gold') +
      btn('test', t('Testuj poziom (T)', 'Test level (T)'), t('Testuj poziom', 'Test level'), 'test', 'ew-primary') +
      btn('help', t('Pomoc i skróty klawiaturowe (?)', 'Help and keyboard shortcuts (?)'), '', 'help', 'ew-round') +
      '</header>' +
      '<button class="ew-scrim" data-action="closePanel" aria-label="' +
      esc(t('Wróć do planszy', 'Back to the level')) +
      '"></button>' +
      '<aside class="ew-palette ew-paper"><h2>' +
      svg('layers') +
      t('Elementy', 'Objects') +
      btn('closePanel', t('Zamknij paletę', 'Close palette'), '', 'close', 'ew-touch-btn') +
      '</h2><label class="ew-find">' +
      svg('search') +
      '<input type="search" aria-label="' +
      esc(t('Szukaj w palecie', 'Search the palette')) +
      '" placeholder="' +
      esc(t('Szukaj elementu…', 'Find an object…')) +
      '"></label><div class="ew-scroll ew-groups"></div></aside>' +
      '<section class="ew-work"><div class="ew-tools">' +
      btn('select', t('Zaznacz (V)', 'Select (V)')) +
      btn('hand', t('Przesuwaj widok (H)', 'Pan view (H)')) +
      btn('erase', t('Gumka (G)', 'Eraser (G)')) +
      '<i></i>' +
      btn('undo', t('Cofnij (Ctrl + Z)', 'Undo (Ctrl + Z)')) +
      btn('redo', t('Ponów (Ctrl + Y)', 'Redo (Ctrl + Y)')) +
      '<i></i>' +
      btn('copy', t('Duplikuj (Ctrl + D)', 'Duplicate (Ctrl + D)')) +
      btn('delete', t('Usuń (Delete)', 'Delete (Delete)'), '', 'delete', 'ew-danger') +
      '<div class="ew-grow"></div>' +
      btn('grid', t('Siatka i przyciąganie (R)', 'Grid and snapping (R)'), '', 'grid') +
      '<i></i>' +
      btn('zoomOut', t('Oddal (−)', 'Zoom out (−)'), '', 'minus') +
      '<output class="ew-zoom" title="' +
      esc(t('Powiększenie', 'Zoom')) +
      '">100%</output>' +
      btn('zoomIn', t('Przybliż (+)', 'Zoom in (+)'), '', 'new') +
      btn('fit', t('Pokaż całą planszę (0)', 'Show the whole level (0)'), '', 'fit') +
      '</div>' +
      '<div class="ew-stage"><canvas class="ew-world" tabindex="0" aria-label="' +
      esc(t('Obszar budowania planszy', 'Level building area')) +
      '"></canvas></div>' +
      '<div class="ew-bottom">' +
      btn('palette', t('Elementy', 'Objects'), t('Elementy', 'Objects'), 'layers', 'ew-touch-btn ew-gold') +
      '<div class="ew-mini"><canvas class="ew-overview" aria-label="' +
      esc(t('Mapa całej planszy', 'Map of the whole level')) +
      '"></canvas></div>' +
      '<div class="ew-info"><span class="ew-mode"></span><span class="ew-pos">X —  &nbsp; Y —</span></div>' +
      btn(
        'inspector',
        t('Właściwości elementu i ustawienia planszy', 'Object properties and level settings'),
        t('Opcje', 'Options'),
        'settings',
        'ew-touch-btn ew-light',
      ) +
      '</div></section>' +
      '<aside class="ew-inspector ew-paper"><div class="ew-scroll ew-props"></div><button class="ew-status" data-action="issues"></button></aside></div>'
    drawer()
    view = $('.ew-world')
    overview = $('.ew-overview')
    $('.ew-find input').oninput = (e) => palette(e.target.value.trim())
    palette()
    properties()
    validate()
    sync()
    view.addEventListener('contextmenu', (e) => e.preventDefault())
    view.addEventListener('pointerdown', (e) => {
      if (e.button > 2 || (e.pointerType !== 'touch' && (gesture || contacts.size))) return
      e.preventDefault()
      view.focus({ preventScroll: true })
      view.setPointerCapture(e.pointerId)
      if (e.pointerType !== 'touch') begin(e)
      else touchStart(e)
    })
    view.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') touchMove(e)
      else if (!contacts.size) move(e)
    })
    view.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'touch') touchEnd(e)
      else if (!contacts.size) end(e)
    })
    view.addEventListener('pointercancel', stopDrag)
    view.addEventListener('lostpointercapture', (e) => {
      if (contacts.has(e.pointerId)) stopDrag()
    })
    view.addEventListener('pointerleave', () => {
      hover = null
      invalidate()
    })
    view.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault()
        const p = relative(e, view)
        zoom(cam.z * Math.pow(1.16, -Math.sign(e.deltaY)), p.x, p.y)
      },
      { passive: false },
    )
    view.ondragover = (e) => {
      e.preventDefault()
      e.dataTransfer.dropEffect = 'copy'
    }
    view.ondrop = (e) => {
      e.preventDefault()
      const type = e.dataTransfer.getData('text/plain')
      if (!Object.hasOwn(labels, type)) return
      place(type, world(e), e.altKey)
      tool('select')
    }
    overview.onpointerdown = (e) => {
      overview.setPointerCapture(e.pointerId)
      panMini(e)
    }
    overview.onpointermove = (e) => {
      if (overview.hasPointerCapture(e.pointerId)) panMini(e)
    }
    observer.observe(view)
    resize()
    if (!storageOK) toast(t('Brak dostępu do pamięci lokalnej. Użyj eksportu do pliku.', 'No access to local storage. Use export to a file.'), true)
  }
  function palette(search = '') {
    const query = search.toLocaleLowerCase('pl')
    $('.ew-groups').innerHTML =
      groups
        .map(([group, ...names], i) => {
          const matches = names.filter((type) => {
            const tags =
              type === 'stone'
                ? t('blok skalny dynamit', 'rock block dynamite stone')
                : type === 'cave'
                  ? t('jaskinia tunel korytarz ukryty', 'cave tunnel corridor hidden room')
                  : ''
            return (groupName(group) + ' ' + label(type) + ' ' + tags).toLocaleLowerCase('pl').includes(query)
          })
          if (!matches.length) return ''
          const closed = !query && collapsed.has(i)
          return (
            '<section class="ew-group"><button class="ew-section" data-group="' +
            i +
            '" aria-expanded="' +
            !closed +
            '"><span>' +
            groupName(group) +
            '</span><i></i>' +
            svg('collapse') +
            '</button>' +
            '<div class="ew-tiles"' +
            (closed ? ' hidden' : '') +
            '>' +
            matches
              .map(
                (type) =>
                  '<button draggable="' +
                  !touchLayout() +
                  '" class="ew-tile' +
                  (type === brush ? ' ew-on' : '') +
                  '" data-kind="' +
                  type +
                  '" aria-label="' +
                  label(type) +
                  '" title="' +
                  label(type) +
                  t('. Kliknij lub przeciągnij na planszę.', '. Click or drag onto the level.') +
                  '">' +
                  picture(type, 54) +
                  '<span>' +
                  label(type) +
                  '</span></button>',
              )
              .join('') +
            '</div></section>'
          )
        })
        .join('') || '<p class="ew-no-results">' + t('Brak pasujących elementów.', 'No matching objects.') + '</p>'
    for (const b of $$('.ew-tile'))
      b.ondragstart = (e) => {
        e.dataTransfer.effectAllowed = 'copy'
        e.dataTransfer.setData('text/plain', b.dataset.kind)
      }
    paintIcons()
  }
  const picked = () => [...selected].map((i) => level.objects[i]).filter(Boolean)
  function properties() {
    const n = selected.size
    const o = n === 1 ? picked()[0] : null
    const inspecting = activePanel === 'selection' && n
    let html =
      '<header><h2>' +
      svg(inspecting ? 'settings' : 'map') +
      (inspecting ? t('Zaznaczenie', 'Selection') : t('Plansza', 'Level')) +
      '</h2>' +
      (n
        ? btn(
            inspecting ? 'levelTab' : 'itemTab',
            inspecting ? t('Ustawienia planszy', 'Level settings') : t('Właściwości elementu', 'Object properties'),
            '',
            inspecting ? 'map' : 'settings',
            'ew-light',
          )
        : '') +
      btn('closePanel', t('Zamknij opcje', 'Close options'), '', 'close', 'ew-touch-btn') +
      '</header>'
    if (!inspecting) {
      html +=
        field('name', t('Nazwa poziomu', 'Level name'), level.name, 'maxlength="48" autocomplete="off"') +
        '<div class="ew-pair">' +
        numField('width', t('Szer. (px)', 'Width (px)'), level.width, 1280, 60000, 20) +
        numField('height', t('Wys. (px)', 'Height (px)'), level.height, 720, 5400, 20) +
        '</div><hr>' +
        select('theme', t('Motyw', 'Theme'), themes(), level.theme, 'layers') +
        select(
          'background',
          t('Tło', 'Background'),
          skies.map((s) => t(s)),
          level.background,
          'terrain',
        ) +
        select('music', t('Muzyka', 'Music'), scores(), level.music, 'music') +
        '<hr><div class="ew-files">' +
        btn('import', t('Otwórz plik JSON', 'Open a JSON file'), t('Importuj', 'Import'), 'import', 'ew-light') +
        btn('export', t('Pobierz plik JSON', 'Download a JSON file'), t('Eksportuj', 'Export'), 'export', 'ew-light') +
        '</div><div class="ew-save-state"></div>'
    } else {
      html +=
        '<div class="ew-picked">' +
        (o ? picture(o.type, 66) : svg('layers')) +
        '<strong>' +
        (o ? label(o.type) : t('Wybrano {n}', '{n} selected', { n })) +
        '</strong></div>'
      if (o) {
        html +=
          '<div class="ew-pair">' +
          numField('x', 'X (px)', o.x, -60000, 120000) +
          numField('y', 'Y (px)', o.y, -5400, 10800) +
          '</div>'
        if (terrain(o.type))
          html +=
            '<div class="ew-pair">' +
            numField('w', t('Szer. (px)', 'Width (px)'), o.w, 12, 60000) +
            numField('h', t('Wys. (px)', 'Height (px)'), o.h, 8, 5400) +
            '</div>'
        if (o.type === 'sign')
          html += field(
            'text',
            t('Wskazówka dla gracza', 'Hint for the player'),
            o.text,
            'maxlength="84" placeholder="' + esc(t('Wpisz wiadomość…', 'Type a message…')) + '"',
          )
        if (o.axis) html += select(
            'axis',
            t('Kierunek ruchu', 'Direction'),
            [t('Poziomo', 'Horizontal'), t('Pionowo', 'Vertical')],
            o.axis === 'y' ? 1 : 0,
          )
        if ('range' in o)
          html += numField(
            'range',
            o.type === 'tnt' ? t('Promień czujnika (px)', 'Trigger radius (px)') : t('Zasięg ruchu (px)', 'Movement range (px)'),
            o.range,
            0,
            2000,
          )
        if ('speed' in o) html += numField('speed', t('Prędkość (px/s)', 'Speed (px/s)'), o.speed, 10, 500)
        if ('delay' in o)
          html += numField(
            'delay',
            o.type === 'tnt'
              ? t('Czas do wybuchu (s)', 'Fuse time (s)')
              : o.type === 'crumble'
                ? t('Czas do zapadnięcia (s)', 'Time before collapse (s)')
                : t('Przerwa między atakami (s)', 'Time between attacks (s)'),
            o.delay,
            0.15,
            30,
            0.05,
          )
      }
      html +=
        '<div class="ew-files">' +
        (o && singleton(o.type) ? '' : btn('copy', t('Duplikuj zaznaczenie', 'Duplicate selection'), t('Kopia', 'Copy'), 'copy', 'ew-light')) +
        btn('delete', t('Usuń zaznaczenie', 'Delete selection'), t('Usuń', 'Delete'), 'delete', 'ew-light ew-danger') +
        '</div><p class="ew-tip">' +
        (touchLayout() && o?.type === 'shop'
          ? t('Podejdź do sklepu i dotknij przycisku sklepu.', 'Walk up to the shop and tap the shop button.')
          : tips()[o?.type] ||
            (touchLayout()
              ? t(
                  'Przeciągnij element. Aby zaznaczyć kilka obiektów, przeciągnij po pustym miejscu.',
                  'Drag an object. To select several, drag across empty space.',
                )
              : t(
                  'Przeciągnij zaznaczenie, aby je przesunąć. Przytrzymaj Shift, aby wybrać więcej elementów.',
                  'Drag the selection to move it. Hold Shift to select more objects.',
                ))) +
        '</p>' +
        btn('levelTab', t('Ustawienia planszy', 'Level settings'), t('Ustawienia planszy', 'Level settings'), 'map', 'ew-light ew-wide')
    }
    const panel = $('.ew-props')
    const scroll = panel.scrollTop
    panel.innerHTML = html
    panel.scrollTop = scroll
    paintIcons()
    refreshStatus()
  }
  function changeField(input) {
    const k = input.dataset.field,
      target = activePanel === 'selection' && selected.size === 1 ? picked()[0] : level
    if (!(k in target)) return
    let v
    if (k === 'name') v = input.value.trim().slice(0, 48) || t('Bez nazwy', 'Untitled')
    else if (k === 'text') v = input.value.trim().slice(0, 84)
    else if (k === 'axis') v = input.value === '1' ? 'y' : 'x'
    else if (input.tagName === 'SELECT') v = +input.value
    else if (!input.value || !Number.isFinite(+input.value)) {
      input.value = target[k]
      return
    } else {
      v = clamp(+input.value, +input.min, +input.max)
      v = k === 'delay' ? Math.round(100 * v) / 100 : Math.round(v)
    }
    if (v === target[k]) {
      if (k !== 'axis') input.value = v
      return
    }
    const before = snapshot()
    target[k] = v
    if (k !== 'axis') input.value = v
    if (k === 'width' || k === 'height') bound()
    commit(before, false)
  }
  function validate() {
    currentIssues = validateLevel(level)
    refreshStatus()
  }
  function refreshStatus() {
    if (mode !== 'editor') return
    const issues = $('.ew-status'),
      count = currentIssues.length
    const text = count
      ? (currentIssues.some((i) => !i.warn) ? t('Do poprawy', 'Needs fixing') : t('Do sprawdzenia', 'Worth checking')) +
        ' (' +
        count +
        ')'
      : t('Plansza gotowa', 'Level ready')
    issues.classList.toggle('ew-attention', !!count)
    issues.innerHTML = svg(count ? 'warn' : 'ok') + '<span>' + text + '</span>'
    issues.title = count
      ? currentIssues[0].text
      : t('Kontrola planszy · {n} elementów', level.objects.length === 1 ? 'Level check · {n} object' : 'Level check · {n} objects', {
          n: level.objects.length,
        })
    $('[data-action=inspector]').classList.toggle('ew-has-issues', !!count)
    if ($('.ew-save-state'))
      $('.ew-save-state').textContent = dirty
        ? t('Szkic • zapisz w bibliotece', 'Draft • save it to your library')
        : t('Zapisano w bibliotece', 'Saved in your library')
  }
  function problems() {
    const errs = currentIssues.filter((e) => !e.warn),
      warnings = currentIssues.filter((e) => e.warn)
    const list = [...errs, ...warnings]
    modal(
      t('Sprawdzanie planszy', 'Level check'),
      list.length
        ? '<p>' +
            t('Wybierz pozycję z listy, aby pokazać miejsce na planszy.', 'Pick an item from the list to show the spot on the level.') +
            '</p>' +
            list
              .slice(0, 60)
              .map(
                (p) =>
                  '<button class="ew-issue" data-issue="' +
                  p.index +
                  '">' +
                  svg(p.warn ? 'help' : 'warn') +
                  esc(p.text) +
                  '</button>',
              )
              .join('') +
            (list.length > 60
              ? '<p>' + t('Pozostałe uwagi pojawią się po poprawieniu błędów.', 'More notes will appear once you fix the errors.') + '</p>'
              : '')
        : '<p>' +
            t(
              'Start, meta oraz granice są poprawne. Plansza zawiera {n} elementów.',
              level.objects.length === 1
                ? 'Start, finish and borders are fine. The level has {n} object.'
                : 'Start, finish and borders are fine. The level has {n} objects.',
              { n: level.objects.length },
            ) +
            '</p><p>' +
            t(
              'Ocena zasięgu skoków jest przybliżona. Sprawdź w grze ruch platform i trudność trasy.',
              'Jump reach is only estimated. Playtest the moving ledges and how hard the route is.',
            ) +
            '</p>',
    )
  }
  function sync() {
    if (mode !== 'editor') return
    for (const b of $$('.ew-tools button')) {
      const k = b.dataset.action
      b.classList.toggle('ew-on', k === activeTool || (k === 'grid' && grid))
      if (['select', 'hand', 'erase', 'grid'].includes(k))
        b.setAttribute('aria-pressed', String(b.classList.contains('ew-on')))
      b.disabled =
        (k === 'undo' && !history.length) ||
        (k === 'redo' && !redo.length) ||
        (['delete', 'copy'].includes(k) && !selected.size) ||
        (k === 'copy' && picked().every((o) => singleton(o.type)))
    }
    for (const b of $$('.ew-tile')) b.classList.toggle('ew-on', b.dataset.kind === brush)
    view.dataset.tool = activeTool
    $('.ew-mode').textContent =
      {
        select: t('Zaznaczanie', 'Selecting'),
        hand: t('Przesuwanie', 'Panning'),
        erase: t('Gumka', 'Eraser'),
        place: label(brush),
      }[activeTool] +
      (grid ? '  ·  20 px' : '')
    invalidate()
  }
  function tool(next, type = '') {
    if (brush && brush !== type) $('.ew-toast[data-brush]')?.remove()
    activeTool = next
    brush = type
    if (next !== 'select') choose([])
    sync()
  }
  function choose(indices) {
    selected = new Set(indices)
    activePanel = selected.size ? 'selection' : 'level'
    properties()
    sync()
    $('.ew-props').scrollTop = 0
  }
  const snapshot = () => JSON.stringify({ level, chosen: [...selected] })
  function commit(before, refresh = true) {
    if (before === snapshot()) return
    history.push(before)
    if (history.length > 80) history.shift()
    redo = []
    dirty = savedVersion !== JSON.stringify(level)
    writeDraft()
    if (refresh) properties()
    validate()
    sync()
  }
  function rewind(undo) {
    const from = undo ? history : redo,
      to = undo ? redo : history
    if (!from.length) return
    to.push(snapshot())
    const state = JSON.parse(from.pop())
    level = state.level
    dirty = savedVersion !== JSON.stringify(level)
    bound()
    writeDraft()
    choose(state.chosen)
    validate()
  }
  function isFull(extra = 1) {
    if (level.objects.length + extra <= MAX) return false
    toast(t('Osiągnięto limit {n} elementów.', 'You hit the limit of {n} objects.', { n: MAX }), true)
    return true
  }
  function candidate(type, p, free) {
    const [w, h] = sizes[type],
      rect = terrain(type),
      noGrid = free || !grid
    let x = snap(p.x - (rect ? w / 2 : 0), noGrid),
      y = snap(p.y, noGrid)
    if (type === 'ladder' || type === 'spikes') y -= h
    const o = tile(type, x, y),
      b = travel(o)
    o.x += clamp(0, Math.ceil(-b.x), Math.floor(level.width - b.w - b.x))
    o.y += clamp(0, Math.ceil(-b.y), Math.floor(level.height - b.h - b.y))
    return o
  }
  function place(type, p, free) {
    if (p.x < 0 || p.x > level.width || p.y < 0 || p.y > level.height) return
    const item = candidate(type, p, free),
      idx = singleton(type) ? level.objects.findIndex((o) => o.type === type) : -1
    if (idx < 0 && isFull()) return
    const before = snapshot()
    if (idx >= 0) level.objects[idx] = item
    else level.objects.push(item)
    selected = new Set([idx >= 0 ? idx : level.objects.length - 1])
    activePanel = 'selection'
    commit(before)
    sound('click')
  }
  function removeSelected() {
    if (!selected.size) return
    const before = snapshot()
    level.objects = level.objects.filter((_, i) => !selected.has(i))
    selected.clear()
    activePanel = 'level'
    commit(before)
  }
  function duplicate(arr) {
    const copies = copy(arr.filter((o) => !singleton(o.type)))
    if (!copies.length) {
      toast(t('Skopiuj element inny niż start lub meta.', 'Copy something other than the start or finish.'))
      return
    }
    if (isFull(copies.length)) return
    const before = snapshot()
    const area = copies.map(travel)
    const dx =
      Math.min(...area.map((b) => level.width - b.x - b.w)) >= 40
        ? 40
        : Math.min(...area.map((b) => b.x)) >= 40
          ? -40
          : 0
    const dy = Math.min(...area.map((b) => b.y)) >= 40 ? -40 : 0
    selected.clear()
    activePanel = 'selection'
    for (const o of copies) {
      o.x += dx
      o.y += dy
      selected.add(level.objects.length)
      level.objects.push(o)
    }
    tool('select')
    commit(before)
    return true
  }

  // Camera, grid and selection overlays share world coordinates with the game renderer.
  const observer = new ResizeObserver(() => {
    if (mode === 'editor') resize()
  })
  function resize() {
    const oldHeight = ch,
      oldWidth = cw
    cw = view.clientWidth
    ch = view.clientHeight
    if (!cw || !ch) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    for (const canvas of [view, overview]) {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr))
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr))
    }
    const naturalScale = Math.max(ch / Math.min(800, level.height), cw / 1560, touchLayout() ? 0.62 : 0)
    if (!zoomed) {
      const start = level.objects.find((o) => o.type === 'start')
      cam.z = naturalScale
      cam.x = (start?.x || 0) - (cw * 0.22) / cam.z
      cam.y = (start?.y || 560) - (ch * 0.77) / cam.z
      zoomed = true
    } else if (fitToWindow) {
      cam.z = Math.min(cw / level.width, ch / level.height)
    } else if (oldWidth !== cw || oldHeight !== ch) {
      const prev = { x: cam.x + oldWidth / (2 * cam.z), y: cam.y + oldHeight / (2 * cam.z) }
      if (!manualZoom) cam.z = naturalScale
      cam.x = prev.x - cw / (2 * cam.z)
      cam.y = prev.y - ch / (2 * cam.z)
    }
    bound()
    invalidate()
  }
  function bound() {
    const w = cw / cam.z,
      h = ch / cam.z
    cam.x = w > level.width ? (level.width - w) / 2 : clamp(cam.x, 0, level.width - w)
    cam.y = h > level.height ? (level.height - h) / 2 : clamp(cam.y, 0, level.height - h)
  }
  function focus(x, y) {
    cam.x = x - cw / (2 * cam.z)
    cam.y = y - ch / (2 * cam.z)
    bound()
    invalidate()
  }
  function panMini(e) {
    const p = relative(e, overview)
    focus((p.x / overview.clientWidth) * level.width, (p.y / overview.clientHeight) * level.height)
  }
  function zoom(next, x = cw / 2, y = ch / 2) {
    if (!cw || !ch) return
    manualZoom = true
    fitToWindow = false
    const z = clamp(next, Math.min(0.2, cw / level.width, ch / level.height), 3)
    cam.x += x / cam.z - x / z
    cam.y += y / cam.z - y / z
    cam.z = z
    bound()
    invalidate()
  }
  function invalidate() {
    if (!renderId)
      renderId = requestAnimationFrame(() => {
        renderId = 0
        if (mode === 'editor' && cw && ch) paint()
      })
  }
  function paint() {
    const ctx = view.getContext('2d'),
      z = cam.z,
      w = cw / z,
      h = ch / z
    ctx.setTransform(view.width / cw, 0, 0, view.height / ch, 0, 0)
    ctx.clearRect(0, 0, cw, ch)
    ctx.save()
    ctx.scale(z, z)
    ctx.translate(-cam.x, -cam.y)
    ctx.beginPath()
    ctx.rect(0, 0, level.width, level.height)
    ctx.clip()
    ctx.save()
    ctx.translate(cam.x, cam.y)
    render(ctx, level, cam.x, cam.y, w, h, null, 'cowboy', null, invalidate)
    ctx.restore()
    if (grid) {
      const step = z < 0.125 ? 200 : z < 0.42 ? 100 : GRID
      for (let strong = 0; strong <= 1; strong++) {
        ctx.beginPath()
        for (let x = Math.ceil(cam.x / step) * step; x < cam.x + w; x += step) {
          if ((x % (step * 5) === 0) !== !!strong) continue
          ctx.moveTo(x, cam.y)
          ctx.lineTo(x, cam.y + h)
        }
        for (let y = Math.ceil(cam.y / step) * step; y < cam.y + h; y += step) {
          if ((y % (step * 5) === 0) !== !!strong) continue
          ctx.moveTo(cam.x, y)
          ctx.lineTo(cam.x + w, y)
        }
        ctx.strokeStyle = strong ? '#48200954' : '#41200b29'
        ctx.lineWidth = (strong ? 1.1 : 0.7) / z
        ctx.stroke()
      }
    }
    ctx.lineWidth = 2 / z
    for (const o of picked()) {
      if (o.type === 'moving') {
        const cx = o.x + o.w / 2,
          cy = o.y + o.h / 2,
          dx = o.axis === 'x' ? o.range : 0,
          dy = o.axis === 'y' ? o.range : 0
        ctx.strokeStyle = '#153d32'
        for (const s of [-1, 1]) {
          ctx.beginPath()
          ctx.arc(cx + dx * s, cy + dy * s, 4 / z, 0, Math.PI * 2)
          ctx.fillStyle = '#267464'
          ctx.fill()
          ctx.stroke()
        }
      }
    }
    for (const obj of picked()) {
      const b = box(obj)
      ctx.strokeStyle = '#fff8d6'
      ctx.lineWidth = 4 / z
      ctx.strokeRect(b.x, b.y, b.w, b.h)
      ctx.strokeStyle = '#187764'
      ctx.lineWidth = 2 / z
      ctx.strokeRect(b.x, b.y, b.w, b.h)
      if (selected.size === 1 && terrain(obj.type)) {
        ctx.fillStyle = '#187764'
        ctx.strokeStyle = '#fff8d6'
        const r = (touchLayout() ? 9 : 6) / z
        ctx.fillRect(b.x + b.w - r, b.y + b.h - r, 2 * r, 2 * r)
        ctx.strokeRect(b.x + b.w - r, b.y + b.h - r, 2 * r, 2 * r)
      }
      if (obj.type === 'tnt' || rates[obj.type]) {
        ctx.strokeStyle = '#b64122'
        ctx.setLineDash([6 / z, 4 / z])
        ctx.beginPath()
        if (obj.type === 'tnt') ctx.arc(obj.x, obj.y - 20, obj.range, 0, Math.PI * 2)
        else {
          ctx.moveTo(obj.x - obj.range, obj.y - 4)
          ctx.lineTo(obj.x + obj.range, obj.y - 4)
        }
        ctx.stroke()
        ctx.setLineDash([])
      }
    }
    if (gesture?.kind === 'marquee') {
      const b = gesture.rect
      ctx.fillStyle = '#19796930'
      ctx.fillRect(b.x, b.y, b.w, b.h)
      ctx.strokeStyle = '#187764'
      ctx.lineWidth = 1.5 / z
      ctx.strokeRect(b.x, b.y, b.w, b.h)
    } else if (
      hover &&
      brush &&
      !gesture &&
      hover.x >= 0 &&
      hover.x <= level.width &&
      hover.y >= 0 &&
      hover.y <= level.height
    ) {
      const o = candidate(brush, hover, hover.free),
        b = box(o)
      ctx.save()
      ctx.globalAlpha = 0.78
      ctx.fillStyle = '#fff5bc77'
      ctx.fillRect(b.x, b.y, b.w, b.h)
      ctx.strokeStyle = '#125746'
      ctx.lineWidth = 2 / z
      ctx.strokeRect(b.x, b.y, b.w, b.h)
      icon(ctx, brush, b.x + b.w / 2, b.y + b.h / 2, Math.max(28, Math.min(140, Math.max(b.w, b.h))))
      ctx.restore()
    }
    ctx.restore()
    $('.ew-zoom').textContent = Math.round(z * 100) + '%'
    const m = overview.getContext('2d'),
      mx = overview.width / level.width,
      my = overview.height / level.height
    m.setTransform(mx, 0, 0, my, 0, 0)
    m.clearRect(0, 0, level.width, level.height)
    for (const o of level.objects) {
      const b = box(o)
      if (o.type === 'ground') m.fillStyle = '#9f6136'
      else if (o.type === 'cave') m.fillStyle = '#36283c'
      else if (o.type === 'stone') m.fillStyle = '#bc6d28'
      else if (terrain(o.type)) m.fillStyle = o.type === 'spikes' ? '#d24529' : '#805124'
      else if (singleton(o.type) || o.type === 'checkpoint') m.fillStyle = '#206657'
      else if (rates[o.type]) m.fillStyle = '#a32f26'
      else if (['gem', 'coin', 'secret', 'chest'].includes(o.type)) m.fillStyle = '#e49b23'
      else continue
      m.fillRect(b.x, b.y, Math.max(b.w, 2 / mx), Math.max(b.h, 3 / my))
    }
    m.setTransform(1, 0, 0, 1, 0, 0)
    const x = Math.max(0, cam.x * mx),
      y = Math.max(0, cam.y * my),
      mw = Math.min(w * mx, overview.width),
      mh = Math.min(h * my, overview.height)
    m.fillStyle = '#2d1f194b'
    m.beginPath()
    m.rect(0, 0, overview.width, overview.height)
    m.rect(x, y, mw, mh)
    m.fill('evenodd')
    m.lineWidth = 2
    m.strokeStyle = '#155c50'
    m.strokeRect(x + 1, y + 1, mw - 2, mh - 2)
  }
  const relative = (e, c) => {
    const rect = c.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) * c.clientWidth) / rect.width,
      y: ((e.clientY - rect.top) * c.clientHeight) / rect.height,
    }
  }
  const world = (e) => {
    const p = relative(e, view)
    return { x: cam.x + p.x / cam.z, y: cam.y + p.y / cam.z }
  }
  function hit(p) {
    let best = -1,
      priority = -1
    level.objects.forEach((o, i) => {
      const weight = o.type === 'cave' ? -1 : o.type === 'ground' ? 0 : groups[3].includes(o.type) ? 1 : terrain(o.type) ? 2 : 3
      if (weight >= priority && contains(box(o), p.x, p.y)) {
        priority = weight
        best = i
      }
    })
    return best
  }
  function stopDrag() {
    contacts.clear()
    pinch = pendingTouch = null
    keys.clear()
    cancelAnimationFrame(panId)
    panId = 0
    lastTick = 0
    if (gesture?.before && level && ['drag', 'size'].includes(gesture.kind)) {
      const prev = JSON.parse(gesture.before)
      level = prev.level
      selected = new Set(prev.chosen)
    }
    gesture = null
    hover = null
    if (view) view.style.cursor = ''
    invalidate()
  }
  // Wait for a tap or an intentional drag. A second finger can then take over
  // the camera without dropping a tile, deleting an object or recording an edit.
  function touchStart(e) {
    contacts.set(e.pointerId, relative(e, view))
    if (contacts.size === 1) {
      pendingTouch = e
      return
    }
    if (contacts.size !== 2) return
    if (gesture?.before) {
      const prev = JSON.parse(gesture.before)
      level = prev.level
      selected = new Set(prev.chosen)
    } else if (gesture?.kind === 'marquee') selected = new Set(gesture.prev)
    gesture = pendingTouch = hover = null
    view.style.cursor = ''
    const [a, b] = contacts.values()
    pinch = {
      d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
      z: cam.z,
      x: cam.x + (a.x + b.x) / (2 * cam.z),
      y: cam.y + (a.y + b.y) / (2 * cam.z),
    }
    properties()
    sync()
  }
  function touchMove(e) {
    if (!contacts.has(e.pointerId)) return
    contacts.set(e.pointerId, relative(e, view))
    if (pinch) {
      if (contacts.size !== 2) return
      const [a, b] = contacts.values()
      manualZoom = true
      fitToWindow = false
      cam.z = clamp(
        (pinch.z * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.d,
        Math.min(0.2, cw / level.width, ch / level.height),
        3,
      )
      cam.x = pinch.x - (a.x + b.x) / (2 * cam.z)
      cam.y = pinch.y - (a.y + b.y) / (2 * cam.z)
      bound()
      invalidate()
      return
    }
    if (pendingTouch) {
      if (Math.hypot(e.clientX - pendingTouch.clientX, e.clientY - pendingTouch.clientY) < 5) return
      if (!brush && activeTool !== 'erase') {
        begin(pendingTouch)
        pendingTouch = null
      }
    }
    move(e)
  }
  function touchEnd(e) {
    if (!contacts.delete(e.pointerId)) return
    if (pinch) {
      if (!contacts.size) pinch = null
      return
    }
    if (pendingTouch) begin(e)
    pendingTouch = hover = null
    end(e)
    if (brush) tool('select')
    invalidate()
  }
  function begin(e) {
    const p = world(e),
      on = hit(p),
      handle = e.pointerType === 'touch' ? 18 : 10
    if (e.button === 1 || keys.has('Space') || activeTool === 'hand') {
      gesture = { kind: 'pan', p: relative(e, view), start: { ...cam } }
      view.style.cursor = 'grabbing'
      return
    }
    if (e.button === 2 || activeTool === 'erase') {
      if (on >= 0) {
        choose([on])
        removeSelected()
      }
      return
    }
    if (brush) {
      place(brush, p, e.altKey)
      return
    }
    const o = picked()[0]
    if (
      selected.size === 1 &&
      o &&
      terrain(o.type) &&
      Math.abs(o.x + o.w - p.x) * cam.z < handle &&
      Math.abs(o.y + o.h - p.y) * cam.z < handle
    ) {
      gesture = { kind: 'size', before: snapshot(), p, o }
      return
    }
    const add = e.shiftKey || e.ctrlKey || e.metaKey
    if (on >= 0) {
      if (add) {
        const next = new Set(selected)
        if (next.has(on)) next.delete(on)
        else next.add(on)
        choose(next)
        if (!selected.has(on)) return
      } else if (!selected.has(on)) choose([on])
      gesture = { kind: 'drag', before: snapshot(), p, items: picked().map((o) => ({ o, x: o.x, y: o.y })) }
      view.style.cursor = 'move'
    } else {
      const prev = add ? [...selected] : []
      choose(prev)
      gesture = { kind: 'marquee', p, prev, rect: { ...p, w: 0, h: 0 } }
    }
  }
  function move(e) {
    const p = world(e)
    hover = { ...p, free: e.altKey }
    $('.ew-pos').textContent = 'X ' + Math.round(p.x) + '   Y ' + Math.round(p.y)
    const g = gesture
    if (!g) {
      const first = picked()[0],
        handle =
          first &&
          selected.size === 1 &&
          terrain(first.type) &&
          Math.abs(first.x + first.w - p.x) * cam.z < 10 &&
          Math.abs(first.y + first.h - p.y) * cam.z < 10
      view.style.cursor = keys.has('Space')
        ? 'grab'
        : activeTool !== 'select'
          ? ''
          : handle
            ? 'nwse-resize'
            : hit(p) >= 0
              ? 'move'
              : ''
      if (brush) invalidate()
      return
    }
    if (g.kind === 'pan') {
      const q = relative(e, view)
      cam.x = g.start.x + (g.p.x - q.x) / cam.z
      cam.y = g.start.y + (g.p.y - q.y) / cam.z
      bound()
    } else if (g.kind === 'marquee') {
      g.rect = {
        x: Math.min(g.p.x, p.x),
        y: Math.min(g.p.y, p.y),
        w: Math.abs(g.p.x - p.x),
        h: Math.abs(g.p.y - p.y),
      }
      selected = new Set(g.prev)
      level.objects.forEach((o, i) => {
        if (overlaps(box(o), g.rect)) selected.add(i)
      })
    } else if (g.kind === 'drag') {
      const dx = snap(p.x - g.p.x, e.altKey || !grid),
        dy = snap(p.y - g.p.y, e.altKey || !grid)
      for (const { o, x, y } of g.items) {
        o.x = clamp(x + dx, -60000, 120000)
        o.y = clamp(y + dy, -5400, 10800)
      }
    } else if (g.kind === 'size') {
      g.o.w = clamp(snap(p.x - g.o.x, e.altKey || !grid), 20, 60000)
      g.o.h = clamp(snap(p.y - g.o.y, e.altKey || !grid), 12, 5400)
    }
    invalidate()
  }
  function end(e) {
    const g = gesture
    if (!g) return
    gesture = null
    view.style.cursor = ''
    if (g.kind === 'marquee') choose(selected)
    if (g.before) commit(g.before)
    if (view.hasPointerCapture(e.pointerId)) view.releasePointerCapture(e.pointerId)
    invalidate()
  }
  const navKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyS', 'KeyW', 'KeyD']
  function panTick(now) {
    panId = 0
    if (!navKeys.some((k) => keys.has(k)) || mode !== 'editor') {
      lastTick = 0
      return
    }
    const step = ((lastTick ? Math.min(50, now - lastTick) : 16) * 0.75) / cam.z
    lastTick = now
    const down = (a, b) => Number(keys.has(a) || keys.has(b))
    cam.x += step * (down('ArrowRight', 'KeyD') - down('ArrowLeft', 'KeyA'))
    cam.y += step * (down('ArrowDown', 'KeyS') - down('ArrowUp', 'KeyW'))
    bound()
    invalidate()
    panId = requestAnimationFrame(panTick)
  }

  function act(action, idx) {
    if (action === 'dismiss') {
      dismiss()
      return
    }
    if (action === 'confirm') {
      const cb = modalAction
      dismiss()
      cb?.()
      return
    }
    // A toolbar tap from a second finger must not act on objects still being dragged.
    if (gesture) stopDrag()
    if (action === 'new') {
      safeSwitch(() => newDoc())
      return
    }
    if (action === 'import') {
      importDoc()
      return
    }
    if (mode === 'library') {
      libraryAction(action, idx)
      return
    }
    switch (action) {
      case 'palette':
      case 'inspector':
        drawer(action)
        break
      case 'closePanel':
        drawer()
        break
      case 'back':
        hide()
        onExit()
        break
      case 'help':
        modal(
          t('Jak zbudować poziom?', 'How to build a level'),
          '<div class="ew-guide">' +
            (touchLayout() ? touchHelp() : actionsHelp()).map((pair) => hintKey(...pair)).join('') +
            '</div>',
        )
        break
      case 'library':
        library()
        break
      case 'save':
        save()
        break
      case 'test':
        validate()
        if (currentIssues.some((i) => !i.warn)) {
          problems()
          break
        }
        hide()
        onTest(copy(level))
        break
      case 'export':
        download(level)
        break
      case 'select':
      case 'hand':
      case 'erase':
        tool(action)
        break
      case 'grid':
        grid = !grid
        sync()
        break
      case 'undo':
      case 'redo':
        rewind(action === 'undo')
        break
      case 'copy':
        duplicate(picked())
        break
      case 'delete':
        removeSelected()
        break
      case 'zoomIn':
        zoom(cam.z * 1.2)
        break
      case 'zoomOut':
        zoom(cam.z / 1.2)
        break
      case 'fit':
        zoom(Math.min(cw / level.width, ch / level.height))
        fitToWindow = true
        break
      case 'levelTab':
      case 'itemTab':
        activePanel = action === 'levelTab' ? 'level' : 'selection'
        properties()
        break
      case 'issues':
        problems()
        break
    }
  }
  root.addEventListener('change', (e) => {
    if (e.target.dataset.field) changeField(e.target)
  })
  root.addEventListener('click', (e) => {
    if (!mode) return
    const btnEl = e.target.closest('button')
    if (e.target.classList.contains('ew-shade')) {
      dismiss()
      return
    }
    if (!btnEl || btnEl.disabled) return
    sound('click')
    const data = btnEl.dataset
    if (data.action) act(data.action, Number(btnEl.closest('[data-item]')?.dataset.item))
    if (data.kind) {
      tool('place', data.kind)
      drawer()
      if (touchLayout()) {
        toast(label(data.kind) + t(' · Dotknij planszy', ' · Tap the level'))
        $('.ew-toast').dataset.brush = data.kind
      }
    }
    if (data.group != null) {
      const i = +data.group
      if (collapsed.has(i)) collapsed.delete(i)
      else collapsed.add(i)
      if ($('.ew-find input').value) {
        $('.ew-find input').value = ''
      }
      palette()
    }
    if (data.issue != null) {
      dismiss()
      drawer()
      const i = +data.issue
      if (i >= 0) {
        tool('select')
        choose([i])
        const b = box(level.objects[i])
        fitToWindow = false
        cam.z = clamp(cam.z, 0.5, 1.3)
        focus(b.x + b.w / 2, b.y + b.h / 2)
      } else {
        drawer('palette')
        collapsed.delete(8)
        $('.ew-find input').value = ''
        palette()
        $('.ew-groups').scrollTop = $('.ew-groups').scrollHeight
      }
    }
  })
  function onKey(e) {
    if (!mode || e.code === 'F11') return
    if ($('.ew-shade')) {
      if (e.code === 'Escape') {
        e.preventDefault()
        dismiss()
      }
      if (e.key === 'Tab') {
        const all = [...$('.ew-modal').querySelectorAll('button')],
          i = all.indexOf(document.activeElement)
        e.preventDefault()
        all[(i + (e.shiftKey ? -1 : 1) + all.length) % all.length].focus()
      }
      return
    }
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) {
      if (mode === 'editor' && (e.ctrlKey || e.metaKey) && e.code === 'KeyS') {
        e.preventDefault()
        if (!e.repeat) {
          e.target.blur()
          save()
        }
        return
      }
      if (e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault()
        e.target.blur()
      }
      return
    }
    if (mode === 'library') {
      if (e.code === 'Escape') {
        e.preventDefault()
        act('back')
      }
      return
    }
    if (root.dataset.drawer && e.code === 'Escape') {
      e.preventDefault()
      drawer()
      return
    }
    if (gesture && e.code !== 'Escape') return
    if (e.code === 'Escape') {
      e.preventDefault()
      if (gesture) {
        stopDrag()
        properties()
        sync()
      } else if (brush || activeTool !== 'select' || selected.size) {
        tool('select')
        choose([])
      } else act('back')
      return
    }
    if (e.ctrlKey || e.metaKey) {
      if (!['KeyZ', 'KeyY', 'KeyS', 'KeyC', 'KeyV', 'KeyD', 'KeyA'].includes(e.code)) return
      e.preventDefault()
      if (e.repeat) return
      if (e.code === 'KeyZ') rewind(!e.shiftKey)
      if (e.code === 'KeyY') rewind(false)
      if (e.code === 'KeyS') save()
      if (e.code === 'KeyC') {
        clipboard = copy(picked().filter((o) => !singleton(o.type)))
        toast(
          clipboard.length
            ? t(
                'Skopiowano elementy ({n}).',
                clipboard.length === 1 ? 'Copied {n} object.' : 'Copied {n} objects.',
                { n: clipboard.length },
              )
            : t('Wybierz elementy do skopiowania.', 'Select objects to copy.'),
        )
      }
      // Offset the next paste from this one instead of stacking identical copies.
      if (e.code === 'KeyV' && clipboard.length && duplicate(clipboard)) clipboard = copy(picked())
      if (e.code === 'KeyD' && selected.size) duplicate(picked())
      if (e.code === 'KeyA') {
        tool('select')
        choose(level.objects.map((_, i) => i))
      }
      return
    }
    if (navKeys.includes(e.code) || e.code === 'Space') {
      e.preventDefault()
      keys.add(e.code)
      if (e.code === 'Space') view.style.cursor = 'grab'
      else if (!panId) panId = requestAnimationFrame(panTick)
      return
    }
    const action = {
      KeyV: 'select',
      KeyH: 'hand',
      KeyG: 'erase',
      KeyR: 'grid',
      KeyT: 'test',
      Delete: 'delete',
      Backspace: 'delete',
      Equal: 'zoomIn',
      NumpadAdd: 'zoomIn',
      Minus: 'zoomOut',
      NumpadSubtract: 'zoomOut',
      Digit0: 'fit',
      Slash: 'help',
      F1: 'help',
    }[e.code]
    if (action) {
      e.preventDefault()
      if (!e.repeat || action.startsWith('zoom')) act(action)
    }
  }
  window.addEventListener('keydown', onKey)
  window.addEventListener('keyup', (e) => {
    if (!mode) return
    keys.delete(e.code)
    if (view && e.code === 'Space') view.style.cursor = ''
  })
  window.addEventListener('blur', () => {
    if (mode) stopDrag()
  })
  return {
    open,
    library,
    reset,
    resume: () => (level ? editor() : open()),
    hide,
    exportLevel: () => (level ? copy(level) : null),
    validate: () => (level ? validateLevel(level) : []),
  }
}
