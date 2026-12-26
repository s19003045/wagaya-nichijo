// 夏日配樂：整首用 Web Audio 現場合成，沒有外部音檔；樂譜在 songs.js。
// 曲子會跟著畫面裡的時刻換樂器與環境聲：早上陶笛與鳥叫、白天木琴與蟬、傍晚吉他與暮蟬；夜裡換成一首很輕的搖籃曲與鈴蟲。
// 一首結束後安靜一大段時間，只剩環境聲與生活音效，才換下一首
import { CHORD, SONGS, DAYTIME, NIGHT, PAUSE } from './songs.js';
export const RATE = 32000; const PI2 = Math.PI * 2;
const midi = (s) => { const [, n, a, o] = s.match(/^([A-G])(#?)(\d)$/); return 12 * (+o + 1) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[n] + (a ? 1 : 0); };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
let seed = 7; export const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); }, pick = (l) => l[Math.floor(rnd() * l.length)];

const MOODS = {
  morning: { lead: 'flute', strum: 0.6, shaker: 0.5, bass: 0.8, pad: 0, level: 0.9 },
  day: { lead: 'marimba', strum: 1, shaker: 1, bass: 1, pad: 0, level: 1 },
  dusk: { lead: 'guitar', strum: 0, shaker: 0, bass: 0.8, pad: 0.7, level: 0.95 },
  night: { lead: 'felt', strum: 0, shaker: 0, bass: 0.4, pad: 0.75, level: 0.6 },
};
export const moodAt = (min) => (min < 300 || min >= 1140 ? 'night' : min < 600 ? 'morning' : min < 1020 ? 'day' : 'dusk');

// 敲擊與撥弦：把幾個會衰減的泛音加起來。part = [頻率倍數, 音量, 衰減速度]
const VOICE = {
  guitar: { dur: 1.9, soft: 0.002, parts: (f) => Array.from({ length: 11 }, (_, i) => { const n = i + 1; return [n * Math.sqrt(1 + 0.00012 * n * n), Math.sin(Math.PI * n * 0.23) / n ** 1.25, 1.5 + (f / 440) * 0.9 + n * 0.75]; }) },
  marimba: { dur: 1.1, soft: 0.002, parts: (f) => [[1, 1, 3 + f / 260], [3.93, 0.2, 13], [9.2, 0.045, 32]] },
  box: { dur: 2.6, soft: 0.001, parts: () => [[1, 1, 1.9], [2, 0.12, 3], [5.4, 0.07, 8]] },
  felt: { dur: 3.4, soft: 0.014, parts: (f) => [[1, 1, 1.05 + f / 1400], [2, 0.2, 2.1], [3, 0.045, 3.6]] },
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
  // 現在放哪一首、放到第幾小節；rest 是離下一首還有幾秒；solo 是沒有配樂時，鋼琴自己彈到第幾小節
  let key = '', at = 0, rest = 0, solo = 0, last = '', M = MOODS.day, mood0 = 'day', chime = 4, call = 1; const heard = [];
  const list = (mood) => (mood === 'night' ? NIGHT : DAYTIME), upNext = (mood) => { const l = list(mood); return l[(l.indexOf(last) + 1) % l.length]; };
  const stop = (mood, early) => { last = key; key = ''; rest = rnd(...PAUSE[mood]) * (early ? 0.6 : 1); solo = 0; };

  // 一直都在的環境聲：蟬、鳥、暮蟬、鈴蟲，還有隔一陣子被風吹響的風鈴（用的都是曲子裡有的音）。len 是這次排多長
  function air(t, len, mood, min, wet) {
    sun.gain.setTargetAtTime(wet ? 0 : mood === 'day' ? 0.05 : mood === 'morning' && min > 480 ? 0.018 : 0, t, 1.8); const soft = mood === 'night' ? 0.6 : 1;
    if ((chime -= len) <= 0) { chime = mood === 'night' ? rnd(18, 34) : rnd(9, 17); let s = t + rnd(0, 0.5) * len; for (let i = Math.round(rnd(2, 4)); i > 0; i--) { note('furin', pick([98, 100, 103]), to.furin, s, soft * rnd(0.45, 0.95)); s += rnd(0.12, 0.5); } }
    const cry = { morning: ['bird', 0.03], dusk: ['higurashi', 0.022], night: ['suzumushi', 0.011] }[mood];
    if (cry && !wet && (call -= len) <= 0) { call = mood === 'night' ? 3 : rnd(3, 8); hit(buffer(cry[0], NATURE[cry[0]]), to.air, t + rnd(0, 0.5) * len, cry[1] * rnd(0.6, 1) * (mood === 'night' ? 0.75 : 1), rnd(0.96, 1.04)); }
  }
  // 鋼琴：配樂在放就跟著同一首、同一小節；沒有配樂時自己彈
  function play(S, n, t, beat, when) {
    const { c, tune, plain } = S.bars[n % S.bars.length], cs = c.split(' ').map((k) => CHORD[k]), of = (e) => cs[cs.length > 1 && e >= S.beats ? 1 : 0];
    (S.beats === 3 ? [[2, 2], [2, 4], [4, 2], [4, 4]] : [[0, 1], [2, 2], [3, 3], [4, 1], [6, 2], [7, 3]]).forEach(([e, k]) => note('piano', of(e)[k], keys, when(e), 0.1 * rnd(0.8, 1))); note('piano', cs[0][0], keys, when(0), 0.12); if (cs[1]) note('piano', cs[1][0], keys, when(S.beats), 0.12);
    let e = 0; for (const part of (tune === '*' ? plain : tune).split(' ')) { const [q, l] = part.split(':'); if (q && q !== '-') note('piano', midi(q), keys, when(e), 0.24 * rnd(0.85, 1)); e += l * 2; }
  }
  // 收尾：最後一個和弦慢慢撥開，讓它自己散掉
  function close(S, t, beat) {
    const c = CHORD[S.end[0]]; c.forEach((m, i) => note('guitar', m, to.guitar, t + i * 0.07, 0.6 * M.level)); note('bass', c[0], to.bass, t, 0.8 * M.bass * M.level); lead(M.lead, midi(S.end[1]), t + 0.3, beat * 3, 0.7 * M.level, to.lead);
    if (M.pad) c.slice(1).forEach((m) => tone('triangle', hz(m), t, beat * 4, M.pad * M.level * 0.45, to.pad, { attack: 0.8, release: 2.4 }));
  }

  function bar(t, min, { music = true, piano = false, wet = false, rate = 1 } = {}) {
    const mood = moodAt(min);
    if (music && !key && !(piano && last)) { if (rest <= 0) { key = upNext(mood); at = 0; heard.push([key, +t.toFixed(1)]); if (heard.length > 40) heard.shift(); } }
    if (!music || !key) { // 沒有配樂的時候：只排環境聲，還有正在彈的鋼琴（有人在彈琴就先不放下一首）
      const S = SONGS[piano ? upNext(mood) : 'summer'], beat = 60 / (S.bpm[mood] ?? S.bpm.dusk ?? S.bpm.night), len = S.beats * beat; if (piano) play(S, solo++, t, beat, (e) => t + e * beat * 0.5 + rnd(-0.006, 0.006)); else solo = 0;
      if (music) { air(t, len, mood, min, wet); rest -= len; } return len;
    }
    const S = SONGS[key], B0 = S.bars[at];
    // 每一段的開頭才換樂器；天黑（或天亮）了就在這一句結束時收尾，隔一陣子換另一首。時間快轉時不急著換
    if (at === 0 || B0?.first || !S.bpm[mood0]) { if (S.bpm[mood]) { mood0 = mood; M = MOODS[mood]; } else if (!S.bpm[mood0]) { mood0 = Object.keys(S.bpm)[0]; M = MOODS[mood0]; } }
    const beat = 60 / S.bpm[mood0]; if (!B0 || (at && B0.i % 4 === 0 && !S.bpm[mood] && rate < 8)) { close(S, t, beat); air(t, 4 * beat, mood, min, wet); stop(mood, !!B0); return 4 * beat; }
    const { c: chords, tune, second } = B0, cs = chords.split(' ').map((c) => CHORD[c]), of = (e) => cs[cs.length > 1 && e >= S.beats ? 1 : 0], len = S.beats * beat;
    const when = (e) => t + (e + (e % 2 === 1 ? S.swing : 0)) * beat * 0.5 + rnd(-0.006, 0.006), v = (x) => x * M.level * rnd(0.86, 1.06), night = mood0 === 'night'; // e：第幾個八分音符，反拍稍微晚一點
    if (piano) play(S, at, t, beat, when); air(t, len, mood, min, wet);
    // 伴奏吉他、低音、長音、沙鈴
    for (const [e, k] of S.pluck) note('guitar', of(e)[k], to.guitar, when(e), v((e % 4 === 2 ? 0.8 : 0.62) * (night ? 0.7 : 1)));
    if (M.strum) for (const e of S.strum) of(e).slice(1).forEach((m, i) => note('guitar', m, to.guitar, when(e) + i * 0.013, v(S.beats === 3 ? 0.3 : 0.42) * M.strum));
    for (const e of S.bass) { const b = of(e)[0]; note('bass', e && cs.length < 2 ? (b + 7 > 52 ? b - 5 : b + 7) : b, to.bass, when(e), v(e ? 0.7 : 1) * M.bass); note('guitar', b + 12 > 60 ? b : b + 12, to.guitar, when(e), v(night ? 0.42 : 0.6)); }
    if (M.pad) cs.forEach((c, i) => { const l = len / cs.length; c.slice(1).forEach((m) => tone('triangle', hz(m) * (1 + rnd(-0.0015, 0.0015)), t + i * l, l, M.pad * M.level * 0.5, to.pad, { attack: Math.min(night ? 1.4 : 0.9, l * 0.4), release: night ? 1.2 : 0.7 })); });
    if (M.shaker && at >= 4) for (const e in S.beat) hit(buffer('noise', NATURE.noise), to.beat, when(+e), v(S.beat[e]) * M.shaker, S.beat[e] > 0.6 ? 0.8 : 1.15);
    // 旋律；重複的段落多一條低一點的和聲
    if (tune === '*') { let e = 0, k = 3; const top = S.scale.length - 1, full = S.beats * 2 - 1; while (e < full) { const l = pick([1, 1, 2, 2, 3]); k = Math.min(top, Math.max(0, k + pick([-2, -1, -1, 1, 1, 2]))); let m = S.scale[k]; if (e % 4 === 0) { const c = of(e).slice(1).flatMap((x) => [x, x + 12]); m = c.reduce((a, x) => (Math.abs(x - m) < Math.abs(a - m) ? x : a)); } if (rnd() < 0.82) lead(M.lead, m, when(e), l * beat * 0.5, v(0.75), to.lead); e += l; } } else {
      let e = 0; for (const part of tune ? tune.split(' ') : []) { const [n, l] = part.split(':'), long = +l; if (n !== '-') { const m = midi(n); lead(M.lead, m, when(e), long * beat, v(e % 4 ? 0.82 : 1), to.lead); if (second && long >= 1) { const low = of(e).slice(1).flatMap((x) => [x, x + 12]).filter((x) => m - x > 2 && m - x < 11).at(-1); if (low) lead(M.lead === 'guitar' ? 'box' : M.lead, low, when(e), long * beat, v(0.8), to.harmony); } } e += long * 2; }
    }
    at++; return len;
  }
  return { bar, master, keys, to, heard, begin: () => { rest = 0; }, pick: (k, n = 0) => { key = k; at = n; rest = 0; }, get now() { return { key, at, rest }; } };
}
