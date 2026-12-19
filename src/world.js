import manifest from './art-index.json'
import { backdrops } from './backdrops.js'
import { stageScenery } from './scenery.js'
import { puppet, loadPuppets, flyingHatchet } from './puppets.js'
import { miningArt } from './mining.js'
import { vault, prize } from './treasury.js'
import { t as tr } from './i18n.js'
import { contactShadow as shadow, drawDeck, drawLadder, feltStrip, groundEdge, playerShadow } from './handmade-platforms.js'

export { shadow }

export const pictures = Object.create(null)
export { backdrops }
export const path = (name) => './art/' + name + '.webp'
export const limit = (x, lo, hi) => Math.max(lo, Math.min(x, hi))
const deco = new Set([
  'house',
  'wagon',
  'barrel',
  'rock',
  'sign',
  'fence',
  'cactus',
  'lantern',
  'checkpoint',
  'finish',
  'shop',
])
const characters = {
  patrol: 101,
  shooter: 105,
  scout: 105,
  scorpion: 49,
  vulture: 67,
  brute: 127,
  boss: 156,
  cowboy: 104,
  cowgirl: 104,
  start: 104,
}
const sizes = {
  cactus: [88, 135],
  rock: [105, 59],
  fence: [154, 83],
  wagon: [185, 140],
  house: [320, 260],
  barrel: [58, 72],
  sign: [84, 85],
  lantern: [40, 65],
  checkpoint: [85, 135],
  finish: [191, 173],
  shop: [190, 165],
  tnt: [57, 65],
  coin: [35, 36],
  gem: [62, 51],
  chest: [74, 60],
  secret: [48, 46],
  heart: [40, 37],
  ammo: [43, 44],
  dynamite: [37, 46],
}
const layers = (k) => {
  if (k === 'cave') return -1
  if (deco.has(k)) return 0
  if (k === 'ladder') return 1
  if (['ground', 'platform', 'moving', 'crumble', 'spikes'].includes(k)) return 2
  if (k === 'stone') return 2.5
  return characters[k] ? 4 : 3
}
const cache = new WeakMap()
const mine = miningArt(pictures, sparkle, glow)
function neighbors(stone, cave) {
  return stone.x <= cave.x + cave.w && stone.x + stone.w >= cave.x &&
    stone.y <= cave.y + cave.h && stone.y + stone.h >= cave.y
}
function roomsAbove(floor, rooms) {
  const above = rooms.filter((r) =>
    r.y + r.h === floor.y && r.x >= floor.x && r.x + r.w <= floor.x + floor.w)
  // Keep the turf on long pieces of outside ground in custom levels.
  return above.some((r) => r.x === floor.x) && above.some((r) => r.x + r.w === floor.x + floor.w) && above
}
const earth = ['soil', 'cliff', 'coal', 'timber', 'cliff', 'timber']
const TAU = Math.PI * 2
const previews = new Map()
const detailed = new Map()
const pending = new Map()
const retryAfter = new Map()

// Keep previews ready for the cards and the editor. Holding all thirty decoded
// full-size sets on a phone would otherwise cost more than 180 MB.
export function prepareBackdrop(index) {
  const name = backdrops[index]
  if (!name || detailed.has(name) || retryAfter.get(name) > Date.now()) return Promise.resolve()
  if (!pending.has(name)) {
    const image = new Image()
    image.src = path(name)
    const ready = image.decode().then(() => {
      pictures[name] = image
      detailed.set(name, image)
      if (detailed.size > 2) {
        const oldest = detailed.keys().next().value
        pictures[oldest] = previews.get(oldest)
        detailed.delete(oldest)
      }
    }).catch(() => {
      // Intermittent network access should leave the smaller image playable.
      retryAfter.set(name, Date.now() + 30000)
    }).finally(() => pending.delete(name))
    pending.set(name, ready)
  }
  return pending.get(name)
}

