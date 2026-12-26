// 家人好好相處的時刻：並肩聊天、全家玩桌遊，還有人身邊淡淡的暖光和小愛心。
// 這裡只放動作、桌遊道具與光暈；什麼時候做寫在 schedule.js，在哪裡做寫在 activities.js
import * as THREE from 'three';
import { canvasTex, texMat } from './kit.js';
import { B } from './props.js';
import { POSES, PROPS, NECK, HEART, mk, set, up } from './people.js';

const PI = Math.PI, sin = Math.sin, cos = Math.cos, lerp = (a, b, k) => a + (b - a) * k, ease = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
const rand = (a) => { const x = sin(a * 91.7 + 4.3) * 24634.6345; return x - Math.floor(x); };
const INK = '#4a3b3b', UP = new THREE.Vector3(0, 1, 0);

// ---- 桌遊：回家雙六。輪流擲骰子，沿著 32 格走回家，踩到星星大家拍手，先到家的人贏 ----
const TURN = 5.4, CELLS = 32, STARS = [4, 10, 17, 24], ORDER = ['dad', 'mom', 'haru', 'natsu', 'umi'], PAWN = ['#4d86cf', '#e8776a', '#5fa8a6', '#f3a8c0', '#f3b43c'];
const AT = [1.99, 0.745, 0.585], DIE = [2.49, 0.58], BIG = 1.28; // 棋盤中心、骰子停下來的地方
const cell = (i) => { const row = Math.floor(i / 8), c = i % 8; return [((row % 2 ? 7 - c : c) - 3.5) * 0.062 * BIG, (1.5 - row) * 0.09 * BIG]; };
const SCRIPT = (() => { // 先把 6 局的每一步都擲好，之後照著時間播放，跳到任何時刻都接得上
  const out = []; let seed = 1;
  for (let g = 0; g < 6; g++) { const pos = [0, 0, 0, 0, 0]; for (let n = g; ; n++) { const p = n % 5, roll = 1 + Math.floor(rand(seed++) * 6), from = pos[p], to = Math.min(CELLS - 1, from + roll), win = to === CELLS - 1; out.push({ p, roll, from, to, at: [...pos], star: STARS.includes(to), win }); pos[p] = to; if (win) { out.push({ p, roll, from: to, to, at: [...pos], win, party: true }); break; } } }
  return out;
})();
export function turnAt(t) { const n = Math.floor(t / TURN), s = SCRIPT[((n % SCRIPT.length) + SCRIPT.length) % SCRIPT.length]; return { ...s, n, q: t / TURN - n, who: ORDER[s.p] }; }
const boardTex = () => canvasTex(560, 420, (g, W, H) => {
  g.fillStyle = '#fff6df'; g.fillRect(0, 0, W, H); g.strokeStyle = '#e8a25a'; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14);
  const px = (i) => { const [x, z] = cell(i); return [W / 2 + (x / BIG) * 1000, H / 2 + (z / BIG) * 1000]; }, tone = ['#f6c6cf', '#bfe3ea', '#fbe2a0', '#cfe8b8'];
  g.strokeStyle = '#d9c39a'; g.lineWidth = 30; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < CELLS; i++) g[i ? 'lineTo' : 'moveTo'](...px(i)); g.stroke();
  for (let i = 0; i < CELLS; i++) { const [x, y] = px(i); g.fillStyle = i ? tone[i % 4] : '#8ec255'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(x - 26, y - 31, 52, 62, 12); g.fill(); g.stroke();
    if (STARS.includes(i)) { g.fillStyle = '#f3a23a'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 8 : 19, a = (k * PI) / 5 - PI / 2; g.lineTo(x + cos(a) * r, y + sin(a) * r); } g.closePath(); g.fill(); g.stroke(); } }
  const [x, y] = px(CELLS - 1); g.fillStyle = '#e8776a'; g.beginPath(); g.moveTo(x - 24, y); g.lineTo(x, y - 24); g.lineTo(x + 24, y); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(x - 16, y, 32, 22); g.strokeRect(x - 16, y, 32, 22);
});
const pip = (n) => canvasTex(96, 96, (g) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 96, 96); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(3, 3, 90, 90); g.fillStyle = n === 1 ? '#d9443f' : INK; const s = 24, P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[n]; for (const [a, b] of P) { g.beginPath(); g.arc(48 + a * s, 48 + b * s, n === 1 ? 15 : 9.5, 0, 7); g.fill(); } });
const FACE = { 1: [0, 0], 6: [PI, 0], 2: [-PI / 2, 0], 5: [PI / 2, 0], 3: [0, PI / 2], 4: [0, -PI / 2] }; // 把哪一面轉到上面

