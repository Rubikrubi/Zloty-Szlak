import { visitGate, visitTreasury } from './treasury.js'

// All distance units are world pixels. A character's origin is between its feet.
// The UI owns the clock, so the exact same fixed-step simulation can run in Node.
export const SHOP = [
  { type: 'ammo', price: 4, amount: 12, name: '12 nabojów' },
  { type: 'dynamite', price: 6, amount: 2, name: '2 laski dynamitu' },
  { type: 'heart', price: 3, amount: 1, name: '1 serce' },
  { type: 'jump', price: 24, skill: true, name: 'Wyższy skok', description: 'Pełny skok jest o 30% wyższy.' },
  { type: 'powder', price: 22, skill: true, name: 'Mocniejszy proch', description: 'Dynamit ma o 40% większy zasięg i zadaje o 50% więcej obrażeń.' },
  { type: 'frost', price: 32, skill: true, name: 'Mroźny dotyk', description: 'Zamrożone kruche platformy nie zapadają się.' },
  { type: 'magnet', price: 16, skill: true, name: 'Magnes na monety', description: 'Przyciąga pobliskie monety.' },
]

export function readSkills(record) {
  const skills = {}
  for (const item of SHOP) if (item.skill && record?.[item.type] === true) skills[item.type] = true
  return skills
}

// Each hero has a talent of their own. Bruno is sturdier and carries a bigger
// cylinder; Róża can jump once more in mid-air and runs a little faster.
export const HEROES = {
  cowboy: { heart: 1, cylinder: 8, airJumps: 0, run: 1 },
  cowgirl: { heart: 0, cylinder: 6, airJumps: 1, run: 1.08 },
}
const PLAIN = { heart: 0, cylinder: 6, airJumps: 0, run: 1 }

export const PHYSICS = Object.freeze({ gravity: 1840, jump: 805, walk: 265, run: 395, halfWidth: 22, height: 78 })
// Basic movement is shared. Easy mode also helps with consecutive fragile decks.
export const DIFFICULTIES = {
  easy: { name: 'Łatwy', hp: 6, ammo: 42, dynamite: 5, immunity: 2.1, cooldown: 1.26, speed: 0.83, warn: 1.2 },
  normal: { name: 'Normalny', hp: 5, ammo: 30, dynamite: 3, immunity: 1.65, cooldown: 1, speed: 1, warn: 1 },
  hard: { name: 'Trudny', hp: 4, ammo: 24, dynamite: 2, immunity: 1.32, cooldown: 0.83, speed: 1.1, warn: 0.87 },
}
const { gravity: G, jump: JUMP, walk: WALK, run: RUN, halfWidth: HW, height: H } = PHYSICS
const JUMP_LOCK = 0.22
const BRIDGE_JUMP = 875
const REVOLVER_SPEED = 600 // pixels per second
const REVOLVER_RANGE = 921.5 // original reach, independent of flight speed
const ENEMIES = {
  // Width, height, health, walking speed, patrol radius and seconds between attacks.
  patrol: [44, 80, 2, 68, 110, 2.2],
  shooter: [44, 80, 2, 44, 110, 2.3],
  scout: [44, 80, 3, 60, 90, 2.45],
  scorpion: [54, 36, 1, 94, 110, 1.65],
  vulture: [56, 48, 2, 88, 145, 3.2],
  brute: [60, 98, 5, 55, 110, 2.7],
  boss: [76, 116, 36, 80, 190, 2.1],
}
const solid = (o) => o.type === 'ground' || o.type === 'stone'
const TERRAIN = new Set(['ground', 'stone', 'moving', 'platform', 'crumble'])
const LOOT = new Set(['heart', 'ammo', 'dynamite', 'coin', 'gem', 'chest', 'secret'])
const TREASURES = new Set(['gem', 'chest', 'secret'])
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const approach = (v, goal, step) => v + clamp(goal - v, -step, step)
const within = (a, b, dx, dy) => Math.abs(a.x - b.x) <= dx && Math.abs(a.y - b.y) <= dy
const inside = (x, y, o) => x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h
const touches = (a, b) =>
  a.x <= b.x + b.w + 8 && a.x + a.w >= b.x - 8 && a.y <= b.y + b.h + 8 && a.y + a.h >= b.y - 8
const tick = (o, k, dt) => {
  if (o[k] > 0) o[k] = Math.max(0, o[k] - dt)
}
const overlap = (x, r, o) => x + r > o.x && x - r < o.x + o.w

function makeObject(def) {
  const o = { ...def, homeX: def.x, homeY: def.y, timer: 0, gone: false }
  if (Object.hasOwn(ENEMIES, o.type)) {
    const [w, h, hp, speed, range, delay] = ENEMIES[o.type]
    Object.assign(o, {
      w,
      h,
      hp,
      maxHp: hp,
      speed: o.speed ?? speed,
      range: o.range ?? range,
      delay: o.delay ?? delay,
      dir: -1,
      vx: 0,
      vy: 0,
      hit: 0,
      dead: 0,
      windup: 0,
      attack: 0,
      cooldown: 0.65,
      phase: 1,
      turns: 0,
      patrolX: o.x,
      floor: null,
    })
  }
  if (o.type === 'moving') {
    o.range ??= 120
    o.speed ??= 90
    o.axis ??= 'x'
  }
  return o
}