export async function loadArt() {
  await Promise.all([
    loadPuppets(),
    ...manifest.map(async (n) => {
      const a = new Image()
      const landscape = backdrops.includes(n)
      a.src = path(landscape ? 'vistas/' + n : n)
      await a.decode()
      if (landscape) previews.set(n, a)
      pictures[n] = a
    }),
  ])
}
function draw(c, n, x, y, w, h) {
  if (pictures[n]) c.drawImage(pictures[n], x - w / 2, y - h, w, h)
}
function oval(c, x, y, w, h, color) {
  c.fillStyle = color
  c.beginPath()
  c.ellipse(x, y, w, h, 0, 0, TAU)
  c.fill()
}
export function glow(c, x, y, r, color = '#ffcd51a0') {
  let g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, '#ffd44a00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}
export function sparkle(c, x, y, r) {
  c.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      d = i % 2 ? r * 0.24 : r
    c.lineTo(x + d * Math.cos(a), y + d * Math.sin(a))
  }
  c.closePath()
  c.fillStyle = '#fff9ce'
  c.fill()
}
export function label(c, str, x, y, s = 20, color = '#fff4cc', font = 'Nunito', maxWidth) {
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = (font === 'Rye' ? '400' : '900') + ' ' + s + 'px "' + font + '"'
  c.fillStyle = color
  if (maxWidth) c.fillText(str, x, y, maxWidth)
  else c.fillText(str, x, y)
}
// Dark ink on the pastel felt, with a pale glint under the letters.
export const feltInk = '#4b2614'
export function inked(c, str, x, y, s, font = 'Nunito', maxWidth) {
  c.save()
  c.shadowColor = '#fff8e6b0'
  c.shadowOffsetY = 1
  label(c, str, x, y, s, feltInk, font, maxWidth)
  c.restore()
}
export function placard(c, text, x, y, w, h, size, color = 'teal', font = 'Rye') {
  feltStrip(c, pictures['menu-' + color], x - w / 2, y - h / 2, w, h)
  const inset = Math.min(w * 0.18, h * 0.62)
  inked(c, text, x, y, size, font, w - 2 * inset)
}
function timber(c, x, y, w, h) {
  c.drawImage(pictures.plank, x, y, w, h)
}
function terrain(c, o, theme, t) {
  const { type: k, x, y, w, h } = o
  if (k === 'stone') return mine.stone(c, o, t)
  if (k === 'cave') return mine.cave(c, o, t)
  if (k === 'ladder') return drawLadder(c, pictures.ladder, x, y, w, h)
  if (k === 'spikes') {
    const n = Math.max(1, Math.round(w / (h * 1.4)))
    for (let j = 0; j < n; j++) c.drawImage(pictures.spikes, x + (j * w) / n, y, w / n, h + 2)
    return
  }
  if (k === 'ground' || k === 'cover') {
    const pic = pictures[earth[theme]]
    const unit = theme === 3 || theme === 5 ? 512 : 674
    c.save()
    c.translate(x, y)
    c.beginPath()
    if (k === 'cover') c.rect(-.5, -.5, w + 1, h + 1)
    else c.roundRect(0, 0, w, h, [7, 7, 3, 3])
    c.clip()
    const rows = Math.max(1, Math.ceil(h / 255)),
      dy = h / rows
    for (let j = 0; j < rows; j++) {
      const sy = j === 0 && k !== 'cover' ? (theme === 0 ? 14 : 0) : Math.floor(pic.height * 0.4)
      const sh = k === 'ground' && h < 100 ? Math.round(pic.height * h / 132) : pic.height - sy
      for (let a = 0; a < w; a += unit) {
        let size = Math.min(unit, w - a)
        c.drawImage(pic, 0, sy, Math.ceil((pic.width * size) / unit), sh, a, j * dy, size + 0.5, dy + 0.5)
      }
    }
    const shade = c.createLinearGradient(0, 0, 0, h)
    shade.addColorStop(0, '#ffb84505')
    shade.addColorStop(0.28, '#300f0212')
    shade.addColorStop(1, '#27100578')
    c.fillStyle = shade
    c.fillRect(0, 0, w, h)
    if (k === 'ground') {
      groundEdge(c, earth[theme], w)
      const sides = c.createLinearGradient(0, 0, w, 0)
      const bevel = Math.min(.25, 10 / w)
      sides.addColorStop(0, '#3c160c75')
      sides.addColorStop(bevel, '#ffdaa000')
      sides.addColorStop(1 - bevel, '#250e0800')
      sides.addColorStop(1, '#250e0890')
      c.fillStyle = sides
      c.fillRect(0, 0, w, h)
    }
    c.restore()
    return
  }
  c.save()
  c.translate(x + (o.timer > 0 && !o.frozen ? Math.sin(t * 90) * 3 : 0), y)
  drawDeck(c, pictures, k, w, h)
  if (o.frozen) mine.ice(c, w, h, t)
  c.restore()
}
function object(c, o, t, theme, edit) {
  const { type: k, x, y } = o
  if (o.gone || (o.taken && !o.open)) return
  if (characters[k]) {
    if (k === 'start' && !edit) return
    c.save()
    c.translate(x, y)
    const h = characters[k]
    if (k !== 'vulture') shadow(c, 0, 0, h * 0.6)
    puppet(c, k === 'start' ? 'cowboy' : k, o, t, h)
    if (o.windup) {
      const ey = -h - 23
      oval(c, 0, ey, 14, 15, '#af3020')
      label(c, '!', 0, ey + 1, 22)
    } else if (o.hp && o.hp < o.maxHp && k !== 'boss') {
      c.fillStyle = '#472012'
      c.fillRect(-21, -h - 15, 42, 8)
      c.fillStyle = '#f8b342'
      c.fillRect(-19, -h - 13, (38 * o.hp) / o.maxHp, 4)
    }
    c.restore()
    return
  }
  if (!sizes[k]) return terrain(c, o, theme, t)
  const [w, h] = sizes[k]
  if (deco.has(k)) {
    if (k !== 'lantern') shadow(c, x, y, w * 0.86)
    if (k === 'lantern') glow(c, x, y - 28, 72 + Math.sin(t * 7 + x) * 4, '#ffcb51cb')
    if (k === 'shop') stall(c, x, y + 1, w, h)
    else draw(c, k === 'checkpoint' && o.active ? 'active' : k, x, y + 1, w, h)
    if (k === 'shop') placard(c, tr('Sklep', 'Shop'), x, y - h - 7, 116, 37, 18)
    if (k === 'finish') placard(c, tr('Meta', 'Finish'), x, y - h - 7, 116, 37, 18, 'red')
    return
  }
  if (k === 'secret' && !edit && !o.revealed) {
    sparkle(c, x, y - 31, Math.max(0, Math.sin(t * 3)) * 8)
    return
  }
  if (k === 'chest' || k === 'tnt') {
    shadow(c, x, y, w)
    if (o.timer > 0) glow(c, x, y - h * 0.5, 66 + Math.sin(t * 31) * 10, '#ff4500ee')
    if (o.open) {
      o.openTime ??= t
      const u = limit((t - o.openTime) / 0.35, 0, 1)
      if (u < 1) glow(c, x, y - 45, 112)
      draw(c, 'opened', x, y, w, 70 + Math.sin(u * Math.PI) * 14)
    } else draw(c, k, x, y, w, h)
    return
  }
  const bob = edit ? 0 : Math.sin(t * 3.6 + x * 0.02) * 4
  const spin = k === 'coin' ? 0.78 + 0.22 * Math.cos(t * 4 + x * 0.009) : 1
  const by = y + bob
  glow(c, x, by - h / 2, w * 0.87, k === 'gem' ? '#86efffc0' : k === 'coin' ? '#ff9d2a8c' : '#ffce5caf')
  if (k === 'coin') coin(c, x, by, w * spin, h)
  else draw(c, k === 'secret' ? 'badge' : k, x, by, w * spin, h)
  const glint = edit ? 0 : Math.max(0, Math.sin(t * 4 + x * 0.017)) ** 5
  if (glint > 0) sparkle(c, x + w * 0.24, by - h * 0.8, glint * 10)
}
export function icon(c, type, x, y, s) {
  if (!pictures.coin) return
  c.save()
  c.translate(x, y)
  if (characters[type]) {
    const height = s * (type === 'vulture' ? 0.43 : type === 'scorpion' ? 0.55 : 0.91)
    c.translate(0, height * 0.46)
    puppet(c, type === 'start' ? 'cowboy' : type, { dir: 1, grounded: true }, 0, height)
  } else if (sizes[type]) {
    const [w, h] = sizes[type],
      f = s / Math.max(w, h)
    draw(c, type === 'secret' ? 'badge' : type, 0, (h * f) / 2, w * f, h * f)
  } else {
    c.scale(s / 100, s / 100)
    const [w, h] = type === 'ladder' ? [54, 92] : type === 'spikes' ? [94, 64] : ['ground','stone','cave'].includes(type) ? [94, 67] : [98, 28]
    terrain(c, { type, x: -w / 2, y: -h / 2, w, h, range: 0 }, 0, 0)
  }
  c.restore()
}
// Gold coins melt into sunny skies and pale rock. Give them a dark felt
// outline, painted once into a sprite so every frame stays cheap.
let coinSprite = null
const coinPad = 5
function outlinedCoin() {
  if (coinSprite || !pictures.coin) return coinSprite
  const [w, h] = sizes.coin
  const k = 2
  const make = () => {
    const canvas = document.createElement('canvas')
    canvas.width = (w + 2 * coinPad) * k
    canvas.height = (h + 2 * coinPad) * k
    return canvas
  }
  const silhouette = make()
  const s = silhouette.getContext('2d')
  s.scale(k, k)
  s.drawImage(pictures.coin, coinPad, coinPad, w, h)
  s.globalCompositeOperation = 'source-in'
  s.fillStyle = '#3d1a06'
  s.fillRect(0, 0, w + 2 * coinPad, h + 2 * coinPad)
  coinSprite = make()
  const o = coinSprite.getContext('2d')
  o.globalAlpha = 0.9
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    o.drawImage(silhouette, Math.cos(a) * 2.6 * k, Math.sin(a) * 2.6 * k)
  }
  o.globalAlpha = 1
  o.scale(k, k)
  o.drawImage(pictures.coin, coinPad, coinPad, w, h)
  return coinSprite
}
function coin(c, x, y, w, h) {
  const sprite = outlinedCoin()
  if (!sprite) return draw(c, 'coin', x, y, w, h)
  const grow = 1.1
  const sw = (w / sizes.coin[0]) * (sizes.coin[0] + 2 * coinPad) * grow
  const sh = (sizes.coin[1] + 2 * coinPad) * grow
  c.drawImage(sprite, x - sw / 2, y - h / 2 - sh / 2, sw, sh)
}
function stall(c, x, y, w, h) {
  draw(c, 'shop', x, y, w, h)
  draw(c, 'merchant', x - w * .045, y - h * .31, w * .39, h * .45)
  // Lay the counter over the bottom of the puppet's waistcoat.
  const img = pictures.shop
  c.drawImage(img, 0, img.height * .65, img.width, img.height * .35, x - w / 2, y - h * .35, w, h * .35)
}