export function gameTable(scene) {
  const root = new THREE.Group(); root.visible = false; scene.add(root);
  root.add(B().box(0.58 * BIG, 0.012, 0.43 * BIG, '#e8a25a', AT[0], AT[1] - 0.004, AT[2], { r: 0.005 }).build({ cast: false }));
  const top = new THREE.Mesh(new THREE.PlaneGeometry(0.56 * BIG, 0.42 * BIG), texMat(boardTex())); top.rotation.x = -PI / 2; top.position.set(AT[0], AT[1] + 0.0095, AT[2]); top.receiveShadow = true; root.add(top);
  // 桌上其他小東西：一疊卡片、每個人面前幾枚小圓片
  const b = B(); for (let i = 0; i < 5; i++) b.box(0.062, 0.004, 0.088, i % 2 ? '#fffdf6' : '#8fcbe8', 2.58, AT[1] + i * 0.0045, 0.3 + (i % 2) * 0.004, { r: 0, ry: 0.12 + (i % 3) * 0.05 });
  [[1.5, 0.46], [1.5, 0.87], [1.97, 0.893], [2.44, 0.87], [2.63, 0.74]].forEach(([x, z], p) => { for (let i = 0; i < 4; i++) b.cyl(0.015, 0.015, 0.006, PAWN[p], x + (i % 2) * 0.034, AT[1] + (i > 1 ? 0.007 : 0), z + (i === 3 ? 0.012 : 0), { seg: 12 }); }); root.add(b.build({ cast: false }));
  const pawns = PAWN.map((c) => { const m = B().cyl(0.011, 0.02, 0.036, c, 0, 0, 0, { seg: 14 }).ball(0.0155, c, 0, 0.046, 0, { seg: 12 }).build({ cast: false }); m.scale.setScalar(1.4); root.add(m); return m; });
  const die = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.054, 0.054), [3, 4, 1, 6, 2, 5].map((n) => texMat(pip(n)))); die.castShadow = true; root.add(die);
  const table = { root, on: false, beat: '', turn: null, x: AT[0], z: AT[2], pawn: [0, 0, 0], die: die.position };
  const spin = new THREE.Quaternion(), flat = new THREE.Quaternion(), e = new THREE.Euler();
  table.update = (t, players) => {
    const on = players.length > 1, s = turnAt(t), q = s.q; table.on = on; table.turn = s; root.visible = on; if (!on) return;
    const w = players.find((o) => o.id === s.who), walk = s.party ? 0 : Math.min(1, Math.max(0, (q - 0.52) / 0.32)) * (s.to - s.from), step = Math.floor(walk + 1e-6), f = walk - step;
    pawns.forEach((m, p) => { const mine = p === s.p, i = mine ? s.from + step : s.at[p], [x0, z0] = cell(i), [x1, z1] = cell(Math.min(CELLS - 1, i + 1)), k = mine ? ease(f) : 0, a = p * 1.257 + 0.4; m.position.set(AT[0] + lerp(x0, x1, k) + cos(a) * 0.022, AT[1] + 0.01 + (mine ? sin(f * PI) * 0.045 : 0) + (mine && s.party ? Math.abs(sin(t * 7)) * 0.04 : 0), AT[2] + lerp(z0, z1, k) + sin(a) * 0.028); if (mine) table.pawn = [m.position.x, m.position.y, m.position.z]; });
    // 骰子：先在手心搖，丟出去彈兩下，停下來時點數朝上
    const land = [DIE[0] + (rand(s.n) - 0.5) * 0.12, DIE[1] + (rand(s.n + 9) - 0.5) * 0.16], y = AT[1] + 0.027, [rx, rz] = FACE[s.roll]; flat.setFromEuler(e.set(rx, 0, rz)); spin.setFromAxisAngle(UP, rand(s.n + 3) * 2 - 1); flat.premultiply(spin);
    if (!s.party && q < 0.44 && w) { const hx = w.x + sin(w.ry) * 0.34, hz = w.z + cos(w.ry) * 0.34; if (q < 0.3) { die.position.set(hx + sin(t * 31) * 0.012, 0.955 + Math.abs(sin(t * 17)) * 0.03, hz + cos(t * 27) * 0.012); die.rotation.set(t * 9, t * 7, 0); } else { const k = (q - 0.3) / 0.14, hop = k < 0.6 ? lerp(0.95, y, (k / 0.6) ** 2) : y + sin(((k - 0.6) / 0.4) * PI) * 0.05; die.position.set(lerp(hx, land[0], ease(k)), hop, lerp(hz, land[1], ease(k))); spin.setFromEuler(e.set((1 - k) * 11, (1 - k) * 5, (1 - k) * 8)); die.quaternion.copy(flat).premultiply(spin); } }
    else { die.position.set(land[0], y, land[1]); die.quaternion.copy(flat); }
    table.beat = s.party ? '' : q > 0.385 && q < 0.5 ? `d${s.n}` : step ? `p${s.n}-${step}` : '';
  };
  // 玩的人什麼時候開口：喊點數、踩到星星或到家時歡呼；其他人偶爾搭腔
  table.talk = (w) => {
    const s = table.turn, q = s?.q; if (!table.on || !s) return null; const mine = s.who === w.id, look = (x, z) => { let d = (Math.atan2(x - w.x, z - w.z) - w.ry) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return Math.max(-1.1, Math.min(1.1, d)); }, luck = rand(s.n * 5 + ORDER.indexOf(w.id));
    if (s.party) return q > 0.06 && q < 0.94 && (mine || luck < 0.6) ? { yaw: 0, say: true, icon: mine ? '到家了' : '好棒', own: true } : null;
    if (mine) return q > 0.42 && q < 0.54 ? { yaw: look(die.position.x, die.position.z), say: true, icon: `${s.roll}！`, own: true } : s.star && q > 0.86 ? { yaw: 0, say: true, icon: '好耶', own: true } : null;
    const near = ORDER[(s.p + 2 + Math.floor(rand(s.n + 21) * 3)) % 5] === w.id; return near && q > 0.56 && q < 0.8 && luck < 0.75 ? { yaw: look(table.pawn[0], table.pawn[2]), say: true, icon: s.roll > 4 ? '哇' : luck < 0.35 ? '哈哈' : '♪', own: true } : null;
  };
  return table;
}

