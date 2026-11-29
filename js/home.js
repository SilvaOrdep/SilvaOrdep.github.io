import { initCore } from './core.js';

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

const state = await initCore('');
const lines = () => [1, 2, 3, 4].map((n) => state.t(`home.speech.${n}`));
startSpeech(lines());
document.addEventListener('pf:lang', () => startSpeech(lines()));
