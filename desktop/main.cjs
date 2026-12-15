const { app, BrowserWindow, Tray, Menu, ipcMain, shell, nativeImage, session } = require('electron');
const { execFile } = require('node:child_process');
const path = require('node:path');

const APP_CATALOG = {
  chrome: { label: 'Google Chrome', image: 'chrome.exe', launch: 'chrome.exe' },
  vscode: { label: 'Visual Studio Code', image: 'Code.exe', launch: 'code' },
  notepad: { label: 'Bloco de Notas', image: 'notepad.exe', launch: 'notepad.exe' },
  calculator: { label: 'Calculadora', image: 'CalculatorApp.exe', launch: 'calc.exe' },
  explorer: { label: 'Explorador de Arquivos', image: 'explorer.exe', launch: 'explorer.exe' },
  paint: { label: 'Paint', image: 'mspaint.exe', launch: 'mspaint.exe' },
  taskmanager: { label: 'Gerenciador de Tarefas', image: 'Taskmgr.exe', launch: 'taskmgr.exe' },
};

const WEBSITE_CATALOG = {
  github: { label: 'GitHub', url: 'https://github.com' },
  gmail: { label: 'Gmail', url: 'https://mail.google.com' },
  calendar: { label: 'Google Calendar', url: 'https://calendar.google.com' },
  drive: { label: 'Google Drive', url: 'https://drive.google.com' },
  youtube: { label: 'YouTube', url: 'https://www.youtube.com' },
  render: { label: 'Render', url: 'https://dashboard.render.com' },
  notion: { label: 'Notion', url: 'https://www.notion.so' },
  jarvis: { label: 'Painel JARVIS', url: 'https://jarvis-command-center-dl3u.onrender.com' },
};

let mainWindow;
let tray;
let isQuitting = false;

function normalize(value) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function launchApplication(appInfo) {
  return new Promise((resolve) => {
    if (process.platform !== 'win32') {
      resolve({ ok: false, message: 'O controle de aplicativos está configurado para Windows.' });
      return;
    }
    execFile('cmd.exe', ['/c', 'start', '', appInfo.launch], { windowsHide: true }, (error) => {
      if (error) resolve({ ok: false, message: 'Não consegui abrir ' + appInfo.label + '. Verifique se está instalado.' });
      else resolve({ ok: true, message: appInfo.label + ' aberto.' });
    });
  });
}

function closeApplication(appInfo) {
  return new Promise((resolve) => {
    if (process.platform !== 'win32') {
      resolve({ ok: false, message: 'O controle de aplicativos está configurado para Windows.' });
      return;
    }
    execFile('taskkill.exe', ['/IM', appInfo.image, '/T', '/F'], { windowsHide: true }, (error) => {
      if (error) resolve({ ok: false, message: appInfo.label + ' não estava aberto ou não pôde ser fechado.' });
      else resolve({ ok: true, message: appInfo.label + ' fechado.' });
    });
  });
}

