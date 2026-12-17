// The mine reuses the same photographed stone, wood and brass props as the stage.
function line(c, points, stroke, width) {
  c.beginPath()
  for (const [x, y] of points) c.lineTo(x, y)
  c.strokeStyle = stroke
  c.lineWidth = width
  c.stroke()
}

function fill(c, points, color) {
  c.beginPath()
  for (const [x, y] of points) c.lineTo(x, y)
  c.closePath()
  c.fillStyle = color
  c.fill()
}

function texture(c, image, w, h, scale) {
  const pattern = c.createPattern(image, 'repeat')
  pattern.setTransform(new DOMMatrix().scale(scale))
  c.fillStyle = pattern
  c.fillRect(0, 0, w, h)
}

// Bounds in ore.webp and the positions of two real gold flecks on each face.
// The tops stay upright even on the narrowest partitions.
const hatches = [
  { crop: [10, 53, 607, 137], flecks: [[.15, .52], [.69, .48]] },
  { crop: [10, 236, 606, 138], flecks: [[.62, .46], [.42, .51]] },
]
const blocks = [
  { crop: [9, 420, 293, 169], flecks: [[.49, .43], [.08, .5]] },
  { crop: [326, 420, 291, 169], flecks: [[.59, .46], [.45, .45]] },
]
const walls = [
  { crop: [954, 38, 277, 550], flecks: [[.41, .36], [.74, .23]] },
  { crop: [760, 38, 163, 550], flecks: [[.47, .44], [.22, .23]] },
  { crop: [651, 38, 75, 550], flecks: [[.44, .64], [.27, .21]] },
]

// Each chip carries a little of the same slate or crinkled foil as the wall.
const fragments = [[1050, 343], [1000, 72], [550, 152], [1052, 230], [861, 427]]
export function drawOreChip(c, atlas, index) {
  const [sx, sy] = fragments[index % fragments.length]
  c.save()
  c.beginPath()
  c.moveTo(-1, .2)
  c.lineTo(-.45, -.85)
  c.lineTo(.72, -.54)
  c.lineTo(1, .36)
  c.lineTo(.07, .94)
  c.closePath()
  c.clip()
  c.drawImage(atlas, sx, sy, 38, 38, -1, -1, 2, 2)
  fill(c, [[-1, .2], [-.45, -.85], [.72, -.54], [-.16, -.25]], '#ffcf854d')
  c.restore()
}

