// 生活音效：照每個人正在做的事發聲（炒菜、切菜、沖澡、吹頭髮、打呼、滾下床…），離鏡頭越近越清楚。
// 全部用程式合成，沒有外部音檔。鋼琴聲在 music.js，因為要跟配樂合拍。
import * as THREE from 'three';
import { RATE, rnd, paint, bump } from './music.js';
import { danceTrack } from './dance.js';
import { TEMPO } from './hobbies.js';
import { SNAP_AT } from './sports.js';
import { COURT, inPond, onBridge } from './grounds.js';

const PI2 = Math.PI * 2, white = () => rnd() * 2 - 1;
// 一階濾波：low 留低頻、high 留高頻
const low = (hz) => { let y = 0; const k = 1 - Math.exp((-PI2 * hz) / RATE); return (x) => (y += (x - y) * k); }, high = (hz) => { const l = low(hz); return (x) => x - l(x); };
const osc = () => { let p = 0; return (f) => Math.sin((p += (PI2 * f) / RATE)); };
// 頭尾交疊，循環起來才沒有接縫
const loop = (dur, fn) => { const f = 0.3, a = paint(dur + f, fn), n = Math.floor(dur * RATE), m = a.length - n; for (let i = 0; i < m; i++) { const k = i / m; a[i] = a[i] * Math.sqrt(k) + a[n + i] * Math.sqrt(1 - k); } return a.slice(0, n); };
// 水珠：許多很短、音高往上滑的小泡泡
const drops = (dur, per, f0, f1, noise, cut) => { const n = Math.floor(per * dur), list = Array.from({ length: n }, () => [rnd(0, dur), rnd(f0, f1), rnd(0.02, 0.06), rnd(0.3, 1)]), l = low(cut), h = high(500), a = paint(dur, () => h(l(white())) * noise); for (const [t0, f, len, g] of list) { let p = 0; const i0 = Math.floor(t0 * RATE), m = Math.floor(len * RATE); for (let i = 0; i < m && i0 + i < a.length; i++) { const q = i / m; p += (PI2 * f * (1 + q * 0.5)) / RATE; a[i0 + i] += Math.sin(p) * Math.sin(Math.PI * q) * g * 0.28; } } return a; };