export class Simulation {
  constructor(level, emit = () => {}, difficulty = 'normal', skills = {}, hero = null) {
    this.level = level
    this.hero = Object.hasOwn(HEROES, hero) ? hero : null
    this.talent = HEROES[this.hero] ?? PLAIN
    this.cylinder = this.talent.cylinder
    this.difficulty = Object.hasOwn(DIFFICULTIES, difficulty) ? difficulty : 'normal'
    this.rules = DIFFICULTIES[this.difficulty]
    this.emit = emit
    this.objects = level.objects.map(makeObject)
    this.floors = this.objects.filter((o) => TERRAIN.has(o.type))
    this.solids = this.floors.filter(solid)
    this.stones = this.solids.filter((o) => o.type === 'stone')
    this.caves = this.objects.filter((o) => o.type === 'cave')
    this.underground = false
    this.skills = readSkills(skills)
    this.dynamic = this.floors.filter((o) => o.type === 'moving' || o.type === 'crumble')
    if (this.skills.frost) this.freezePlatforms()
    if (this.difficulty === 'easy') {
      for (const o of this.dynamic) {
        if (o.type === 'crumble') o.delay = Math.max(1.5, o.delay ?? 0)
      }
    }
    this.ladders = this.objects.filter((o) => o.type === 'ladder')
    this.enemies = this.objects.filter((o) => Object.hasOwn(ENEMIES, o.type))
    for (const enemy of this.enemies) {
      enemy.delay *= this.rules.cooldown
      this.boardLedge(enemy)
    }
    this.interactables = this.objects.filter(
      (o) => LOOT.has(o.type) || ['spikes', 'tnt', 'sign', 'checkpoint', 'shop', 'finish'].includes(o.type),
    )
    this.totalTreasures = this.objects.filter((o) => TREASURES.has(o.type)).length
    this.totalGems = this.objects.filter((o) => o.type === 'gem').length
    this.hazards = this.interactables.filter((o) => o.type === 'spikes' || o.type === 'tnt')
    this.inVault = this.vaultOpened = false
    this.action = ''
    this.safeSpots = []
    this.projectiles = []
    this.spawn = this.objects.find((o) => o.type === 'start') ?? { x: 80, y: 100 }
    this.time = this.deaths = this.platformTime = 0
    this.finished = false
    this.boss = null
    this.prompt = ''
    this.atShop = false
    this.last = {}
    this.player = {
      x: this.spawn.x,
      y: this.spawn.y,
      w: HW * 2,
      h: H,
      dir: 1,
      vx: 0,
      vy: 0,
      hp: this.rules.hp + this.talent.heart,
      maxHp: this.rules.hp + this.talent.heart,
      ammo: this.rules.ammo,
      shotsLeft: this.cylinder,
      airJumps: 0,
      dynamite: this.rules.dynamite,
      coins: 0,
      gems: 0,
      blessings: 0,
      treasures: 0,
      secrets: 0,
      invuln: 0,
      dead: 0,
      shooting: 0,
      throwing: 0,
      reloading: 0,
      hit: 0,
      grounded: false,
      climbing: false,
      pose: 'idle',
      buffer: 0,
      coyote: 0,
      bridgeVx: 0,
      drop: 0,
      jumpLock: 0,
      nextShot: 0,
      nextBomb: 0,
      stepTime: 0,
      empty: 0,
      floor: null,
    }
    this.landAtSpawn()
  }

  event(name, o, extra) {
    this.emit(name, { x: o.x, y: o.y, ...extra })
  }

  landAtSpawn() {
    const p = this.player
    this.bridgeFrom = null
    const t = this.floors.find((o) => !o.gone && overlap(p.x, HW, o) && Math.abs(p.y - o.y) < 3)
    if (t) {
      p.floor = t
      p.y = t.y
      p.grounded = true
      p.coyote = 0.11
      this.rememberPlatform()
    }
  }

  buy(type) {
    const item = SHOP.find((s) => s.type === type),
      p = this.player
    if (
      !item ||
      p.dead ||
      p.coins < item.price ||
      (item.skill && this.skills[type]) ||
      (type === 'heart' && p.hp >= p.maxHp) ||
      this.inVault ||
      !this.interactables.some((o) => o.type === 'shop' && within(p, o, 100, 95))
    )
      return false
    p.coins -= item.price
    if (item.skill) {
      this.skills[type] = true
      if (type === 'frost') this.freezePlatforms()
    } else this.grant(type, item.amount)
    this.event('buy', p, { type })
    return true
  }

  freezePlatforms() {
    for (const o of this.dynamic) {
      if (o.type !== 'crumble') continue
      o.frozen = true
      o.gone = false
      o.timer = 0
    }
  }

  grant(type, n) {
    const p = this.player
    if (type === 'heart') p.hp = Math.min(p.maxHp, p.hp + n)
    if (type === 'ammo') {
      p.ammo += n
      if (!p.shotsLeft && !p.reloading) p.shotsLeft = Math.min(p.ammo, this.cylinder)
    }
    if (type === 'dynamite') p.dynamite += n
  }

  // A flag records durable progress, not the current jump, projectiles or
  // temporary platform positions. A resumed run starts safely on the flag.
  checkpoint() {
    if (this.spawn.type !== 'checkpoint') return null
    const { coins, ammo, dynamite, treasures, secrets } = this.player
    const taken = [],
      removed = []
    this.objects.forEach((o, i) => {
      if (o.taken) taken.push(i)
      if (o.hp === 0 || ((o.type === 'tnt' || o.type === 'stone') && o.gone)) removed.push(i)
    })
    return {
      flag: this.objects.indexOf(this.spawn),
      difficulty: this.difficulty,
      x: this.spawn.x,
      width: this.level.width,
      time: this.time,
      deaths: this.deaths,
      coins,
      ammo,
      dynamite,
      treasures,
      secrets,
      blessings: this.player.blessings,
      vaultOpened: this.vaultOpened,
      skills: { ...this.skills },
      revealed: this.objects.flatMap((o, i) => o.type === 'cave' && o.revealed ? [i] : []),
      taken,
      removed,
    }
  }

  restoreFlag(data) {
    const flag = this.objects[data?.flag]
    if (
      flag?.type !== 'checkpoint' ||
      data.x !== flag.x ||
      data.width !== this.level.width ||
      !Array.isArray(data.taken) ||
      !Array.isArray(data.removed) ||
      ![data.time, data.deaths, data.coins, data.ammo, data.dynamite, data.treasures, data.secrets].every(
        (n) => Number.isFinite(n) && n >= 0,
      )
    )
      return false
    this.spawn = flag
    flag.active = true
    this.time = data.time
    this.deaths = data.deaths
    for (const i of data.taken) {
      const o = this.objects[i]
      if (o && LOOT.has(o.type)) {
        o.taken = true
        o.open = o.type === 'chest'
        o.openTime = 0
      }
    }
    for (const i of data.removed) {
      const o = this.objects[i]
      if (o?.type === 'tnt' || o?.type === 'stone') o.gone = true
      if (o && Object.hasOwn(ENEMIES, o.type)) {
        o.hp = 0
        o.gone = true
      }
    }
    this.clearStones()
    if (Array.isArray(data.revealed)) {
      for (const i of data.revealed) if (this.objects[i]?.type === 'cave') this.objects[i].revealed = true
    }
    Object.assign(this.skills, readSkills(data.skills))
    if (this.skills.frost) this.freezePlatforms()
    const p = this.player
    for (const k of ['ammo', 'dynamite', 'coins', 'secrets']) p[k] = Math.floor(data[k])
    // Old flags stored treasure totals from a different distribution of gems.
    // Recount the actual pickups, including those from an older campaign.
    p.treasures = this.objects.filter((o) => o.taken && TREASURES.has(o.type)).length
    p.gems = this.objects.filter((o) => o.taken && o.type === 'gem').length
    p.blessings = Number.isInteger(data.blessings) ? clamp(data.blessings, 0, p.gems) : p.gems
    this.vaultOpened = !!this.level.vaultGate && p.gems === 3 && data.vaultOpened === true
    this.safeSpots = []
    Object.assign(p, {
      x: flag.x,
      y: flag.y,
      shotsLeft: Math.min(p.ammo, this.cylinder),
      invuln: 2,
      floor: null,
      grounded: false,
    })
    this.landAtSpawn()
    return true
  }

