// Intro de "boot" de terminal: uma vez por sessão, pulável por clique/tecla, desligada com reduced-motion.
export function boot(getT) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seen = false;
  try { seen = sessionStorage.getItem('pf-boot') === '1'; sessionStorage.setItem('pf-boot', '1'); } catch { /* ok */ }
  const el = document.getElementById('boot');
  if (!el || seen || reduced || location.search.includes('noboot')) { el?.remove(); return; }
  const t = getT();
  const lines = [1, 2, 3, 4].map((n) => t(`term.boot.${n}`));
  const pre = el.querySelector('pre');
  el.hidden = false;
  let i = 0;
  const done = () => { clearInterval(iv); el.remove(); removeEventListener('keydown', done); };
  const iv = setInterval(() => { if (i < lines.length) pre.textContent += lines[i++] + '\n'; else done(); }, 450);
  el.addEventListener('click', done);
  addEventListener('keydown', done);
}
