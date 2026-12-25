// 夏日配樂：整首用 Web Audio 現場合成，沒有外部音檔。旋律是原創的，用四七拔五聲音階（Sol La Si Re Mi）為主。
// 同一首曲子會跟著畫面裡的時刻換樂器與環境聲：早上陶笛與鳥叫、白天木琴與蟬、傍晚吉他與暮蟬、夜裡音樂盒與鈴蟲。
export const RATE = 32000; const PI2 = Math.PI * 2;
const midi = (s) => { const [, n, a, o] = s.match(/^([A-G])(#?)(\d)$/); return 12 * (+o + 1) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[n] + (a ? 1 : 0); };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
let seed = 7; export const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); }, pick = (l) => l[Math.floor(rnd() * l.length)];

// 和弦：[低音, 由低到高四個音]
const CHORD = { G: [43, 59, 62, 67, 71], Em: [40, 59, 62, 64, 67], C: [48, 55, 59, 64, 67], D: [50, 57, 62, 66, 69], D7: [50, 57, 60, 66, 69], Am: [45, 55, 60, 64, 67], Bm: [47, 57, 62, 66, 69] };
const SCALE = [67, 69, 71, 74, 76, 79, 81]; // 即興時用的音
// 每小節：[和弦（一個或兩個）, 旋律]。旋律寫成「音:拍數」，- 是休止
const A = [
  ['G', 'D5:1 E5:.5 D5:.5 B4:1 -:1'], ['Em', 'G4:.5 A4:.5 B4:1.5 A4:.5 -:1'], ['C', 'E5:1 D5:.5 E5:.5 G5:1 E5:1'], ['D', 'D5:2.5 -:.5 B4:.5 A4:.5'],
  ['G', 'B4:1 D5:.5 B4:.5 A4:.5 G4:.5 -:1'], ['Em', 'E4:.5 G4:.5 A4:.5 B4:1.5 -:1'], ['Am D7', 'C5:1 B4:.5 A4:.5 A4:.5 B4:.5 D5:1'], ['G', 'G4:3 -:1'],
];
const A2 = [...A.slice(0, 4), ['G', 'B4:.5 D5:.5 G5:1 E5:.5 D5:.5 -:1'], ['Em', 'E5:1 D5:.5 B4:1.5 -:1'], ['Am D7', 'A4:.5 B4:.5 C5:1 B4:.5 A4:.5 F#4:1'], ['G', 'G4:2.5 -:.5 D5:.5 E5:.5']];
const BRIDGE = [
  ['C', 'G5:1.5 E5:.5 G5:1 A5:1'], ['D', 'F#5:1.5 D5:.5 A4:1 D5:1'], ['Bm', 'D5:1 F#5:.5 E5:.5 D5:1 B4:1'], ['Em', 'B4:.5 D5:.5 E5:2 -:1'],
  ['Am', 'C5:1 E5:.5 D5:.5 C5:.5 B4:.5 A4:1'], ['D7', 'F#4:.5 A4:.5 C5:1 B4:.5 A4:.5 D5:1'], ['G', 'B4:3 -:1'], ['G D7', '-:4'],
];
const REST = [['G', ''], ['Em', ''], ['C', ''], ['D7', '']], SOLO = A.map(([c]) => [c, '*']);
const SONG = [...REST, ...A, ...A2, ...BRIDGE, ...A, ...REST, ...SOLO, ...BRIDGE, ...A2];

const MOODS = {
  morning: { bpm: 84, lead: 'flute', up: 0, strum: 0.6, shaker: 0.5, bass: 0.8, pad: 0, level: 0.9 },
  day: { bpm: 92, lead: 'marimba', up: 0, strum: 1, shaker: 1, bass: 1, pad: 0, level: 1 },
  dusk: { bpm: 78, lead: 'guitar', up: 0, strum: 0, shaker: 0, bass: 0.8, pad: 0.7, level: 0.95 },
  night: { bpm: 64, lead: 'box', up: 12, strum: 0, shaker: 0, bass: 0.45, pad: 1, level: 0.75 },
};
export const moodAt = (min) => (min < 300 || min >= 1140 ? 'night' : min < 600 ? 'morning' : min < 1020 ? 'day' : 'dusk');

// 敲擊與撥弦：把幾個會衰減的泛音加起來。part = [頻率倍數, 音量, 衰減速度]
const VOICE = {
  guitar: { dur: 1.9, soft: 0.002, parts: (f) => Array.from({ length: 11 }, (_, i) => { const n = i + 1; return [n * Math.sqrt(1 + 0.00012 * n * n), Math.sin(Math.PI * n * 0.23) / n ** 1.25, 1.5 + (f / 440) * 0.9 + n * 0.75]; }) },
  marimba: { dur: 1.1, soft: 0.002, parts: (f) => [[1, 1, 3 + f / 260], [3.93, 0.2, 13], [9.2, 0.045, 32]] },
  box: { dur: 2.6, soft: 0.001, parts: () => [[1, 1, 1.9], [2, 0.12, 3], [5.4, 0.07, 8]] },
  piano: { dur: 2.4, soft: 0.002, parts: (f) => Array.from({ length: 8 }, (_, i) => { const n = i + 1; return [n * Math.sqrt(1 + 0.0003 * n * n), 1 / n ** 1.55, 1.3 + f / 700 + n * 0.55]; }) },
  bass: { dur: 1.7, soft: 0.006, parts: () => [[1, 1, 1.9], [2, 0.34, 3.2], [3, 0.1, 5]] },
  furin: { dur: 3, soft: 0.001, parts: () => [[1, 1, 1.7], [2.32, 0.4, 2.7], [4.1, 0.14, 5]] },
};
function strike({ dur, soft, parts }, f) {
  const n = Math.floor(dur * RATE), out = new Float32Array(n);
  for (const [k, a, d] of parts(f)) { const w = (PI2 * f * k) / RATE; if (w > 2.6) continue; const c = 2 * Math.cos(w), g = Math.exp(-d / RATE); let y1 = 0, y2 = -Math.sin(w), e = a; for (let i = 0; i < n; i++) { out[i] += y1 * e; const y = c * y1 - y2; y2 = y1; y1 = y; e *= g; } }
  const tail = Math.floor(0.08 * RATE), head = Math.max(1, Math.floor(soft * RATE)); for (let i = 0; i < head; i++) out[i] *= i / head; for (let i = 0; i < tail; i++) out[n - 1 - i] *= i / tail;
  return out;
}
export const paint = (dur, fn) => { const n = Math.floor(dur * RATE), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = fn(i / RATE, dur); return o; };
export const bump = (t, a, b, r) => (t < a || t > b ? 0 : Math.min(1, (t - a) / r, (b - t) / r));
// 環境聲，都放得很小聲
const NATURE = {
  cicada: () => paint(8, (t, d) => { const c = t % 2, s = 0.35 + 0.65 * Math.max(bump(c, 0, 0.7, 0.2), bump(c, 0.78, 1.0, 0.07), bump(c, 1.06, 1.28, 0.07), bump(c, 1.34, 2, 0.18)); return (rnd() * 2 - 1) * (0.55 + 0.45 * Math.sin(PI2 * 46 * t)) * s * bump(t, 0, d, 0.5); }),
  higurashi: () => { let p = 0; return paint(3.2, (t, d) => { p += (PI2 * (3950 - 420 * (t / d))) / RATE; return Math.sin(p) * Math.max(0, Math.sin(PI2 * 4.6 * t)) ** 1.6 * bump(t, 0, d, 0.5) * (1 - 0.6 * (t / d)); }); },
  suzumushi: () => paint(1.7, (t, d) => Math.sin(PI2 * 4150 * t) * (0.5 + 0.5 * Math.sin(PI2 * 27 * t)) * bump(t, 0, d, 0.55)),
  bird: () => { let p = 0; return paint(0.75, (t) => { const c = t % 0.25, on = bump(c, 0.01, 0.13, 0.03); p += (PI2 * (3300 - 900 * (c / 0.13) + 500 * Math.floor(t / 0.25))) / RATE; return Math.sin(p) * on; }); },
  noise: () => paint(0.09, (t) => (rnd() * 2 - 1) * Math.exp(-t * 60) * Math.min(1, t / 0.006)),
};

// 樂團：接到 ctx 上，bar(t, 時刻, …) 排好一小節並回傳它的長度。正式播放與離線檢查用同一套。
// 有人在彈鋼琴時（piano），鋼琴會照同一首曲子彈，所以跟配樂合得起來；關掉配樂也聽得到
export function band(ctx, out = ctx.destination) {
  const master = ctx.createGain(), mix = ctx.createGain(), wet = ctx.createGain(), room = ctx.createConvolver(), squash = ctx.createDynamicsCompressor();
  squash.threshold.value = -18; squash.knee.value = 14; squash.ratio.value = 3; squash.attack.value = 0.008; squash.release.value = 0.22;
  { const n = Math.floor(ctx.sampleRate * 1.9), ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { y += ((rnd() * 2 - 1) - y) * 0.32; d[i] = y * Math.exp((-3.6 * i) / n * 1.9); } } room.buffer = ir; }
  mix.connect(squash); wet.connect(room); room.connect(squash); wet.gain.value = 0.5; squash.connect(master); master.connect(out);
  const strip = (gain, pan, send) => { const g = ctx.createGain(), p = ctx.createStereoPanner(), s = ctx.createGain(); g.gain.value = gain; p.pan.value = pan; s.gain.value = send; g.connect(p); p.connect(mix); p.connect(s); s.connect(wet); return g; };
  const to = { guitar: strip(0.17, -0.22, 0.25), lead: strip(0.4, 0.1, 0.35), harmony: strip(0.26, 0.35, 0.4), bass: strip(0.21, 0, 0.05), pad: strip(0.05, 0, 0.6), furin: strip(0.09, 0.45, 0.7), beat: strip(0.16, 0.2, 0.1), air: strip(2.8, 0, 0.12) };
  const store = new Map(), buffer = (key, make) => { let b = store.get(key); if (!b) { const d = make(); b = ctx.createBuffer(1, d.length, RATE); b.copyToChannel(d, 0); store.set(key, b); } return b; };
  const hit = (b, out, t, gain, rate = 1) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g); g.connect(out); s.start(Math.max(0, t)); return s; };
  const note = (voice, m, out, t, gain) => hit(buffer(voice + m, () => strike(VOICE[voice], hz(m))), out, t, gain);
  const tone = (type, f, t, len, gain, out, { attack = 0.05, release = 0.12, vibrato = 0 } = {}) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.setValueAtTime(gain, Math.max(t + attack, t + len - release)); g.gain.linearRampToValueAtTime(0, t + len + release * 0.5); o.connect(g); g.connect(out);
    if (vibrato && len > 0.5) { const v = ctx.createOscillator(), d = ctx.createGain(); v.frequency.value = 5.2; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(f * vibrato, t + Math.min(len, 0.7)); v.connect(d); d.connect(o.frequency); v.start(t); v.stop(t + len + release); }
    o.start(t); o.stop(t + len + release);
  };
  const lead = (kind, m, t, len, gain, out) => (kind === 'flute' ? (tone('sine', hz(m), t, len * 0.94, gain * 0.62, out, { vibrato: 0.006 }), tone('triangle', hz(m), t, len * 0.94, gain * 0.13, out, { attack: 0.07 })) : note(kind, m, out, t, gain * (kind === 'guitar' ? 1.25 : 1)));
  // 蟬聲一直循環，音量跟著時段漸變
  const cicada = ctx.createBufferSource(), hiss = ctx.createBiquadFilter(), sun = ctx.createGain(); cicada.buffer = buffer('cicada', NATURE.cicada); cicada.loop = true; hiss.type = 'bandpass'; hiss.frequency.value = 4300; hiss.Q.value = 5; sun.gain.value = 0; cicada.connect(hiss); hiss.connect(sun); sun.connect(to.air); cicada.start();
  const keys = ctx.createGain(); keys.gain.value = 0; keys.connect(out); { const s = ctx.createGain(); s.gain.value = 0.25; keys.connect(s); const r = ctx.createConvolver(); r.buffer = room.buffer; s.connect(r); r.connect(out); }
  let at = 0, chime = 2, call = 1, spot = 3;

  function bar(t, min, { music = true, piano = false } = {}) {
    const mood = moodAt(min), M = MOODS[mood], beat = 60 / M.bpm, [chords, tune] = SONG[at % SONG.length], cs = chords.split(' ').map((c) => CHORD[c]), of = (e) => cs[cs.length > 1 && e >= 4 ? 1 : 0];
    const when = (e) => t + (e + (e % 2 === 1 ? 0.12 : 0)) * beat * 0.5 + rnd(-0.006, 0.006), v = (x) => x * M.level * rnd(0.86, 1.06); // e：第幾個八分音符，反拍稍微晚一點
    if (piano) {
      [[0, 1], [2, 2], [3, 3], [4, 1], [6, 2], [7, 3]].forEach(([e, k]) => note('piano', of(e)[k], keys, when(e), 0.1 * rnd(0.8, 1))); note('piano', cs[0][0], keys, when(0), 0.12); if (cs[1]) note('piano', cs[1][0], keys, when(4), 0.12);
      let e = 0; for (const part of (tune && tune !== '*' ? tune : A[at % 8][1]).split(' ')) { const [n, l] = part.split(':'); if (n !== '-') note('piano', midi(n), keys, when(e), 0.24 * rnd(0.85, 1)); e += l * 2; }
    }
    if (!music) { at++; return 4 * beat; }
    sun.gain.setTargetAtTime(mood === 'day' ? 0.05 : mood === 'morning' && min > 480 ? 0.018 : 0, t, 1.8);
    // 伴奏吉他
    const PLUCK = mood === 'night' ? [[1, 1], [2, 2], [3, 3], [4, 4], [5, 3], [6, 2]] : [[1, 2], [2, 3], [3, 1], [4, 3], [5, 4], [6, 2], [7, 3]];
    for (const [e, k] of PLUCK) note('guitar', of(e)[k], to.guitar, when(e), v(e % 4 === 2 ? 0.8 : 0.62));
    if (M.strum) for (const e of [2, 6]) of(e).slice(1).forEach((m, i) => note('guitar', m, to.guitar, when(e) + i * 0.013, v(0.42) * M.strum));
    for (const e of mood === 'night' ? [0] : [0, 4]) { const b = of(e)[0]; note('bass', e && cs.length < 2 ? (b + 7 > 52 ? b - 5 : b + 7) : b, to.bass, when(e), v(e ? 0.7 : 1) * M.bass); note('guitar', b + 12 > 60 ? b : b + 12, to.guitar, when(e), v(0.6)); }
    if (M.pad) cs.forEach((c, i) => { const len = (4 / cs.length) * beat; c.slice(1).forEach((m) => tone('triangle', hz(m) * (1 + rnd(-0.0015, 0.0015)), t + i * len, len, M.pad * M.level * 0.5, to.pad, { attack: Math.min(0.9, len * 0.4), release: 0.7 })); });
    if (M.shaker && at % SONG.length >= 4) for (let e = 0; e < 8; e++) hit(buffer('noise', NATURE.noise), to.beat, when(e), v(e % 4 === 2 ? 0.9 : e % 2 ? 0.34 : 0.5) * M.shaker, e % 4 === 2 ? 0.8 : 1.15);
    // 旋律；第二段多一條低一點的和聲
    if (tune === '*') { let e = 0, k = 3; while (e < 7) { const l = pick([1, 1, 2, 2, 3]); k = Math.min(6, Math.max(0, k + pick([-2, -1, -1, 1, 1, 2]))); let m = SCALE[k]; if (e % 4 === 0) { const c = of(e).slice(1).flatMap((x) => [x, x + 12]); m = c.reduce((a, x) => (Math.abs(x - m) < Math.abs(a - m) ? x : a)); } if (rnd() < 0.82) lead(M.lead, m + M.up, when(e), l * beat * 0.5, v(0.75), to.lead); e += l; } } else {
      let e = 0; for (const part of tune ? tune.split(' ') : []) { const [n, l] = part.split(':'), long = +l; if (n !== '-') { const m = midi(n), second = Math.floor((at % SONG.length - 4) / 8) % 2 === 1; lead(M.lead, m + M.up, when(e), long * beat, v(e % 4 ? 0.82 : 1), to.lead); if (second && long >= 1) { const low = of(e).slice(1).flatMap((x) => [x, x + 12]).filter((x) => m - x > 2 && m - x < 11).at(-1); if (low) lead(mood === 'day' ? 'marimba' : M.lead === 'flute' ? 'flute' : 'box', low + M.up, when(e), long * beat, v(0.8), to.harmony); } } e += long * 2; }
    }
    // 風鈴：隔幾小節被風吹響一下，都用曲子裡有的音
    if (--chime <= 0) { chime = Math.round(rnd(3, 6)); let s = t + rnd(0, 1.5) * beat; for (let i = Math.round(rnd(2, 4)); i > 0; i--) { note('furin', pick([98, 100, 103]), to.furin, s, v(rnd(0.5, 1))); s += rnd(0.12, 0.5); } }
    const cry = { morning: ['bird', 0.03], dusk: ['higurashi', 0.022], night: ['suzumushi', 0.011] }[mood];
    if (cry && --call <= 0) { call = mood === 'night' ? 1 : Math.round(rnd(1, 3)); hit(buffer(cry[0], NATURE[cry[0]]), to.air, t + rnd(0, 2) * beat, cry[1] * rnd(0.6, 1), rnd(0.96, 1.04)); }
    at++; return 4 * beat;
  }
  return { bar, master, keys, to, bars: SONG.length };
}