  safeLanding(floor, offset) {
    if (!floor || floor.gone || (floor.type === 'crumble' && !floor.frozen)) return false
    const x = floor.x + offset, y = floor.y
    if (x < HW || x > this.level.width - HW || y < H || y > this.level.height) return false
    if (this.solids.some((o) => o !== floor && overlap(x, HW, o) && y > o.y && y - H < o.y + o.h)) return false
    if (this.hazards.some((o) => !o.gone && (o.type === 'spikes'
      ? overlap(x, HW + 5, o) && y >= o.y && y - H < o.y + o.h
      : Math.abs(x - o.x) < 150 && Math.abs(y - o.y) < 150))) return false
    return !this.enemies.some((e) => e.hp && Math.abs(e.x - x) < HW + e.w / 2 + 22 &&
      e.y > y - H && e.y - e.h < y)
  }

  rememberPlatform() {
    const p = this.player, f = p.floor
    if (!p.grounded || !f || p.dead || p.hit || this.inVault) return
    const margin = Math.min(f.w / 2, HW + 12)
    if (p.x < f.x || p.x > f.x + f.w) return
    const offset = clamp(p.x - f.x, margin, f.w - margin)
    if (!this.safeLanding(f, offset)) return
    // Track a moving platform by local coordinates. Retain earlier footholds
    // in case the last one is blown up, blocked, or occupied by a patrol.
    const last = this.safeSpots[0]
    if (last?.floor === f) last.offset = offset
    else {
      this.safeSpots.unshift({ floor: f, offset })
      if (this.safeSpots.length > 10) this.safeSpots.pop()
    }
  }

  rescue() {
    const p = this.player
    const safe = this.safeSpots.find(({ floor, offset }) => this.safeLanding(floor, offset))
    Object.assign(p, {
      x: safe ? safe.floor.x + safe.offset : this.spawn.x, y: safe ? safe.floor.y : this.spawn.y,
      hp: 1, blessings: p.blessings - 1, invuln: Math.max(2, this.rules.immunity),
      vx: 0, vy: 0, hit: 0, shooting: 0, throwing: 0, buffer: 0, coyote: 0,
      bridgeVx: 0, drop: 0, jumpLock: 0, climbing: false, grounded: false, floor: null, pose: 'idle',
    })
    this.landAtSpawn()
    this.event('blessing', p, { y: p.y - H / 2 })
  }

  hurt(from, fatal = false) {
    const p = this.player
    if (p.dead || (!fatal && p.invuln > 0)) return
    if (p.blessings > 0 && (fatal || p.hp === 1)) return this.rescue()
    p.hp = fatal ? 0 : p.hp - 1
    p.climbing = false
    p.floor = null
    p.grounded = false
    p.coyote = 0
    this.bridgeFrom = null
    p.bridgeVx = 0
    p.hit = 0.29
    p.invuln = this.rules.immunity
    p.vx = p.x < from.x ? -190 : 190
    p.vy = -310
    if (p.hp === 0) {
      p.dead = 1.15
      this.deaths++
      p.pose = 'dead'
      this.event('death', p)
    } else this.event('hit', p)
  }

  respawn() {
    const p = this.player
    this.safeSpots = []
    Object.assign(p, {
      x: this.spawn.x,
      y: this.spawn.y,
      vx: 0,
      vy: 0,
      dir: 1,
      hp: p.maxHp,
      invuln: 2,
      dead: 0,
      hit: 0,
      reloading: 0,
      shooting: 0,
      throwing: 0,
      buffer: 0,
      coyote: 0,
      bridgeVx: 0,
      drop: 0,
      jumpLock: 0,
      pose: 'idle',
      ammo: Math.max(p.ammo, 18),
      shotsLeft: Math.min(Math.max(p.ammo, 18), this.cylinder),
      nextShot: 0,
      nextBomb: 0,
      grounded: false,
      floor: null,
      climbing: false,
    })
    this.projectiles.length = 0
    for (const o of this.dynamic)
      if (o.type === 'crumble') {
        o.timer = 0
        o.gone = false
      }
    for (const e of this.enemies)
      if (e.hp > 0 && (e === this.boss || Math.abs(e.x - p.x) < 900)) {
        Object.assign(e, {
          x: e.homeX,
          y: e.homeY,
          patrolX: e.homeX,
          floor: null,
          attack: 0,
          windup: 0,
          cooldown: 1.35,
          vy: 0,
          vx: 0,
        })
        this.boardLedge(e)
      }
    this.boss = null
    this.landAtSpawn()
    this.event('respawn', p)
  }

  platforms(dt) {
    // Platform positions pause on death and in the vault, and restart on flag load.
    this.platformTime += dt
    const p = this.player
    for (const o of this.dynamic) {
      if (o.type === 'moving') {
        const oldX = o.x
        const displacement = o.range * Math.sin((this.platformTime * o.speed) / Math.max(1, o.range) + (o.offset ?? 0))
        o.x = o.homeX + (o.axis === 'x' ? displacement : 0)
        o.y = o.homeY + (o.axis === 'y' ? displacement : 0)
        o.dx = o.x - oldX
        if (p.floor === o && p.grounded) {
          this.moveSide(o.x - oldX)
          p.y = o.y
        }
      } else if (o.timer > 0) {
        tick(o, 'timer', dt)
        if (!o.timer) {
          o.gone = !o.gone
          if (o.gone) {
            o.timer = 3.1
            if (p.floor === o) {
              p.floor = null
              p.grounded = false
            }
            this.event('collapse', o, { x: o.x + o.w / 2 })
          }
        }
      }
    }
  }

  moveSide(dx, space = this) {
    const p = this.player
    const prev = p.x
    p.x = clamp(p.x + dx, HW, space.level.width - HW)
    for (const o of space.solids) {
      if (!overlap(p.x, HW, o) || p.y <= o.y + 0.01 || p.y - H >= o.y + o.h) continue
      if (dx > 0 && prev + HW <= o.x + 0.01) {
        p.x = o.x - HW
        p.vx = 0
      }
      if (dx < 0 && prev - HW >= o.x + o.w - 0.01) {
        p.x = o.x + o.w + HW
        p.vx = 0
      }
    }
  }

