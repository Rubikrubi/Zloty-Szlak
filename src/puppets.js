// The pictures are individual poses made for this game, not a deformed still.
// Only the puppet clock is quantized: the simulation and camera remain smooth.
import frames from '../assets/puppets/frames.js'

const page = {
  cowboy: 'cowboy',
  cowgirl: 'cowgirl',
  patrol: 'outlaws',
  shooter: 'outlaws',
  scout: 'scout',
  brute: 'outlaws',
  scorpion: 'wild',
  vulture: 'wild',
  boss: 'wild',
}
const pages = Object.create(null)
let loading
export function loadPuppets() {
  const names = new Set([...Object.values(page), 'gestures', 'walking'])
  return (loading ??= Promise.all(
    [...names].map(async (name) => {
      const img = new Image()
      // The new scout frames use different crop coordinates than the previous cached sheet.
      img.src = './puppets/' + name + '.webp' + (name === 'scout' ? '?v=1.3.0' : '')
      await img.decode()
      pages[name] = img
    }),
  ))
}

const walk = [1, 2, 3, 14]
const run = [1, 2, 4, 14, 3, 2, 4, 14]
const glide = [0, 1, 2, 1]
const wingOffsets = [0, 17, 74, 4]
const clamp = (x) => Math.min(1, Math.max(0, x))
const guardColumn = { patrol: 0, shooter: 1, brute: 2, boss: 3 }
const stride = [1, 4, 0, 4]
const chase = [5, 4, 1, 6]

function heroFrame(s, time, speed) {
  if (s.dead > 0) return s.dead > 0.83 ? 10 : 11
  if (s.hit > 0) return 10
  if (s.throwing > 0) return s.throwing > 0.22 ? 9 : 16
  if (s.shooting > 0) return speed > 75 && s.grounded ? 15 : 8
  if (s.climbing) return Math.floor((s.y ?? time * 150) / 27) % 2 ? 7 : 17
  if (s.grounded === false) return s.vy < -100 ? 5 : s.vy < 110 && speed > 125 ? 4 : 6
  if (speed > 285) return run[Math.floor(time * 12) % run.length]
  if (speed > 14) return walk[Math.floor(time * 9) % walk.length]
  if (s.reloading > 0 && s.reloading < 0.28) return 8
  if (s.greeting || (s.menu && (time + 0.25) % 7.5 < 1)) return 13
  return (time + 0.1) % 4.7 > 4.54 ? 12 : 0
}

function enemyFrame(type, s, time, speed) {
  if (type === 'scout') {
    if (s.dead) return s.dead < 0.37 ? 10 : 9
    if (s.hit) return 9
    if (s.windup) return s.windup > 0.49 ? 4 : s.windup > 0.25 ? 5 : 6
    if (s.attack) return s.attack > 0.27 ? 7 : 8
    return speed > 4 ? [1, 2, 3, 2][Math.floor(time * 8) % 4] : 0
  }
  if (type === 'vulture') {
    if (s.dead || s.hit || s.attack > 0.68) return 3
    if (s.windup) return 0
    return glide[Math.floor(time * (s.attack ? 13 : 9)) % 4]
  }
  if (s.dead || s.hit) return 3
  if (type === 'scorpion') return s.attack ? 2 : s.windup ? 1 : speed > 0 ? Math.floor(time * 9) % 2 : 0
  if (s.attack) {
    if (s.action !== 'rush') return 2
    if (type === 'boss') return chase[Math.floor(time * 12) % 4]
    return Math.floor(time * 9) % 3 ? 2 : 5
  }
  if (s.windup) return s.windup < 0.17 && s.action === 'fire' ? 2 : 6
  const cadence = type === 'brute' ? 4 : 5 + (s.phase || 1)
  return speed > 4 ? stride[Math.floor(time * cadence) % 4] : 0
}

