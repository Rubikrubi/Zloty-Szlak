// The menu uses the small views. Only the backcloth on stage needs the full weave.
import { mkdir } from 'node:fs/promises'
import sharp from 'sharp'
import { backdrops } from '../src/backdrops.js'

const out = 'public/art'
await mkdir(out + '/vistas', { recursive: true })
for (const name of backdrops) {
  const master = sharp('assets/scenery/' + name + '.png')
  await master.clone().webp({ quality: 89, effort: 5 }).toFile(out + '/' + name + '.webp')
  await master.resize(384).webp({ quality: 82 }).toFile(out + '/vistas/' + name + '.webp')
}

// The transparent master has a low-opacity studio haze between the props.
// Remove it when packing so the four-by-four sheet never projects square edges.
const { data, info } = await sharp('assets/scenery/setpieces.png').ensureAlpha().raw().toBuffer({ resolveWithObject: true })
for (let i = 3; i < data.length; i += 4) {
  data[i] = Math.max(0, Math.min(255, (data[i] - 152) * 2.85))
}
await sharp(data, { raw: info }).webp({ quality: 92, alphaQuality: 99 }).toFile(out + '/setpieces.webp')
