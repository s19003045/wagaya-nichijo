// 跳舞時放的音樂：原創的電子舞曲，八小節循環，全部用程式合成。速度在 hobbies.js 的 TEMPO，舞步跟著同一個拍子
import { RATE, rnd } from './music.js';
import { TEMPO } from './hobbies.js';

const PI2 = Math.PI * 2, BEATS = 32, hz = (m) => 440 * 2 ** ((m - 69) / 12);
const CHORDS = [[45, 57, 60, 64, 67], [41, 57, 60, 65, 69], [43, 55, 59, 62, 67], [40, 55, 59, 64, 67], [45, 57, 60, 64, 69], [41, 57, 60, 65, 69], [38, 57, 62, 65, 69], [40, 56, 59, 64, 68]];
// 主旋律：[第幾拍, 音, 幾拍長]，前四小節一句、後四小節回應一句
const HOOK = [[0, 76, 0.5], [0.75, 76, 0.25], [1.5, 74, 0.5], [2.5, 72, 0.5], [3, 74, 0.75], [4, 72, 0.5], [4.75, 69, 0.25], [5.5, 72, 1], [8, 74, 0.5], [8.75, 74, 0.25], [9.5, 71, 0.5], [10.5, 67, 0.5], [11, 71, 0.75], [12.5, 74, 0.5], [13, 76, 0.5], [14, 79, 1.25], [16, 81, 0.5], [16.75, 79, 0.25], [17.5, 76, 0.5], [18.5, 74, 0.5], [19, 76, 0.75], [20, 72, 0.5], [20.75, 74, 0.25], [21.5, 76, 1], [24, 77, 0.5], [24.75, 76, 0.25], [25.5, 74, 0.5], [26.5, 69, 0.5], [27, 74, 0.75], [28.5, 71, 0.5], [29, 74, 0.5], [30, 76, 1.5]];

export function danceTrack() {
  const beat = 60 / TEMPO, n = Math.round(BEATS * beat * RATE), out = new Float32Array(n);
  // 從第 b 拍開始加一段聲音；超過結尾的部分接到開頭，循環時才沒有接縫
  const add = (b, dur, fn) => { const i0 = Math.round(b * beat * RATE), m = Math.round(dur * RATE); for (let i = 0; i < m; i++) out[(i0 + i) % n] += fn(i / RATE, i / m); };
  const saw = (f) => { let p = rnd(); return () => { p = (p + f / RATE) % 1; return 2 * p - 1; }; }, soft = (k) => { let y = 0; return (x) => (y += (x - y) * k); };
  for (let b = 0; b < BEATS; b++) {
    { let p = 0; add(b, 0.3, (t) => { p += (PI2 * (48 + 120 * Math.exp(-t * 32))) / RATE; return Math.sin(p) * Math.exp(-t * 11) * 0.62; }); }
    if (b % 2) { const l = soft(0.55); add(b, 0.17, (t) => { const x = rnd(-1, 1); return (x - l(x)) * Math.exp(-t * 24) * (t < 0.022 ? 0.6 + 0.4 * Math.sin(t * 900) : 1) * 0.5; }); }
    for (const h of [0.5, ...(b % 4 === 3 ? [0.25, 0.75] : [])]) { let old = 0; add(b + h, 0.05, (t) => { const x = rnd(-1, 1), y = x - old; old = x; return y * Math.exp(-t * 85) * 0.13; }); }
  }
  CHORDS.forEach(([low, ...c], i) => {
    for (const [e, up] of [[0, 0], [0.75, 0], [1.5, 12], [2.5, 0], [3, 0], [3.5, 7]]) { const o = saw(hz(low + up)), l = soft(0.09), l2 = soft(0.12); add(i * 4 + e, 0.24, (t) => l2(l(o())) * Math.min(1, t * 300) * Math.exp(-t * 6) * 0.52); }
    for (const e of [0.5, 1.5, 2.5, 3.5]) { const os = c.map((m) => saw(hz(m))), l = soft(0.2); add(i * 4 + e, 0.2, (t) => l(os.reduce((s, o) => s + o(), 0)) * Math.min(1, t * 200) * Math.exp(-t * 13) * 0.085); }
  });
  for (const [b, m, len] of HOOK) { const f = hz(m), d = len * beat; add(b, d + 0.12, (t) => { const v = f * (1 + 0.004 * Math.sin(t * 34) * Math.min(1, t * 3)), e = Math.min(1, t * 90) * (t > d ? Math.max(0, 1 - (t - d) / 0.12) : 1) * (0.55 + 0.45 * Math.exp(-t * 7)); return (Math.sin(PI2 * v * t) + 0.32 * Math.sin(PI2 * 2 * v * t) + 0.16 * Math.sin(PI2 * 3 * v * t)) * e * 0.17; }); }
  let top = 0; for (const x of out) top = Math.max(top, Math.abs(x)); return out.map((x) => Math.tanh((x / top) * 1.7) * 0.9);
}
