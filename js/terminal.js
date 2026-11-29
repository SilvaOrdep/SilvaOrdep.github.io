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

export function initTerminal(getT) {
  const box = document.getElementById('term');
  const out = document.getElementById('term-out');
  const form = document.getElementById('term-form');
  const input = document.getElementById('term-input');
  if (!box || !out || !form || !input) return { open() {}, close() {} };

  const print = (text) => { out.textContent += text + '\n'; out.scrollTop = out.scrollHeight; };
  const open = () => { box.hidden = false; if (!out.textContent) print(getT()('term.hint')); input.focus(); };
  const close = () => { box.hidden = true; };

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
    if (e.key === '`' && document.activeElement !== input) { e.preventDefault(); box.hidden ? open() : close(); }
  });
  document.querySelector('[data-page="notebook"]')?.addEventListener('click', (e) => {
    if (e.shiftKey) { e.preventDefault(); open(); }
  });
  box.querySelector('[data-close]')?.addEventListener('click', close);
  return { open, close };
}