// ---- 暖光與小愛心 ----
const heartTex = (c) => canvasTex(128, 128, (g) => { const p = new Path2D(HEART); g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = '#fffaf0'; g.stroke(p); g.fillStyle = c; g.fill(p); });
const TINT = ['#ef6f63', '#f49ab0', '#f7b257'];
export function aura(scene) {
  const warm = canvasTex(256, 256, (g) => { const d = g.createRadialGradient(128, 128, 8, 128, 128, 126); d.addColorStop(0, 'rgba(255,214,150,0.85)'); d.addColorStop(0.45, 'rgba(255,196,130,0.34)'); d.addColorStop(1, 'rgba(255,190,120,0)'); g.fillStyle = d; g.fillRect(0, 0, 256, 256); }), tex = TINT.map(heartTex);
  const pools = [0, 1].map(() => {
    const g = new THREE.Group(), sprite = (map, o) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, ...o })); m.raycast = () => {}; g.add(m); return m; };
    const glow = sprite(warm, { opacity: 0, blending: THREE.AdditiveBlending }), hearts = Array.from({ length: 6 }, (_, i) => sprite(tex[i % 3], { opacity: 0 })); g.visible = false; scene.add(g); return { g, glow, hearts, k: 0 };
  });
  return { pools, update(dt, t, groups) {
    pools.forEach((p, n) => {
      const o = groups[n]; p.k += ((o ? 1 : 0) - p.k) * Math.min(1, dt * 2.5); if (o) { p.o = o; p.g.position.set(o.x, 0, o.z); } p.g.visible = p.k > 0.02; if (!p.g.visible) return;
      const wide = p.o.wide; p.glow.position.set(0, wide ? 0.95 : 0.85, 0); p.glow.scale.setScalar((wide ? 3 : 2.1) + sin(t * 1.1) * 0.06); p.glow.material.opacity = p.k * (0.42 + sin(t * 1.1) * 0.05) * (p.o.dim ?? 1);
      p.hearts.forEach((m, i) => { const q = (t / 7.2 + i / p.hearts.length) % 1, a = i * 2.4 + Math.floor(t / 7.2 + i / p.hearts.length) * 1.7, r = wide ? 0.62 : 0.2; m.position.set(cos(a) * r + sin(q * 7 + i) * 0.05, (wide ? 1.3 : 1.22) + q * 0.62, sin(a) * r * 0.6); m.scale.setScalar(0.085 + ease(q * 3) * 0.045); m.material.opacity = p.k * Math.min(1, q * 6) * Math.min(1, (1 - q) * 2.6) * 0.95; });
    });
  } };
}

