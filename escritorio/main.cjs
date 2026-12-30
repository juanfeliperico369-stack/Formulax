/* Punto de Fuga · la ventana de escritorio. Muestra un solo archivo por un protocolo propio (juego://): la página no toca el computador
   ni sale a internet; los enlaces de afuera se abren en el navegador. F11 o Alt+Enter: pantalla completa. */
const { app, BrowserWindow, protocol, net, shell, Menu } = require('electron'), path = require('node:path'), { pathToFileURL } = require('node:url');
const BASE = 'juego://formulax/', HTML = path.join(__dirname, 'juego', 'index.html');
protocol.registerSchemesAsPrivileged([{ scheme: 'juego', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
if (!app.requestSingleInstanceLock()) app.quit();
app.whenReady().then(() => {
  protocol.handle('juego', q => { const u = new URL(q.url); return u.host === 'formulax' && u.pathname === '/' ? net.fetch(pathToFileURL(HTML).href) : new Response('', { status: 404 }); });
  Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'windowMenu' }]) : null);
  const v = new BrowserWindow({ width: 1280, height: 760, minWidth: 412, minHeight: 412, backgroundColor: '#23454a', title: 'Punto de Fuga', icon: path.join(__dirname, 'icono-512.png'), webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false } });
  v.webContents.on('before-input-event', (_, e) => { if (e.type === 'keyDown' && (e.key === 'F11' || (e.alt && e.key === 'Enter'))) v.setFullScreen(!v.isFullScreen()); });
  v.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  v.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(BASE)) e.preventDefault(); });
  if (process.argv.includes('--prueba')) v.webContents.once('did-finish-load', () => setTimeout(async () => { const e = await v.webContents.executeJavaScript('JSON.stringify(window.FORMULA_X?.estado?.() || null)').catch(String); console.log('PRUEBA ' + e); app.exit(e && e !== 'null' && e[0] === '{' ? 0 : 1); }, 6000));
  v.loadURL(BASE);
});
app.on('window-all-closed', () => app.quit());
