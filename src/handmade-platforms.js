// Paint the miniature parts once, in local coordinates. The editor can stretch
// a prop across a whole level, so bound both the raster size and the cache.
const decks = new Map()
const pad = 12

function swatch(w, h, paint) {
  const image = document.createElement('canvas')
  image.width = Math.ceil(w * 1.5)
  image.height = Math.ceil(h * 1.5)
  const c = image.getContext('2d')
  c.scale(image.width / w, image.height / h)
  paint(c)
  return image
}

function strand(c, points, width, color) {
  c.beginPath()
  for (const [x, y] of points) c.lineTo(x, y)
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

// Cut the rungs and uprights along the grain of the same timber as the decks.
// Only the little recessed nail heads at the joints use the end of the board.
export function drawLadder(c, plank, x, y, w, h) {
  const rail = Math.min(12, w * 0.26)
  const steps = Math.max(1, Math.round(h / 26))
  const pitch = h / steps
  const thick = Math.min(10, pitch * 0.56)
  const span = w - 2 * rail + 2
  c.save()
  c.translate(x, y)
  const recess = c.createLinearGradient(rail - 1, 0, w - rail + 1, 0)
  recess.addColorStop(0, '#351304b0')
  recess.addColorStop(0.18, '#3c160800')
  recess.addColorStop(0.82, '#3c160800')
  recess.addColorStop(1, '#351304b0')
  for (let i = 0; i < steps; i++) {
    const top = pitch * (i + 0.5) - thick / 2
    const start = 85 + (i * 193) % 691
    c.fillStyle = '#381e17a8'
    c.fillRect(rail, top + 2, span - 1, thick)
    c.drawImage(plank, start, 8, 360, 72, rail - 1, top, span, thick)
    c.fillStyle = '#ffda91ab'
    c.fillRect(rail - 1, top, span, 1.7)
    c.fillStyle = recess
    c.fillRect(rail - 1, top, span, thick)
  }
  for (const left of [0, w - rail]) {
    c.save()
    c.translate(left, 0)
    c.beginPath()
    c.roundRect(0, 0, rail, h, 2)
    c.clip()
    c.save()
    c.translate(rail, 0)
    c.rotate(Math.PI / 2)
    c.drawImage(plank, left ? 246 : 69, 4, 927, 79, 0, 0, h, rail)
    c.restore()
    const bevel = c.createLinearGradient(0, 0, rail, 0)
    bevel.addColorStop(0, '#592613')
    bevel.addColorStop(0.12, '#ffc375bb')
    bevel.addColorStop(0.32, '#f2b76835')
    bevel.addColorStop(0.72, '#612d1022')
    bevel.addColorStop(1, '#291308eb')
    c.fillStyle = bevel
    c.fillRect(0, 0, rail, h)
    const head = Math.min(4.5, rail * 0.55)
    for (let i = 0; i < steps; i++) {
      const joint = pitch * (i + 0.5)
      c.drawImage(plank, 27, 30, 30, 31, (rail - head) / 2, joint - head / 2, head, head)
    }
    c.restore()
  }
  c.restore()
}

function fractures(c, w, h) {
  const n = Math.max(1, Math.round(w / 53))
  c.lineJoin = 'round'
  c.lineCap = 'butt'
  for (let i = 0; i < n; i++) {
    const r = Math.sin(i * 5 + w)
    const a = ((i + 0.5 + 0.11 * r) * w) / n
    const d = (Math.cos(i * 2 + w) < 0 ? -1 : 1) * Math.min(1, w / 70)
    const elbow = [a - d * (4 - r * 2), h * (0.4 + r * 0.17)]
    const crack = [[a, 0], elbow, [a + d * (1 + r * 4), h * (0.55 + r * 0.12)], [a - d * (5 + r * 6), h + 2]]
    const chip = [elbow, [a - d * 12, h * 0.46], [a - d * (15 + r * 4), h * 0.72]]
    strand(
      c,
      crack.map(([x, y]) => [x + 1.4, y]),
      2.7,
      '#ffaf61',
    )
    strand(c, crack, 4.1, '#571909b0')
    strand(c, chip, 1.1, '#35100c')
    strand(c, crack, 2.5, '#25100d')
    c.beginPath()
    c.moveTo(a - 3.2, 0)
    c.lineTo(a + 3.2, 0)
    c.lineTo(...elbow)
    c.fillStyle = '#351510'
    c.fill()
  }
}

function buildDeck(pic, type, w, h) {
  const wood = type === 'platform'
  const moving = type === 'moving'
  return swatch(w + 2 * pad, h + 2 * pad, (c) => {
    c.translate(pad, pad)
    c.lineCap = 'round'
    const depth = Math.min(6, h * 0.22)
    // A dark underside projects past the sawn face. Its shadow is baked into
    // the sprite so the whole thing moves together even on touch devices.
    c.save()
    c.shadowColor = '#2c0f09a6'
    c.shadowOffsetX = 3
    c.shadowOffsetY = 5
    c.shadowBlur = 7
    c.fillStyle = '#381e17'
    c.beginPath()
    c.roundRect(0.2, -0.8, w - 0.4, h + 3.1, wood ? 3 : 6)
    c.fill()
    c.restore()

    // Preserve the actual round nail heads at either end of the photographed
    // planks, including on the particularly long bridges in the campaign.
    const cap = Math.round(pic.width * (wood ? 0.075 : 0.119))
    const edge = Math.min(w * 0.24, (cap * (h - depth + 2)) / pic.height)
    const face = (sx, sw, x, width) => c.drawImage(pic, sx, 0, sw, pic.height, x, depth - 2, width, h - depth + 2.8)
    c.save()
    c.beginPath()
    c.roundRect(0, 0, w, h + 1, wood ? 3 : 5)
    c.clip()
    face(0, cap, 0, edge + 0.4)
    face(cap, pic.width - 2 * cap, edge, w - 2 * edge + 0.4)
    face(pic.width - cap, cap, w - edge, edge)
    // Warm planed face, with a narrow darker bevel on the underside.
    const shading = c.createLinearGradient(0, depth, 0, h + 1)
    shading.addColorStop(0, '#47200db0')
    shading.addColorStop(0.12, '#f2ae591b')
    shading.addColorStop(0.54, '#f8b75107')
    shading.addColorStop(0.88, '#5622052e')
    shading.addColorStop(1, '#280f05cf')
    c.fillStyle = shading
    c.fillRect(0, depth, w, h - depth + 1)
    c.restore()

    // A foreshortened top catches the light at exactly the walkable height.
    c.save()
    c.beginPath()
    c.roundRect(1, 0.2, w - 2, depth, [4, 4, 1, 1])
    c.clip()
    c.drawImage(pic, pic.width * 0.15, pic.height * 0.18, pic.width * 0.68, pic.height * 0.28, 0, 0, w, depth + 1)
    const light = c.createLinearGradient(0, 0, 0, depth)
    light.addColorStop(0, moving ? '#39927db8' : '#ffe5a0bc')
    light.addColorStop(0.54, moving ? '#63b6967e' : '#ffbc6173')
    light.addColorStop(0.83, moving ? '#9addbca9' : '#ffe7adba')
    light.addColorStop(1, moving ? '#22584795' : '#7b401b80')
    c.fillStyle = light
    c.fillRect(0, 0, w, depth + 1)
    c.restore()
    if (type === 'crumble') fractures(c, w, h)
  })
}

export function drawDeck(c, pictures, type, width, height) {
  const w = Math.min(640, Math.round(width))
  const h = Math.min(72, Math.round(height))
  const key = type + '-' + w + '-' + h
  let sprite = decks.get(key)
  // Least recently used order: refresh the entry on every hit.
  if (sprite) {
    decks.delete(key)
    decks.set(key, sprite)
  } else {
    const pic = pictures[type === 'platform' ? 'plank' : type === 'moving' ? 'teal' : 'red']
    sprite = buildDeck(pic, type, w, h)
    if (decks.size >= 96) decks.delete(decks.keys().next().value)
    decks.set(key, sprite)
  }
  const mx = (pad * width) / w
  const my = (pad * height) / h
  c.drawImage(sprite, -mx, -my, width + 2 * mx, height + 2 * my)
}

// A blanket stitch holds the prairie felt in place. Along the canyon and
// mine we show the ragged, layered cut edge of the painted card instead.
const borders = new Map()
export function groundEdge(c, material, w) {
  const tile = 338
  let border = borders.get(material)
  if (!border) {
    border = swatch(tile, 16, (p) => {
      const felt = material === 'soil'
      const tint = p.createLinearGradient(0, 0, 0, 14)
      tint.addColorStop(0, '#39150fb8')
      tint.addColorStop(0.14, '#ffe08a80')
      tint.addColorStop(0.48, '#ffd07b21')
      tint.addColorStop(1, '#ffe7ae00')
      p.fillStyle = tint
      p.fillRect(0, 0, tile, 14)
      if (material === 'timber') return
      p.lineCap = 'round'
      for (let i = 0; i < 26; i++) {
        const x = i * 13 + 1.9
        const y = 6.5 + Math.sin(i * 1.24) * 0.92
        if (felt) {
          const thread = [
            [x, y + 0.5],
            [x + 2.9, y - 0.2],
            [x + 5.9, y],
            [x + 7.1, y + 1.7 + Math.sin(i)],
          ]
          strand(p, thread, 2.6, '#71311077')
          strand(p, thread, 1.35, '#fff0bdcb')
        } else {
          const edge = [
            [x - 3, y - 3],
            [x + 5, y - 3.5],
            [x + 10, y - 1.5],
          ]
          strand(p, edge, 2 + 0.75 * Math.cos(i * 2), '#71301c6e')
          strand(p, edge, 1, '#ffe0a6a6')
        }
      }
    })
    borders.set(material, border)
  }
  for (let x = 0; x < w; x += tile) c.drawImage(border, x, 0, tile, 16)
}

let penumbra
export function contactShadow(c, x, y, w) {
  penumbra ??= swatch(180, 34, (p) => {
    p.translate(90, 17)
    p.scale(90, 17)
    const ink = p.createRadialGradient(0, 0, 0, 0, 0, 1)
    ink.addColorStop(0, '#220f0bd4')
    ink.addColorStop(0.28, '#2a100e8e')
    ink.addColorStop(0.55, '#36190f45')
    ink.addColorStop(0.82, '#37191112')
    ink.addColorStop(1, '#3c1b1000')
    p.fillStyle = ink
    p.fillRect(-1, -1, 2, 2)
  })
  const h = Math.min(33, 14 + w * 0.11)
  c.drawImage(penumbra, x - w * 0.61, y + 1 - h / 2, w * 1.38, h)
}

// A jumping puppet's shadow stays on the stage. Clip at the landing edge,
// soften with height, and never project onto a collapsed section.
export function playerShadow(c, p, floors = []) {
  let floor = p.grounded ? p.floor : null
  if (!floor && !p.climbing) {
    for (const o of floors) {
      if (o.gone || o.y < p.y || o.y > p.y + 215 || p.x < o.x || p.x > o.x + o.w) continue
      if (!floor || o.y < floor.y) floor = o
    }
  }
  if (!floor) return
  const height = Math.max(0, floor.y - p.y)
  c.save()
  c.beginPath()
  c.rect(floor.x, floor.y - 7, floor.w, 24)
  c.clip()
  c.globalAlpha *= (1 - height / 215) ** 2
  contactShadow(c, p.x + height * 0.09, floor.y, 63 + height * 0.19)
  c.restore()
}
