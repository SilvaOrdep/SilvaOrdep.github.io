// Terminal escondido da home. runCommand é puro (testável); initTerminal monta a UI.
export const CLEAR = '\f';
const COMMANDS = ['help', 'projects', 'stacks', 'contact', 'about', 'clear'];

export function runCommand(input, t) {
  const cmd = String(input || '').trim().toLowerCase();
  if (!cmd) return '';
  switch (cmd) {
    case 'help': return `${t('term.help')}\n${COMMANDS.join('  ')}`;
    case 'projects': return t('term.projects');
    case 'stacks': return t('term.stacks');
    case 'contact': return t('term.contact');
    case 'about': return t('term.about');
    case 'clear': return CLEAR;
    default: return t('term.unknown');
  }
}

// Atalhos que abrem o terminal: t, / ou crase (no ABNT a crase é "tecla morta"). Ignora campos de texto e Ctrl/Meta/Alt.
export function isTerminalKey(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  const tag = String(e.target?.tagName || '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) return false;
  if (e.key === 'Dead' && e.code === 'Backquote') return true;
  return ['t', 'T', '/', '`'].includes(e.key);
}

export function initTerminal(getT) {
  const box = document.getElementById('term');
  const out = document.getElementById('term-out');
  const form = document.getElementById('term-form');
  const input = document.getElementById('term-input');
  if (!box || !out || !form || !input) return { open() {}, close() {} };

  const print = (text) => { out.textContent += text + '\n'; out.scrollTop = out.scrollHeight; };
  const sfx = (k) => document.dispatchEvent(new CustomEvent('pf:sfx', { detail: k }));
  const open = () => { sfx('open'); box.hidden = false; if (!out.textContent) print(getT()('term.hint')); input.focus(); };
  const close = () => { if (!box.hidden) sfx('close'); box.hidden = true; };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = input.value;
    input.value = '';
    print(`$ ${value}`);
    const res = runCommand(value, getT());
    if (res === CLEAR) out.textContent = '';
    else if (res) print(res);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
    else if (isTerminalKey(e)) { e.preventDefault(); box.hidden ? open() : close(); }
  });
  document.querySelector('[data-page="notebook"]')?.addEventListener('click', (e) => {
    if (e.shiftKey) { e.preventDefault(); open(); }
  });
  box.querySelector('[data-close]')?.addEventListener('click', close);
  document.getElementById('term-open')?.addEventListener('click', () => (box.hidden ? open() : close()));
  return { open, close };
}
