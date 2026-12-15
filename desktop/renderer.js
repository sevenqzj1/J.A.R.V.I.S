const statusEl = document.querySelector('#status');
const transcriptEl = document.querySelector('#transcript');
const responseEl = document.querySelector('#response');
const toggleButton = document.querySelector('#toggle-listening');
const autostartInput = document.querySelector('#autostart');
const autoListenInput = document.querySelector('#auto-listen');
const commandInput = document.querySelector('#manual-command');
const sendButton = document.querySelector('#send-command');
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;
let listening = false;
let restartTimer = null;
let armedUntil = 0;

function speak(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'pt-BR';
  utterance.rate = 1;
  utterance.pitch = 0.82;
  window.speechSynthesis.speak(utterance);
}

function showStatus(text, state = 'idle') {
  statusEl.textContent = text;
  statusEl.dataset.state = state;
}

function setListening(enabled) {
  listening = enabled;
  toggleButton.innerHTML = enabled ? '<span class="listen-icon">◉</span> Desativar escuta' : '<span class="listen-icon">◉</span> Ativar escuta';
  toggleButton.classList.toggle('active', enabled);
  if (!enabled) {
    clearTimeout(restartTimer);
    recognition?.stop();
    recognition = null;
    showStatus('Microfone em espera', 'idle');
  } else {
    startRecognition();
  }
}

function startRecognition() {
  if (!listening || !SpeechRecognition || recognition) return;
  const instance = new SpeechRecognition();
  instance.lang = 'pt-BR';
  instance.continuous = true;
  instance.interimResults = true;
  instance.maxAlternatives = 1;
  recognition = instance;

  instance.onstart = () => showStatus('Escutando a palavra JARVIS…', 'listening');
  instance.onresult = async (event) => {
    for (let index = event.resultIndex; index < event.results.length; index += 1) {
      const result = event.results[index];
      const phrase = result[0]?.transcript?.trim() || '';
      if (!phrase) continue;
      transcriptEl.textContent = phrase;
      if (!result.isFinal) continue;

      const normalized = phrase.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
      const wakeMatch = normalized.match(/\bjarvis\b[\s,:-]*(.*)$/i);
      if (wakeMatch) {
        const command = wakeMatch[1].trim();
        if (!command) {
          armedUntil = Date.now() + 10000;
          showStatus('JARVIS ativado. Diga o comando.', 'active');
          speak('Estou ouvindo. Qual é o comando?');
          continue;
        }
        await runCommand(command);
        continue;
      }

      if (Date.now() < armedUntil) {
        armedUntil = 0;
        await runCommand(phrase);
      }
    }
  };
  instance.onerror = (event) => {
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      setListening(false);
      showStatus('Permissão do microfone negada. Autorize o microfone no Windows.', 'error');
    } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
      showStatus('Falha no reconhecimento de voz. Tentando novamente…', 'error');
    }
  };
  instance.onend = () => {
    if (recognition === instance) recognition = null;
    if (listening) {
      clearTimeout(restartTimer);
      restartTimer = setTimeout(startRecognition, 700);
    }
  };
  try {
    instance.start();
  } catch {
    recognition = null;
    if (listening) restartTimer = setTimeout(startRecognition, 1200);
  }
}

async function runCommand(command) {
  showStatus('Interpretando comando…', 'working');
  responseEl.textContent = '“' + command + '”';
  try {
    const result = await window.jarvisDesktop.execute(command);
    responseEl.textContent = result.message;
    showStatus(result.ok ? 'Ação concluída' : 'Comando não executado', result.ok ? 'success' : 'error');
    speak(result.message);
  } catch (error) {
    const message = error?.message || 'Não foi possível executar o comando.';
    responseEl.textContent = message;
    showStatus('Erro ao executar', 'error');
    speak(message);
  }
}

toggleButton.addEventListener('click', () => setListening(!listening));
sendButton.addEventListener('click', async () => {
  const command = commandInput.value.trim();
  if (!command) return;
  commandInput.value = '';
  await runCommand(command);
});
commandInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') sendButton.click();
});

document.querySelector('#open-dashboard').addEventListener('click', () => window.jarvisDesktop.openDashboard());
window.jarvisDesktop.getAutostart().then((enabled) => { autostartInput.checked = enabled; });
autoListenInput.checked = localStorage.getItem('jarvis.autoListen') === 'true';
if (autoListenInput.checked) setTimeout(() => setListening(true), 900);
autoListenInput.addEventListener('change', () => {
  localStorage.setItem('jarvis.autoListen', String(autoListenInput.checked));
  if (autoListenInput.checked && !listening) setListening(true);
  if (!autoListenInput.checked && listening) setListening(false);
});
autostartInput.addEventListener('change', async () => {
  const enabled = await window.jarvisDesktop.setAutostart(autostartInput.checked);
  autostartInput.checked = enabled;
});

window.jarvisDesktop.onStartListening(() => {
  if (!listening) setListening(true);
});

if (!SpeechRecognition) {
  toggleButton.disabled = true;
  showStatus('Reconhecimento de voz indisponível neste ambiente.', 'error');
}


// Atalhos visuais executam o mesmo fluxo validado usado pelos comandos de voz.
document.querySelectorAll('[data-command]').forEach((button) => {
  button.addEventListener('click', () => runCommand(button.dataset.command || ''));
});
