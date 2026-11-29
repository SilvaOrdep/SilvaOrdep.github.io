import { initCore } from './core.js';
import { initTerminal } from './terminal.js';
import { initJukebox } from './jukebox.js';
import { boot } from './boot.js';
import { initSfx } from './sfx.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let timer = null;

// Alterna as frases do balão; devolve função para parar.
export function startSpeech(lines, intervalMs = 5000) {
  const el = document.getElementById('speech');
  if (!el || !lines.length) return () => {};
  clearInterval(timer);
  let i = 0;
  el.textContent = lines[0];
  if (reduced) return () => {};
  timer = setInterval(() => { i = (i + 1) % lines.length; el.textContent = lines[i]; }, intervalMs);
  return () => clearInterval(timer);
}

const LOGOS = ['java', 'spring', 'csharp', 'dotnet', 'node', 'typescript', 'javascript', 'python', 'html5', 'css3', 'postgresql', 'mysql', 'mongodb', 'sqlite', 'docker', 'git', 'linux', 'github', 'aws', 'claude', 'zenvia'];
const track = document.querySelector('.ticker__track');
if (track) {
  const item = (n) => `<li><img src="img/logo/${n}.png" alt="" width="32" height="32"><span>${n}</span></li>`;
  const html = LOGOS.map(item).join('');
  track.innerHTML = html + html; // duas cópias = loop contínuo
}

const state = await initCore('');
const lines = () => [1, 2, 3, 4].map((n) => state.t(`home.speech.${n}`));
startSpeech(lines());
document.addEventListener('pf:lang', () => startSpeech(lines()));
initTerminal(() => state.t);
initJukebox(() => state.t);
initSfx();
boot(() => state.t);