// ---- 動作 ----
const soft = (r, key, vals, t, k) => { const m = ((r.mem ??= {})[key] ??= { t: -9, v: [] }); if (t - m.t > 0.4 || t < m.t || k >= 1) m.v = [...vals]; else vals.forEach((x, i) => (m.v[i] += (x - m.v[i]) * k)); m.t = t; return m.v; };
Object.assign(PROPS, { mug: mk((b) => b.cyl(0.034, 0.03, 0.075, '#f3b9a6', 0, -0.035, 0, { seg: 16 }).cyl(0.03, 0.03, 0.006, '#c98a3a', 0, 0.036, 0, { seg: 16 }).ring(0.02, 0.006, '#f3b9a6', 0.04, 0.0, 0, { seg: 14 }).tube([[-0.01, 0.06, 0], [0.01, 0.085, 0], [-0.008, 0.11, 0], [0.008, 0.135, 0]], 0.004, '#ffffff', { seg: 10 })) });
Object.assign(POSES, {
  // 並肩坐著說話。c.mate 是對方的肩膀、c.hold 是兩人牽手的地方，都是自己座標裡的 [左右, 高, 前後]；靠近對方的手用來比劃、牽手或拍拍孩子的肩膀，另一隻手拿杯子或放在腿上
  heart(r, t, c) {
    const s = r.s, q = c.seat ?? 0.57, m = c.mate, n = !m || m[0] > 0 ? 1 : -1, near = n > 0 ? 'L' : 'R', far = n > 0 ? 'R' : 'L', say = c.talk?.say, mug = r.prop('mug'), cup = mug.visible && mug.parent, lap = q + 0.13 * s, tall = c.cups;
    r.sit(q, 0.05 + sin(t * 0.9) * 0.015 + (say ? 0.03 : 0), -1.42, 0.05, n * 0.12);
    if (c.host || cup) r.feet(0.05, 0.42 * s, 0.07, 0.03); else { const k = sin(t * 1.7) * 0.16; r.leg('L', -1.42, 1.36 + k, 0.05); r.leg('R', -1.42, 1.36 - k, 0.05); } // 孩子的腳輕輕晃
    if (cup) { // 對方說話時偶爾喝一口：臉稍微轉回來，杯子送到嘴邊
      const z = (t * 0.085) % 1, sip = !say && z > 0.62 && z < 0.86 ? ease((z - 0.62) / 0.06) * ease((0.86 - z) / 0.06) : 0, my = q + (NECK + 0.05) * s, a = c.talk ? (c.talk.yaw *= 1 - sip * 0.75) : 0, [x, y, d] = soft(r, 'mug', [lerp(-n * 0.13, sin(a) * 0.2, sip), lerp(tall ? 0.8 : lap + 0.13, my, sip), lerp(tall ? 0.3 : 0.24, 0.05 + cos(a) * 0.2, sip)], t, c.k ?? 1); set(mug, x, y, d, -sip * 0.5, n > 0 ? PI : 0); r.hand(far, x - n * 0.03, y, d - 0.02, 0.5); }
    else r.hand(far, -n * 0.07 * s, lap, 0.27 * s, 0.4);
    const pat = ease(sin(t * 0.42) * 3 - 0.6);
    if (say) r.hand(near, n * (0.2 + sin(t * 2.7) * 0.05), q + (0.3 + up(sin(t * 5.4)) * 0.07) * s, 0.27 + sin(t * 3.7) * 0.03, 0.8);
    else if (m && c.host && !cup) r.hand(near, lerp(n * 0.1, m[0] * 0.8, pat), lerp(lap, m[1] + up(sin(t * 5)) * 0.025, pat), lerp(0.27 * s, m[2] - 0.06, pat), 0.5); // 拍拍孩子的肩膀
    else if (m && cup) r.hand(near, ...c.hold, 0.6); // 牽著手
    else r.hand(near, n * 0.07 * s, lap, 0.27 * s, 0.4);
    r.look3(0.04, c.talk ? c.talk.yaw : m ? Math.max(-1.1, Math.min(1.1, Math.atan2(m[0], m[2]))) : sin(t * 0.5) * 0.4);
  },
  // 玩桌遊。c.game 是這一輪進行到哪裡：輪到自己時搖骰子、丟出去、走棋子；別人玩時托著臉想、湊過去看、拍手
  game(r, t, c) {
    const g = c.game, s = r.s, y0 = 0.57; if (!g) { r.sit(y0, 0.08); r.hand('L', 0.13, 0.77, 0.27); r.hand('R', -0.12, 0.77, 0.28); r.look3(0.3, sin(t * 0.6) * 0.3); return; }
    const { q, mine } = g, [px, , pz] = g.pawn, reach = Math.min(1, 0.52 / Math.max(0.01, Math.hypot(px, pz))), clap = 0.035 + Math.abs(sin(t * 8)) * 0.07, eye = (p, dip) => r.look3(dip, Math.max(-0.9, Math.min(0.9, Math.atan2(p[0], p[2]))));
    if (g.party || (g.star && q > 0.86)) { // 歡呼
      if (mine) { const k = Math.abs(sin(t * 6)) * 0.05; r.sit(y0 + k * 0.5, -0.04); r.hand('L', 0.26 * s, y0 + 0.78 * s + k, 0.1, 1); r.hand('R', -0.26 * s, y0 + 0.78 * s + k, 0.1, 1); r.look3(-0.12, sin(t * 2) * 0.2); }
      else { r.sit(y0, 0.06); r.hand('L', clap, 0.93, 0.27, 0.8); r.hand('R', -clap, 0.93, 0.27, 0.8); r.look3(0.05, sin(t * 1.3 + r.phase) * 0.4); } return;
    }
    if (mine) {
      if (q < 0.3) { const j = sin(t * 26) * 0.018; r.sit(y0, 0.06); r.hand('L', 0.035, 0.92 + j, 0.31, 0.7); r.hand('R', -0.035, 0.92 - j, 0.31, 0.7); r.look3(0.26, 0); }
      else if (q < 0.5) { const k = ease((q - 0.3) / 0.07); r.sit(y0, 0.06 + k * 0.1); r.hand('L', 0.15, 0.775, 0.28); r.hand('R', -0.04, lerp(0.93, 0.85, k), lerp(0.3, 0.46, k)); eye(g.die, 0.34); }
      else if (q < 0.88) { r.sit(y0, 0.2); r.hand('L', 0.15, 0.775, 0.28); r.hand('R', px * reach, g.pawn[1] + 0.055, pz * reach); eye(g.pawn, 0.36); }
      else { r.sit(y0, 0.08); r.hand('L', 0.13, 0.775, 0.28); r.hand('R', -0.13, 0.775, 0.28); r.look3(0.12, 0.2); }
      return;
    }
    const mood = Math.floor(rand(g.n * 3 + g.seat) * 4), to = q < 0.5 ? g.die : g.pawn;
    r.sit(y0, mood === 1 ? 0.24 : 0.12 + sin(t * 0.8) * 0.02);
    if (mood === 0) { r.hand('L', 0.06, y0 + (NECK + 0.0) * s, 0.2, 0.8); r.hand('R', 0.04, 0.785, 0.3); } // 托著臉想
    else if (mood === 1) { r.hand('L', 0.17, 0.775, 0.33); r.hand('R', -0.17, 0.775, 0.33); } // 湊過去看
    else if (mood === 2 && q > 0.44 && q < 0.7 && g.roll > 4) { r.hand('L', clap, 0.92, 0.27, 0.8); r.hand('R', -clap, 0.92, 0.27, 0.8); }
    else { r.hand('L', 0.13, 0.775, 0.28); r.hand('R', -0.1 + sin(t * 1.4) * 0.03, 0.785 + up(sin(t * 2.6)) * 0.02, 0.3); }
    eye(to, 0.3);
  },
});
