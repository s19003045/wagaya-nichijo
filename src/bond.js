// 家人平常怎麼相處：爸爸坐在小海旁邊一起開發遊戲、跟小夏推來推去，媽媽睡前坐在小桌子前面陪孩子聊天、講故事，爸媽躺在床上聊天。
// 這裡只放動作、台詞與小道具；什麼時候做寫在 schedule.js，在哪裡做寫在 activities.js
import * as THREE from 'three';
import { canvasTex, panel } from './kit.js';
import { B } from './props.js';
import { POSES, PROPS, NECK, set, up } from './people.js';
import { soft } from './habits.js';

const PI = Math.PI, HIP = 0.78, sin = Math.sin, cos = Math.cos, lerp = (a, b, k) => a + (b - a) * k, ease = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
// q 在 [a, b] 之間是 1，前後各用 f 秒淡入淡出
const span = (q, a, b, f = 0.3) => ease((q - a) / f) * ease((b - q) / f), ONE = new THREE.Vector3(1, 1, 1), eu = new THREE.Euler();
// 上半身往左右歪：z 正的往右手邊
const tilt = (r, lean, twist, z) => { const [a, b] = r.goal; b.q.setFromEuler(eu.set(lean, twist, z)); r.m.compose(a.p, a.q, ONE).multiply(r.n.compose(b.p, b.q, ONE)).invert(); };

// ---- 台詞：[開始, 結束, 誰, 說什麼]，時間是這一輪的第幾秒 ----
// 開發遊戲：改一改 → 跑跑看 → 有地方不對 → 再改 → 成功了，擊掌
const MAKE = 12.4, CODE = [
  [[0.6, 2.2, 'dad', '這裡改一下'], [2.6, 4, 'umi', '喔～我懂了'], [4.6, 5.8, 'umi', '跑跑看'], [6.1, 7.2, 'umi', '咦？'], [7.7, 9.2, 'dad', '少一塊積木'], [9.9, 12, 'umi', '成功了！'], [10.8, 12.2, 'dad', '讚！']],
  [[0.6, 2.2, 'umi', '我想加魔王'], [2.6, 4, 'dad', '好主意！'], [4.6, 5.8, 'dad', '你來試試'], [6.1, 7.2, 'umi', '跳太低了'], [7.7, 9.2, 'dad', '數字調大？'], [9.9, 12, 'umi', '過關！'], [10.8, 12.2, 'dad', '厲害！']],
];
// 推來推去：爸爸推過去 →小夏推回來 → 撞屁股 → 笑成一團 → 聊幾句
const PLAY = 13.8, SHOVE = [
  [[0.3, 1.7, 'dad', '看我的！'], [2.8, 3.9, 'natsu', '換我！'], [4, 5.1, 'dad', '哇啊～'], [5.4, 6.6, 'natsu', '嘿咻！'], [6.9, 8.3, 'natsu', '哈哈哈'], [8.8, 10, 'dad', '今天好嗎？'], [10.3, 11.7, 'natsu', '嗯！很好玩'], [12, 13.2, 'dad', '♪']],
  [[0.3, 1.7, 'dad', '推不動吧'], [2.8, 3.9, 'natsu', '才怪！'], [4, 5.1, 'dad', '救命啊～'], [5.4, 6.6, 'natsu', '嘿！嘿！'], [6.9, 8.3, 'dad', '輸給你了'], [8.8, 10, 'natsu', '我跟你說喔'], [10.3, 11.7, 'dad', '嗯嗯'], [12, 13.2, 'natsu', '哈哈']],
];
// 睡前：先聊今天的事，再聽一個故事。多半是媽媽翻開故事書念，每三個有一個換孩子講、媽媽聽。每一句一秒半，一輪十八秒，剛好是平常速度下看得完的長度。kid 是輪到的孩子、star 是講故事的孩子、all 是大家一起、last 是最小的那個
const BEAT = 1.5, NIGHT = BEAT * 12, CHATS = [['我跟你說喔', '真的啊？'], ['今天學校…', '然後呢？'], ['我好像長高了', '我看看～']], TALES = [
  ['從前從前…', '有隻小倉鼠', '好想看月亮', '牠爬呀爬呀', '月亮說：晚安'],
  ['森林裡呀…', '小熊睡不著', '朋友都來了', '一起數星星', '數著就睡著了'],
  ['下雨的晚上', '小傘迷路了', '遇到一隻貓', '貓說：跟我走', '就看見家的燈'],
];
const MINE = ['有一天呀…', '恐龍來我們家', '牠想吃布丁', '媽媽說要排隊', '大家都吃到了'], kidTells = (n) => n % 3 === 1;
const evening = (n) => { const c = CHATS[n % CHATS.length]; if (kidTells(n)) return [['kid', c[0]], ['mom', c[1]], ['star', '今天我來講！'], ['star', MINE[0]], ['star', MINE[1]], ['mom', '然後呢？'], ['star', MINE[2]], ['star', MINE[3]], ['mom', '哈哈哈'], ['star', MINE[4]], ['last', '呼啊～'], ['mom', '♥']]; const s = TALES[(n - Math.floor((n + 1) / 3)) % TALES.length]; return [['kid', c[0]], ['mom', c[1]], ['mom', '來講故事囉'], ['mom', s[0]], ['mom', s[1]], ['kid', '然後呢？'], ['mom', s[2]], ['mom', s[3]], ['all', '哇～'], ['mom', s[4]], ['last', '呼啊～'], ['mom', '♥']]; };
const READ = 2, artOf = (n) => (n - Math.floor((n + 1) / 3)) % 3; // READ：第幾句開始翻開書；artOf：翻到哪一個故事的插圖
const nth = (g, len) => Math.floor(g.q / len) + (g.day ?? 0); // 今天的第幾輪：每天從不同的一輪開始，才不會天天說一樣的話、聽一樣的故事