  assistBridgeJump(from, dir) {
    // Help only across the next gap. Never skip an intervening platform.
    let target
    let gap = 300
    for (const o of this.floors) {
      const distance = dir > 0 ? o.x - (from.x + from.w) : from.x - (o.x + o.w)
      if (distance < 0 || distance > gap) continue
      gap = distance
      target = o
    }
    if (target?.type !== 'crumble' || target.gone || Math.abs(target.y - from.y) > 160) return

    // Account for any height already gained before the direction was pressed.
    // Aim inside the deck so a short downhill jump won't overshoot it.
    const p = this.player
    const energy = BRIDGE_JUMP ** 2 * (this.skills.jump ? 1.3 : 1)
    p.vy = -Math.sqrt(energy + 2 * G * (p.y - from.y))
    const t = (Math.sqrt(energy + 2 * G * (target.y - from.y)) - p.vy) / G
    const x = target.x + target.w * (dir > 0 ? 0.38 : 0.62)
    p.bridgeVx = clamp((x - p.x) / t, -680, 680)
  }

  movePlayer(dt, i, space = this) {
    const p = this.player
    const dir = Number(!!i.right) - Number(!!i.left),
      vertical = Number(!!i.down) - Number(!!i.up)
    if (i.jump && !this.last.jump) p.buffer = 0.135
    if (p.grounded) {
      this.bridgeFrom = this.difficulty === 'easy' && p.floor?.type === 'crumble' ? p.floor : null
      p.coyote = this.bridgeFrom ? 0.16 : 0.112
      p.airJumps = this.talent.airJumps
    }
    let ladder = null
    if ((vertical || p.climbing) && !p.jumpLock && !p.hit && !(i.down && i.throw && p.grounded)) {
      ladder = space.ladders.find(
        (o) =>
          Math.abs(p.x - o.x - o.w / 2) <= o.w / 2 + 8 &&
          p.y >= o.y - 5 &&
          p.y <= o.y + o.h + 6 &&
          !this.stones.some((s) => !s.gone && overlap(o.x + o.w / 2, HW, s) &&
            p.y + Math.max(vertical, 0) * 210 * dt > s.y && p.y - H + Math.min(vertical, 0) * 210 * dt < s.y + s.h) &&
          (p.climbing || (vertical < 0 ? p.y > o.y + 1 : p.y < o.y + o.h - 1)),
      )
    }
    // Let a queued jump use the ladder before sideways input detaches the player.
    if (ladder && (!dir || vertical || p.buffer > 0)) {
      this.bridgeFrom = null
      p.bridgeVx = 0
      p.climbing = true
      p.grounded = false
      p.floor = null
      p.coyote = 0
      p.x = approach(p.x, ladder.x + ladder.w / 2, 360 * dt)
      p.vx = 0
      p.vy = vertical * 210
      p.y = clamp(p.y + p.vy * dt, ladder.y, ladder.y + ladder.h)
      if ((vertical < 0 && p.y === ladder.y) || (vertical > 0 && p.y === ladder.y + ladder.h)) {
        p.climbing = false
        p.vy = 0
        p.coyote = 0.1
      }
    } else p.climbing = false
    if (p.buffer > 0 && !p.hit && (p.coyote > 0 || p.climbing)) {
      // Where a deck meets the ground, the ground still holds the player up.
      const held = space.solids.some((o) => overlap(p.x, HW, o) && p.y >= o.y - 0.015 && p.y - H < o.y + o.h)
      if (i.down && p.floor && !solid(p.floor) && !held) {
        p.drop = 0.22
        p.y += 3
        p.vy = 80
      } else {
        p.vy = -JUMP * (this.skills.jump ? Math.sqrt(1.3) : 1)
        p.jumpLock = JUMP_LOCK
        this.event('jump', p)
      }
      p.coyote = 0
      p.buffer = 0
      p.climbing = false
      p.grounded = false
      p.floor = null
    } else if (
      i.jump &&
      !this.last.jump &&
      p.airJumps > 0 &&
      !p.grounded &&
      !p.climbing &&
      !p.hit &&
      p.jumpLock < JUMP_LOCK - 0.1
    ) {
      // Róża's second jump: a fresh press in mid-air, once before landing.
      p.airJumps--
      p.vy = -JUMP * 0.9 * (this.skills.jump ? Math.sqrt(1.3) : 1)
      p.jumpLock = JUMP_LOCK
      p.buffer = 0
      p.bridgeVx = 0
      this.bridgeFrom = null
      this.event('jump', p, { double: true })
    }
    if (p.climbing) {
      p.airJumps = this.talent.airJumps
      return
    }
    // Accept direction and jump in either order, up to 100 ms apart after takeoff.
    if (this.bridgeFrom && dir && p.jumpLock > JUMP_LOCK - 0.1 && p.vy < 0) {
      this.assistBridgeJump(this.bridgeFrom, dir)
      this.bridgeFrom = null
    }
    if (p.bridgeVx && dir !== Math.sign(p.bridgeVx)) {
      p.bridgeVx = 0
      p.vx = clamp(p.vx, -WALK, WALK)
    }
    if (!i.jump && !p.bridgeVx && p.vy < -330 && !p.hit) p.vy = -330
    if (p.hit < 0.14) {
      if (dir && !p.shooting && !p.throwing) p.dir = dir
      const accel = p.grounded ? (dir ? 2450 : 3100) : dir ? 1700 : 1100
      p.vx = p.bridgeVx || approach(p.vx, dir * (i.run ? RUN * this.talent.run : WALK), accel * dt)
    }
    this.moveSide(p.vx * dt, space)
    const prev = p.y,
      wasGrounded = p.grounded
    p.vy = Math.min(1080, p.vy + G * dt)
    p.y += p.vy * dt
    p.grounded = false
    p.floor = null
    let hitFloor
    for (const o of space.floors) {
      if (o.gone || !overlap(p.x, HW, o)) continue
      if (!solid(o) && p.drop > 0) continue
      if (p.vy < 0 && solid(o) && prev - H >= o.y + o.h && p.y - H < o.y + o.h) {
        p.y = o.y + o.h + H
        p.vy = 0
      } else if (
        p.vy >= 0 &&
        prev <= o.y + (o.type === 'moving' ? 4 : 0.015) &&
        p.y >= o.y &&
        (!hitFloor || o.y < hitFloor.y || (o.y === hitFloor.y && o.type === 'stone'))
      )
        hitFloor = o
    }
    if (hitFloor) {
      if (!wasGrounded && p.vy > 225) this.event('land', p)
      p.y = hitFloor.y
      p.floor = hitFloor
      p.grounded = true
      p.vy = 0
      if (p.bridgeVx) {
        const speed = i.run ? RUN * this.talent.run : WALK
        p.vx = clamp(p.vx, -speed, speed)
        p.bridgeVx = 0
      }
      if (hitFloor.type === 'crumble' && !hitFloor.frozen && !hitFloor.timer) hitFloor.timer = hitFloor.delay ?? 0.85
    }
    if (p.y < H) {
      p.y = H
      p.vy = Math.max(0, p.vy)
    }
    if (p.grounded && Math.abs(p.vx) > 80 && !p.stepTime) {
      this.event('step', p)
      p.stepTime = i.run ? 0.205 : 0.28
    }
    if (p.y > space.level.height + 65) this.hurt(p, true)
  }

