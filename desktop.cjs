const { app, BrowserWindow, Menu } = require('electron')
const path = require('node:path')
app.setName('Złoty Szlak')
app.setAppUserModelId('pl.zlotyszlak.game')
app.whenReady().then(() => {
  Menu.setApplicationMenu(null)
  const win = new BrowserWindow({
    title: 'Złoty Szlak',
    width: 1440,
    height: 810,
    minWidth: 900,
    minHeight: 560,
    useContentSize: true,
    backgroundColor: '#392215',
    show: false,
    icon: path.join(__dirname, 'dist', 'art', 'icon.png'),
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false },
  })
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  win.webContents.on('will-navigate', (e) => e.preventDefault())
  win.once('ready-to-show', () => win.show())
  win.loadFile(path.join(__dirname, 'dist', 'index.html'))
})
app.on('window-all-closed', () => app.quit())
