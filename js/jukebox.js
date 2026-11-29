import { TRACKS, nextIndex, prevIndex, clampVolume, formatTime } from './playlist.js';
import { safeGet, safeSet } from './core.js';

const $ = (id) => document.getElementById(id);

function loadYT() {
  return new Promise((resolve, reject) => {
    if (window.YT?.Player) return resolve();
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); resolve(); };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = reject;
    document.head.append(s);
  });
}

export function initJukebox(getT) {
  const root = $('jb');
  if (!root) return;
  let idx = 0, player = null, ticker = null, playing = false, loading = false;
  let vol = clampVolume(safeGet('pf-vol') ?? 70);

  const show = () => {
    const tr = TRACKS[idx];
    $('jb-banner').src = tr.banner;
    $('jb-title').textContent = tr.title;
    $('jb-artist').textContent = tr.artist;
    $('jb-err').hidden = true;
    document.querySelectorAll('#jb-list button').forEach((b, i) => b.classList.toggle('on', i === idx));
  };
  const setPlaying = (p) => { const changed = playing !== p; playing = p; if (changed) document.dispatchEvent(new CustomEvent('pf:music', { detail: { playing: p } })); root.classList.toggle('on', p); $('jb-play').textContent = getT()(p ? 'player.pause' : 'player.play'); };
  const tick = () => {
    if (!player?.getDuration) return;
    const d = player.getDuration(), c = player.getCurrentTime();
    $('jb-fill').style.width = d ? `${(c / d) * 100}%` : '0%';
    $('jb-time').textContent = `${formatTime(c)} / ${formatTime(d)}`;
  };
  function onError() {
    const e = $('jb-err');
    e.hidden = false;
    e.innerHTML = '';
    const a = document.createElement('a');
    a.href = `https://www.youtube.com/watch?v=${TRACKS[idx].yt}`;
    a.target = '_blank'; a.rel = 'noopener';
    a.textContent = getT()('player.err');
    e.append(a);
    setPlaying(false);
  }
  async function ensurePlayer() {
    if (player) return true;
    if (loading) return false;
    loading = true;
    try { await loadYT(); } catch { loading = false; onError(); return false; }
    return new Promise((resolve) => {
      player = new YT.Player('jb-yt', {
        width: '100%', height: '100%', videoId: TRACKS[idx].yt,
        playerVars: { playsinline: 1, rel: 0, modestbranding: 1, controls: 0, autoplay: 1 },
        events: {
          onReady: (e) => { e.target.setVolume(vol); loading = false; resolve(true); },
          onStateChange: (e) => {
            if (e.data === 1) setPlaying(true);
            else if (e.data === 2) setPlaying(false);
            else if (e.data === 0) go(nextIndex(idx, TRACKS.length));
          },
          onError,
        },
      });
      ticker ||= setInterval(tick, 500);
    });
  }
  async function go(i, autoplay = true) {
    idx = i; show(); $('jb-fill').style.width = '0%';
    if (!player) { if (autoplay) await ensurePlayer(); return; }
    player[autoplay ? 'loadVideoById' : 'cueVideoById'](TRACKS[idx].yt);
  }

  TRACKS.forEach((tr, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.title = `${tr.artist} — ${tr.title}`;
    b.innerHTML = `<img src="${tr.banner}" alt="${tr.title}" width="88" height="31">`;
    b.addEventListener('click', () => go(i));
    $('jb-list').append(b);
  });

  $('jb-play').addEventListener('click', async () => {
    if (!player) { await ensurePlayer(); return; }
    playing ? player.pauseVideo() : player.playVideo();
  });
  $('jb-next').addEventListener('click', () => go(nextIndex(idx, TRACKS.length)));
  $('jb-prev').addEventListener('click', () => go(prevIndex(idx, TRACKS.length)));
  const volEl = $('jb-vol');
  volEl.value = vol;
  volEl.addEventListener('input', () => {
    vol = clampVolume(volEl.value); safeSet('pf-vol', String(vol));
    player?.setVolume?.(vol); player?.unMute?.();
  });
  $('jb-bar').addEventListener('click', (e) => {
    if (!player?.getDuration) return;
    const r = e.currentTarget.getBoundingClientRect();
    player.seekTo(((e.clientX - r.left) / r.width) * player.getDuration(), true);
  });
  document.addEventListener('pf:lang', () => setPlaying(playing));
  show();
}
