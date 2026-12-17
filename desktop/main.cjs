const { app, BrowserWindow, Tray, Menu, ipcMain, shell, nativeImage, session, dialog } = require('electron');
const { autoUpdater } = require('electron-updater');
const { execFile } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const APP_CATALOG = {
  chrome: { label: 'Google Chrome', image: 'chrome.exe', launch: 'chrome.exe' },
  vscode: { label: 'Visual Studio Code', image: 'Code.exe', launch: 'code' },
  notepad: { label: 'Bloco de Notas', image: 'notepad.exe', launch: 'notepad.exe' },
  calculator: { label: 'Calculadora', image: 'CalculatorApp.exe', launch: 'calc.exe' },
  explorer: { label: 'Explorador de Arquivos', image: 'explorer.exe', launch: 'explorer.exe' },
  paint: { label: 'Paint', image: 'mspaint.exe', launch: 'mspaint.exe' },
  taskmanager: { label: 'Gerenciador de Tarefas', image: 'Taskmgr.exe', launch: 'taskmgr.exe' },
};

const APP_ALIASES = [
  { keys: ['google chrome', 'chrome', 'navegador'], id: 'chrome' },
  { keys: ['visual studio code', 'vs code', 'vscode', 'codigo'], id: 'vscode' },
  { keys: ['bloco de notas', 'notepad', 'notas'], id: 'notepad' },
  { keys: ['calculadora', 'calculator'], id: 'calculator' },
  { keys: ['explorador de arquivos', 'explorador', 'pasta de arquivos'], id: 'explorer' },
  { keys: ['gerenciador de tarefas', 'task manager'], id: 'taskmanager' },
  { keys: ['paint'], id: 'paint' },
];

const WEBSITE_ALIASES = [
  { keys: ['google calendar', 'google agenda', 'calendario', 'agenda'], label: 'Google Calendar', url: 'https://calendar.google.com' },
  { keys: ['github'], label: 'GitHub', url: 'https://github.com' },
  { keys: ['gmail', 'email', 'e-mail'], label: 'Gmail', url: 'https://mail.google.com' },
  { keys: ['google drive', 'drive'], label: 'Google Drive', url: 'https://drive.google.com' },
  { keys: ['youtube'], label: 'YouTube', url: 'https://www.youtube.com' },
  { keys: ['render'], label: 'Render', url: 'https://dashboard.render.com' },
  { keys: ['notion'], label: 'Notion', url: 'https://www.notion.so' },
  { keys: ['painel jarvis', 'site jarvis'], label: 'Painel JARVIS', url: 'https://jarvis-command-center-dl3u.onrender.com' },
  { keys: ['whatsapp web', 'whatsapp'], label: 'WhatsApp', url: 'https://web.whatsapp.com' },
  { keys: ['discord'], label: 'Discord', url: 'https://discord.com/app' },
  { keys: ['spotify'], label: 'Spotify', url: 'https://open.spotify.com' },
  { keys: ['instagram'], label: 'Instagram', url: 'https://www.instagram.com' },
  { keys: ['facebook'], label: 'Facebook', url: 'https://www.facebook.com' },
  { keys: ['tiktok', 'tik tok'], label: 'TikTok', url: 'https://www.tiktok.com' },
  { keys: ['chatgpt', 'chat gpt'], label: 'ChatGPT', url: 'https://chatgpt.com' },
  { keys: ['gemini'], label: 'Google Gemini', url: 'https://gemini.google.com' },
  { keys: ['outlook'], label: 'Outlook', url: 'https://outlook.live.com' },
  { keys: ['microsoft teams', 'teams'], label: 'Microsoft Teams', url: 'https://teams.microsoft.com' },
  { keys: ['canva'], label: 'Canva', url: 'https://www.canva.com' },
  { keys: ['figma'], label: 'Figma', url: 'https://www.figma.com' },
  { keys: ['netflix'], label: 'Netflix', url: 'https://www.netflix.com' },
  { keys: ['twitch'], label: 'Twitch', url: 'https://www.twitch.tv' },
  { keys: ['reddit'], label: 'Reddit', url: 'https://www.reddit.com' },
  { keys: ['amazon'], label: 'Amazon', url: 'https://www.amazon.com.br' },
  { keys: ['google'], label: 'Google', url: 'https://www.google.com' },
];