// The vault door stands in a low cellar, so it is smaller than the room's
// own door. It stays hidden until the player blows the cellar open.
function gate(c, sim, t) {
  const { x, y } = sim.level.vaultGate
  if (sim.caves.some((r) => !r.revealed && x >= r.x && x <= r.x + r.w && y > r.y && y <= r.y + r.h)) return
  const open = sim.player.gems === 3
  shadow(c, x, y, 100)
  if (open) glow(c, x, y - 45, 82 + Math.sin(t * 3) * 5)
  draw(c, open ? 'gate-open' : 'gate', x, y, 84, 90)
  for (let i = 0; i < 3; i++) {
    c.save()
    const u = x + (i - 1) * 29
    oval(c, u, y - 100, 14, 11, '#321e19')
    if (i >= sim.player.gems) c.globalAlpha = .3
    draw(c, 'gem', u, y - 90, 23, 19)
    c.restore()
  }
  if (sim.vaultOpened) draw(c, 'medal', x, y - 22, 30, 36)
}

function treasureRoom(c, s, hero, effects, cx) {
  const t = s.time, p = s.player, y = vault.chest.y
  c.save()
  c.translate(-cx, 0)
  c.drawImage(pictures.treasury, 0, 0, 1280, 720)
  const { exit, chest } = vault
  for (const o of [exit, chest]) shadow(c, o.x, y, 255)
  draw(c, 'gate-open', exit.x, y, 155, 176)
  placard(c, tr('Powrót', 'Return'), exit.x, y - 196, 152, 48, 22)
  glow(c, chest.x, y - 78, 159 + 9 * Math.sin(t * 3), '#ffe080dc')
  draw(c, s.vaultOpened ? 'opened' : 'chest', chest.x, y, 186, s.vaultOpened ? 165 : 143)
  const title = s.vaultOpened ? tr('Odznaka 100%', '100% Badge') : tr('Diamentowy skarbiec', 'Diamond Vault')
  placard(c, title, 640, 246, s.vaultOpened ? 348 : 484, 70, 33, 'gold')
  c.save()
  c.shadowBlur = 7
  c.shadowColor = '#1b1308'
  c.shadowOffsetY = 3
  if (s.vaultOpened) {
    const bob = Math.sin(t * 3) * 4
    draw(c, 'medal', 640, 358 + bob, 78, 90)
    draw(c, 'menu-brown', 640, 659, 422, 68)
    for (const [k, x, amount] of [['coin', 516, prize.coins], ['ammo', 638, prize.ammo], ['dynamite', 757, prize.dynamite]]) {
      draw(c, k, x - 24, 644, 36, 38)
      inked(c, '+' + amount, x + 24, 626, 24)
    }
  } else label(c, tr('Podejdź do skrzyni', 'Walk up to the chest'), 640, 302, 23)
  c.restore()
  for (let i = 0; i < 7; i++) {
    const u = (t * .46 + i / 7) % 1
    sparkle(c, 640 + 104 * Math.sin(i * 5 + t), y - 40 - 186 * u, 8 * Math.sin(u * Math.PI))
  }
  playerShadow(c, p, vault.floors)
  c.save()
  c.translate(p.x, p.y)
  puppet(c, hero, p, t, characters[hero])
  c.restore()
  effects?.draw(c, t)
  c.restore()
}

