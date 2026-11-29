// Dados e helpers puros do jukebox. Os áudios vêm dos vídeos oficiais do YouTube (nada é hospedado aqui).
export const TRACKS = [
  { title: 'Jealous', artist: 'Eyedress', yt: 'd0Jyvteqzrw', banner: 'img/banner-jealous.png' },
  { title: '1.0_8-whatsyourask.m4p', artist: 'Mac Quayle', yt: 'OaOiHVgP3Pw', banner: 'img/banner-whatsyourask.png' },
  { title: 'Runaway', artist: 'Kanye West', yt: 'cv1naUa3_3g', banner: 'img/banner-runaway.png' },
  { title: 'Summertime', artist: 'Mareux', yt: 'oBJt2SU39MI', banner: 'img/banner-summertime.png' },
];

export const nextIndex = (i, n) => (i + 1) % n;
export const prevIndex = (i, n) => (i - 1 + n) % n;

export function clampVolume(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 50;
  return Math.min(100, Math.max(0, Math.round(n)));
}

export function formatTime(sec) {
  const s = Number.isFinite(sec) && sec > 0 ? Math.floor(sec) : 0;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