// ---- 推來推去時兩個人各移動多少：[第幾秒, 爸爸,小夏]，單位公尺；平常站的地方相距 GAP ----
const GAP = 0.64, STEPS = [[0, 0, 0], [0.4, 0.03, -0.01], [2.5, 0.34, 0.3], [2.9, 0.32, 0.28], [5, -0.34, -0.42], [5.3, -0.2, -0.4], [6.7, -0.2, -0.38], [8.3, -0.14, -0.32], [13, -0.12, -0.28], [PLAY, 0, 0]];
const track = (q) => { const i = Math.max(0, STEPS.findLastIndex(([a]) => a <= q)), a = STEPS[i], b = STEPS[Math.min(i + 1, STEPS.length - 1)], k = ease((q - a[0]) / Math.max(1e-3, b[0] - a[0])), hit = q > 5.3 && q < 6.7 ? up(sin(((q - 5.3) / 0.47) * PI * 2)) * 0.05 : 0; return [lerp(a[1], b[1], k) + hit, lerp(a[2], b[2], k) - hit * 0.4]; };

// ---- 一起做事的幾個人共用一個時鐘，動作和台詞才對得上 ----
const GROUP = { coach: 'make', build: 'make', shove: 'play', tell: 'story', listen: 'story' }, BIG = ['dad', 'mom'], AGE = ['umi', 'natsu', 'haru'];
const FIVE = [3.46, 1.27, 0.7]; // 擊掌的地方
export const bonded = (pose) => pose in GROUP;
export function bonds() {
  const now = { make: { q: 0 }, play: { q: 0 }, story: { q: 0 } }, off = {}, groupOf = (w) => (!w.away && !w.walking ? now[GROUP[w.def.pose]] : null);
  const local = (w, [x, y, z]) => { const dx = x - w.x, dz = z - w.z, c = cos(w.ry), s = sin(w.ry); return [dx * c - dz * s, y, dx * s + dz * c]; };
  const face = (w, o) => { let d = (Math.atan2(o.x - w.x, o.z - w.z) - w.ry) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return Math.max(-1.15, Math.min(1.15, d)); };
  const line = (g, w) => { // 這個人現在要說的話；沒有就是 null
    if (g === now.story) { const n = nth(g, NIGHT), i = Math.floor((g.q % NIGHT) / BEAT), f = (g.q % BEAT) / BEAT, [who, text] = evening(n)[i], kid = g.kids[(n + (i > 4 ? 1 : 0)) % g.kids.length]; return f > 0.08 && f < 0.86 && (who === w.id || (who === 'all' && w.id !== 'mom') || (who === 'kid' && w === kid) || (who === 'last' && w === g.kids[0]) || (who === 'star' && w === g.kids.at(-1))) ? text : null; }
    const [T, S] = g === now.make ? [MAKE, CODE] : [PLAY, SHOVE], q = g.q % T; return S[nth(g, T) % S.length].find(([a, b, who]) => who === w.id && q >= a && q < b)?.[3] ?? null;
  };
  const api = {
    now,
    update(t, all, day) {
      for (const k in now) { const g = now[k]; g.day = day; const ws = all.filter((w) => groupOf(w) === g && w.here > 0.25), on = ws.length > 1 && ws.some((w) => BIG.includes(w.id)); if (on && (!g.on || t < g.t0)) g.t0 = t; g.on = on; g.q = on ? t - g.t0 : 0; g.ws = ws; g.kids = ws.filter((w) => !BIG.includes(w.id)).sort((a, b) => AGE.indexOf(a.id) - AGE.indexOf(b.id)); }
    },
    of(w) {
      const g = groupOf(w); if (!g?.on) return null; const o = { q: g.q };
      if (g === now.make) Object.assign(o, { five: local(w, FIVE), mouse: local(w, [3.45, 0.76, 0.6]), screen: local(w, [3.3, 1.02, 0.2]), keys: local(w, [3.21, 0.76, 0.6]) });
      if (g === now.play) { const [a, b] = track(g.q % PLAY); o.gap = GAP + b - a; }
      if (g === now.story) { o.n = nth(g, NIGHT); o.i = Math.floor((g.q % NIGHT) / BEAT); o.f = (g.q % BEAT) / BEAT; o.near = g.kids.includes(g.ws.find((p) => p.id === 'umi')); o.last = w === g.kids[0]; o.read = !kidTells(o.n) && o.i >= READ; }
      return o;
    },
    // 推來推去時往哪邊移動了多少；走開時慢慢歸零
    slide(w, dt) { const g = groupOf(w), to = g === now.play && g.on ? track(g.q % PLAY)[w.id === 'dad' ? 0 : 1] : 0, v = off[w.id] ?? 0; return (off[w.id] = Math.abs(to - v) < 1e-4 ? to : v + (to - v) * Math.min(1, dt * 14)); },
    talk(w) {
      const g = groupOf(w); if (!g?.on) return null; const icon = line(g, w); if (!icon) return null;
      const o = g === now.story ? (w.id === 'mom' ? g.kids[Math.floor(g.q / BEAT) % g.kids.length] : g.ws.find((p) => p.id === 'mom') ?? g.ws[0]) : g.ws.find((p) => p !== w), q = g.q % MAKE; return { yaw: g === now.make && q > 4.4 && q < 9.6 ? face(w, { x: 3.3, z: 0.2 }) : face(w, o), say: true, icon, own: true };
    },
    // 小海的螢幕：寫程式時是積木和舞台，試跑時整個畫面都是他們做的遊戲
    screen() { const g = now.make, q = g.q % MAKE; return g.on && q > 4.4 && (q < 7.4 || q > 9.6) ? (q > 9.6 ? 'won' : 'game') : null; },
    // 要發出聲音的時刻：擊掌、撞在一起、翻書
    beats() {
      const at = (g) => [(g.ws ?? []).reduce((s, w) => s + w.x, 0) / (g.ws?.length || 1), (g.ws ?? []).reduce((s, w) => s + w.z, 0) / (g.ws?.length || 1)], m = now.make, p = now.play, s = now.story, a = m.q % MAKE, b = p.q % PLAY, i = Math.floor((s.q % NIGHT) / BEAT);
      return [['make', m.on && a > 10.25 && a < 11 ? 'five' : '', ...at(m)], ['play', p.on && b > 5.35 && b < 6.6 ? `bump${Math.floor((b - 5.35) / 0.47)}` : '', ...at(p)], ['story', s.on && !kidTells(nth(s, NIGHT)) && i >= READ && (i - READ) % 2 === 0 ? `page${i}` : '', ...at(s)]];
    },
    // 正在一起做事的幾群人在哪裡，身邊會有暖光
    groups() { return Object.values(now).filter((g) => g.on).map((g) => ({ x: g.ws.reduce((s, w) => s + w.x, 0) / g.ws.length, z: g.ws.reduce((s, w) => s + w.z, 0) / g.ws.length, wide: g.ws.length > 2, dim: 0.35 })); },
  };
  return api;
}