async function executeCommand(rawCommand) {
  const command = normalize(rawCommand).replace(/[.!?]/g, ' ');
  if (!command || command.length > 240) return { ok: false, message: 'Comando vazio ou muito longo.' };

  const isClose = /\b(feche|fechar|encerre|encerrar|finalize|finalizar|saia de|sair de)\b/.test(command);
  const isOpen = /\b(abra|abrir|abre|inicie|iniciar|inicia|execute|executar|acessar|acesse)\b/.test(command);

  const aliases = [
    { keys: ['google chrome', 'chrome', 'navegador'], id: 'chrome' },
    { keys: ['vs code', 'visual studio code', 'vscode', 'codigo'], id: 'vscode' },
    { keys: ['bloco de notas', 'notepad', 'notas'], id: 'notepad' },
    { keys: ['calculadora', 'calculator'], id: 'calculator' },
    { keys: ['explorador de arquivos', 'explorador', 'pasta de arquivos'], id: 'explorer' },
    { keys: ['paint'], id: 'paint' },
    { keys: ['gerenciador de tarefas', 'task manager'], id: 'taskmanager' },
  ];

  for (const item of aliases) {
    if (item.keys.some((key) => command.includes(key))) {
      const appInfo = APP_CATALOG[item.id];
      return isClose ? closeApplication(appInfo) : isOpen ? launchApplication(appInfo) : { ok: false, message: 'Diga abra ' + appInfo.label + ' ou feche ' + appInfo.label + '.' };
    }
  }

  const sites = [
    { keys: ['google calendar', 'calendario', 'agenda'], id: 'calendar' },
    { keys: ['github'], id: 'github' },
    { keys: ['gmail', 'email', 'e-mail'], id: 'gmail' },
    { keys: ['google drive', 'drive'], id: 'drive' },
    { keys: ['youtube'], id: 'youtube' },
    { keys: ['render'], id: 'render' },
    { keys: ['notion'], id: 'notion' },
    { keys: ['painel jarvis', 'site jarvis'], id: 'jarvis' },
  ];

  for (const item of sites) {
    if (item.keys.some((key) => command.includes(key))) {
      if (isClose) return { ok: false, message: 'Por segurança, o JARVIS não fecha o navegador inteiro para encerrar um site.' };
      if (!isOpen) return { ok: false, message: 'Diga abra ' + WEBSITE_CATALOG[item.id].label + '.' };
      await shell.openExternal(WEBSITE_CATALOG[item.id].url);
      return { ok: true, message: WEBSITE_CATALOG[item.id].label + ' aberto no navegador padrão.' };
    }
  }

  return {
    ok: false,
    message: 'Ainda não conheço esse comando. Tente abrir ou fechar Chrome, VS Code, Bloco de Notas, Calculadora, Explorador ou Paint; também posso abrir GitHub, Gmail, Calendar, Drive e YouTube.',
  };
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1040,
    height: 760,
    minWidth: 760,
    minHeight: 580,
    title: 'JARVIS Desktop',
    backgroundColor: '#07111d',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));
  if (app.getLoginItemSettings().wasOpenedAtLogin) mainWindow.once('ready-to-show', () => mainWindow?.hide());
  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
  mainWindow.on('closed', () => { mainWindow = null; });
}

function createTray() {
  tray = new Tray(nativeImage.createFromDataURL('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAABDklEQVR4nNWXzRGDIBCFwckhpaSHXEwDFmsDeqEHSuGWnMgwuj9vETHZGS8uvPe5ywA6d3F4KXl/PN8tTFIMrA+ZaGWMgAy9zDntQRtwNsTAJXpB3GoExnlhc+v0Mmn5LVGtcQ1IisHDFdiaUwblmHFeIAioAqUwIoqOTzF4FSCLWXuLzE0x+N0+QAkcDUlHBMjBfcE4L9/HMg8CkKgpUwlE0lMrUNN7y3yoBWVo68K6bswAreP/ALSeWteMCnB0L9DmswDSl6zTa5en3iF60GHEHSxauZHqiS04ugcgOr9/GlKinDAyhgSohZACMXfOeCfMos3vhDl63YzLH5SBS/Qw3wGcDUFpX/5zenl8AKKamcAIKU7AAAAAAElFTkSuQmCC'));
  tray.setToolTip('JARVIS Desktop');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Abrir JARVIS', click: () => mainWindow?.show() },
    { label: 'Ativar escuta', click: () => { mainWindow?.show(); mainWindow?.webContents.send('jarvis:start-listening'); } },
    { type: 'separator' },
    { label: 'Sair', click: () => { isQuitting = true; app.quit(); } },
  ]));
  tray.on('double-click', () => mainWindow?.show());
}

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    callback(permission === 'media' || permission === 'notifications');
  });
  ipcMain.handle('jarvis:execute', (_event, command) => executeCommand(command));
  ipcMain.handle('jarvis:open-dashboard', async () => {
    await shell.openExternal('https://jarvis-command-center-dl3u.onrender.com');
    return { ok: true };
  });
  ipcMain.handle('jarvis:set-autostart', (_event, enabled) => {
    app.setLoginItemSettings({ openAtLogin: Boolean(enabled), openAsHidden: true });
    return app.getLoginItemSettings().openAtLogin;
  });
  ipcMain.handle('jarvis:get-autostart', () => app.getLoginItemSettings().openAtLogin);

  createWindow();
  createTray();
  app.on('activate', () => mainWindow ? mainWindow.show() : createWindow());
});

app.on('before-quit', () => { isQuitting = true; });
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin' && isQuitting) app.quit();
});
