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

// The felt ladder is one segment whose rails run from edge to edge, so it
// stacks seamlessly. Scale it to the width and repeat it down the shaft.
export function drawLadder(c, pic, x, y, w, h) {
  const tile = (pic.height * w) / pic.width
  c.save()
  c.beginPath()
  c.rect(x - 1, y, w + 2, h)
  c.clip()
  for (let top = 0; top < h; top += tile) c.drawImage(pic, x, y + top, w, tile + 0.5)
  c.restore()
}

// Repeat only the middle of a felt prop. Preserve the cross stitches on the
// two ends, from a short direction sign to a full-width instruction banner.
export function feltStrip(c, pic, x, y, w, h) {
  const s = h / pic.height
  const sc = Math.round(pic.width * 0.1)
  const cap = Math.min(w * 0.3, sc * s)
  const mid = pic.width - 2 * sc
  const span = w - 2 * cap
  const n = Math.max(1, Math.round(span / (mid * s)))
  c.drawImage(pic, 0, 0, sc, pic.height, x, y, cap + 0.5, h)
  for (let i = 0; i < n; i++) c.drawImage(pic, sc, 0, mid, pic.height, x + cap + (i * span) / n, y, span / n + 0.5, h)
  c.drawImage(pic, pic.width - sc, 0, sc, pic.height, x + w - cap, y, cap, h)
}

// Assemble this once at load time so the editor and every level share exactly
// the same sign. Keep the original stake, grass and stones below the fabric.
export function directionSign(post, felt) {
  return swatch(168, 170, (c) => {
    c.scale(2, 2)
    const w = post.width, h = post.height
    c.drawImage(post, w * .38, 0, w * .19, h * .11, 34, 0, 16, 12)
    c.drawImage(post, 0, h * .59, w, h * .41, 0, 47, 84, 38)
    feltStrip(c, felt, 0, 8, 84, 42)
    // Cream appliqué with a raised hem, pointing along the trail.
    c.lineJoin = 'round'
    c.beginPath()
    for (const [x, y] of [[24, 25], [46, 25], [46, 18], [60, 28], [46, 38], [46, 31], [24, 31]]) c.lineTo(x, y)
    c.closePath()
    c.lineWidth = 2.4
    c.strokeStyle = '#bf7d3b'
    c.stroke()
    c.fillStyle = '#fff0c4'
    c.fill()
    c.lineWidth = 1.1
    c.strokeStyle = '#fffadd'
    c.setLineDash([2.6, 1.7])
    c.stroke()
  })
}

function buildDeck(pic, type, w, h) {
  const board = swatch(w, h, (c) => feltStrip(c, pic, 0, 0, w, h))
  return swatch(w + 2 * pad, h + 2 * pad, (c) => {
    // The shadow is baked into the sprite so the whole thing moves together
    // even on touch devices.
    c.shadowColor = '#2c0f09a6'
    c.shadowOffsetX = 3
    c.shadowOffsetY = 5
    c.shadowBlur = 7
    c.drawImage(board, pad, pad, w, h)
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
    const pic = pictures[type === 'platform' ? 'deck-plank' : type === 'moving' ? 'deck-teal' : 'deck-red']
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