// ---- 畫面：他們做的遊戲「倉鼠大冒險」 ----
const rr = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }, dot = (g, x, y, r, c, ry = r) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, 7); g.fill(); };
const hamster = (g, x, y, k) => { dot(g, x, y, 44 * k, '#f0b264', 36 * k); dot(g, x + 8 * k, y + 12 * k, 30 * k, '#fff4df', 22 * k); for (const s of [-1, 1]) dot(g, x + (6 + s * 22) * k, y - 32 * k, 11 * k, '#e59a4c'); for (const s of [-1, 1]) dot(g, x + (12 + s * 12) * k, y - 6 * k, 4.5 * k, '#4b342b'); dot(g, x + 12 * k, y + 3 * k, 4 * k, '#e8776a'); dot(g, x - 14 * k, y + 34 * k, 10 * k, '#e59a4c', 6 * k); dot(g, x + 18 * k, y + 34 * k, 10 * k, '#e59a4c', 6 * k); };
const level = (won) => canvasTex(640, 420, (g, W, H) => {
  const k = g.createLinearGradient(0, 0, 0, H); k.addColorStop(0, won ? '#ffd9a0' : '#9adcf4'); k.addColorStop(1, '#f4fbe6'); g.fillStyle = k; g.fillRect(0, 0, W, H); for (const [x, y] of [[90, 90], [420, 70]]) { dot(g, x, y, 34, '#ffffffcc', 22); dot(g, x + 34, y + 6, 40, '#ffffffcc', 24); }
  rr(g, -10, 340, 270, 100, 14, '#a87850'); rr(g, -10, 340, 270, 22, 10, '#7fc06a'); rr(g, 350, 340, 310, 100, 14, '#a87850'); rr(g, 350, 340, 310, 22, 10, '#7fc06a'); rr(g, 270, 250, 90, 22, 9, '#c98f58'); for (const [x, y] of [[200, 210], [315, 170], [430, 220]]) { dot(g, x, y, 16, '#4b3a30', 22); dot(g, x, y, 5, '#f4f1e8', 19); }
  g.fillStyle = '#8a5a3f'; g.fillRect(556, 200, 9, 142); g.fillStyle = '#e8594c'; g.beginPath(); g.moveTo(565, 204); g.lineTo(624, 226); g.lineTo(565, 250); g.fill(); hamster(g, won ? 510 : 316, won ? 272 : 196, 0.95);
  rr(g, 18, 16, 168, 40, 12, '#ffffffd9'); g.fillStyle = '#e07a2a'; g.font = '800 26px sans-serif'; g.textBaseline = 'middle'; g.fillText(won ? '分數 300' : '分數 120', 32, 37);
  if (won) { for (let i = 0; i < 26; i++) { g.save(); g.translate((i * 149) % W, 70 + ((i * 83) % 190)); g.rotate(i); g.fillStyle = ['#e8594c', '#f3c64a', '#4d86cf', '#6fb35a', '#f7a8c6'][i % 5]; g.fillRect(-6, -4, 13, 8); g.restore(); } g.font = '900 84px "PingFang TC","Noto Sans TC","Noto Sans CJK TC",sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = '#fffaf0'; g.strokeText('過關！', 290, 130); g.fillStyle = '#e8594c'; g.fillText('過關！', 290, 130); }
});
export const GAME = { game: level(false), won: level(true) };

// ---- 故事書：三個故事各一張跨頁插圖，封面朝外 ----
const night = (g) => { const k = g.createLinearGradient(0, 0, 0, 220); k.addColorStop(0, '#3c4f86'); k.addColorStop(1, '#8d8fc4'); g.fillStyle = k; g.fillRect(0, 0, 320, 220); for (let i = 0; i < 22; i++) dot(g, (i * 97) % 320, (i * 41) % 120, 2 + (i % 3), '#fff3c0'); };
const ART = [
  (g) => { night(g); dot(g, 236, 66, 40, '#ffe9a0'); dot(g, 224, 62, 4, '#4b342b'); dot(g, 246, 62, 4, '#4b342b'); g.strokeStyle = '#4b342b'; g.lineWidth = 3; g.beginPath(); g.arc(235, 70, 10, 0.3, 2.8); g.stroke(); dot(g, 90, 240, 130, '#5f9f6a', 80); hamster(g, 96, 136, 0.8); },
  (g) => { night(g); dot(g, 160, 262, 210, '#4f8f6a', 90); for (const [x, c, k] of [[84, '#a8744a', 1], [160, '#f1e3cf', 0.8], [230, '#e0a05a', 0.75]]) { dot(g, x, 160, 26 * k, c, 32 * k); dot(g, x, 118 + (1 - k) * 30, 23 * k, c); for (const s of [-1, 1]) { dot(g, x + s * 17 * k, 98 + (1 - k) * 40, 8 * k, c); dot(g, x + s * 8 * k, 116 + (1 - k) * 30, 2.6, '#4b342b'); } } },
  (g) => { night(g); g.strokeStyle = '#bcd3ee'; g.lineWidth = 3; for (let i = 0; i < 26; i++) { const x = (i * 71) % 320, y = (i * 37) % 170; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 5, y + 16); g.stroke(); } g.fillStyle = '#6f7a98'; g.fillRect(0, 180, 320, 40); g.fillStyle = '#e8776a'; g.beginPath(); g.arc(108, 124, 42, PI, 0); g.fill(); g.strokeStyle = '#8a5a3f'; g.lineWidth = 5; g.beginPath(); g.moveTo(108, 124); g.lineTo(108, 178); g.stroke(); dot(g, 176, 160, 18, '#4a4b55', 24); dot(g, 176, 130, 16, '#4a4b55'); for (const s of [-1, 1]) { g.fillStyle = '#4a4b55'; g.beginPath(); g.moveTo(176 + s * 15, 128); g.lineTo(176 + s * 13, 106); g.lineTo(176 + s * 3, 118); g.fill(); dot(g, 176 + s * 6, 129, 3, '#ffe27a'); } rr(g, 238, 92, 66, 90, 4, '#c98f58'); rr(g, 254, 112, 34, 30, 3, '#ffe27a'); },
];
const flat = (p) => { p.rotation.x = -PI / 2; p.rotation.z = PI; return p; };
Object.assign(PROPS, {
  tale: () => {
    const g = new THREE.Group(); g.add(B().box(0.2, 0.012, 0.27, '#e8776a', -0.1, 0, 0, { r: 0.004 }).box(0.2, 0.012, 0.27, '#e8776a', 0.1, 0, 0, { r: 0.004 }).box(0.19, 0.014, 0.25, '#fffdf4', -0.097, 0.008, 0, { r: 0.002 }).box(0.19, 0.014, 0.25, '#fffdf4', 0.097, 0.008, 0, { r: 0.002 }).ball(0.045, '#ffe27a', 0.1, -0.002, 0, { scale: [1, 0.12, 1], seg: 16 }).build({ cast: false }));
    ART.forEach((f, i) => { const p = flat(panel(0.37, 0.235, canvasTex(320, 220, f), 0, 0, 0)); p.position.y = 0.0235; p.name = `art${i}`; g.add(p); });
    const leaf = new THREE.Group(); leaf.name = 'leaf'; leaf.position.y = 0.024; leaf.add(B().box(0.184, 0.002, 0.24, '#fff8e6', 0.092, 0, 0, { r: 0 }).build({ cast: false })); g.add(leaf); g.rotation.order = 'YXZ'; return g;
  },
});