// 持續的聲音：[產生方式, 音量]
const LOOP = {
  shower: [() => { const l = low(5200), h = high(700); return loop(3, () => h(l(white()))); }, 0.16],
  tap: [() => drops(3, 26, 500, 1500, 0.55, 3200), 0.15],
  trickle: [() => drops(3, 22, 600, 1900, 0.12, 2600), 0.2],
  sizzle: [() => { const h = high(2600), l = low(7500); let c = 0; return loop(3, () => { if (rnd() < 0.0022) c = rnd(0.5, 1.6); c *= 0.994; return h(l(white())) * (0.32 + c); }); }, 0.12],
  dryer: [() => { const l = low(1900), a = osc(), b = osc(); return loop(2, () => l(white()) * 0.9 + a(118) * 0.12 + b(792) * 0.035); }, 0.13],
  washer: [() => { const l = low(240), a = osc(); return loop(3, (t) => (l(white()) * 2.6 + a(98) * 0.25) * (0.55 + 0.45 * Math.sin(PI2 * t * (4 / 3)))); }, 0.2],
  vacuum: [() => { const l = low(1500), a = osc(), b = osc(); return loop(2, () => l(white()) * 0.55 + a(212) * 0.12 + b(424) * 0.06); }, 0.11],
  oven: [() => { const a = osc(), b = osc(), l = low(500); return loop(2, () => a(120) * 0.4 + b(240) * 0.16 + l(white()) * 0.5); }, 0.09],
  // 雨打在屋頂和葉子上、颱風的風聲；bubble 是小海做實驗冒泡泡，bike 是腳踏車輪子轉動的滴答聲
  rain: [() => drops(4, 60, 700, 2300, 0.5, 3600), 0.17],
  wind: [() => { const l = low(420), l2 = low(700), h = high(90); return loop(6, (t) => h(l2(l(white()))) * 3 * (0.45 + 0.35 * Math.sin(PI2 * t / 6) + 0.2 * Math.sin(PI2 * t / 2 + 1))); }, 0.3],
  bubble: [() => drops(3, 16, 260, 760, 0.02, 1200), 0.16],
  bike: [() => { const h = high(2600), l = low(900); return loop(2, (t) => { const c = (t * 14) % 1; return h(white()) * Math.exp(-c * 26) * 0.5 + l(white()) * 0.22; }); }, 0.09],
  dance: [danceTrack, 0.3],
  wheel: [() => { const l = low(2400), h = high(500), a = osc(); return loop(2, (t) => { const c = (t * 7) % 1; return h(l(white())) * Math.exp(-c * 11) * 0.8 + a(1250 + 90 * Math.sin(PI2 * t * 3.5)) * 0.03 * bump(c, 0.3, 0.8, 0.15); }); }, 0.1],
};
// 一下一下的聲音：[產生方式, 音量]
const HIT = {
  tok: [() => { const a = osc(), b = osc(); return paint(0.09, (t) => (a(860) * 0.8 + b(1390) * 0.3) * Math.exp(-t * 70) * Math.min(1, t / 0.001)); }, 0.11],
  chop: [() => { const a = osc(), l = low(3000); return paint(0.1, (t) => (a(330) * 0.7 + l(white()) * 0.7) * Math.exp(-t * 60) * Math.min(1, t / 0.001)); }, 0.3],
  key: [() => { const h = high(1500), a = osc(); return paint(0.035, (t) => (h(white()) * 0.7 + a(420) * 0.35) * Math.exp(-t * 150) * Math.min(1, t / 0.001)); }, 0.13],
  pen: [() => { const h = high(2200), l = low(6000), w = rnd(18, 26); return paint(0.16, (t, d) => h(l(white())) * Math.sin((Math.PI * t) / d) * (0.7 + 0.3 * Math.sin(PI2 * w * t))); }, 0.14],
  page: [() => { const l = low(4200), h = high(900); return paint(0.42, (t, d) => h(l(white())) * (bump(t, 0, 0.2, 0.09) * 0.6 + bump(t, 0.17, d, 0.1))); }, 0.17],
  clink: [() => { const a = osc(), b = osc(), c = osc(); return paint(0.3, (t) => (a(2150) + b(3480) * 0.6 + c(5230) * 0.25) * 0.5 * Math.exp(-t * 26) * Math.min(1, t / 0.001)); }, 0.13],
  whisk: [() => { const h = high(1800); return paint(0.11, (t, d) => h(white()) * Math.sin((Math.PI * t) / d) ** 2); }, 0.09],
  // 布料：兩下慢慢拂過的悶悶窸窣，加一點布團落下的低音；濾掉尖的高頻，才不會變成「刷」
  cloth: [() => { const l1 = low(850), l2 = low(1000), h = high(170), body = low(210), w = low(9); return paint(0.75, (t) => { const x = white(), rub = Math.max(0, 0.6 + w(white()) * 14); return h(l2(l1(x))) * (bump(t, 0, 0.42, 0.18) + bump(t, 0.3, 0.75, 0.2) * 0.7) * rub * 2.2 + body(x) * bump(t, 0.1, 0.5, 0.16) * 0.9; }); }, 0.17],
  snore: [() => { const l = low(620), h = high(90), l2 = low(1300); return paint(2.7, (t) => h(l(white())) * bump(t, 0, 1.15, 0.35) * (0.45 + 0.55 * Math.max(0, Math.sin(PI2 * 27 * t))) * 2.4 + l2(white()) * bump(t, 1.5, 2.6, 0.4) * 0.32); }, 0.26],
  step: [() => { const a = osc(), l = low(900); return paint(0.12, (t) => (a(95 - 200 * t) * 0.8 + l(white()) * 0.8) * Math.exp(-t * 42) * Math.min(1, t / 0.004)); }, 0.17],
  thump: [() => { const a = osc(), l = low(420); return paint(0.55, (t) => (a(92 * Math.exp(-t * 3)) + l(white()) * 1.4 * Math.exp(-t * 18)) * Math.exp(-t * 9) * Math.min(1, t / 0.003)); }, 0.42],
  open: [() => { const l = low(1500), a = osc(); return paint(0.4, (t) => l(white()) * bump(t, 0.05, 0.38, 0.12) * 0.4 + a(640) * Math.exp(-t * 90) * 0.6 * Math.min(1, t / 0.001)); }, 0.2],
  close: [() => { const a = osc(), b = osc(), l = low(700); return paint(0.3, (t) => (a(118) * 0.9 + l(white()) * 0.9) * Math.exp(-t * 26) * Math.min(1, t / 0.002) + (t > 0.05 ? b(720) * Math.exp(-(t - 0.05) * 100) * 0.3 : 0)); }, 0.24],
  drawer: [() => { const l = low(1100), h = high(120); return paint(0.5, (t) => h(l(white())) * bump(t, 0, 0.42, 0.14) * 0.8 + (t > 0.4 ? l(white()) * Math.exp(-(t - 0.4) * 60) * 1.2 : 0)); }, 0.24],
  curtain: [() => { const h = high(1600), l = low(6500); return paint(1.1, (t, d) => h(l(white())) * bump(t, 0, d, 0.25) * (0.45 + 0.55 * Math.exp(-((t * 13) % 1) * 5))); }, 0.18],
  ding: [() => { const a = osc(), b = osc(); return paint(1.3, (t) => (a(1568) + b(3136) * 0.25) * Math.exp(-t * 4) * Math.min(1, t / 0.002) * 0.7); }, 0.17],
  flush: [() => { const l = low(1500), h = high(160); return paint(2.8, (t, d) => h(l(white())) * bump(t, 0, d, 0.25) * Math.exp(-t * 0.9) * (0.8 + 0.2 * Math.sin(PI2 * 5.5 * t)) * 1.3); }, 0.2],
  poof: [() => { const l = low(1300); return paint(0.45, (t) => l(white()) * Math.exp(-t * 11) * Math.min(1, t / 0.02) * 1.5); }, 0.2],
  // 羽球拍打到球、按快門、水花、轉螺絲
  smash: [() => { const a = osc(), h = high(1200); return paint(0.13, (t) => (a(620 - 1500 * t) * 0.8 + h(white()) * 0.55) * Math.exp(-t * 48) * Math.min(1, t / 0.001)); }, 0.24],
  shutter: [() => { const h = high(1700), a = osc(); return paint(0.16, (t) => { const k = t < 0.075 ? t : t - 0.075; return (h(white()) * 0.7 + a(980) * 0.3) * Math.exp(-k * 95) * Math.min(1, k / 0.001); }); }, 0.24],
  splash: [() => { const l = low(2600), h = high(420), a = osc(); return paint(0.36, (t, d) => h(l(white())) * bump(t, 0, d, 0.05) * Math.exp(-t * 9) * 1.4 + a(420 + 900 * t) * Math.exp(-t * 16) * 0.3); }, 0.2],
  ratchet: [() => { const h = high(1800); return paint(0.32, (t) => { const c = (t * 26) % 1; return h(white()) * Math.exp(-c * 16) * Math.sin(Math.PI * t / 0.32); }); }, 0.12],
  // 單槓吱嘎一聲、拔軟木塞、開啤酒
  creak: [() => { const a = osc(), l = low(1500); return paint(0.3, (t, d) => (l((a(205 + 60 * Math.sin(t * 21)) > 0.55 ? 1 : 0) - 0.3) * 0.8) * bump(t, 0, d, 0.1)); }, 0.1],
  cork: [() => { const a = osc(), l = low(2400); return paint(0.22, (t) => (a(410 + 260 * Math.exp(-t * 60)) * 0.9 + l(white()) * 0.5) * Math.exp(-t * 34) * Math.min(1, t / 0.0015)); }, 0.26],
  fizz: [() => { const h = high(3200), l = low(8200), k = osc(); return paint(1.2, (t) => h(l(white())) * (Math.exp(-t * 13) * 1.5 + 0.16 * Math.exp(-t * 2.2)) * Math.min(1, t / 0.004) + k(900) * Math.exp(-t * 120) * 0.4); }, 0.13],
  hello: [() => { const a = osc(); return paint(0.42, (t) => a(t < 0.16 ? 784 : 1175) * bump(t < 0.16 ? t : t - 0.16, 0, t < 0.16 ? 0.15 : 0.26, 0.03) * 0.6); }, 0.11],
};
// 姿勢 → 聲音。loop 是持續的；beat = [聲音, 最短間隔, 最長間隔]；burst 是連著幾下再停一下
const SOUND = {
  brush: { loop: 'tap', k: 0.55 }, dishes: { loop: 'tap', beat: ['clink', 0.9, 2.4] }, water: { loop: 'trickle' }, pour: { loop: 'trickle', k: 0.7 }, stir: { loop: 'sizzle', beat: ['clink', 1.2, 3] }, dry: { loop: 'dryer' }, washer: { loop: 'washer' }, thaw: { loop: 'oven', end: 'ding' },
  chop: { beat: ['chop', 0.2, 0.26], burst: [4, 7, 0.7, 1.3] }, whisk: { beat: ['whisk', 0.17, 0.2], burst: [8, 14, 0.5, 1] }, eat: { beat: ['clink', 0.9, 2.8] }, standEat: { beat: ['clink', 1.4, 3.6] }, eatWrite: { beat: ['clink', 2, 5] }, putdown: { end: 'clink' }, read: { beat: ['page', 7, 15] }, prone: { beat: ['page', 6, 13] },
  write: { beat: ['pen', 0.18, 0.34], burst: [4, 10, 0.8, 2.6] }, craft: { beat: ['pen', 0.5, 1.4] }, type: { beat: ['key', 0.07, 0.17], burst: [5, 18, 0.4, 1.8] }, sitType: { beat: ['key', 0.09, 0.22], burst: [4, 12, 0.5, 2] }, laptop: { beat: ['key', 0.08, 0.2], burst: [4, 14, 0.5, 2.2] },
  build: { beat: ['key', 0.09, 0.22], burst: [4, 12, 0.5, 2] }, shove: { beat: ['step', 0.36, 0.6] },
  bagging: { beat: ['cloth', 1.8, 3.4] }, hang: { beat: ['cloth', 2.2, 4] }, fold: { beat: ['cloth', 2, 3.6] }, stow: { beat: ['cloth', 2.2, 4] }, jog: { beat: ['step', 0.35, 0.37] }, pullup: { beat: ['creak', 2.9, 3.1] }, swing: { beat: ['creak', 1.02, 1.05] }, sip: { start: 'cork', beat: ['clink', 5, 10] }, supper: { start: 'fizz', beat: ['clink', 1.6, 3.8] }, paint: { beat: ['pen', 0.45, 1.3] }, blocks: { beat: ['tok', 1.68, 1.72] }, invent: { beat: ['ratchet', 1.1, 2.6] }, lab: { loop: 'bubble', beat: ['clink', 4, 8] }, dance: { loop: 'dance', beat: ['step', 60 / TEMPO, 60 / TEMPO] }, bike: { loop: 'bike' }, toilet: { end: 'flush' },
};