export function miningArt(pictures, sparkle, glow) {
  function stone(c, { x, y, w, h }, t) {
    c.save()
    c.translate(x, y)
    // Hide the ladder and landing all the way to the chipped silhouette.
    c.fillStyle = '#372721'
    c.fillRect(0, 0, w, h)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()

    // A very long custom block can span the whole map. Repeat along its
    // long axis without allocating a surface the size of the level.
    const cols = Math.max(1, Math.min(64, Math.round(w / (4.2 * h))))
    const rows = Math.max(1, Math.min(64, Math.round(h / (7.2 * w))))
    const width = w / cols, height = h / rows
    const aspect = width / height
    const seed = Math.floor(x / 97) + Math.floor(y / 53)
    const size = Math.min(width, height)
    for (let i = 0; i < cols * rows; i++) {
      const left = (i % cols) * width, top = Math.floor(i / cols) * height
      const variant = (seed + i) & 1
      const face = aspect > 2.35 ? hatches[variant] : aspect >= .78 ? blocks[variant]
        : walls[aspect < .21 ? 2 : aspect < .385 ? 1 : 0]
      c.drawImage(pictures.ore, ...face.crop, left, top, width, height)

      // Stagger the reflections; the fracture is readable even between glints.
      if (size < 12) continue
      const phase = t * 2.6 + seed * .57 + i * 1.8
      for (const [j, [u, v]] of face.flecks.entries()) {
        const pulse = Math.max(0, Math.cos(phase + j * 2.65)) ** 4
        if (pulse < .012) continue
        const a = left + u * width, b = top + v * height
        const radius = Math.min(8, size * .15) * pulse * (j ? .72 : 1)
        glow(c, a, b, radius * 2.4, '#ffd268ad')
        sparkle(c, a, b, radius)
      }
    }
    // Soft contact shadows where the stone meets the surrounding scenery.
    const inset = Math.min(7, size * .14)
    const shade = c.createLinearGradient(0, 0, w, 0)
    shade.addColorStop(0, '#35190e84')
    shade.addColorStop(inset / w, '#ffdc9e08')
    shade.addColorStop(1 - inset / w, '#21121a00')
    shade.addColorStop(1, '#21121a94')
    c.fillStyle = shade
    c.fillRect(0, 0, w, h)
    const foot = c.createLinearGradient(0, h - inset, 0, h)
    foot.addColorStop(0, '#20101500')
    foot.addColorStop(1, '#201015a1')
    c.fillStyle = foot
    c.fillRect(0, h - inset, w, inset)
    c.restore()
  }

  function cave(c, { x, y, w, h }, t) {
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    texture(c, pictures.coal, w, h, .46)
    const shade = c.createLinearGradient(0, 0, 0, h)
    shade.addColorStop(0, '#110c13f7')
    shade.addColorStop(.26, '#170f1ade')
    shade.addColorStop(.74, '#2b171dbd')
    shade.addColorStop(1, '#120b11ee')
    c.fillStyle = shade
    c.fillRect(0, 0, w, h)
    const count = Math.min(90, Math.max(1, Math.round(w / 280)))
    const bay = w / count
    const size = Math.min(19, h * .105, bay * .1)
    const beam = (a, b, length, angle) => {
      c.save()
      c.translate(a, b)
      c.rotate(angle)
      c.drawImage(pictures.plank, 0, -size / 2, length, size)
      c.fillStyle = '#27101683'
      c.fillRect(0, -size / 2, length, size)
      c.restore()
    }
    for (let i = 0; i <= count; i++) {
      const a = size + (w - size * 2) * i / count
      beam(a, 0, h + 2, Math.PI / 2 + (i % 2 ? .024 : -.024))
      if (i) beam(a, size * 3.5, size * 4.1, -2.35)
      if (i === count) break
      beam(a, size * 3.5, size * 4.1, -.79)
      beam(i * bay, size * .5, bay + 1, 0)
      const lx = bay * (i + (count === 1 ? .5 : i % 2 ? .63 : .37))
      const lamp = Math.min(50, h * .34, bay * .49)
      const ly = size * 1.09 + lamp * .58
      line(c, [[lx, size * .7], [lx, ly]], '#9b6c3e', 2)
      glow(c, lx, ly + 6, lamp * (2.9 + .09 * Math.sin(t * 5 + i)), '#ec76259c')
      c.drawImage(pictures.lantern, lx - lamp * .29, ly - lamp / 2, lamp * .58, lamp)
      glow(c, lx, ly + lamp * .12, lamp * .69, '#ffb42c9f')
      for (let j = 0; j < 5; j++) {
        c.fillStyle = '#ffdb8d8a'
        c.fillRect(lx + 53 * Math.sin(j * 14 + i + t * .45), ly + 33 * Math.cos(i * 6 + j * 2 + t * .57), 1.5, 1.5)
      }
      c.drawImage(pictures.rock, a - 16, h - size * 1.6, size * 3.2, size * 1.7)
    }
    c.restore()
  }

  // Keep the distant scenery out of a newly blasted shaft or doorway.
  function passage(c, { x, y, w, h }) {
    c.save()
    c.translate(x, y)
    texture(c, pictures.coal, w, h, .46)
    const shadow = c.createLinearGradient(0, 0, w, 0)
    shadow.addColorStop(0, '#130d12f0')
    shadow.addColorStop(.5, '#251516cc')
    shadow.addColorStop(1, '#130d12f0')
    c.fillStyle = shadow
    c.fillRect(0, 0, w, h)
    c.restore()
  }

  function ice(c, w, h, t) {
    const glaze = c.createLinearGradient(0, 0, 0, h)
    glaze.addColorStop(0, '#efffff')
    glaze.addColorStop(.28, '#8aeeffec')
    glaze.addColorStop(.78, '#309edbdc')
    glaze.addColorStop(1, '#206899eb')
    c.fillStyle = glaze
    c.beginPath()
    c.roundRect(0, -2, w, h + 3, 6)
    c.fill()
    const n = Math.min(240, Math.max(1, Math.floor(w / 21)))
    for (let i = 0; i < n; i++) {
      const a = w * (i + .5) / n
      const b = h + 6 + (i * 13 + 5) % 17
      fill(c, [[a - 6, h - 3], [a + 5, h - 3], [a, b]], '#85daf5')
      fill(c, [[a - 4, h - 3], [a, h - 3], [a, b]], '#ecffff')
      if (i % 3 === 0) {
        fill(c, [[a - 6, h - 2], [a + 5, 1], [a + 15, 1], [a, h - 2]], '#ebfffe75')
        sparkle(c, a, 2, 4 + 3 * Math.cos(t * 3 + i))
      }
    }
  }

  return { stone, cave, ice, passage }
}
