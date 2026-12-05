const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const extract = require('extract-zip')

async function main() {
  const electronDir = path.join(__dirname, '..', 'node_modules', 'electron')
  const packageJson = require(path.join(electronDir, 'package.json'))
  const platform = process.env.npm_config_platform || process.platform
  const arch = process.env.npm_config_arch || process.arch
  const executable = platform === 'win32' ? 'electron.exe' : 'electron'
  const dist = path.join(electronDir, 'dist')
  const executablePath = path.join(dist, executable)
  if (fs.existsSync(executablePath)) return

  try { execFileSync(process.execPath, [path.join(electronDir, 'install.js')], { stdio: 'inherit' }) } catch { /* Try the verified local artifact cache below. */ }
  if (fs.existsSync(executablePath)) return

  const cacheRoots = [
    process.env.electron_config_cache,
    path.join(os.homedir(), '.cache', 'electron'),
    path.join(os.homedir(), 'AppData', 'Local', 'electron', 'Cache'),
    path.join(process.env.LOCALAPPDATA || '', 'electron', 'Cache'),
  ].filter(Boolean)
  const archiveName = `electron-v${packageJson.version}-${platform}-${arch}.zip`
  const archive = cacheRoots.map((root) => path.join(root, archiveName)).find((candidate) => fs.existsSync(candidate))
  if (!archive) throw new Error(`Electron binary is missing and ${archiveName} was not found in the local Electron cache. Re-run npm install with network access.`)

  fs.mkdirSync(dist, { recursive: true })
  await extract(archive, { dir: dist })
  fs.writeFileSync(path.join(electronDir, 'path.txt'), executable)
  if (!fs.existsSync(executablePath)) throw new Error(`Electron archive was extracted, but ${executable} is still missing.`)
  if (platform !== 'win32') fs.chmodSync(executablePath, 0o755)
  console.log(`Electron ${packageJson.version} runtime verified at ${executablePath}`)
}

main().catch((error) => { console.error(error); process.exit(1) })