  // Tests a segment against the rectangles making up the solid scenery.
  clearPath(x, y, u, v) {
    for (const o of this.solids) {
      if (Math.max(x, u) < o.x || Math.min(x, u) > o.x + o.w || Math.max(y, v) < o.y || Math.min(y, v) > o.y + o.h)
        continue
      let a = 0,
        b = 1
      if (u !== x) {
        const l = (o.x - x) / (u - x),
          r = (o.x + o.w - x) / (u - x)
        a = Math.max(a, Math.min(l, r))
        b = Math.min(b, Math.max(l, r))
      }
      if (v !== y) {
        const t = (o.y - y) / (v - y),
          d = (o.y + o.h - y) / (v - y)
        a = Math.max(a, Math.min(t, d))
        b = Math.min(b, Math.max(t, d))
      }
      if (a <= b) return false
    }
    return true
  }

  useGear(i) {
    const p = this.player
    if (p.hit || p.dead) return
    const mouse = Number.isFinite(i.aimX) && Number.isFinite(i.aimY)
    if (((i.shoot && !p.ammo) || (i.throw && !p.dynamite && !this.last.throw)) && !p.empty) {
      this.event('empty', p)
      p.empty = 0.75
    }
    if (i.shoot && p.ammo && !p.nextShot && !p.reloading && !p.throwing) {
      if (mouse) p.dir = i.aimX < p.x ? -1 : 1
      // The revolver is higher in the standing pose than in the running one.
      // Start collision tests inside the player's silhouette so a muzzle that
      // overlaps a thin wall cannot send the shot straight through it.
      const x = p.x + p.dir * 18,
        y = p.y - (Math.abs(p.vx) > 75 && p.grounded ? 55 : 61)
      let tx = mouse ? i.aimX : x + p.dir * 700,
        ty = mouse ? i.aimY : y
      if (!mouse) {
        let best = 820
        for (const e of this.enemies) {
          if (!e.hp || e.gone) continue
          const dx = (e.x - x) * p.dir,
            dy = e.y - e.h * 0.5 - y
          const score = dx + Math.abs(dy) * 1.5
          if (
            dx < -20 ||
            Math.abs(dy) > Math.max(85, dx * 0.55) ||
            score >= best ||
            !this.clearPath(x, y, e.x, e.y - e.h * 0.5)
          )
            continue
          best = score
          tx = e.x
          ty = e.y - e.h * 0.5
        }
      }
      const a = Math.atan2(ty - y, tx - x)
      this.projectiles.push({
        type: 'bullet', x, y,
        vx: Math.cos(a) * REVOLVER_SPEED,
        vy: Math.sin(a) * REVOLVER_SPEED,
        remaining: REVOLVER_RANGE / REVOLVER_SPEED,
      })
      this.event('shoot', { x, y }, { dir: p.dir, angle: a })
      p.shooting = 0.17
      p.nextShot = 0.26
      p.ammo--
      p.shotsLeft--
      if (!p.shotsLeft && p.ammo) {
        p.reloading = 0.78
        this.event('reload', p)
      }
    }
    if (i.throw && !this.last.throw && p.dynamite && !p.nextBomb) {
      const place = i.down && p.grounded
      p.dynamite--
      p.throwing = 0.35
      p.nextBomb = 0.68
      this.projectiles.push({
        type: 'bomb',
        x: place ? p.x : p.x + p.dir * 16,
        y: place ? p.y - 5 : p.y - 59,
        vx: place ? 0 : p.dir * 340 + p.vx * 0.22,
        vy: place ? 0 : -450,
        stuck: place,
        remaining: 1.16,
      })
      this.event('throw', p)
    }
  }

  hitEnemy(e, n = 1) {
    if (!e.hp) return
    if (e.type === 'boss' && e !== this.boss && e.y <= this.level.height) return
    e.hp = Math.max(0, e.hp - n)
    e.hit = 0.15
    this.event('enemyHit', e, { type: e.type, y: e.y - e.h * 0.55 })
    if (!e.hp) {
      e.dead = 0.52
      e.windup = e.attack = 0
      this.event('defeat', e, { type: e.type, y: e.y - e.h * 0.5 })
      if (e === this.boss) {
        this.boss = null
        this.event('hint', e, { text: 'Droga wolna! Dotrzyj do mety po prawej.' })
        // Mark too: updateShots may still be iterating the old array this frame.
        for (const b of this.projectiles) if (b.type === 'enemyBullet' || b.type === 'hatchet') b.remaining = 0
        this.projectiles = this.projectiles.filter((b) => b.type !== 'enemyBullet' && b.type !== 'hatchet')
      }
    } else if (e.type === 'boss') {
      const phase = e.hp <= e.maxHp / 3 ? 3 : e.hp <= (2 * e.maxHp) / 3 ? 2 : 1
      if (phase !== e.phase) {
        e.phase = phase
        e.cooldown = 0.82
        e.windup = 0
        e.turns = 0
        this.event('phase', e, { phase })
      }
    }
  }

  hostileShot(e, angleOffset = 0, speed = 310) {
    speed *= this.rules.speed
    const x = e.x,
      y = e.y - e.h * 0.56
    const a = Math.atan2(e.targetY - y, e.targetX - x) + angleOffset
    this.projectiles.push({
      type: 'enemyBullet',
      x,
      y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      remaining: 2.6,
    })
    if (!angleOffset) this.event('enemyShoot', { x, y }, { dir: e.dir, angle: a })
  }