/** Draw one puppet about the local foot origin. Time is simulation time, in seconds. */
export function puppet(ctx, type, state = {}, time = 0, height = 100) {
  const s = state || {}
  const hero = type === 'cowboy' || type === 'cowgirl'
  const speed = Math.abs(s.vx || 0)
  let sheet = pages[page[type]]
  if (!sheet || s.gone || !(height > 0)) return
  const t = Math.floor(Math.max(time, 0) * 12) / 12
  let f = hero ? heroFrame(s, t, speed) : enemyFrame(type, s, t + (s.homeX || 0) * 0.007, speed)
  let set = frames[type]
  if (hero && f >= 12) {
    sheet = pages.gestures
    set = frames.gestures
    f = Math.floor((f - 12) / 2) * 4 + (type === 'cowgirl' ? 2 : 0) + (f % 2)
  } else if (!hero && type !== 'scout' && f >= 4) {
    sheet = pages.walking
    set = frames.walking
    f = (f - 4) * 4 + guardColumn[type]
  }
  const [x, y, w, h, footX, footY] = set[f]
  const ref = frames[type][0][5] - 3
  const natural = footY - 3
  const animal = type === 'scorpion' || type === 'vulture'
  const sitting = (hero && s.dead && f === 11) || (type === 'scout' && f === 10)
  const scale =
    height /
    (animal
      ? ref
      : sitting
        ? natural / 0.71
        : hero && (s.grounded === false || speed > 15)
          ? ref * 0.6 + natural * 0.4
          : natural)
  let dx = 0,
    dy = 0,
    angle = 0,
    alpha = 1
  let face = s.dir === -1 ? -1 : 1
  if (s.climbing && !s.shooting && !s.throwing) {
    face = Math.floor((s.y ?? time * 150) / 27) % 2 ? -1 : 1
    dx = (Math.floor((s.y ?? time * 150) / 27) % 2 ? 1 : -1) * 0.025
  }
  if (type === 'vulture') dy = wingOffsets[f] / ref
  if (s.dead) {
    if (hero) {
      const progress = clamp((1.15 - s.dead) / 0.32)
      dy -= Math.sin(progress * Math.PI) * 0.23
      alpha = clamp(s.dead / 0.24)
    } else {
      const progress = clamp(1 - s.dead / 0.52)
      angle = -Math.pow(progress, 1.65) * 1.3
      dx = -progress * 0.24
      dy += progress * progress * 0.35 - Math.sin(Math.PI * progress) * 0.27
      alpha = clamp(s.dead / 0.27)
    }
  } else if (s.hit) {
    dx = -Math.min(0.075, s.hit * 0.4)
    angle = -Math.min(0.08, s.hit * 0.5)
  } else if (s.shooting || (s.attack && s.action === 'fire')) {
    const kick = clamp(((s.shooting || s.attack) - (hero ? 0.07 : 0.16)) * 10)
    dx = -0.035 * kick
    angle = -0.058 * kick
  } else if (s.throwing) {
    angle = s.throwing > 0.22 ? -0.095 : 0.045
  } else if (s.windup) {
    angle = s.action === 'rush' ? -0.11 : -0.028
    dx = -0.05 + 0.013 * Math.sin(t * 23)
  } else if (s.attack && s.action === 'rush') {
    angle = 0.075
    dx = 0.075
  } else if (!animal && !s.climbing && s.grounded !== false) {
    if (speed > 14) {
      const step = Math.abs(Math.sin(t * (hero ? (speed > 285 ? 15.3 : 11.2) : 9)))
      dy = -step * (hero ? 0.035 : 0.023)
      angle = speed > 285 ? 0.058 : 0.015
    } else angle = 0.014 * Math.sin(t * 2.35)
  }
  if (s.invuln > 0 && !s.dead && !s.hit && Math.floor(s.invuln * 10) % 2) alpha *= 0.55
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.scale(face, 1)
  ctx.translate(dx * height, dy * height)
  ctx.rotate(angle)
  ctx.drawImage(sheet, x, y, w, h, -footX * scale, -footY * scale, w * scale, h * scale)
  ctx.restore()
}

export function flyingHatchet(ctx, shot) {
  const [x, y, w, h] = frames.scout[11]
  ctx.save()
  ctx.rotate(shot.dir * (shot.age * 14 + 0.75))
  ctx.shadowColor = '#451808e0'
  ctx.shadowBlur = 3
  ctx.shadowOffsetY = 2
  ctx.drawImage(pages.scout, x, y, w, h, -14, -23, 28, 46)
  ctx.restore()
}
