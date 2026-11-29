// Efeitos sonoros 8-bit (WebAudio). Só tocam quando a música está ligada (evento pf:music).
export const SFX_KINDS = ['hover', 'click', 'open', 'close', 'type'];

const PLANS = {
  hover: [{ f: 880, d: 0.04, t: 0, type: 'square', v: 0.05 }],
  click: [{ f: 520, d: 0.05, t: 0, type: 'square', v: 0.08 }, { f: 780, d: 0.08, t: 0.05, type: 'square', v: 0.08 }],
  open: [{ f: 330, d: 0.06, t: 0, type: 'square', v: 0.08 }, { f: 495, d: 0.06, t: 0.06, type: 'square', v: 0.08 }, { f: 660, d: 0.1, t: 0.12, type: 'square', v: 0.08 }],
  close: [{ f: 660, d: 0.06, t: 0, type: 'square', v: 0.08 }, { f: 495, d: 0.06, t: 0.06, type: 'square', v: 0.08 }, { f: 330, d: 0.1, t: 0.12, type: 'square', v: 0.08 }],
  type: [{ f: 1200, d: 0.025, t: 0, type: 'triangle', v: 0.06 }],
};

export const sfxPlan = (kind) => PLANS[kind] ? PLANS[kind].map((n) => ({ ...n })) : [];

export function createSfx() {
  let enabled = false, ctx = null;
  return {
    isEnabled: () => enabled,
    setEnabled(v) { enabled = Boolean(v); },
    play(kind) {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!enabled || !AC) return false;
      try {
        ctx ||= new AC();
        if (ctx.state === 'suspended') ctx.resume();
        const base = ctx.currentTime;
        for (const n of sfxPlan(kind)) {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = n.type; o.frequency.value = n.f;
          g.gain.setValueAtTime(n.v, base + n.t);
          g.gain.exponentialRampToValueAtTime(0.0001, base + n.t + n.d);
          o.connect(g).connect(ctx.destination);
          o.start(base + n.t); o.stop(base + n.t + n.d + 0.02);
        }
        return true;
      } catch { return false; }
    },
  };
}

// Liga os efeitos aos elementos da home.
const HOT = '.obj, .pill, .sticker, .jb__list button, #term .x';
export function initSfx() {
  const sfx = createSfx();
  document.addEventListener('pf:music', (e) => sfx.setEnabled(Boolean(e.detail?.playing)));
  document.addEventListener('pf:sfx', (e) => sfx.play(e.detail));
  let last = null;
  document.addEventListener('pointerover', (e) => {
    const el = e.target.closest?.(HOT);
    if (el && el !== last) sfx.play('hover');
    last = el || null;
  });
  document.addEventListener('click', (e) => { if (e.target.closest?.(HOT)) sfx.play('click'); });
  document.getElementById('term-input')?.addEventListener('keydown', (e) => { if (e.key.length === 1) sfx.play('type'); });
  return sfx;
}
