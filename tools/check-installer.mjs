// After npm run installer, run node tools/check-installer.mjs from the repository root.
// Verify the release checksum, then test a separate installer compiled from the same
// dist with registry writes disabled and shortcuts confined to the scratch folder.
import { cp, mkdtemp, writeFile, readFile, readdir, realpath, rm, stat } from 'node:fs/promises'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { _electron as electron } from 'playwright'
import { randomUUID, createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { strict as assert } from 'node:assert'

if (process.platform !== 'win32' || process.arch !== 'x64') throw Error('Uruchom test w Windows x64.')
const { version } = JSON.parse(await readFile('package.json', 'utf8'))
assert.match(version, /^\d+\.\d+\.\d+$/)
const output = await realpath('wydania')
assert.equal(output, path.join(await realpath('.'), 'wydania'), 'Unexpected release directory')
const file = 'Zloty-Szlak-' + version + '-Setup-Windows-x64.exe'
const release = path.join(output, file)
const filehash = async (item) =>
  createHash('sha256')
    .update(await readFile(item))
    .digest('hex')
const digest = await filehash(release)
assert.equal((await readFile(release + '.sha256', 'ascii')).trim(), digest + '  ' + file)
console.log('Release SHA-256 OK', digest)
const root = await mkdtemp(path.join(output, '.smoke-'))
const src = (f) => path.join(root, f)
const install = path.join(root, 'Zamknięty test')
const profile = path.join(root, 'Profil gry')
const uninstaller = path.join(install, 'unins000.exe')
const target = path.join(install, 'ZlotySzlak.exe')
const flags = ['/VERYSILENT', '/SUPPRESSMSGBOXES', '/NORESTART']
console.log('Smoke folder:', root)
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
try {
  for (const entry of [
    'package.json',
    'desktop.cjs',
    'tools/installer.mjs',
    'tools/package.mjs',
    'node_modules/electron/dist',
    'dist',
    'public/art/badge.webp',
    'LICENCJE.txt',
    'LICENSE',
    'przyklady',
  ])
    await cp(entry, src(entry), { recursive: true })
  const iss = (await readFile('tools/installer.iss', 'utf8'))
    .replace(
      'AppId=pl.zlotyszlak.game',
      'AppId=' +
        randomUUID() +
        '\r\nCreateUninstallRegKey=no\r\nUsePreviousAppDir=no\r\nUsePreviousTasks=no\r\nUsePreviousGroup=no',
    )
    .replace('{localappdata}\\Programs\\ZlotySzlak', install)
    .replaceAll('{userprograms}', '{app}\\Menu')
    .replaceAll('{userdesktop}', '{app}\\Pulpit')
    .replaceAll('pl.zlotyszlak.game', 'pl.zlotyszlak.smoke')
  assert(
    !iss.includes('{userdesktop}') &&
      !iss.includes('{userprograms}') &&
      !iss.includes('{localappdata}') &&
      iss.includes('CreateUninstallRegKey=no') &&
      iss.includes(install),
  )
  assert(iss.includes('DefaultDirName=' + install) && iss.includes('UsePreviousAppDir=no'))
  assert(iss.includes('Flags: nowait postinstall skipifsilent'))
  assert(iss.includes('Name: "{app}\\Menu\\') && iss.includes('Name: "{app}\\Pulpit\\'))
  await writeFile(src('tools/installer.iss'), iss)
  execFileSync(process.execPath, ['tools/package.mjs', '--installer'], { cwd: root, stdio: 'inherit' })
  const installer = src('wydania/' + file)
  const launch = async () => {
    const app = await electron.launch({
      executablePath: target,
      args: ['--user-data-dir=' + profile, '--lang=pl', '--disable-background-networking'],
      timeout: 30000,
    })
    try {
      const p = await app.firstWindow()
      await p.locator('#frame[data-screen=menu]').waitFor({ timeout: 20000 })
      assert.equal(await app.evaluate(({ app }) => app.getVersion()), version)
      assert.equal((await app.evaluate(({ app }) => app.getPath('userData'))).toLowerCase(), profile.toLowerCase())
      console.log('Game launched, isolated local profile, version', version)
      await p.evaluate(() => localStorage.setItem('test-save', 'retained'))
    } finally {
      await app.close()
    }
  }
  execFileSync(installer, [...flags, '/DIR=' + install, '/TASKS=desktopicon', '/LOG=' + src('test-install.log')], {
    cwd: root,
    timeout: 120000,
  })
  assert(existsSync(uninstaller) && existsSync(target))
  for (const name of ['Menu', 'Pulpit']) {
    const entries = await readdir(path.join(install, name))
    assert.ok(entries.includes('Złoty Szlak.lnk'))
  }
  const game = path.join(install, 'resources/app')
  assert.equal(JSON.parse(await readFile(path.join(game, 'package.json'), 'utf8')).version, version)
  for (const name of [
    'LICENCJE.txt',
    'LICENSE-Zloty-Szlak.txt',
    'LICENSE',
    'LICENSES.chromium.html',
    'przyklady/ukryta-komnata.json',
    'resources/app/dist/licencje/Electron.txt',
  ])
    assert((await stat(path.join(install, name))).size > 0)
  const dist = src('dist')
  const files = (await readdir(dist, { recursive: true, withFileTypes: true })).filter((it) => it.isFile())
  for (const item of files) {
    const original = path.join(item.parentPath, item.name)
    const delivered = path.join(game, 'dist', path.relative(dist, original))
    assert.equal(await filehash(delivered), await filehash(original))
  }
  console.log('Shortcuts, licenses, metadata, game payload compared:', files.length)
  await launch()
  const records = path.join(profile, 'Local Storage', 'leveldb')
  const before = await Promise.all(
    (await readdir(records)).sort().map(async (name) => [name, await filehash(path.join(records, name))]),
  )
  assert(before.length > 0)
  await writeFile(path.join(install, 'custom-project.json'), 'user example')
  execFileSync(uninstaller, [...flags, '/LOG=' + src('test-uninstall.log')], { cwd: root, timeout: 120000 })
  for (let i = 0; i < 80 && existsSync(uninstaller); i++) await wait(300)
  assert(!existsSync(target) && !existsSync(uninstaller))
  assert(
    !existsSync(path.join(install, 'Pulpit', 'Złoty Szlak.lnk')) &&
      !existsSync(path.join(install, 'Menu', 'Złoty Szlak.lnk')),
  )
  for (const [name, hash] of before) assert.equal(await filehash(path.join(records, name)), hash)
  assert.equal(await readFile(path.join(install, 'custom-project.json'), 'utf8'), 'user example')
  console.log('Deinstallation: EXE and shortcuts removed, user file and profile preserved.')
} finally {
  if (path.dirname(root) !== output || (await realpath(root)) !== root || !path.basename(root).startsWith('.smoke-'))
    throw Error('Unsafe test path')
  await rm(root, { recursive: true, maxRetries: 5, retryDelay: 500 })
}
