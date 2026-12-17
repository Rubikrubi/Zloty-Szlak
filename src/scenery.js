import { backdrops, settings } from './backdrops.js'

// Source bounds in the transparent miniature sheet. The lower edge is the
// contact point with the stage, so e.g. a bush and a post can share a footing.
const props = {
  cloud: [9, 94, 299, 123], wisp: [322, 97, 296, 120],
  sun: [667, 40, 231, 236], moon: [992, 45, 205, 231],
  cactus: [54, 329, 210, 280], sage: [317, 376, 300, 210],
  grass: [654, 354, 270, 247], fir: [975, 330, 238, 285],
  rock: [8, 692, 301, 182], amber: [359, 656, 225, 238],
  poppy: [669, 655, 229, 248], quartz: [965, 661, 248, 234],
  tree: [51, 953, 249, 278], mill: [381, 943, 201, 299],
  pole: [677, 949, 216, 288], lamp: [1020, 943, 149, 291],
}

// Lanterns in underground rooms replace both the clouds and the felt sun.
// The props in the first row stand farther away than the groups in the second.
const decor = {
  prairie: [['sage', 'grass', 'mill', 'sage'], ['grass', 'poppy', 'sage', 'cactus']],
  canyon: [['rock', 'cactus', 'sage', 'rock'], ['cactus', 'rock', 'grass', 'poppy']],
  mine: [['rock', 'amber', 'rock'], ['amber', 'rock', 'amber']],
  crystal: [['quartz', 'rock', 'quartz'], ['rock', 'quartz', 'amber']],
  town: [['sage', 'pole', 'sage'], ['sage', 'grass', 'poppy']],
  dusk: [['tree', 'rock', 'cactus', 'sage'], ['rock', 'grass', 'sage', 'cactus']],
  night: [['sage', 'pole', 'rock', 'tree'], ['sage', 'grass', 'rock']],
  rail: [['pole', 'sage', 'pole', 'grass'], ['grass', 'sage', 'poppy', 'rock']],
  snow: [['fir', 'fir', 'rock'], ['rock', 'fir', 'fir']],
  hills: [['tree', 'rock', 'sage'], ['sage', 'grass', 'rock', 'poppy']],
}
const heights = {
  tree: 110, mill: 128, pole: 103, fir: 96, cactus: 78,
  sage: 42, grass: 35, poppy: 37, rock: 45, amber: 47, quartz: 58,
}

// Deliberately leave some skies overcast. The disc sits in an open part of
// each particular composition, clear of the HUD, rooftops and mountain peaks.
const lights = {
  prairie: [423, 236], canyon: [830, 173], sunset: [538, 268], fort: [777, 156],
  post: [720, 155], river: [483, 143], rail: [803, 161], trestle: [409, 200],
  coach: [561, 156], blockade: [870, 164], pyrite: [680, 208], dust: [515, 181],
  unloading: [832, 136], switchyard: [468, 184], perron: [623, 141],
  grassland: [342, 203], falcon: [744, 156], skyway: [716, 172],
}
const wrap = (n, period) => ((n % period) + period) % period
const clamp = (x, max) => Math.min(max, Math.max(0, x))

function prop(c, atlas, name, x, y, h, width) {
  const [sx, sy, sw, sh] = props[name]
  const w = width ?? (h * sw) / sh
  c.drawImage(atlas, sx, sy, sw, sh, x - w / 2, y - h, w, h)
}

