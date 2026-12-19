import { limit, pictures as img, label, inked, placard, world, sparkle, glow } from './world.js'
import { feltStrip } from './handmade-platforms.js'
import { drawOreChip } from './mining.js'
import { t as tr } from './i18n.js'
export const clock = (time) =>
  [Math.floor(time / 60), Math.floor(time % 60)].map((n) => String(n).padStart(2, '0')).join(':')
const draw = (c, n, x, y, w, h = w) => c.drawImage(img[n], x - w / 2, y - h / 2, w, h)
function ribbon(c, text, y, color = 'brown') {
  c.font = '900 20px Nunito'
  const w = limit(Math.ceil(c.measureText(text).width) + 84, 150, 1170)
  placard(c, text, 640, y, w, 48, 20, color, 'Nunito')
}
function hud(c, sim, stage) {
  const p = sim.player,
    t = sim.time
  feltStrip(c, img['menu-brown'], 9, 14, 396, 70)
  for (let i = 0; i < p.maxHp; i++) {
    c.globalAlpha = i < p.hp ? 1 : 0.24
    const gap = Math.min(32, 155 / p.maxHp)
    draw(c, 'heart', 124 + (i - (p.maxHp - 1) / 2) * gap, 49, gap - 2, (gap - 2) * 0.92)
  }
  c.globalAlpha = 1
  c.fillStyle = '#ffeca543'
  c.fillRect(208, 33, 1, 31)
  draw(c, 'ammo', 239, 48, 31, 34)
  inked(c, p.ammo, 277, 50, 24, 'Nunito', 41)
  draw(c, 'dynamite', 319, 48, 28, 34)
  inked(c, p.dynamite, 352, 50, 24, 'Nunito', 33)
  if (p.reloading) {
    c.fillStyle = '#e2c47f'
    c.fillRect(226, 66, 64 * (1 - p.reloading / 0.78), 3)
  }
  feltStrip(c, img['menu-brown'], 817, 14, 377, 70)
  draw(c, 'coin', 869, 48, 32, 33)
  inked(c, p.coins, 913, 50, 24, 'Nunito', 50)
  draw(c, 'gem', 962, 48, 36, 31)
  inked(c, p.gems + '/' + sim.totalGems, 1018, 44, 21)
  // Filled turquoise stitches show how many rescues are still available.
  const marks = Math.min(3, sim.totalGems)
  for (let i = 0; i < marks; i++) {
    c.fillStyle = i < p.blessings ? '#70ede7' : '#987b64'
    c.beginPath()
    c.roundRect(997 + 15 * i, 59, 12, 5, 2.5)
    c.fill()
  }
  draw(c, 'clock', 1069, 48, 30, 36)
  inked(c, clock(t), 1123, 50, 22, 'Nunito', 65)
  if (sim.boss && !sim.inVault) {
    const e = sim.boss
    feltStrip(c, img['menu-red'], 413, 15, 395, 68)
    inked(c, tr('Herszt  •  Faza {n}', 'Boss  •  Phase {n}', { n: e.phase }), 610, 41, 19, 'Rye')
    c.fillStyle = '#200e0f'
    c.fillRect(458, 55, 305, 8)
    c.fillStyle = '#ff7e42'
    c.fillRect(458, 55, (305 * e.hp) / e.maxHp, 8)
  } else if (t < 4.2 && !sim.inVault) {
    c.globalAlpha = limit((4.2 - t) * 2, 0, 1)
    placard(c, stage.label, 611, 48, 378, 71, 22)
    c.globalAlpha = 1
  }
  if (p.dead)
    ribbon(
      c,
      sim.spawn.type === 'checkpoint'
        ? tr('Powrót do chorągwi…', 'Back to the flag…')
        : tr('Powrót na początek…', 'Back to the start…'),
      sim.underground ? 115 : 618,
    )
  else if (sim.prompt) ribbon(c, stage.usingPad ? tr(sim.prompt).replace(/^E  •/, 'Y  •') : tr(sim.prompt),
    sim.underground || sim.inVault ? 110 : 642, 'teal')
  else if (stage.message && t < stage.until) {
    c.globalAlpha = limit((stage.until - t) * 3, 0, 1)
    ribbon(c, stage.message, sim.underground || sim.inVault ? 110 : 647)
    c.globalAlpha = 1
  }
}
const bursts = {
  jump: 5,
  land: 7,
  step: 2,
  shoot: 6,
  enemyShoot: 5,
  coin: 9,
  gem: 16,
  blessing: 25,
  vaultChest: 36,
  impact: 4,
  chest: 25,
  heart: 10,
  dynamite: 8,
  ammo: 8,
  enemyHit: 6,
  hit: 10,
  death: 16,
  defeat: 17,
  checkpoint: 24,
  secret: 22,
  collapse: 14,
  explode: 48,
  shatter: 22,
  finish: 50,
}
const rewards = { coin: '+1', chest: '+5', gem: ['+1 ratunek', '+1 rescue'], heart: '+1', ammo: '+12', dynamite: '+2', secret: '+8' }
const reward = (k) => (Array.isArray(rewards[k]) ? tr(...rewards[k]) : rewards[k])
export class Stage {
  constructor(sim, hero, title, options) {
    this.sim = sim
    this.hero = hero
    this.label = title
    this.options = options
    this.parts = []
    this.shake = 0
    this.notice('', 0)
    this.follow(0, true)
  }
  notice(text, duration = 3.6) {
    this.message = text
    this.until = this.sim.time + duration
  }
  follow(dt, snap = false) {
    const { player: p, level: l } = this.sim
    const viewport = this.viewWidth || 1280
    if (this.sim.inVault) {
      this.cx = (1280 - viewport) / 2
      this.cy = 0
      return
    }
    const targetX = limit(
      p.x - (viewport * 456) / 1280 + limit(p.vx * 0.12, -50, 60),
      0,
      Math.max(0, l.width - viewport),
    )
    let targetY = limit(p.y - 551, 0, Math.max(0, l.height - 720))
    if (snap) {
      this.cx = targetX
      this.cy = targetY
    } else if (!p.dead) {
      const blend = 1 - Math.exp(-dt * 6.8)
      this.cx += (targetX - this.cx) * blend
      if (p.grounded || p.climbing || p.y - this.cy < 252 || p.y - this.cy > 610)
        this.cy += (targetY - this.cy) * Math.min(1, blend * 0.68)
    }
    this.shake = Math.max(0, this.shake - dt * 42)
  }
  event(k, e) {
    const t = this.sim.time
    if (k === 'blessing' || k === 'vaultEnter' || k === 'vaultLeave') {
      this.follow(0, true)
      this.parts = []
      this.shake = 0
      this.notice('', 0)
    }
    if (k === 'gem') {
      const p = this.sim.player
      this.notice(p.gems === 3 && this.sim.level.vaultGate
        ? tr('3/3 diamenty  •  Przed metą wysadź pękniętą skałę i zejdź do skarbca!',
          '3/3 diamonds  •  Before the finish, blast the cracked rock and go down to the vault!')
        : tr('Diamentowe Błogosławieństwo  •  Pozostałe ratunki {n}', 'Diamond Blessing  •  Rescues left {n}', { n: p.blessings }))
    }
    if (k === 'blessing') {
      this.notice(tr('Diament cię uratował!  •  Pozostałe ratunki {n}', 'A diamond saved you!  •  Rescues left {n}', { n: this.sim.player.blessings }))
      this.parts.push({ k, x: e.x, y: e.y, life: 1.05, t })
    }
    if (k === 'vaultChest') this.notice(tr('Skarb zdobyty!  •  Wróć na szlak drzwiami po lewej.', 'Treasure won!  •  Return to the trail through the door on the left.'))
    if (k === 'respawn') {
      this.follow(0, true)
      this.parts = []
      this.notice(tr('Znowu w siodle!', 'Back in the saddle!'), 1.7)
    }
    if (k === 'hint') this.notice(tr(e.text))
    if (k === 'checkpoint') this.notice(tr('Punkt kontrolny  •  Zdrowie odnowione', 'Checkpoint  •  Health restored'), 2)
    if (k === 'empty') this.notice(tr('Brak zapasów. Poszukaj sklepu lub skrzyni.', 'Out of supplies. Look for a shop or a chest.'), 2)
    if (k === 'phase') this.notice(tr('Herszt zmienia taktykę!', 'The boss changes tactics!'), 1.9)
    if (k === 'jump' && e.double) {
      // Róża's mid-air jump leaves a small puff of felt under her boots.
      for (let i = 0; i < 6; i++)
        this.parts.push({ k: 'dust', x: e.x + (i - 2.5) * 7, y: e.y, t, vx: (i - 2.5) * 34, vy: 50 + i * 6,
          life: 0.3, r: 4 + (i % 3), color: '#fbe6cf' })
    }
    if (k === 'explode' || k === 'hit') this.shake = this.options.shake ? (k === 'hit' ? 5 : 10) : 0
    const count = bursts[k]
    if (!count) return
    let x = e.x,
      y = e.y
    const shot = k === 'shoot' || k === 'enemyShoot',
      dust = ['step', 'jump', 'land', 'collapse'].includes(k)
    if (shot) {
      x += e.dir * (k === 'shoot' ? 30 : 48)
      if (k === 'enemyShoot') y -= 9
      this.parts.push({ k: 'muzzle', x, y, t, life: .15, angle: e.angle })
    }
    if (rewards[k]) y -= 24
    if (k === 'checkpoint') y -= 106
    if (k === 'hit' || k === 'death') y -= 46
    if (k === 'explode') this.parts.push({ k: 'flash', x, y, t, life: .46, r: e.radius ?? 162 })
    if (rewards[k]) this.parts.push({ k: 'score', x, y: y - 25, t, life: 0.84, text: reward(k) })
    for (let i = 0; i < count * (this.options.particles ? 1 : 0.25); i++) {
      if (shot || k === 'impact') {
        const angle = shot ? e.angle + (Math.random() - .5) * 1.1 : i * 2.4
        this.parts.push({ k: 'wool', x, y, t, vx: Math.cos(angle) * (35 + i * 15),
          vy: Math.sin(angle) * 64 - 100, r: 10 + Math.random() * 9, life: .32 + i * .04 })
        continue
      }
      if (k === 'shatter') {
        this.parts.push({
          k: 'shard', x: x + (Math.random() - .5) * e.w, y: y + (Math.random() - .5) * e.h, t,
          vx: (Math.random() - .5) * 420, vy: -100 - Math.random() * 230,
          r: 4 + Math.random() * 8, life: .54 + Math.random() * .36,
          chip: i,
        })
        continue
      }
      const a = i * 2.4 + t,
        v = (0.45 + Math.random() * 0.55) * (k === 'explode' ? 370 : dust ? 82 : 158)
      const color = k === 'gem' || k === 'blessing' ? '#9cf8ff' : dust ? '#f3d9b2' : k === 'hit' ? '#d64422' : i % 3 ? '#ffc746' : '#fff0bb'
      this.parts.push({
        k: dust ? 'dust' : k === 'explode' && i % 3 === 0 ? 'smoke' : 'spark',
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - (dust ? 38 : 76),
        t,
        life: (0.7 + 0.3 * Math.random()) * (dust ? 0.34 : 0.69),
        r: 3 + Math.random() * 5,
        color,
      })
    }
  }
  draw(c, time) {
    this.parts = this.parts.filter((p) => time - p.t < p.life)
    for (const p of this.parts) {
      const dt = time - p.t,
        u = dt / p.life
      c.globalAlpha = 1 - u * u
      if (p.k === 'score') {
        c.save()
        c.shadowColor = '#492709'
        c.shadowBlur = 3
        c.shadowOffsetY = 2
        label(c, p.text, p.x, p.y - 55 * u, 23, '#fff5b4')
        c.restore()
      } else if (p.k === 'blessing') {
        c.save()
        c.translate(p.x, p.y - 12)
        glow(c, 0, 0, 107, '#85f7ff92')
        c.lineWidth = 3
        c.strokeStyle = '#b3ffff'
        c.setLineDash([6, 5])
        c.lineDashOffset = -u * 27
        c.beginPath()
        c.ellipse(0, 0, 45 + u * 11, 58 + u * 11, 0, 0, Math.PI * 2)
        c.stroke()
        draw(c, 'gem', 0, -68 - 39 * u, 44, 36)
        c.restore()
      } else if (p.k === 'muzzle') {
        c.save()
        c.translate(p.x, p.y)
        c.rotate(p.angle)
        const size = u < .33 ? 46 : u < .67 ? 36 : 24
        draw(c, 'flash', 9, 0, size, size * .9)
        c.restore()
      } else if (p.k === 'wool') {
        c.globalAlpha *= .8 * (1 - u)
        draw(c, 'smoke', p.x + p.vx * dt, p.y + p.vy * dt, p.r * (1 + u), p.r * (.8 + u))
      } else if (p.k === 'flash') {
        glow(c, p.x, p.y, p.r * (0.6 + u), '#ff7623ff')
        sparkle(c, p.x, p.y, p.r * 0.65 * (1 - u))
      } else if (p.k === 'shard') {
        c.save()
        c.translate(p.x + p.vx * dt, p.y + p.vy * dt + 630 * dt * dt)
        c.rotate(p.vx * dt * .09)
        c.scale(p.r, p.r)
        drawOreChip(c, img.ore, p.chip)
        c.restore()
      } else {
        const x = p.x + p.vx * dt,
          y = p.y + p.vy * dt + 195 * dt * dt
        if (p.k === 'spark') {
          c.fillStyle = p.color
          c.fillRect(x - 2, y - 2, p.r * (1 - u), p.r * (1 - u))
          if (p.r > 6) sparkle(c, x, y, p.r * (1 - u))
        } else {
          c.globalAlpha *= 0.58
          c.beginPath()
          c.fillStyle = p.k === 'dust' ? p.color : '#dcc29f'
          c.arc(x, y, p.r * (p.k === 'dust' ? 1 : 1 + 3 * u), 0, 2 * Math.PI)
          c.fill()
        }
      }
    }
    c.globalAlpha = 1
  }
  render(c) {
    const s = this.shake,
      t = this.sim.time
    c.save()
    c.translate(s * Math.sin(t * 90), s * Math.sin(t * 130))
    world(c, this.sim.level, this.cx, this.cy, 1280, 720, this.sim, this.hero, this)
    c.restore()
    if (!this.viewWidth) hud(c, this.sim, this)
    if (this.sim.player.hit > 0) {
      c.globalAlpha = this.sim.player.hit * 0.7
      c.fillStyle = '#bf3010'
      c.fillRect(0, 0, 1280, 720)
      c.globalAlpha = 1
    }
  }
}
