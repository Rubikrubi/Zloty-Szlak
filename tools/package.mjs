// Run on Windows x64 after the web build. Pack only the finished game and Electron runtime.
import { mkdir, readFile, writeFile, cp, readdir, unlink } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { NtExecutable, NtExecutableResource, Resource, Data } from 'resedit'
if (process.platform !== 'win32' || process.arch !== 'x64')
  throw Error('Zbuduj wersję na Windows x64 przy użyciu Node.js x64.')
const exeDir = 'node_modules/electron/dist'
const { version } = JSON.parse(await readFile('package.json', 'utf8'))
const [major, minor, patch] = version.split('.').map(Number)
if (process.argv.includes('--installer')) {
  const { buildInstaller } = await import('./installer.mjs')
  await buildInstaller(packageWindows, version)
} else {
  await packageWindows('Windows')
  console.log('Windows/ZlotySzlak.exe')
}

async function packageWindows(out) {
  const app = out + '/resources/app'
  await mkdir(app, { recursive: true })
  await cp(exeDir, out, {
    recursive: true,
    filter: (f) => !['electron.exe', 'default_app.asar'].includes(path.basename(f)),
  })
  const exe = NtExecutable.from(await readFile(exeDir + '/electron.exe'), { ignoreCert: true })
  const res = NtExecutableResource.from(exe)
  const icons = []
  for (const size of [16, 24, 32, 48, 64, 128, 256]) {
    const buf = await sharp('public/art/badge.webp')
      .resize(size, size, { fit: 'contain', background: '#00000000' })
      .png()
      .toBuffer()
    icons.push(Data.RawIconItem.from(buf, size, size, 32))
  }
  for (const group of Resource.IconGroupEntry.fromEntries(res.entries))
    Resource.IconGroupEntry.replaceIconsForResource(res.entries, group.id, group.lang, icons)
  for (const v of Resource.VersionInfo.fromEntries(res.entries)) {
    v.setFileVersion(major, minor, patch, 0, 1033)
    v.setProductVersion(major, minor, patch, 0, 1033)
    v.setStringValues(
      { lang: 1033, codepage: 1200 },
      {
        FileDescription: 'Złoty Szlak',
        ProductName: 'Złoty Szlak',
        OriginalFilename: 'ZlotySzlak.exe',
        InternalName: 'ZlotySzlak',
        CompanyName: 'Rubikrubi',
        LegalCopyright: '© 2026 Rubikrubi. Electron © Electron contributors and GitHub Inc.',
      },
    )
    v.outputToResourceEntries(res.entries)
  }
  res.outputResource(exe)
  await writeFile(out + '/ZlotySzlak.exe', Buffer.from(exe.generate()))
  await writeFile(
    app + '/package.json',
    JSON.stringify({ name: 'zloty-szlak', productName: 'Złoty Szlak', version, main: 'desktop.cjs' }),
  )
  await cp('desktop.cjs', app + '/desktop.cjs')
  await cp('dist', app + '/dist', { recursive: true })
  // Keep only hashed bundles from this web build when updating an existing copy.
  const current = new Set(await readdir('dist/assets'))
  for (const file of await readdir(app + '/dist/assets')) {
    if (/^index-[\w-]{8}\.js$/.test(file) && !current.has(file)) await unlink(path.join(app, 'dist/assets', file))
  }
  return icons
}