  // The target is fixed at the start of the visible wind-up. A moving player
  // can dodge in either direction and the spinning prop never homes in.
  toss(e) {
    const x = e.x + e.dir * 27,
      y = e.y - 62
    const flight = clamp(Math.abs(e.targetX - x) / 490, 0.48, 1.12) / this.rules.speed
    const gravity = 800
    this.projectiles.push({
      type: 'hatchet',
      x,
      y,
      dir: e.dir,
      gravity,
      age: 0,
      remaining: flight + 0.68,
      vx: (e.targetX - x) / flight,
      vy: (e.targetY - y) / flight - gravity * flight * 0.5,
    })
    this.event('hatchet', { x, y }, { dir: e.dir })
  }

  // A guard placed on a moving ledge belongs to it from the start, even when
  // the ledge has already travelled away from the guard's home position.
  boardLedge(e) {
    if (e.type === 'vulture') return
    const under = (o) => overlap(e.homeX, e.w * 0.37, { x: o.homeX, w: o.w }) && Math.abs(e.homeY - o.homeY) <= 5
    const ledge = this.dynamic.find((o) => o.type === 'moving' && under(o))
    if (!ledge || this.floors.some((o) => o.type !== 'moving' && under(o))) return
    e.x = e.patrolX = e.homeX + ledge.x - ledge.homeX
    e.y = ledge.y
    e.floor = ledge
  }

  // Keep patrols on user-built platforms as well as solid ground. A guard who
  // loses a foothold can land on a lower walkway and continue a new patrol.
  supportGuard(e, dt) {
    if (e.floor && !e.floor.gone && overlap(e.x, e.w * 0.37, e.floor)) {
      if (e.floor.type === 'moving') {
        e.x += e.floor.dx
        e.patrolX += e.floor.dx
        e.y = e.floor.y
      }
      return true
    }
    const prev = e.y
    e.vy = Math.min(1060, e.vy + G * dt)
    e.y += e.vy * dt
    let surface = null
    for (const o of this.floors)
      if (!o.gone && overlap(e.x, e.w * 0.37, o) && prev <= o.y + 5 && e.y >= o.y && (!surface || o.y < surface.y))
        surface = o
    if (surface) {
      if (e.vy > 150) e.patrolX = e.x
      e.floor = surface
      e.vy = 0
      e.y = surface.y
      return true
    }
    e.floor = null
    e.vx = 0
    if (e.y > this.level.height + 80) this.hitEnemy(e, e.hp)
    return false
  }

  moveGuard(e, vx, dt) {
    if (e.range <= 0 || !vx) {
      e.vx = 0
      return
    }
    const x = e.x + vx * dt,
      front = x + Math.sign(vx) * e.w * 0.42
    if (
      Math.abs(x - e.patrolX) > e.range ||
      !this.floors.some((o) => !o.gone && Math.abs(o.y - e.y) < 7 && front >= o.x && front < o.x + o.w) ||
      this.solids.some((o) => inside(front, e.y - 14, o))
    ) {
      e.dir = -Math.sign(vx)
      e.vx = 0
      return
    }
    e.vx = vx
    e.x = x
  }

  fly(e, dt) {
    const p = this.player
    if (e.windup) {
      e.vx = e.vy = 0
      tick(e, 'windup', dt)
      if (!e.windup) {
        e.attack = 1.36
        e.startX = e.x
        e.startY = e.y
        e.cooldown = e.delay
      }
    } else if (e.attack) {
      tick(e, 'attack', dt)
      const t = 1 - e.attack / 1.36
      const f = 1 - Math.abs(t * 2 - 1)
      const old = e.x,
        y = e.y
      e.x = e.startX + (e.targetX - e.startX) * f
      e.y = e.startY + (e.targetY - e.startY) * Math.sin(f * Math.PI * 0.5)
      e.vx = (e.x - old) / dt
      e.vy = (e.y - y) / dt
      if (e.vx) e.dir = Math.sign(e.vx)
    } else {
      e.vx = e.dir * e.speed
      e.x += e.vx * dt
      if (Math.abs(e.x - e.homeX) >= e.range) {
        e.dir = e.x > e.homeX ? -1 : 1
        e.x = clamp(e.x, e.homeX - e.range, e.homeX + e.range)
      }
      e.y = e.homeY + Math.sin(this.time * 2.7 + e.homeX) * 23
      if (!e.cooldown && within(e, p, 400, 410) && this.clearPath(e.x, e.y - 15, p.x, p.y - 31)) {
        e.windup = 0.55 * this.rules.warn
        e.dir = p.x < e.x ? -1 : 1
        e.targetX = p.x + p.vx * 0.2
        e.targetY = p.y - 8
      }
    }
  }

  guard(e, dt) {
    const p = this.player
    const boss = e.type === 'boss',
      scout = e.type === 'scout',
      gunner = e.type === 'shooter' || boss || scout,
      brute = e.type === 'brute'
    const dx = Math.abs(p.x - e.x),
      dy = Math.abs(p.y - e.y)
    const sees =
      dx < (boss ? 880 : scout ? 520 : gunner ? 560 : brute ? 290 : 185) &&
      dy < (gunner ? 260 : 110) &&
      this.clearPath(e.x, e.y - e.h * 0.5, p.x, p.y - 35)
    if (boss && !this.boss && dx < 820 && dy < 400) {
      this.boss = e
      e.cooldown = 1
      this.event('boss', e, { phase: e.phase })
    }
    if (boss && this.boss !== e) return
    if (boss && p.ammo < 5 && !e.supply && dx < 850) {
      this.grant('ammo', 12)
      e.supply = 5.5
      this.event('ammo', p)
      this.event('hint', p, { text: 'Posiłki z miasteczka! +12 nabojów' })
    }
    if (e.windup) {
      e.vx = 0
      tick(e, 'windup', dt)
      if (!e.windup) {
        e.turns++
        e.cooldown = boss ? Math.max(0.92, e.delay - (e.phase - 1) * 0.49) : e.delay
        if (e.action === 'toss') {
          e.attack = 0.48
          this.toss(e)
        } else if (e.action === 'fire') {
          e.attack = 0.26
          this.hostileShot(e, 0, boss ? 320 + e.phase * 24 : 310)
          if (boss && e.phase >= 2) {
            this.hostileShot(e, -0.23, 320)
            this.hostileShot(e, 0.23, 320)
          }
          if (boss && e.phase === 3) {
            this.hostileShot(e, -0.43, 295)
            this.hostileShot(e, 0.43, 295)
          }
        } else e.attack = boss ? 0.74 : brute ? 0.68 : 0.38
      }
    } else if (e.attack) {
      tick(e, 'attack', dt)
      if (e.action === 'rush') {
        this.moveGuard(e, e.dir * (boss ? 435 : brute ? 356 : 244), dt)
        if (!e.vx) e.attack = 0
      }
    } else if (sees && !e.cooldown) {
      e.vx = 0
      e.dir = p.x < e.x ? -1 : 1
      e.targetX = p.x
      e.targetY = p.y - 38
      const charge = boss && ((e.phase === 2 && e.turns % 3 === 0) || (e.phase === 3 && e.turns % 3 === 1))
      e.action = scout ? 'toss' : gunner && !charge ? 'fire' : 'rush'
      e.windup = (boss ? 0.63 : scout ? 0.72 : gunner ? 0.52 : brute ? 0.49 : 0.28) * this.rules.warn
    } else if (gunner && !boss && sees) {
      e.dir = p.x < e.x ? -1 : 1
      e.vx = 0
    } else {
      this.moveGuard(e, e.dir * e.speed * (boss ? 1 + (e.phase - 1) * 0.4 : 1), dt)
    }
  }