export function world(c, level, cx, cy, w, h, sim = null, hero = 'cowboy', effects = null, repaint = null) {
  if (sim?.inVault) return treasureRoom(c, sim, hero, effects, cx)
  const t = sim?.time || 0,
    objects = sim?.objects || level.objects
  c.save()
  const sky = level.background ?? level.theme ?? 0
  const set = backdrops[sky]
  if (!detailed.has(set) && !(retryAfter.get(set) > Date.now()) && (repaint || !pending.has(set))) {
    const ready = prepareBackdrop(sky)
    if (repaint) ready.then(repaint)
  }
  stageScenery(c, pictures[set], pictures.setpieces, sky, level.width, cx, cy, w, h, t)
  c.translate(-cx, -cy)
  let ordered = sim && cache.get(objects)
  if (!ordered) {
    ordered = objects.slice().sort((a, b) => layers(a.type) - layers(b.type))
    if (sim) cache.set(objects, ordered)
  }
  // Sealed chambers mask their props, but never their entrances. In the editor
  // the interiors stay visible so designers can place treasure and ladders.
  const covers = [], stones = []
  for (const o of sim?.stones ?? []) {
    if (o.gone && o.x + o.w > cx && o.x < cx + w && sim.caves.some((r) => r.revealed && neighbors(o, r)))
      mine.passage(c, o)
  }
  for (const o of ordered) {
    if (o.x + (o.w || 200) < cx - 120 || o.x > cx + w + 200 || o.y + (o.h || 0) < cy - 180 || o.y > cy + h + 375)
      continue
    const above = o.type === 'ground' && sim?.caves?.length && roomsAbove(o, sim.caves)
    if (sim && o.type === 'cave' && !o.revealed) covers.push(o)
    else if (above) {
      // A chamber floor is below the turf. Expose a narrow timber sill only
      // where the player has already opened the adjoining room.
      terrain(c, { ...o, type: 'cover' }, level.theme, t)
      for (const r of above)
        if (r.revealed) timber(c, r.x, r.y + r.h, r.w, Math.min(13, o.h))
    }
    else if (sim && o.type === 'stone' && !o.gone) {
      // Interior partitions become visible from either adjoining room.
      const beside = sim.caves.filter((r) => neighbors(o, r) && r.y < o.y + o.h && r.y + r.h > o.y)
      if (beside.length > 1 && beside.every((r) => !r.revealed)) covers.push(o)
      else stones.push(o)
    }
    else if (o.type === 'ladder' && sim?.stones?.some((s) => !s.gone && s.y === o.y && s.x <= o.x && s.x+s.w >= o.x+o.w)) {
      c.save()
      c.beginPath()
      c.rect(o.x - 4, o.y, o.w + 8, o.h)
      c.clip()
      object(c, o, t, level.theme, false)
      c.restore()
    }
    else object(c, o, t, level.theme, !sim)
  }
  if (sim) {
    for (const o of covers) terrain(c, { ...o, type: 'cover' }, level.theme, t)
    for (const o of stones) object(c, o, t, level.theme, false)
    if (level.vaultGate && Math.abs(level.vaultGate.x - cx - w / 2) <= w / 2 + 150) gate(c, sim, t)
    const p = sim.player
    playerShadow(c, p, sim.floors)
    c.save()
    c.translate(p.x, p.y)
    puppet(c, hero, p, t, characters[hero])
    c.restore()
    for (const b of sim.projectiles) {
      c.save()
      c.translate(b.x, b.y)
      if (b.type === 'hatchet') {
        glow(c, 0, 0, 36, '#ffde65f2')
        flyingHatchet(c, b)
      } else if (b.type === 'bomb') {
        c.rotate(b.remaining * 6)
        draw(c, 'dynamite', 0, 17, 29, 35)
        sparkle(c, 4, -18, 6)
      } else {
        const bad = b.type === 'enemyBullet'
        c.rotate(Math.atan2(b.vy, b.vx))
        glow(c, 0, 0, 28, bad ? '#fe4e16bf' : '#ffce4185')
        c.shadowOffsetY = 2
        c.shadowColor = '#3b150ad9'
        c.shadowBlur = 3
        draw(c, bad ? 'red-bullet' : 'bullet', 0, 8, 33, 16)
        c.globalAlpha *= .75
        draw(c, 'smoke', -25, 4, 15, 10)
        c.globalAlpha *= .6
        draw(c, 'smoke', -39, 3, 10, 7)
      }
      c.restore()
    }
    effects?.draw(c, t)
  }
  c.restore()
}