const cross = (r) => { r.leg('L', -1.45, 2.25, 0.8); r.leg('R', -1.45, 2.25, 0.8); };
Object.assign(POSES, {
  // 坐在圓凳上陪著：指著螢幕說、偶爾伸手用滑鼠示範，成功時擊掌
  coach(r, t, c) {
    const s = r.s, y = 0.57, b = c.bond, q = b ? b.q % MAKE : 0, teach = b && Math.floor(b.q / MAKE) % 2 === 0, point = b ? span(q, 0.6, 2.4) : 0, wait = b ? span(q, 4.6, 7.3) : 0, fix = teach ? span(q, 7.5, 9.4) : 0, five = b ? span(q, 9.95, 10.75, 0.25) : 0, joy = b ? span(q, 10.9, 12.2) : 0;
    r.sit(y, 0.12 + point * 0.12 + fix * 0.26 + wait * 0.1 - joy * 0.08 + sin(t * 0.9) * 0.012, -1.42, 0.08); r.feet(0.05, 0.36 * s, 0.09, 0.04);
    const rest = [0.12 * s, y + 0.15 * s, 0.26 * s], [sx, sy, sz] = b?.screen ?? [0.3, 1, 0.7], d = Math.hypot(sx, sz), to = fix > 0 ? b.mouse : five > 0 ? b.five : [(sx / d) * 0.42 * s, sy + 0.05 + sin(t * 4) * 0.015, (sz / d) * 0.42 * s], k = Math.max(point, fix, five);
    r.hand('L', ...rest.map((v, i) => lerp(v, to[i], k)), 0.6); // 靠近孩子的是左手
    if (wait > 0.3) r.hand('R', 0.02, y + (NECK + 0.03) * s, 0.19 * s, 0.8); else if (joy > 0.2) r.hand('R', -0.2 * s, y + 0.62 * s, 0.24 * s, 0.9); else r.hand('R', -0.11 * s, y + 0.15 * s, 0.25 * s);
    r.look3(0.05 + fix * 0.12, joy > 0.3 || five > 0.3 ? 0.95 : Math.atan2(sx, sz) * 0.8, wait * 0.08);
    const f = r.prop('flash'), z = b && q > 10.25 && q < 10.8 ? sin(((q - 10.25) / 0.55) * PI) : 0; if (b) f.position.set(...b.five); f.scale.setScalar(z * 0.26 + 0.001);
  },
  // 坐在電腦前寫遊戲；試跑時身體跟著往前湊，成功了先擊掌再舉手歡呼
  build(r, t, c) {
    const s = r.s, y = 0.56, b = c.bond, q = b ? b.q % MAKE : 0, watch = b && Math.floor(b.q / MAKE) % 2 === 0 ? span(q, 7.5, 9.4) : 0, run = b ? span(q, 4.5, 7.3) : 0, five = b ? span(q, 9.95, 10.75, 0.25) : 0, joy = b ? span(q, 10.95, 12.2, 0.25) : 0, hop = joy * Math.abs(sin(t * 7)) * 0.03;
    r.sit(y + hop, 0.16 + run * 0.12 - joy * 0.16 - five * 0.1);
    if (joy > 0.3) { r.hand('L', 0.24 * s, y + 0.8 * s + hop, 0.08, 1); r.hand('R', -0.24 * s, y + 0.8 * s + hop, 0.08, 1); r.look3(-0.12, sin(t * 2) * 0.2 - 0.2); return; }
    const type = 1 - watch, key = [-0.13 + sin(t * 1.3) * 0.02, 0.765 + up(sin(t * (run > 0.5 ? 20 : 11))) * 0.013 * type, 0.35], to = five > 0 ? b.five : [-0.1, 0.72, 0.24], k = Math.max(five, watch); r.hand('R', ...key.map((v, i) => lerp(v, to[i], k)), 0.6);
    watch > 0.4 ? r.hand('L', 0.05, y + (NECK + 0.02) * s, 0.2 * s, 0.8) : r.hand('L', 0.05, 0.765 + up(sin(t * 12)) * 0.013, 0.35); // 看爸爸示範時托著臉
    r.look3(0.02, five > 0.3 ? -0.9 : run > 0.3 || watch > 0.3 ? -0.16 : sin(t * 0.6) > 0 ? 0.25 : -0.2, watch * 0.1);
  },
  // 推來推去。面對面，另一個人在正前方 b.gap 公尺
  shove(r, t, c) {
    const s = r.s, dad = r.id === 'dad', b = c.bond, y = HIP * s; if (!b) { const k = sin(t * 7) * 0.02; r.body(y - 0.03, 0, 0, 0.12); r.feet(0.055, 0.04, 0.09, 0.05); r.hand('L', 0.05, 1.0 * s + k, 0.26 * s); r.hand('R', -0.05, 1.0 * s - k, 0.26 * s); r.look3(dad ? 0.12 : -0.12); return; }
    const q = b.q % PLAY, gap = b.gap, sh = sin(t * 27) * 0.007, step = sin(t * 10);
    if (q < 5.2) { // 手掌對著手掌頂；被推的人一步一步往後滑，爸爸最後誇張地揮手
      const push = q < 2.6 ? dad : !dad, k = span(q, 0.1, 2.6, 0.3) + span(q, 2.6, 5.2, 0.3), wild = dad ? span(q, 3.9, 5.2) : 0, belly = !dad ? span(q, 3.8, 5.2) : 0;
      r.body(y - 0.05 * s - (push ? 0.03 : 0), 0, 0, push ? 0.16 + k * 0.3 : 0.1 - k * 0.22 - wild * 0.12); const w = up(step) * 0.05, v = up(-step) * 0.05; if (push) { r.foot('L', 0.06 + w, 0.16, 0.05); r.foot('R', 0.06 + v, -0.3 * s, 0.05); } else { r.foot('L', 0.06 + w * 0.6, 0.26 * s, 0.07); r.foot('R', 0.06 + v * 0.6, -0.02, 0.07); }
      const h = lerp(1.1, 0.97, belly) + sh, z = lerp(gap / 2, gap - 0.17, belly), a = t * 9; for (const [n, x] of [['L', 1], ['R', -1]]) wild > 0.3 ? r.hand(n, x * (0.34 + sin(a) * 0.08) * s, (1.3 + sin(a + x) * 0.16) * s, 0.08 + cos(a + x) * 0.12, 1.1) : r.hand(n, x * lerp(0.13, 0.08, belly), h, z, 0.8);
      r.look3(dad ? 0.14 - wild * 0.4 : -0.16, 0, sh * 3); if (push && k > 0.6 && sin(t * 1.7) > 0.2) c.shut = true; return;
    }
    const side = dad ? -1 : 1, turn = span(q, 5.05, 6.8, 0.25) * (PI / 2) + (q > 8.2 ? span(q, 8.2, 13.4, 0.5) * 0.62 : 0), a = side * turn, at = (x, z) => [x * cos(a) + z * sin(a), -x * sin(a) + z * cos(a)], hold = (n, x, h, z, fl) => { const [u, v] = at(x, z); r.hand(n, u, h, v, fl); };
    if (q < 6.75) { // 並排撞屁股
      const hit = up(sin(((q - 5.3) / 0.47) * PI * 2)); r.body(y - 0.04 - hit * 0.02, 0, 0, 0.1, 0, a); r.bothLegs(-0.24, 0.46, 0.07); tilt(r, 0.1, 0, side * -hit * 0.12); hold('L', 0.13, 1.04 * s, 0.22 * s, 1); hold('R', -0.13, 1.04 * s, 0.22 * s, 1); r.look3(0.02, side * -0.7); if (c.talk) c.talk.yaw = side * -0.7; return;
    }
    if (q < 8.3) { // 笑成一團，爸爸摸摸她的頭
      const g = Math.abs(sin(t * 8.5)); if (dad) { r.body(y, 0, 0, 0.12 + g * 0.03); r.feet(0.055, 0.03, 0.07, 0.04); r.hand('R', sin(t * 9) * 0.045, 1.56, gap - 0.05, 0.9); r.hand('L', 0.19 * s, 0.8 * s, 0.05); r.look3(0.2, 0, 0.05); } else { r.body(y - g * 0.012, 0, 0, 0.14 + g * 0.05); r.feet(0.055, 0.03, 0.06, 0.02); r.hand('L', 0.05, 1.0 * s, 0.17); r.hand('R', -0.05, 0.98 * s, 0.17); r.look3(0.1, 0, sin(t * 5) * 0.09); c.shut = true; } return;
    }
    const say = c.talk?.say; r.body(y + sin(t * 1.8) * 0.003, 0, 0, 0.03, 0, a); r.leg('L', 0, 0.02, 0.04); r.leg('R', -0.08, 0.14, 0.06); // 喘口氣，站著聊幾句
    say ? hold('L', 0.2 + sin(t * 2.7) * 0.04, (1.02 + up(sin(t * 5.4)) * 0.08) * s, 0.25, 0.8) : hold('L', 0.17 * s, 0.84 * s, 0.05, 1.2); hold('R', -0.17 * s, 0.84 * s, 0.05, 1.2); r.look3(dad ? 0.12 : -0.1, side * -0.6); if (c.talk) c.talk.yaw = side * -turn;
  },
  // 靠著小桌子盤腿坐在地板上：先聽孩子說，再翻開故事書念，念一句抬頭看看大家
  tell(r, t, c) {
    const s = r.s, b = c.bond, read = !!b?.read, say = c.talk?.say, turning = read && (b.i - READ) % 2 === 0 ? 1 - Math.min(1, b.f * 2.2) : 0; r.body(0.11, -0.02, 0, 0.06 + sin(t * 0.8) * 0.012); cross(r);
    const [y, z, tip] = soft(r, 'tale', read || !b ? [0.42 * s, 0.31, -0.72] : [0.19, 0.27, -0.12], t, c.k ?? 1), g = r.prop('tale'); set(g, 0, y, z, tip, 0, 0); ART.forEach((_, i) => { const p = g.getObjectByName(`art${i}`); if (p) p.visible = i === artOf(b?.n ?? 0); }); const leaf = g.getObjectByName('leaf'); if (leaf) { leaf.visible = turning > 0.01; leaf.rotation.z = (1 - turning) * PI; }
    if (read || !b) { r.hand('L', 0.2, y - 0.02, z - 0.04, 0.8); turning > 0.05 ? r.hand('R', lerp(0.12, -0.18, turning), y + 0.1, z - 0.02, 0.8) : r.hand('R', say ? -0.06 + sin(t * 1.6) * 0.07 : -0.2, y + (say ? 0.07 : -0.02), z - (say ? 0.03 : 0.04), 0.8); r.look3(0.42, sin(t * 0.9) * 0.08); if (c.talk) Object.assign(c.talk, sin(t * 1.3) > -0.1 ? { yaw: 0, dip: 0.36 } : {}); }
    else { const pat = b.near ? 1 : 0; pat ? r.hand('R', -0.42, 0.72 + up(sin(t * 4.5)) * 0.03, 0.03, 0.7) : r.hand('R', -0.13, 0.24, 0.26); say ? r.hand('L', 0.2 + sin(t * 2.7) * 0.04, (0.42 + up(sin(t * 5.4)) * 0.07) * s, 0.27, 0.8) : r.hand('L', 0.1, 0.25, 0.27); r.look3(0.06 + up(sin(t * 3.1)) * 0.08, b.i === 0 ? Math.sin(t * 0.6) * 0.5 - 0.2 : 0.1); } // 摸摸靠在身邊的孩子
  },
  // 聽故事：小海抱著藍藍靠在媽媽身上，小夏抱著膝蓋，小春趴在地上晃著腳
  listen(r, t, c) {
    const s = r.s, b = c.bond, say = c.talk?.say, wow = b && b.i === 8, sleepy = b && b.i > 8 && b.last, id = r.id, e = sin(t * 0.8) * 0.015;
    if (id === 'umi') { r.body(0.1, -0.02, 0, 0.04 + e); cross(r); tilt(r, 0.05 + e + (sleepy ? 0.12 : 0), 0.1, -0.24); const p = r.prop('dollBlue'); if (p.children.length) { p.scale.setScalar(0.8); set(p, 0, 0.36, 0.2, -0.2, 0, 0); } r.hand('L', 0.09, 0.42, 0.27, 0.9); say ? r.hand('R', -0.24, (0.56 + up(sin(t * 5.4)) * 0.08) * s, 0.22, 0.9) : r.hand('R', -0.09, 0.38, 0.27, 0.9); r.look3(sleepy ? 0.22 : 0.08, 0.5, -0.14); }
    else if (id === 'natsu') { r.body(0.1, -0.12, 0, 0.16 + e); r.leg('L', -2.0, 2.2, 0.05); r.leg('R', -2.0, 2.2, 0.05); if (say || wow) { const k = wow ? 0.05 : 0; r.hand('L', 0.2 * s, (0.62 + k + up(sin(t * 5.4)) * 0.06) * s, 0.26, 0.9); r.hand('R', -0.05, 0.42, 0.33, 0.8); } else { r.hand('L', 0.03, 0.34, 0.36, 0.9); r.hand('R', -0.03, 0.36, 0.36, 0.9); } r.look3(-0.08, sin(t * 0.5) * 0.12, sin(t * 0.37) * 0.08); }
    else { r.body(0.1, -0.2, PI / 2, -0.5); r.leg('L', 0.03, 1.2 + 0.5 * sin(t * 1.7), 0.05); r.leg('R', 0.03, 1.2 - 0.5 * sin(t * 1.7), 0.05); const z = 0.33 * s, h = 0.36 * s; r.hand('L', 0.07, h, z, 1.2); say ? r.hand('R', -0.22, 0.3 + up(sin(t * 5.4)) * 0.06, 0.5 * s, 0.9) : r.hand('R', -0.07, h, z, 1.2); r.look3(-0.85, sin(t * 0.5) * 0.12); if (c.talk) Object.assign(c.talk, { yaw: c.talk.yaw * 0.5, dip: -0.85 }); }
    if (sleepy && b.f > 0.05) c.shut = true;
  },
  // 躺在床上聊天：面對面側躺，牽著手小聲說話
  pillow(r, t, c) {
    const y = c.y, s = r.s, d = r.id === 'dad' ? 1 : -1, say = c.talk?.say, [low, top] = d > 0 ? ['L', 'R'] : ['R', 'L'], br = sin(t * 1.3 + r.phase); r.body(y + 0.17 + br * 0.003, 0.02, -PI / 2, 0.12, 0, d * 1.42, d * 0.15); r.leg(top, -0.55, 0.95, 0.04); r.leg(low, -0.28, 0.55, 0.03);
    r.hand(low, d * 0.33, y + 0.08, -(NECK - 0.02) * s, 0.7); const k = say ? up(sin(t * 5)) * 0.05 : 0; say && sin(t * 0.7) > -0.2 ? r.hand(top, d * 0.44, y + 0.24 + k, -0.3 * s, 0.9) : r.hand(top, d * 0.5, y + 0.1, -0.26 * s, 0.9);
    const g = r.prop('blanket'); set(g, d * 0.22, y + 0.015, 0.27 * s); g.scale.set(1.06, 1.55 + br * 0.05, 1); if (c.talk) { c.talk.yaw = 0; } r.look3(0.05, 0);
  },
});
