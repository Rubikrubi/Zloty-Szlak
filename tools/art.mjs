// Pack original sheets into web-ready transparencies. Coordinates refer to the supplied masters.
import sharp from 'sharp'
import { mkdir, writeFile } from 'node:fs/promises'
const out = 'public/art/'
await mkdir(out, { recursive: true })
const src = (n) => sharp('assets/originals/' + n + '.png')
const save = (pic, name, q = 90) =>
  pic.webp({ quality: q, alphaQuality: 95, effort: 5 }).toFile(out + name + '.webp')
const bg = ['prairie', 'canyon', 'mine', 'town', 'sunset', 'fort',
  'post', 'river', 'vein', 'rail', 'trestle', 'summit', 'title', 'logo']
for (const name of bg) await save(src(name), name, name === 'logo' ? 95 : 91)
const index = [...bg]
for (const [file, names] of Object.entries({
  props: 'cactus rock fence wagon house barrel sign lantern checkpoint active finish shop pear grass cart tower',
  items: 'coin gem heart ammo dynamite chest opened badge star clock kit lock spikes tnt rope wheel',
  ui: 'walnut teal red gold',
})) {
  const cols = file === 'ui' ? 1 : 4
  for (const [i, name] of names.split(' ').entries()) {
    const row = Math.floor(i / cols),
      col = i % cols
    const ys = file === 'ui' ? [0, 362, 649, 940, 1254] : [0, 313, 627, 940, 1254]
    const xs =
      file === 'props'
        ? [
            [0, 310, 623, 938, 1254],
            [0, 338, 620, 960, 1254],
            [0, 310, 607, 938, 1254],
            [0, 308, 618, 945, 1254],
          ][row]
        : cols === 1
          ? [0, 1254]
          : [0, 313, 627, 940, 1254]
    const cell = await src(file)
      .extract({ left: xs[col], top: ys[row], width: xs[col + 1] - xs[col], height: ys[row + 1] - ys[row] })
      .png()
      .toBuffer()
    const pic = sharp(cell)
      .trim({ threshold: 30 })
      .resize({ width: cols === 1 ? 950 : 320, withoutEnlargement: true })
    await save(pic, name)
    index.push(name)
  }
}
for (const [i, name] of ['soil', 'cliff', 'coal', 'timber', 'plank'].entries()) {
  const top = [0, 315, 630, 941, 943][i],
    height = [311, 310, 308, 311, 89][i]
  await save(src('terrain').extract({ left: 0, top, width: 1254, height }), name)
  index.push(name)
}
let n = 6735
const rand = () => (n = (n * 16807) % 2147483647) / 2147483647
const tile = Buffer.alloc(384 * 384 * 3)
for (let i = 0; i < tile.length; i += 3) {
  let v = (rand() + rand() - 1) * 21
  tile[i] = Math.min(255, 244 + v)
  tile[i + 1] = 222 + v
  tile[i + 2] = 179 + v
}
await save(sharp(tile, { raw: { width: 384, height: 384, channels: 3 } }), 'paper', 97)
index.push('paper')
await writeFile('src/art-index.json', JSON.stringify(index))
await sharp(out + 'badge.webp')
  .resize(256, 256, { fit: 'contain', background: '#00000000' })
  .png()
  .toFile(out + 'icon.png')