const START_MENU_SCRIPT = [
  "$ErrorActionPreference = 'SilentlyContinue'",
  '$items = [System.Collections.Generic.List[object]]::new()',
  '$roots = @("$env:APPDATA\\Microsoft\\Windows\\Start Menu\\Programs", "$env:ProgramData\\Microsoft\\Windows\\Start Menu\\Programs")',
  'foreach ($root in $roots) {',
  '  if (Test-Path -LiteralPath $root) {',
  '    Get-ChildItem -LiteralPath $root -Recurse -File -ErrorAction SilentlyContinue | Where-Object { $_.Extension -in @(".lnk", ".url") } | ForEach-Object {',
  '      $items.Add([pscustomobject]@{ name = [System.IO.Path]::GetFileNameWithoutExtension($_.Name); kind = "shortcut"; path = $_.FullName })',
  '    }',
  '  }',
  '}',
  'if (Get-Command Get-StartApps -ErrorAction SilentlyContinue) {',
  '  Get-StartApps | ForEach-Object { if ($_.Name -and $_.AppID) { $items.Add([pscustomobject]@{ name = $_.Name; kind = "appx"; appId = $_.AppID }) } }',
  '}',
  'ConvertTo-Json -InputObject @($items.ToArray()) -Compress -Depth 4',
].join('\n');

let mainWindow;
let tray;
let isQuitting = false;
let installedAppsCache = { expiresAt: 0, apps: null, pending: null };

function writeLog(level, message) {
  try {
    const directory = path.join(app.getPath('userData'), 'logs');
    fs.mkdirSync(directory, { recursive: true });
    const safeMessage = String(message || 'Erro sem detalhes').slice(0, 4000);
    fs.appendFileSync(
      path.join(directory, 'jarvis.log'),
      new Date().toISOString() + ' [' + level + '] ' + safeMessage + '\\n',
      'utf8'
    );
  } catch {
    // Falha de logging não deve impedir o funcionamento do agente.
  }
}

function configureAutoUpdates() {
  if (!app.isPackaged || process.platform !== 'win32') return;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-available', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('jarvis:update-status', { state: 'downloading' });
    }
  });
  autoUpdater.on('update-downloaded', async (info) => {
    const result = await dialog.showMessageBox(mainWindow || undefined, {
      type: 'info',
      title: 'Atualização do JARVIS disponível',
      message: `A versão ${info.version} foi baixada.`,
      detail: 'Reinicie o JARVIS para concluir a instalação. Você também pode continuar usando e atualizar ao sair.',
      buttons: ['Reiniciar e atualizar', 'Mais tarde'],
      defaultId: 0,
      cancelId: 1,
    });
    if (result.response === 0) autoUpdater.quitAndInstall();
  });
  autoUpdater.on('error', (error) => {
    writeLog('ERROR', 'Updater: ' + (error?.message || error));
    console.error('[JARVIS updater]', error?.message || error);
  });
  setTimeout(() => autoUpdater.checkForUpdates().catch((error) => {
    console.error('[JARVIS updater] Falha ao verificar atualizações:', error?.message || error);
  }), 8000);
}

function normalize(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9.:\-/ ?&=#%_+~]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTarget(command) {
  return command
    .replace(/^(por favor\s+)?(abra|abrir|abre|inicie|iniciar|inicia|execute|executar|acesse|acessar|acessa|visite|visitar)\s+/, '')
    .replace(/^(o|a|os|as)\s+/, '')
    .replace(/^(site|website|pagina|aplicativo|aplicacao|programa|app)\s+(oficial\s+)?(do|da|de|dos|das)?\s*/, '')
    .replace(/^(o|a|os|as)\s+/, '')
    .replace(/[.!?]+$/g, '')
    .trim();
}

