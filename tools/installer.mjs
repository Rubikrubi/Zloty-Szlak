import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createReadStream, existsSync } from 'node:fs'
import { mkdir, mkdtemp, realpath, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { Data } from 'resedit'

// Keep the installed game separate from the user's portable copy in Windows/.
export async function buildInstaller(packageWindows, version) {
  const iscc = [
    process.env.ISCC,
    path.join(process.env.LOCALAPPDATA, 'Programs', 'Inno Setup 6', 'ISCC.exe'),
    ...[process.env['ProgramFiles(x86)'], process.env.ProgramFiles]
      .filter(Boolean)
      .map((base) => path.join(base, 'Inno Setup 6', 'ISCC.exe')),
  ].find((candidate) => candidate && existsSync(candidate))
  if (!iscc)
    throw Error('Potrzebny jest Inno Setup 6.3 lub nowszy z językiem polskim. Zmienna ISCC może wskazywać ISCC.exe.')

  await mkdir('wydania', { recursive: true })
  const output = await realpath('wydania')
  const stage = await mkdtemp(path.join(output, '.installer-'))
  try {
    const icons = await packageWindows(path.join(stage, 'game'))
    const ico = new Data.IconFile()
    ico.icons = icons.map((data) => ({ data }))
    await writeFile(path.join(stage, 'game.ico'), Buffer.from(ico.generate()))
    const args = ['/Q', '/O' + output, '/DStage=' + stage, '/DGameVersion=' + version, 'tools/installer.iss']
    execFileSync(iscc, args, { stdio: 'inherit' })
    const file = 'Zloty-Szlak-' + version + '-Setup-Windows-x64.exe'
    const hash = createHash('sha256')
    for await (const chunk of createReadStream(path.join(output, file))) hash.update(chunk)
    const digest = hash.digest('hex')
    await writeFile(path.join(output, file + '.sha256'), digest + '  ' + file + '\n', 'ascii')
    console.log(path.join(output, file), 'SHA-256', digest)
  } finally {
    if (path.dirname(stage) !== output || (await realpath(stage)) !== stage)
      throw Error('Nieoczekiwana ścieżka robocza instalatora.')
    await rm(stage, { recursive: true, maxRetries: 3 })
  }
}
