import sharp from 'sharp'

// Each miniature is a separate island in the 1254 px source atlas.
const input = (k) => sharp('assets/originals/' + k + '.png')
const write = (image, name) =>
  image.webp({ quality: 93, alphaQuality: 98, effort: 5 }).toFile('public/art/' + name + '.webp')
// The scout now wears the feather in every pose. Skip the old overlay cell.
const props = ['gem', null, 'medal', 'bullet', 'red-bullet', 'flash', 'gate', 'gate-open', 'smoke']
const ys = [0, 435, 829, 1254]
export const vaultArt = [...props.filter(Boolean), 'merchant', 'treasury']

export async function packVaultArt() {
  for (const [i, name] of props.entries()) {
    if (!name) continue
    const row = Math.floor(i / 3)
    const cell = await input('vault-props')
      .extract({ left: (i % 3) * 418, top: ys[row], width: 418, height: ys[row + 1] - ys[row] })
      .png().toBuffer()
    const max = name.startsWith('gate') ? 320 : 224
    await write(sharp(cell).trim({ threshold: 25 }).resize(max, max, { fit: 'inside' }), name)
  }
  await write(input('merchant').trim({ threshold: 20 }).resize(480), 'merchant')
  await write(input('treasury').resize(1600, 900), 'treasury')
}
