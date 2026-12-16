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

export function miningArt(pictures, sparkle, glow) {
  function stone(c, { x, y, w, h }, t) {
    c.save()
    c.translate(x, y)
    if (h > w) {
      c.translate(w, 0)
      c.rotate(Math.PI / 2)
      ;[w, h] = [h, w]
    }
    // Keep the vein legible on a thin hatch and on a tall wall alike.
    const bevel = Math.min(7, h * 0.16)
    c.fillStyle = '#2c1e19'
    c.fillRect(0, 0, w, h)
    c.beginPath()
    c.roundRect(1, 1, w - 2, h - 2, bevel)
    c.clip()
    texture(c, pictures.coal, w, h, 0.34)
    const shade = c.createLinearGradient(0, 0, 0, h)
    shade.addColorStop(0, '#ffbb55b0')
    shade.addColorStop(0.13, '#ce7b3545')
    shade.addColorStop(0.72, '#5c31182b')
    shade.addColorStop(1, '#1b0e0fc9')
    c.fillStyle = shade
    c.fillRect(0, 0, w, h)
    c.lineJoin = 'round'
    const n = Math.min(80, Math.max(1, Math.round(w / 162)))
    for (let i = 0; i < n; i++) {
      const step = w / n
      c.save()
      c.translate(i * step, 0)
      const seam = [
        [0, h * .48], [step * .2, h * .34], [step * .3, h * .58], [step * .45, h * .42],
        [step * .53, h * .63], [step * .74, h * .3], [step * .8, h * .47], [step, h * .48],
      ]
      const branch = [seam[3], [step * .42, h * .24], [step * .47, 0]]
      const split = [seam[4], [step * .62, h * .7], [step * .58, h * .87], [step * .65, h]]
      for (const edge of [branch, split]) {
        line(c, edge, '#180e0c', bevel * .85)
        line(c, edge, '#f19134', bevel * .24)
      }
      fill(c, [seam[1], seam[2], [step * .25, h * .9]], '#05041459')
      fill(c, [seam[3], seam[4], seam[5]], '#ffd08342')
      line(c, seam, '#1c1013', bevel * 1.65)
      line(c, seam, '#b75716', bevel * .91)
      line(c, seam, '#ffbd35', bevel * .46)
      line(c, seam.slice(3, 6), '#fff3a2', bevel * .21)
      const [a, b] = seam[i % 2 ? 2 : 5]
      glow(c, a, b, 3 * bevel, '#ffc13890')
      sparkle(c, a, b, bevel * (1.25 + .55 * Math.cos(t * 4 + x + i)))
      c.restore()
    }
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
