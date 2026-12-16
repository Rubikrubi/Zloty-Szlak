import manifest from './art-index.json'
import { puppet, loadPuppets, flyingHatchet } from './puppets.js'
import { miningArt } from './mining.js'

export const pictures = Object.create(null)
export const backdrops = manifest.slice(0, 12)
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
  gem: [45, 41],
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
export async function loadArt() {
  await Promise.all([
    loadPuppets(),
    ...manifest.map(async (n) => {
      const a = new Image()
      a.src = path(n)
      await a.decode()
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
export function shadow(c, x, y, w) {
  oval(c, x, y + 1, w * 0.54, 6, '#38170439')
  oval(c, x, y, w * 0.39, 3.8, '#3e150959')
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
export function label(c, str, x, y, s = 20, color = '#fff4cc', font = 'Nunito') {
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = (font === 'Rye' ? '400' : '900') + ' ' + s + 'px "' + font + '"'
  c.fillStyle = color
  c.fillText(str, x, y)
}
function scene(c, sky, x, y, w, h, t) {
  const pic = pictures[backdrops[sky]]
  if (!pic) return
  const screenW = Math.max(w, (h * 16) / 9),
    screenH = Math.max(h, (w * 9) / 16)
  const tileW = screenW * 1.04,
    tileH = screenH * 1.04
  const scroll = x * 0.127
  const margin = limit(y * 0.06, 0, tileH - h)
  const first = Math.floor(scroll / tileW)
  for (let j = first; j < first + 2; j++) {
    const px = j * tileW - scroll
    if (px > w) continue
    c.save()
    c.translate(Math.floor(px) + (j % 2 ? tileW : 0), -margin)
    if (j % 2) c.scale(-1, 1)
    c.drawImage(pic, 0, 0, tileW + 1, tileH)
    c.restore()
  }
  // Small-scale props on a second plane slide between the backcloth and stage.
  sky %= 6
  const scale = h / 720
  c.save()
  c.scale(scale, scale)
  const offset = (x * 0.35) / scale
  const base = [548, 573, 560, 584, 640, 567][sky] - limit(y * 0.08, 0, 60)
  c.globalAlpha = sky === 2 ? 0.55 : 0.67
  for (let j = Math.floor(offset / 425); j < (offset + w / scale) / 425 + 1; j++) {
    const a = j * 425 - offset + 96,
      b = base + Math.cos(j * 4) * 6
    const n = [
      ['grass', 'pear', 'grass', 'fence'],
      ['pear', 'grass', 'cactus', 'rock'],
      ['cart', 'barrel', 'lantern', 'rock'],
      ['barrel', 'wheel', 'fence', 'wagon'],
      ['cactus', 'grass', 'rock', 'pear'],
      ['barrel', 'wheel', 'fence', 'tower'],
    ][sky][Math.abs(j) % 4]
    const hh = {
      tower: 154,
      cart: 68,
      wagon: 70,
      cactus: 82,
      pear: 48,
      barrel: 58,
      rock: 44,
      fence: 54,
      grass: 36,
      wheel: 53,
      lantern: 48,
    }[n]
    oval(c, a, b, 58, 4, '#29180435')
    draw(c, n, a, b, (pictures[n].width / pictures[n].height) * hh, hh)
    if (sky !== 2 && sky !== 5) draw(c, 'grass', a + 32, b + 3, 33, 26)
    if (n === 'lantern') glow(c, a, b - 20, 48)
  }
  c.globalAlpha = 0.7
  for (let i = 0; i < 14; i++) {
    const a = (i * 167.4 - x * 0.54 + t * 8) % 1450
    const b = ((i * 137) % 476) + 74 + Math.sin(i + t * 0.7) * 8
    oval(c, a < 0 ? a + 1450 : a, b, 1.3, 1.3, '#ffe9b7a0')
  }
  c.restore()
}
function timber(c, x, y, w, h) {
  c.drawImage(pictures.plank, x, y, w, h)
}
function terrain(c, o, theme, t) {
  const { type: k, x, y, w, h } = o
  if (k === 'stone') return mine.stone(c, o, t)
  if (k === 'cave') return mine.cave(c, o, t)
  if (k === 'ladder') {
    c.save()
    c.translate(x, y)
    for (let i = 11; i < h - 2; i += 26) {
      timber(c, 1, i, w - 2, 10)
      c.fillStyle = '#ffcb8055'
      c.fillRect(1, i, w - 2, 2)
    }
    for (const a of [6, w - 6]) {
      c.save()
      c.translate(a + 6, -5)
      c.rotate(Math.PI / 2)
      timber(c, 0, 0, h + 8, 12)
      c.restore()
      for (let j = 10; j < h - 5; j += 52) {
        c.fillStyle = '#b58750'
        c.fillRect(a - 7, j, 14, 7)
        c.fillStyle = '#e2bc75'
        c.fillRect(a - 7, j + 1, 14, 2)
      }
    }
    c.restore()
    return
  }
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
      const sy = j === 0 && k !== 'cover' ? 0 : Math.floor(pic.height * 0.4)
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
    c.fillStyle = '#35140549'
    c.fillRect(0, 0, 4, h)
    c.fillRect(w - 6, 0, 6, h)
    if (k === 'ground') {
      c.fillStyle = '#fff2b16b'
      c.fillRect(3, 0, w - 6, 3)
    }
    c.restore()
    return
  }
  c.save()
  c.translate(x + (o.timer > 0 && !o.frozen ? Math.sin(t * 90) * 3 : 0), y)
  c.beginPath()
  c.roundRect(1, 4, w - 2, h, 6)
  c.fillStyle = '#3f1e12ad'
  c.fill()
  if (k === 'platform') timber(c, 0, 0, w, h)
  else c.drawImage(pictures[k === 'moving' ? 'teal' : 'red'], 0, -3, w, h + 6)
  c.fillStyle = '#fff3c882'
  if (k !== 'moving') c.fillRect(6, 0, w - 12, 3)
  if (o.frozen) mine.ice(c, w, h, t)
  else if (k === 'crumble') {
    for (let a = 26; a < w - 12; a += 44) {
      c.lineWidth = 3
      c.strokeStyle = '#411c11'
      c.beginPath()
      c.moveTo(a, 1)
      c.lineTo(a - 6, h * 0.5)
      c.lineTo(a + 3, h * 0.64)
      c.lineTo(a - 1, h)
      c.stroke()
    }
  }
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
    draw(c, k === 'checkpoint' && o.active ? 'active' : k, x, y + 1, w, h)
    if (k === 'shop' || k === 'finish') {
      const b = k === 'shop' ? 'Sklep' : 'Meta'
      c.drawImage(pictures[k === 'shop' ? 'teal' : 'red'], x - 54, y - h - 23, 108, 33)
      label(c, b, x, y - h - 7, 18, '#fff0c3', 'Rye')
    }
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
  glow(c, x, by - h / 2, w * 0.87, k === 'gem' ? '#86efffc0' : '#ffce5caf')
  draw(c, k === 'secret' ? 'badge' : k, x, by, w * spin, h)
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
export function world(c, level, cx, cy, w, h, sim = null, hero = 'cowboy', effects = null) {
  const t = sim?.time || 0,
    objects = sim?.objects || level.objects
  c.save()
  scene(c, level.background ?? level.theme, cx, cy, w, h, t)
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
    const p = sim.player
    c.save()
    c.translate(p.x, p.y)
    if (p.grounded) shadow(c, 0, 0, 60)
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
        glow(c, 0, 0, 19, bad ? '#fe4e16df' : '#ffcc39db')
        oval(c, 0, 0, 12, bad ? 8 : 5, bad ? '#922710' : '#8c4a0f')
        oval(c, 1, 0, 9, bad ? 5 : 3, bad ? '#ff8b38' : '#ffe796')
        oval(c, 4, -1, 4, 2, '#fffac9')
      }
      c.restore()
    }
    effects?.draw(c, t)
  }
  c.restore()
}
