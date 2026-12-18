import sharp from 'sharp'

// Felt bridges, the ladder segment, the shop skill emblems and the shop card.
// Coordinates refer to the 1254 px masters generated from assets/prompts-platforms-shop.txt.
const input = (k) => sharp('assets/originals/' + k + '.png')
const write = (image, name) =>
  image.webp({ quality: 92, alphaQuality: 97, effort: 5 }).toFile('public/art/' + name + '.webp')
const decks = ['deck-plank', 'deck-teal', 'deck-red']
const skills = ['jump', 'powder', 'frost', 'magnet']
// Only the canvas pictures go into the preload manifest. The skill emblems
// and the shop card are plain <img> and CSS images in the menus.
export const feltArt = [...decks, 'ladder']

export async function packFeltArt() {
  for (const [i, name] of decks.entries()) {
    const cell = await input('decks').extract({ left: 0, top: i * 418, width: 1254, height: 418 }).png().toBuffer()
    await write(sharp(cell).trim({ threshold: 25 }).resize({ width: 960 }), name)
  }
  // Keep the full height: the rails run edge to edge so the segment tiles vertically.
  const ladder = await input('ladder').png().toBuffer()
  const { info } = await sharp(ladder).trim({ threshold: 25 }).toBuffer({ resolveWithObject: true })
  await write(
    input('ladder')
      .extract({ left: -info.trimOffsetLeft, top: 0, width: info.width, height: 1254 })
      .resize({ width: 240 }),
    'ladder',
  )
  for (const [i, name] of skills.entries()) {
    const cell = await input('skills')
      .extract({ left: (i % 2) * 627, top: Math.floor(i / 2) * 627, width: 627, height: 627 })
      .png()
      .toBuffer()
    await write(sharp(cell).trim({ threshold: 25 }).resize(192, 192, { fit: 'contain', background: '#00000000' }), 'skill-' + name)
  }
  await write(input('shop-card').trim({ threshold: 25 }).resize(392, 392), 'card')
}

if (process.argv[1]?.endsWith('felt-art.mjs')) await packFeltArt()