export function effects(ctx, out, { life, reg }) {
  const store = new Map(), get = (key, make) => { let b = store.get(key); if (!b) { const d = make(); b = ctx.createBuffer(1, d.length, RATE); b.copyToChannel(d, 0); store.set(key, b); } return b; };
  const v = new THREE.Vector3(), loops = new Map(), was = new Map(), wait = new Map(), taken = new Map(); let cam = null, inside = false, eye = null, busy = 0, ears = null, steps = 0, piano = 0, dance = 0;
  // 這個位置聽起來多大聲、偏哪一邊。走進去時看距離與是不是同一間；其他時候看鏡頭多近
  function hear(x, z) {
    let g; if (inside) { const d = Math.hypot(x - eye.x, z - eye.z); g = Math.min(1, (1.6 / Math.max(0.1, d)) ** 1.2) * (life.roomOf({ x, z }) === ears ? 1 : 0.4); }
    else { const d = cam.position.distanceTo(v.set(x, 0.8, z)) * (Math.tan((cam.fov * Math.PI) / 360) / 0.325); g = Math.min(1, (6 / Math.max(1, d)) ** 0.7); }
    v.set(x, 0.8, z).project(cam); return [g, v.z < 1 ? Math.max(-0.7, Math.min(0.7, v.x * 0.7)) : 0];
  }
  function play(name, g = 1, pan = 0, rate = 1) {
    const [make, level] = HIT[name]; if (g * level < 0.002 || busy > 14) return; const s = ctx.createBufferSource(), a = ctx.createGain(), p = ctx.createStereoPanner();
    s.buffer = get(name, make); s.playbackRate.value = rate; a.gain.value = g * level; p.pan.value = pan; s.connect(a); a.connect(p); p.connect(out); busy++; s.onended = () => { busy--; p.disconnect(); }; s.start();
  }
  const at = (name, x, z, k = 1, rate = rnd(0.94, 1.06)) => { const [g, pan] = hear(x, z); play(name, g * k, pan, rate); };
  const changed = (key, val) => { const old = was.get(key); was.set(key, val); return old !== undefined && old !== val; };

  function update({ camera, mode, stand, bob, jumped, me }) {
    cam = camera; inside = mode === 'walk'; eye = stand; ears = inside ? life.roomOf(eye) : null; const now = ctx.currentTime, want = new Map(); piano = dance = 0;
    const add = (kind, x, z, k = 1) => { const [g, pan] = hear(x, z), o = want.get(kind); if (!o || o[0] < g * k) want.set(kind, [g * k, pan]); };
    // 幾個人同時做一樣的事時輪流發聲：人越多每個人隔越久，加起來和一個人差不多。打呼和腳步各有各的節奏，不用輪
    const beatOf = (w) => (w.away || w.walking || w.fall < 1 ? null : SOUND[w.off ? 'phone' : w.def.pose]?.beat), group = (w, name) => (name === 'step' ? '' : name + (inside ? life.roomOf(w) : '')), crowd = {};
    for (const w of life.people) { const b = beatOf(w), g = b && group(w, b[0]); if (g) crowd[g] = (crowd[g] ?? 0) + 1; }
    for (const w of life.people) {
      const { id, x, z } = w, still = !w.away && !w.walking && w.fall >= 1, pose = still ? (w.off ? 'phone' : w.def.pose) : '', s = still ? SOUND[pose] : null, before = was.get(`p-${id}`);
      if (changed(`p-${id}`, pose) && !jumped) for (const n of [SOUND[before]?.end, SOUND[pose]?.start]) if (n) at(n, x, z, 1, 1);
      if (still && pose === 'piano') { piano = Math.max(piano, hear(x, z)[0]); }
      if (s?.loop && !(w.def.curtain && w.here < 1.2)) add(s.loop, x, z, s.k); if (pose === 'dance') dance = Math.max(dance, hear(x, z)[0]); if (w.onBike && w.walking) add('bike', x, z);
      if (w.hidden) add('shower', x, z);
      // 走路的腳步
      const step = Math.floor(w.stride / Math.PI); if (changed(`s-${id}`, step) && (w.walking || w.back || pose === 'run') && !w.onBike && (!w.away || w.back) && !jumped) at('step', x, z, 0.42, rnd(0.9, 1.15));
      // 掉到地上、換衣服的小雲朵、打開抽屜或冰箱、拉浴簾
      if (changed(`f-${id}`, w.fall < 1) && w.fall >= 1 && !jumped && w.def.floor) at('thump', x, z, 1, 1);
      if (changed(`c-${id}`, still && pose === 'change' && w.here > 0.8) && !jumped && pose === 'change') at('poof', x, z);
      const opens = still && w.here > 0.2 && w.def.opens?.length ? w.def.opens[0] : ''; if (changed(`o-${id}`, opens) && opens && !jumped) at(opens === 'shower' ? 'curtain' : 'drawer', x, z);
      // 按快門；跳起來的手碰到門框、落地
      if (changed(`q-${id}`, pose === 'photo' ? Math.floor(w.here / 3.4 + 1 - SNAP_AT) : -1) && pose === 'photo' && !jumped) at('shutter', x, z);
      const touch = w.hop > 0.5 || (pose === 'reach' && w.here % 2.5 > 0.66 && w.here % 2.5 < 1.02); if (changed(`h-${id}`, touch) && !jumped) at(touch ? 'tok' : 'step', x, z, touch ? 0.9 : 0.8, touch ? 0.72 : 0.8);
      // 打呼與一下一下的動作
      const snore = still && life.textOf(w) === '打呼中', beat = snore ? ['snore', 3.5, 4.1] : s?.beat, key = beat ? beat[0] + id : ''; if (changed(`b-${id}`, key)) wait.set(id, [now + (snore ? 0.6 : rnd(0.2, 0.8)), 0]);
      if (beat) {
        const q = wait.get(id) ?? wait.set(id, [now + 0.3, 0]).get(id), g = snore ? '' : group(w, beat[0]), n = crowd[g] ?? 1, held = taken.get(g);
        if (now >= q[0] && g && held && held.id !== id && now < held.until) q[0] = held.until + rnd(0, 0.4);
        else if (now >= q[0]) {
          at(beat[0], x, z, 1, snore && id === 'mom' ? 1.22 : undefined); let gap = rnd(beat[1], beat[2]), until = now + beat[1];
          if (!snore && s.burst) { const [a, b, c, d] = s.burst; if (q[1] <= 0) q[1] = Math.round(rnd(a, b)); if (--q[1] <= 0) { gap = rnd(c, d) * n + ((n - 1) * (a + b) * (beat[1] + beat[2])) / 4; until = now + c * 0.6; } else until = now + gap + 0.15; } else gap *= n;
          q[0] = now + gap; if (g) taken.set(g, { id, until });
        }
      }
    }
    // 桌遊：骰子落在桌上、棋子一格一格走
    { const g = life.board, beat = g.on ? g.beat : ''; if (changed('game', beat) && beat && !jumped) at('tok', g.x, g.z, beat[0] === 'd' ? 0.75 : 0.4, beat[0] === 'd' ? 0.82 : 1.35); }
    // 一起做事的聲音：做出遊戲擊掌、推來推去撞在一起、故事書翻頁
    for (const [kind, beat, x, z] of life.bond.beats()) if (changed(`bond-${kind}`, beat) && beat && !jumped) at(...{ make: ['chop', x, z, 1, 1.5], play: ['thump', x, z, 0.35, 1.5], story: ['page', x, z] }[kind]);
    { const g = life.birdie, beat = g.on ? g.beat : ''; if (changed('birdie', beat) && beat && !jumped) at('smash', COURT.x, COURT.z); }
    // 雨聲和風聲：走進屋裡會變小聲
    { const y = life.sky, out = inside ? (ears === 'yard' ? 1 : 0.42) : 0.6; if (y.rain > 0.1) want.set('rain', [Math.min(1, y.rain) * out, 0]); if (y.wind > 0.3) want.set('wind', [y.wind * out, 0]); }
    const b = life.robot; if (b.cleaning) add('vacuum', b.x, b.z); if (changed('robot', b.cleaning) && !jumped) at('hello', b.x, b.z, 1, b.cleaning ? 1 : 0.8);
    // 倉鼠很小聲，走近籠子才聽得到
    if (inside) for (const p of reg.pets) if (p.text === '跑滾輪') { const d = Math.hypot(p.tagAt.x - eye.x, p.tagAt.z - eye.z); if (d < 3) add('wheel', p.tagAt.x, p.tagAt.z, 0.8); }
    for (const g of reg.doors) if (changed(`d-${g.uuid}`, g.userData.door.isOpen) && !jumped) { g.getWorldPosition(v); at(g.userData.door.isOpen ? 'open' : 'close', v.x, v.z); }
    for (const id in reg.curtains) { const c = reg.curtains[id], k = c.userData.k; if (changed(`k-${id}`, k > 0.02 && k < 0.98) && was.get(`k-${id}`) && !jumped) { c.getWorldPosition(v); at('curtain', v.x, v.z); } }
    if (inside && changed('me', Math.floor(bob / Math.PI))) { const wade = inPond(eye.x, eye.z) && !onBridge(eye.x, eye.z); play(wade ? 'splash' : 'step', wade ? 0.6 : 0.5, (steps++ % 2) * 0.24 - 0.12, rnd(0.92, 1.08)); }
    if (changed('land', me.land) && inside && !jumped) play(me.soft ? 'poof' : inPond(eye.x, eye.z) && !onBridge(eye.x, eye.z) ? 'splash' : 'thump', me.soft ? 0.9 : 0.4, 0, 1.2);

    for (const [kind, [g, pan]] of want) { let l = loops.get(kind); if (!l) { const s = ctx.createBufferSource(), a = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = get(kind, LOOP[kind][0]); s.loop = true; a.gain.value = 0; s.connect(a); a.connect(p); p.connect(out); const from = kind === 'dance' ? 0 : rnd(0, 1); s.start(0, from); l = { s, a, p, idle: 0, t0: now - from }; loops.set(kind, l); } l.idle = 0; l.a.gain.setTargetAtTime(g * LOOP[kind][1], now, 0.18); l.p.pan.setTargetAtTime(pan, now, 0.15); }
    for (const [kind, l] of loops) if (!want.has(kind)) { if (!l.idle) { l.idle = now; l.a.gain.setTargetAtTime(0, now, 0.18); } else if (now - l.idle > 1.5) { l.s.stop(); l.p.disconnect(); loops.delete(kind); } }
  }
  return { update, play, get piano() { return piano; }, get dance() { return dance; }, get beat() { const l = loops.get('dance'); return l && !l.idle ? ((ctx.currentTime - l.t0) * TEMPO) / 60 : undefined; }, get loops() { return [...loops.keys()]; }, kinds: { LOOP, HIT, SOUND } };
}
