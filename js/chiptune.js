// Player chiptune sintetizado com WebAudio (sem arquivo de áudio). Só inicia após gesto do usuário.
const NOTES = [57, 60, 64, 69, 64, 60, 55, 59, 62, 67, 62, 59, 53, 57, 60, 65, 60, 57, 55, 59, 62, 67, 71, 67];
const midi = (n) => 440 * 2 ** ((n - 69) / 12);

export function createPlayer() {
  let ctx = null, timer = null, step = 0, playing = false;
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;

  function tick() {
    const o = ctx.createOscillator(), g = ctx.createGain(), now = ctx.currentTime;
    o.type = 'square';
    o.frequency.value = midi(NOTES[step % NOTES.length]);
    g.gain.setValueAtTime(0.04, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    o.connect(g).connect(ctx.destination);
    o.start(now); o.stop(now + 0.2);
    step++;
  }

  return {
    isPlaying: () => playing,
    async toggle() {
      if (playing) { clearInterval(timer); playing = false; return false; }
      if (!AC) return false;
      try {
        ctx ||= new AC();
        await ctx.resume();
      } catch { return false; }
      timer = setInterval(tick, 190);
      playing = true;
      return true;
    },
  };
}