  updateEnemies(dt) {
    const p = this.player
    for (const e of this.enemies) {
      if (e.gone) continue
      if (e.dead) {
        tick(e, 'dead', dt)
        if (!e.dead) e.gone = true
        continue
      }
      if (Math.abs(e.x - p.x) > 1450) {
        // Distant guards rest, but a moving ledge still carries them along.
        if (e.floor?.type === 'moving') this.supportGuard(e, dt)
        continue
      }
      tick(e, 'cooldown', dt)
      tick(e, 'hit', dt)
      tick(e, 'supply', dt)
      if (e.type === 'vulture') this.fly(e, dt)
      else if (this.supportGuard(e, dt)) this.guard(e, dt)
      if (Math.abs(p.x - e.x) > HW + e.w * 0.44 || p.y < e.y - e.h || p.y - H > e.y - 4 || p.dead) continue
      if (p.vy > 100 && p.y <= e.y - e.h + Math.max(20, e.h * 0.3)) {
        this.bridgeFrom = null
        p.bridgeVx = 0
        p.vy = -540
        p.y = e.y - e.h - 1
        p.floor = null
        p.grounded = false
        p.coyote = 0
        this.hitEnemy(e, e.type === 'brute' ? 2 : 3)
        this.event('jump', p)
      } else this.hurt(e)
    }
  }

  clearStones() {
    // Keep objects and their original indices for saved games and the renderer.
    this.floors = this.floors.filter((o) => o.type !== 'stone' || !o.gone)
    this.solids = this.solids.filter((o) => !o.gone)
    const p = this.player
    if (p.floor?.gone) {
      p.floor = null
      p.grounded = false
    }
  }

  breakStones(x, y, radius) {
    const broken = this.stones.filter((o) => !o.gone &&
      Math.hypot(x - clamp(x, o.x, o.x + o.w), y - clamp(y, o.y, o.y + o.h)) <= radius)
    if (!broken.length) return
    for (const o of broken) o.gone = true
    this.clearStones()
    let opened = false
    for (const cave of this.caves) {
      if (cave.revealed || !broken.some((o) => touches(o, cave))) continue
      cave.revealed = true
      opened = true
    }
    for (const o of broken) {
      this.event('shatter', { x: o.x + o.w / 2, y: o.y + o.h / 2 }, { w: o.w, h: o.h })
    }
    if (opened) {
      const hatch = broken.some((o) => this.ladders.some((l) => touches(o, l)))
      this.event('hint', { x, y }, { text: hatch ? 'Ukryte przejście! Zejdź po drabinie ↓' : 'Odkrywasz ukrytą komnatę!' })
    }
  }

  explode(x, y, trap = false) {
    const boosted = !trap && this.skills.powder
    const radius = boosted ? 227 : 162
    this.event('explode', { x, y }, { radius })
    for (const e of this.enemies) {
      if (e.hp && Math.hypot(e.x - x, e.y - e.h * 0.5 - y) < radius)
        this.hitEnemy(e, (e.type === 'boss' ? 4 : 6) * (boosted ? 1.5 : 1))
    }
    // After the damage, so the checkpoint saved on 'shatter' already lists the defeated enemies.
    this.breakStones(x, y, boosted ? 203 : 145)
    const p = this.player
    if (trap && Math.hypot(p.x - x, p.y - H * 0.5 - y) < 146) this.hurt({ x, y })
    for (const t of this.interactables)
      if (t.type === 'tnt' && !t.gone && Math.hypot(t.x - x, t.y - y) < (boosted ? 266 : 190)) {
        t.timer = Math.min(t.timer || 0.24, 0.24)
      }
  }

  updateShots(dt) {
    const p = this.player
    for (const b of this.projectiles) {
      if (b.remaining <= 0) continue
      const flight = b.type === 'bullet' ? Math.min(dt, b.remaining) : dt
      b.remaining -= dt
      const oldX = b.x,
        oldY = b.y
      if (b.type === 'bomb') {
        if (!b.stuck) {
          b.x += b.vx * dt
          b.vy += 1150 * dt
          const wall = this.solids.find((o) => inside(b.x, b.y, o))
          if (wall) {
            b.x = oldX
            if (wall.type === 'stone') b.stuck = true
            else b.vx *= -0.4
          }
          if (!b.stuck) b.y += b.vy * dt
          for (const o of this.floors) {
            if (o.gone || !overlap(b.x, 5, o)) continue
            if (oldY <= o.y - 5 && b.y >= o.y - 5) {
              b.y = o.y - 5
              b.vy = -Math.abs(b.vy) * 0.31
              b.vx *= 0.58
              if (o.type === 'stone') b.stuck = true
            } else if (solid(o) && oldY >= o.y + o.h && b.y < o.y + o.h) {
              b.y = o.y + o.h + 1
              b.vy = Math.abs(b.vy) * 0.31
              if (o.type === 'stone') b.stuck = true
            }
          }
        }
        if (b.remaining <= 0) this.explode(b.x, b.y)
        continue
      }
      b.x += b.vx * flight
      if (b.type === 'hatchet') {
        b.age += dt
        b.vy += b.gravity * dt
      }
      b.y += b.vy * flight
      if (this.solids.some((o) => inside(b.x, b.y, o))) {
        if (b.type !== 'hatchet') this.event('impact', b)
        b.remaining = 0
        continue
      }
      if (b.type === 'enemyBullet' || b.type === 'hatchet') {
        const radius = b.type === 'hatchet' ? 10 : 4
        if (Math.abs(b.x - p.x) < HW + radius && b.y >= p.y - H - radius && b.y <= p.y + radius) {
          b.remaining = 0
          this.hurt({ x: b.x - b.vx, y: b.y })
        }
      } else {
        for (const e of this.enemies)
          if (e.hp && Math.abs(e.x - b.x) <= e.w / 2 + 5 && b.y >= e.y - e.h - 5 && b.y <= e.y + 5) {
            this.hitEnemy(e)
            b.remaining = 0
            break
          }
        if (b.remaining > 0)
          for (const t of this.interactables)
            if (t.type === 'tnt' && !t.gone && Math.abs(b.x - t.x) < 30 && b.y >= t.y - 60 && b.y <= t.y) {
              t.timer = 0.045
              b.remaining = 0
              break
            }
      }
    }
    if (this.projectiles.length) this.projectiles = this.projectiles.filter((b) => b.remaining > 0)
  }

