// Núcleo: tema + idioma. Funções puras testáveis em Node; initCore toca no DOM.
const LANGS = ['pt', 'en'];
const THEMES = ['light', 'dark'];

export function detectLang(navLang, saved) {
  if (LANGS.includes(saved)) return saved;
  return String(navLang || '').toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

export function detectTheme(prefersDark, saved) {
  if (THEMES.includes(saved)) return saved;
  return prefersDark ? 'dark' : 'light';
}

export function translate(dict, fallback, key) {
  return dict?.[key] || fallback?.[key] || key;
}

export function safeGet(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

export function safeSet(key, val) {
  try { localStorage.setItem(key, val); } catch { /* modo privado */ }
}

async function loadDict(lang, base) {
  try {
    const r = await fetch(`${base}i18n/${lang}.json`);
    return r.ok ? await r.json() : {};
  } catch { return {}; }
}

function apply(dict, fallback) {
  const t = (k) => translate(dict, fallback, k);
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(';').forEach((pair) => {
      const [attr, key] = pair.split(':');
      if (attr && key) el.setAttribute(attr.trim(), t(key.trim()));
    });
  });
  return t;
}

// base: caminho relativo até a raiz do site ('' na home, '../' nas subpáginas)
export async function initCore(base = '') {
  const root = document.documentElement;
  const fallback = await loadDict('pt', base);
  const state = { lang: 'pt', theme: 'light', t: (k) => k };

  async function setLang(l) {
    state.lang = LANGS.includes(l) ? l : 'pt';
    root.lang = state.lang === 'pt' ? 'pt-BR' : 'en';
    const dict = state.lang === 'pt' ? fallback : await loadDict('en', base);
    state.t = apply(dict, fallback);
    safeSet('pf-lang', state.lang);
    document.dispatchEvent(new CustomEvent('pf:lang', { detail: state }));
  }
  function setTheme(th) {
    state.theme = THEMES.includes(th) ? th : 'light';
    root.dataset.theme = state.theme;
    safeSet('pf-theme', state.theme);
  }
  state.setLang = setLang;
  state.toggleTheme = () => setTheme(state.theme === 'dark' ? 'light' : 'dark');
  state.toggleLang = () => setLang(state.lang === 'pt' ? 'en' : 'pt');

  const q = new URLSearchParams(location.search); // ?theme=dark&lang=en (atalho para compartilhar/depurar)
  setTheme(detectTheme(matchMedia('(prefers-color-scheme: dark)').matches, q.get('theme') || safeGet('pf-theme')));
  await setLang(detectLang(navigator.language, q.get('lang') || safeGet('pf-lang')));

  document.querySelector('[data-action="theme"]')?.addEventListener('click', state.toggleTheme);
  document.querySelector('[data-action="lang"]')?.addEventListener('click', state.toggleLang);
  return state;
}