async function launchApplication(appInfo) {
  if (process.platform !== 'win32') {
    return { ok: false, message: 'O controle de aplicativos está configurado para Windows.' };
  }

  // Prefere o atalho registrado no Windows; não envia texto do usuário a um shell.
  try {
    const installed = await findInstalledApplication(appInfo.label);
    if (installed.match) return launchInstalledApplication(installed.match);
  } catch {
    writeLog('WARN', 'Não foi possível localizar atalho para ' + appInfo.label + '. Tentando o executável permitido.');
  }

  return new Promise((resolve) => {
    execFile(appInfo.launch, [], { windowsHide: true, timeout: 10000 }, (error) => {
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

function getInstalledApplications() {
  if (process.platform !== 'win32') return Promise.resolve([]);
  if (installedAppsCache.apps && Date.now() < installedAppsCache.expiresAt) {
    return Promise.resolve(installedAppsCache.apps);
  }
  if (installedAppsCache.pending) return installedAppsCache.pending;

  installedAppsCache.pending = new Promise((resolve, reject) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', START_MENU_SCRIPT],
      { windowsHide: true, timeout: 25000, maxBuffer: 4 * 1024 * 1024 },
      (error, stdout, stderr) => {
        if (error) {
          reject(new Error(stderr || error.message || 'Não foi possível consultar o menu Iniciar.'));
          return;
        }
        try {
          const parsed = JSON.parse(String(stdout || '[]').replace(/^\uFEFF/, '').trim() || '[]');
          const entries = Array.isArray(parsed) ? parsed : [parsed];
          const unique = new Map();
          for (const entry of entries) {
            if (!entry?.name) continue;
            const key = normalize(entry.name);
            const previous = unique.get(key);
            if (!previous || (entry.kind === 'shortcut' && previous.kind !== 'shortcut')) {
              unique.set(key, entry);
            }
          }
          const apps = [...unique.values()];
          installedAppsCache = { expiresAt: Date.now() + 60000, apps, pending: null };
          resolve(apps);
        } catch {
          reject(new Error('Não consegui interpretar a lista de aplicativos do Windows.'));
        }
      }
    );
  }).finally(() => {
    installedAppsCache.pending = null;
  });

  return installedAppsCache.pending;
}

function levenshteinDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const above = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return row[b.length];
}

function appMatchScore(query, appName) {
  const q = normalize(query).replace(/\./g, ' ').trim();
  const n = normalize(appName).replace(/\./g, ' ').trim();
  if (!q || !n) return 0;
  if (q === n) return 1;
  const qTokens = [...new Set(q.split(' ').filter(Boolean))];
  const nTokens = [...new Set(n.split(' ').filter(Boolean))];
  const overlap = qTokens.filter((token) => nTokens.includes(token)).length;
  const queryCoverage = overlap / qTokens.length;
  const nameCoverage = overlap / nTokens.length;
  const editScore = 1 - levenshteinDistance(q, n) / Math.max(q.length, n.length);
  if (queryCoverage === 1) return 0.78 + 0.22 * nameCoverage;
  return 0.62 * queryCoverage + 0.23 * nameCoverage + 0.15 * editScore;
}

async function findInstalledApplication(target) {
  const apps = await getInstalledApplications();
  const ranked = apps
    .map((entry) => ({ entry, score: appMatchScore(target, entry.name) }))
    .filter((item) => item.score >= 0.57)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  if (!ranked.length) return { match: null, alternatives: [] };
  if (ranked[1] && ranked[1].score >= 0.64 && ranked[0].score - ranked[1].score < 0.055) {
    return { match: null, alternatives: ranked.slice(0, 3).map((item) => item.entry.name) };
  }
  return { match: ranked[0].entry, alternatives: ranked.slice(1).map((item) => item.entry.name) };
}

async function launchInstalledApplication(entry) {
  if (entry.kind === 'shortcut' && typeof entry.path === 'string') {
    const error = await shell.openPath(entry.path);
    if (error) return { ok: false, message: 'O Windows encontrou ' + entry.name + ', mas não conseguiu iniciar: ' + error };
    return { ok: true, message: entry.name + ' aberto.' };
  }

  if (entry.kind === 'appx' && typeof entry.appId === 'string') {
    return new Promise((resolve) => {
      execFile('explorer.exe', ['shell:AppsFolder\\' + entry.appId], { windowsHide: true }, (error) => {
        if (error) resolve({ ok: false, message: 'Não consegui iniciar ' + entry.name + '.' });
        else resolve({ ok: true, message: entry.name + ' aberto.' });
      });
    });
  }

  return { ok: false, message: 'O atalho de ' + entry.name + ' não tem um destino compatível.' };
}

function openExplicitWebsite(target) {
  const candidate = /^https?:\/\//i.test(target) ? target : 'https://' + target;
  try {
    const url = new URL(candidate);
    const validProtocol = url.protocol === 'https:' || url.protocol === 'http:';
    const validHost = url.hostname.includes('.') || url.hostname === 'localhost';
    if (!validProtocol || !validHost || url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}

async function openSearchResults(query) {
  const url = 'https://www.google.com/search?q=' + encodeURIComponent(query);
  await shell.openExternal(url);
  return {
    ok: true,
    message: 'Não encontrei um endereço confirmado para ' + query + '. Abri uma pesquisa para você escolher o site correto.',
  };
}

async function executeCommand(rawCommand) {
  const command = normalize(rawCommand).replace(/[.!?]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!command || command.length > 240) return { ok: false, message: 'Comando vazio ou muito longo.' };

  const isClose = /\b(feche|fechar|encerre|encerrar|finalize|finalizar|saia de|sair de)\b/.test(command);
  const isOpen = /\b(abra|abrir|abre|inicie|iniciar|inicia|execute|executar|acessar|acesse|acessa|visite|visitar)\b/.test(command);
  const isSearch = /\b(pesquise|pesquisar|procure|buscar|busque)\b/.test(command);

  const target = extractTarget(command);
  if (!target) return { ok: false, message: 'Diga o nome do aplicativo ou site que deseja abrir.' };

  for (const item of APP_ALIASES) {
    if (item.keys.some((key) => target === key || target.includes(key))) {
      const appInfo = APP_CATALOG[item.id];
      if (isClose) {
        const confirmation = await dialog.showMessageBox(mainWindow || undefined, {
          type: 'warning',
          title: 'Confirmar ação do JARVIS',
          message: 'Deseja realmente fechar ' + appInfo.label + '?',
          detail: 'O comando veio da interface de voz ou texto. Confirme manualmente para continuar.',
          buttons: ['Cancelar', 'Fechar aplicativo'],
          defaultId: 0,
          cancelId: 0,
          noLink: true,
        });
        if (confirmation.response !== 1) return { ok: false, message: 'Ação cancelada. Nenhum aplicativo foi fechado.' };
        return closeApplication(appInfo);
      }
      if (isOpen) return launchApplication(appInfo);
    }
  }

  if (isClose) {
    return {
      ok: false,
      message: 'Por segurança, só posso fechar os aplicativos que estão na lista de controle. Posso localizar e abrir outros aplicativos instalados.',
    };
  }

  if (!isOpen && !isSearch) {
    return { ok: false, message: 'Diga “abra [nome do aplicativo]”, “abra [site.com]” ou “pesquise [assunto]”.' };
  }

  if (isSearch) return openSearchResults(target);

  const explicitUrl = openExplicitWebsite(target);
  if (explicitUrl) {
    await shell.openExternal(explicitUrl);
    return { ok: true, message: 'Abrindo ' + target + ' no navegador padrão.' };
  }

  const appRequest = /\b(aplicativo|aplicacao|programa|app)\b/.test(command);
  const siteRequest = /\b(site|website|pagina)\b/.test(command);

  try {
    const result = await findInstalledApplication(target);
    if (result.match) return launchInstalledApplication(result.match);
    if (result.alternatives.length) {
      return {
        ok: false,
        message: 'Encontrei mais de um aplicativo parecido: ' + result.alternatives.join(', ') + '. Diga o nome completo para escolher.',
      };
    }
  } catch {
    return { ok: false, message: 'Não consegui consultar os aplicativos do Windows. Tente novamente ou use o nome completo do programa.' };
  }

  const site = WEBSITE_ALIASES.find((item) => item.keys.some((key) => target === key || target.includes(key)));
  if (site) {
    await shell.openExternal(site.url);
    return { ok: true, message: site.label + ' aberto no navegador padrão.' };
  }

  if (siteRequest) return openSearchResults(target);
  if (appRequest) {
    return {
      ok: false,
      message: 'Não encontrei ' + target + ' no menu Iniciar do Windows. Confira se está instalado ou diga “pesquise ' + target + '”.',
    };
  }

  return {
    ok: false,
    message: 'Não encontrei um aplicativo instalado com esse nome. Diga “abra o site de ' + target + '” para pesquisar a versão web, ou “pesquise ' + target + '”.',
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

  mainWindow.webContents.on('render-process-gone', (_event, details) => {
    writeLog('ERROR', 'Renderer encerrado: ' + JSON.stringify(details));
  });
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === 'https:') shell.openExternal(parsed.toString());
    } catch { /* Bloqueia destinos inválidos. */ }
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    const expected = pathToFileURL(path.join(__dirname, 'index.html')).href;
    if (url !== expected) event.preventDefault();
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

process.on('uncaughtException', (error) => {
  writeLog('FATAL', error?.stack || error?.message || error);
  dialog.showErrorBox('JARVIS encontrou um erro', 'O aplicativo encontrou um erro inesperado. Um registro foi salvo em logs/jarvis.log.');
  app.quit();
});
process.on('unhandledRejection', (reason) => {
  writeLog('ERROR', 'Promise rejeitada: ' + (reason?.stack || reason?.message || reason));
});

app.on('child-process-gone', (_event, details) => {
  writeLog('ERROR', 'Processo filho encerrado: ' + JSON.stringify(details));
});

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    callback(permission === 'media' || permission === 'notifications');
  });
  const isTrustedRenderer = (event) => {
    if (!mainWindow || mainWindow.isDestroyed()) return false;
    if (event.sender !== mainWindow.webContents) return false;
    if (event.senderFrame !== mainWindow.webContents.mainFrame) return false;
    try {
      const url = new URL(event.senderFrame.url);
      return url.protocol === 'file:' && pathToFileURL(path.join(__dirname, 'index.html')).href === event.senderFrame.url;
    } catch {
      return false;
    }
  };
  const rejectUntrusted = (event) => {
    if (isTrustedRenderer(event)) return false;
    console.warn('[JARVIS security] IPC rejeitado: remetente não confiável.');
    return true;
  };

  ipcMain.handle('jarvis:execute', (event, command) => {
    if (rejectUntrusted(event)) return { ok: false, message: 'Origem da solicitação não autorizada.' };
    if (typeof command !== 'string' || command.length < 1 || command.length > 240) {
      return { ok: false, message: 'Comando inválido: informe até 240 caracteres.' };
    }
    return executeCommand(command);
  });
  ipcMain.handle('jarvis:open-dashboard', async (event) => {
    if (rejectUntrusted(event)) return { ok: false };
    await shell.openExternal('https://jarvis-command-center-dl3u.onrender.com');
    return { ok: true };
  });
  ipcMain.handle('jarvis:set-autostart', (event, enabled) => {
    if (rejectUntrusted(event) || typeof enabled !== 'boolean') return false;
    app.setLoginItemSettings({ openAtLogin: enabled, openAsHidden: true });
    return app.getLoginItemSettings().openAtLogin;
  });
  ipcMain.handle('jarvis:get-autostart', (event) => {
    if (rejectUntrusted(event)) return false;
    return app.getLoginItemSettings().openAtLogin;
  });

  createWindow();
  createTray();
  configureAutoUpdates();
  app.on('activate', () => mainWindow ? mainWindow.show() : createWindow());
});

app.on('before-quit', () => { isQuitting = true; });
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin' && isQuitting) app.quit();
});