function halo(c, x, y, radius, tint) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius)
  g.addColorStop(0, tint)
  g.addColorStop(1, tint.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

function skyProps(c, atlas, index, mode, scroll, rise, width, time, travel) {
  const lamps = mode === 'crystal' || mode === 'mine'
  const night = mode === 'night'
  const light = lights[backdrops[index]]
  if (light) {
    const x = width / 2 + light[0] - 640 - travel * 65
    const y = light[1] - rise * 0.035
    const h = night ? 65 : mode === 'dusk' ? 100 : 79
    halo(c, x, y, h * 1.65, night ? '#ccd8ff76' : '#fff1b7cf')
    c.globalAlpha = night ? 0.95 : 0.87
    prop(c, atlas, night ? 'moon' : 'sun', x, y + h / 2, h)
  }
  const pitch = lamps ? 825 : 715
  const offset = scroll * (lamps ? 0.13 : 0.081) + index * 257 - (lamps ? 259 : 846)
  for (let i = Math.floor((offset - 155) / pitch); i * pitch - offset < width + 155; i++) {
    const x = i * pitch - offset + 76 * Math.sin(i * 42.6)
    if (lamps) {
      const base = 119 + 37 * Math.cos(i * 31.7 + index) - rise * 0.12
      const h = 52 + 6 * Math.sin(i * 16)
      c.globalAlpha = 0.87
      c.fillStyle = '#35211f'
      c.fillRect(x - 1.6, -20, 3.2, base + 26)
      c.fillStyle = '#d1a96b87'
      c.fillRect(x - 1.5, -20, 1, base + 23)
      prop(c, atlas, 'lamp', x, base + h, h)
      halo(c, x, base + h * 0.64, h * (1.39 + 0.04 * Math.sin(time * 4 + i)), '#ffb43490')
    } else if (!night && backdrops[index] !== 'dust') {
      const y = 194 + 28 * Math.sin(i * 7.7 + index * 5.3) - rise * 0.065
      const w = 151 + 39 * Math.sin(i * 0.74 + 1)
      c.globalAlpha = mode === 'dusk' ? 0.54 : 0.83
      prop(c, atlas, i % 2 ? 'cloud' : 'wisp', x, y, w * 0.294, w)
    }
  }
  c.globalAlpha = 1
}

// Low, upholstered scenery carries the loose props. Its silhouette and their
// footings share the same coordinates, including when a tile passes the camera.
const felt = {
  prairie: '#ac823f', canyon: '#b6764d', mine: '#5e4540', crystal: '#38505a',
  town: '#a16b46', dusk: '#95543f', night: '#4b414e', rail: '#9e773e',
  snow: '#b0a198', hills: '#8b764a',
}
const span = 1536
const crest = (x) => 38 + 11 * Math.sin(x * 4 * Math.PI / span) + 7 * Math.cos(x * 10 * Math.PI / span)
let hillside
function upholstery(mode) {
  if (hillside?.mode === mode) return hillside.canvas
  const canvas = document.createElement('canvas')
  canvas.width = span
  canvas.height = 310
  const c = canvas.getContext('2d')
  c.fillStyle = felt[mode]
  c.fillRect(0, 0, span, canvas.height)
  const shade = c.createLinearGradient(0, 15, 0, canvas.height)
  shade.addColorStop(0, '#ffdc9b3b')
  shade.addColorStop(0.35, '#3f1c1319')
  shade.addColorStop(1, '#20192c96')
  c.fillStyle = shade
  c.fillRect(0, 0, span, canvas.height)
  // A deterministic nap baked once, not freshly randomized noise every frame.
  let seed = 4527
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (const colour of ['#fff0c623', '#35192224']) {
    c.strokeStyle = colour
    for (let group = 0; group < 70; group++) {
      c.beginPath()
      for (let i = 0; i < 245; i++) {
        const x = random() * span, y = random() * canvas.height
        c.moveTo(x, y)
        c.lineTo(x + 7 * random() - 3.5, y + random() * 4)
      }
      c.stroke()
    }
  }
  const edge = new Path2D()
  for (let x = 0; x <= span; x += 3) edge.lineTo(x, crest(x) + random() * 1.1)
  c.globalCompositeOperation = 'destination-out'
  const mask = new Path2D(edge)
  mask.lineTo(span, 0)
  mask.lineTo(0, 0)
  c.fillStyle = '#000'
  c.fill(mask)
  c.globalCompositeOperation = 'source-over'
  c.strokeStyle = mode === 'snow' ? '#fff2dfbf' : '#ffebbf75'
  c.lineWidth = mode === 'snow' ? 5 : 1.6
  c.stroke(edge)
  c.translate(0, 5)
  c.setLineDash([5, 7])
  c.lineCap = 'round'
  c.strokeStyle = '#37140399'
  c.stroke(edge)
  c.translate(0, -1.2)
  c.strokeStyle = '#fce4b591'
  c.stroke(edge)
  hillside = { mode, canvas }
  return canvas
}

function dress(c, atlas, mode, index, scroll, rise, width, near) {
  const list = decor[mode][near]
  const pitch = near ? 400 : 560
  const offset = scroll * (near ? 0.43 : 0.21) + index * (near ? 87 : 181) - (near ? 285 : 504)
  const base = (near ? 553 : 471) - rise * (near ? 0.21 : 0.14)
  const dark = mode === 'night' || mode === 'crystal' || mode === 'mine'
  if (!near) {
    const canvas = upholstery(mode)
    for (let x = -wrap(offset, span); x < width; x += span)
      c.drawImage(canvas, Math.floor(x), base)
  }
  for (let i = Math.floor((offset - 150) / pitch); i * pitch - offset < width + 150; i++) {
    const seed = i * 18.18 + index * 3.1
    const x = i * pitch - offset + 62 * Math.sin(seed)
    const y = base + (near ? 8 * Math.sin(seed * 3.42) : crest(x + offset) + 10)
    const n = list[wrap(i + index, list.length)]
    const h = heights[n] * (near ? 1.13 : 0.87) * (1 + 0.21 * Math.cos(seed))
    const bed = h * 0.36 + 32
    c.fillStyle = '#391c19'
    for (let j = 0; j < 3; j++) {
      c.globalAlpha = near ? 0.105 : 0.08
      c.beginPath()
      c.ellipse(x + 4, y - 1, bed * (1 - 0.23 * j), 6.5 - j * 2, 0.01, 0, Math.PI * 2)
      c.fill()
    }
    c.globalAlpha = (near ? 0.95 : 0.87) * (dark ? 0.8 : 1)
    prop(c, atlas, n, x, y, h)
    if (i % 3 !== 0) {
      const side = i % 2 === 0 ? 1 : -1
      const small = list[wrap(i + index + 1, list.length)]
      prop(c, atlas, small, x + side * bed * 0.58, y + 3, Math.min(37, heights[small] * 0.68))
    }
  }
  c.globalAlpha = 1
}

export function stageScenery(c, pic, atlas, index, length, cx, cy, w, h, time) {
  if (!pic || !atlas || !w || !h) return
  const mode = settings[index]
  const scale = h / 720
  const width = w / scale
  const scroll = cx / scale
  const rise = clamp(cy / scale, 165)
  const travel = clamp(cx / Math.max(1, length - w), 1)
  c.save()
  c.scale(scale, scale)
  // Pan inside a single oversized cyclorama. No tiled joins or reflected landmarks.
  const bw = Math.max(width, 1280) * 1.065
  const bh = bw * (pic.naturalHeight / pic.naturalWidth)
  const left = (width - bw) / 2 + (0.5 - travel) * 66
  const top = (720 - bh) * 0.61 - rise * 0.065
  c.drawImage(pic, left, top, bw, bh)
  skyProps(c, atlas, index, mode, scroll, rise, width, time, travel)
  dress(c, atlas, mode, index, scroll, rise, width, 0)
  dress(c, atlas, mode, index, scroll, rise, width, 1)

  // Amber footlights and a soft falloff around the set keep the puppets in focus.
  const cool = ['mine', 'crystal', 'night'].includes(mode)
  const wash = c.createRadialGradient(width * 0.42, 301, 52, width / 2, 345, Math.hypot(width / 2, 385))
  wash.addColorStop(0, cool ? '#d5bda01b' : '#ffebc41c')
  wash.addColorStop(0.65, cool ? '#48415e1a' : '#ffddb616')
  wash.addColorStop(1, cool ? '#1b142c69' : '#5c281c4b')
  c.fillStyle = wash
  c.fillRect(-10, -10, width + 20, 740)
  const snow = mode === 'snow'
  c.fillStyle = snow ? '#fff5e3bf' : cool ? '#ffde91a1' : '#fff3ce85'
  for (let i = 0; i < (snow ? 65 : 18); i++) {
    const x = wrap(241 * i - scroll * 0.56 + 8 * time, width + 12) - 6
    const y = snow ? wrap(i * 103.71 + time * (16 + i % 17), 740) - 10 : 80 + (i * 161.2) % 465 + Math.sin(i + time) * 7
    c.beginPath()
    c.arc(x, y, (snow ? 1.4 : 0.8) + (i % 3) * 0.32, 0, Math.PI * 2)
    c.fill()
  }
  c.restore()
}