  collect(o) {
    const p = this.player
    if (o.taken) return
    if (o.type === 'heart' && p.hp === p.maxHp) return
    o.taken = true
    if (TREASURES.has(o.type)) p.treasures++
    switch (o.type) {
      case 'coin':
        p.coins++
        break
      case 'gem':
        p.gems++
        p.blessings++
        break
      case 'secret':
        p.coins += 8
        p.secrets++
        this.grant('dynamite', 1)
        break
      case 'chest':
        o.open = true
        p.coins += 5
        this.grant('ammo', 6)
        break
      case 'heart':
        this.grant(o.type, 1)
        break
      case 'ammo':
        this.grant(o.type, 12)
        break
      case 'dynamite':
        this.grant(o.type, 2)
        break
    }
    this.event(o.type, o)
    if (o.type === 'secret') this.event('hint', o, { text: 'Sekret! +8 monet i laska dynamitu' })
  }

  interact(i, dt) {
    const p = this.player
    this.prompt = this.action = ''
    this.atShop = false
    this.underground = false
    for (const c of this.caves) {
      if (inside(p.x, p.y - H / 2, c)) {
        this.underground = true
        c.revealed = true
      }
    }
    if (p.floor?.type === 'stone' && !this.projectiles.some((b) => b.type === 'bomb' && b.stuck)) {
      this.prompt = p.dynamite ? 'Pęknięta skała  •  ↓ + dynamit' : 'Pęknięta skała  •  Poszukaj dynamitu'
    }
    for (const o of this.interactables) {
      if (o.gone || o.taken) continue
      if (o.type === 'tnt' && o.timer > 0) {
        tick(o, 'timer', dt)
        if (!o.timer) {
          o.gone = true
          this.explode(o.x, o.y - 23, true)
        }
      }
      if (p.dead) return
      if (o.type === 'spikes') {
        if (overlap(p.x, HW - 7, o) && p.y > o.y + 7 && p.y - H < o.y + o.h) this.hurt({ x: o.x + o.w * 0.5 })
        continue
      }
      if (Math.abs(o.x - p.x) > Math.max(o.range ?? 0, 320)) continue
      if (LOOT.has(o.type)) {
        if (this.caves.some((c) => !c.revealed && inside(o.x, o.y - 1, c))) continue
        if (this.skills.magnet && o.type === 'coin') {
          const dx = p.x - o.x, dy = p.y - H / 2 - o.y
          const d = Math.hypot(dx, dy)
          if (d > 0 && d < 190 && this.clearPath(o.x, o.y - 5, p.x, p.y - H / 2)) {
            const fraction = Math.min(1, dt * 600 / d)
            o.x += dx * fraction
            o.y += dy * fraction
          }
        }
        if (o.type === 'secret') o.revealed = within(p, o, 145, 115)
        if (Math.abs(o.x - p.x) < (o.type === 'chest' ? 56 : 41) && p.y >= o.y - 29 && p.y - H <= o.y + 12 &&
          (!this.stones.length || this.clearPath(p.x, p.y - H / 2, o.x, o.y - 5)))
          this.collect(o)
      } else if (
        o.type === 'checkpoint' &&
        !o.active &&
        Math.abs(p.x - o.x) <= 56 &&
        p.y >= o.y - 232 &&
        p.y <= o.y + 64
      ) {
        for (const c of this.interactables) if (c.type === 'checkpoint') c.active = false
        this.spawn = o
        o.active = true
        p.hp = p.maxHp
        this.event('checkpoint', o)
      } else if (o.type === 'shop' && within(p, o, 100, 95)) {
        this.prompt = 'E  •  Sklep'
        this.action = 'Sklep'
        this.atShop = true
        if (i.interact && !this.last.interact) this.event('shop', o)
      } else if (o.type === 'sign' && o.text && !o.seen && within(p, o, 210, 165)) {
        o.seen = true
        this.event('hint', o, { text: o.text })
      } else if (o.type === 'tnt' && !o.gone && !o.timer && Math.hypot(p.x - o.x, p.y - o.y) <= (o.range ?? 135)) {
        o.timer = o.delay ?? 1.4
      } else if (o.type === 'finish' && within(p, o, 57, 126)) {
        if (this.enemies.some((e) => e.type === 'boss' && e.hp)) this.prompt = 'Najpierw pokonaj herszta!'
        else {
          this.finished = true
          this.event('finish', p)
          return
        }
      }
    }
    if (!this.atShop) visitGate(this, i.interact && !this.last.interact)
  }

  step(dt, i = {}) {
    if (this.finished) return
    this.time += dt
    const p = this.player
    if (p.dead) {
      tick(p, 'dead', dt)
      if (!p.dead) this.respawn()
      this.last = { ...i }
      return
    }
    for (const k of [
      'invuln',
      'hit',
      'shooting',
      'throwing',
      'buffer',
      'coyote',
      'drop',
      'jumpLock',
      'nextShot',
      'nextBomb',
      'stepTime',
      'empty',
    ])
      tick(p, k, dt)
    if (p.reloading) {
      tick(p, 'reloading', dt)
      if (!p.reloading) p.shotsLeft = Math.min(p.ammo, this.cylinder)
    }
    if (this.inVault) {
      visitTreasury(this, dt, i)
    } else {
      this.platforms(dt)
      this.movePlayer(dt, i)
      this.useGear(i)
      this.updateEnemies(dt)
      this.updateShots(dt)
      this.interact(i, dt)
      this.rememberPlatform()
    }
    p.pose = p.dead
      ? 'dead'
      : p.hit
        ? 'hurt'
        : p.throwing
          ? 'throw'
          : p.shooting
            ? 'shoot'
            : p.climbing
              ? 'climb'
              : !p.grounded
                ? p.vy < 0
                  ? 'jump'
                  : 'fall'
                : Math.abs(p.vx) > 280
                  ? 'run'
                  : Math.abs(p.vx) > 15
                    ? 'walk'
                    : 'idle'
    this.last = { ...i }
  }
}
