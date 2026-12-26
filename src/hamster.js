// 四層倉鼠籠：四個籠子疊在一起，一籠一隻。每籠都有二層樓、滾輪、沙盆、喝水器、食物盆，倉鼠各做各的
// 單一籠子的座標：正面朝 +z，y=0 是籠底；整疊從地板往上放
import * as THREE from 'three';
import { INK, canvasTex } from './kit.js';
import { B, panel, group, at } from './props.js';
import { YARD } from './plan.js';

// 由上到下的四隻倉鼠
export const CAGES = [
  { name: '花生', tray: '#b9d0e8', wheel: '#6fb4dd', fur: '#efb673', back: '#d99a58', flip: true },
  { name: '奶酪', card: 'pudding', tray: '#f4f1ea', wheel: '#f08bb4', fur: '#f3d59a', back: '#e2b566' },
  { name: '莓莓', card: 'girl', tray: '#a5c49a', wheel: '#a6cf7a', fur: '#bdb6b2', back: '#8f8783' },
  { name: '雪球', tray: '#f4f1ea', wheel: '#fbfaf5', fur: '#f7f1e6', back: '#d8cbbb', flip: true },
];
const W = 0.72, D = 0.42, HIGH = 0.385, F0 = 0.085, F1 = F0 + 0.15, TOP = 0.368, WR = 0.086, PI = Math.PI;
const WHEEL = [-0.245, F0 + 0.012 + WR, -0.07], WOOD = '#dcae6e', WOOD2 = '#c48f55';

// 倉鼠可以走的點與路
const N = {
  front: [-0.245, F0, 0.1], wheel: [-0.245, F0 + 0.016, -0.07], mid: [-0.12, F0, 0.07], sand: [0.0, F0 + 0.012, 0.125], food: [0.15, F0, 0.045], drink: [0.25, F0, 0.04],
  low: [-0.13, F0, -0.115], high: [0.075, F1, -0.115], deck: [0.12, F1, -0.045], door: [0.25, F1, -0.04], house: [0.25, F1, -0.125],
};
const ROAD = [['front', 'wheel'], ['front', 'mid'], ['mid', 'sand'], ['mid', 'low'], ['mid', 'food'], ['sand', 'food'], ['food', 'drink'], ['low', 'high'], ['high', 'deck'], ['deck', 'door'], ['door', 'house']];
// 名稱：[去哪裡, 面向, 最短秒數, 最長秒數, 白天機率, 夜裡機率]；倉鼠是夜行性，白天比較常睡
const DO = {
  跑滾輪: ['wheel', PI / 2, 6, 12, 2, 5], 洗沙浴: ['sand', PI / 2, 5, 8, 1.6, 2], 吃飼料: ['food', 0, 5, 8, 1.6, 2], 喝水: ['drink', PI / 2, 4, 6, 1.3, 1.6],
  上二樓張望: ['deck', 0, 4, 8, 1.6, 2], 在小屋睡覺: ['house', 0, 12, 22, 3, 0.6], 東聞西聞: ['front', 0.3, 3, 5, 1.2, 1.5],
};

function route(a, b) {
  const from = { [a]: null }, q = [a];
  while (q.length) { const c = q.shift(); if (c === b) break; for (const [x, y] of ROAD) { const n = x === c ? y : y === c ? x : null; if (n && !(n in from)) { from[n] = c; q.push(n); } } }
  const out = []; for (let c = b; c && c !== a; c = from[c]) out.unshift(c); return out;
}

function cage(c) {
  const b = B();
  // 底盤、木屑
  b.box(W - 0.03, 0.075, D - 0.03, c.tray, 0, 0.003, 0, { r: 0.022 }).box(W + 0.012, 0.018, D + 0.012, c.tray, 0, 0.068, 0, { r: 0.007 }).box(W - 0.04, 0.012, D - 0.04, '#ecd6a4', 0, F0 - 0.012, 0, { r: 0 }); for (const x of [-1, 1]) b.box(0.03, 0.05, 0.012, c.tray, x * 0.27, 0.055, D / 2 + 0.008, { r: 0.004 });
  for (let i = 0; i < 34; i++) { const a = i * 2.399, r = Math.sqrt(i / 34); b.box(0.02, 0.004, 0.008, i % 2 ? '#f7e8c4' : '#d8bb83', Math.cos(a) * r * 0.32, F0 - 0.001, Math.sin(a) * r * 0.17, { r: 0, ry: a }); }
  // 沙盆
  b.box(0.16, 0.008, 0.11, '#8fd0dc', 0, F0, 0.125, { r: 0.003 }).box(0.145, 0.011, 0.095, '#fbf1d8', 0, F0 + 0.003, 0.125, { r: 0 }).ball(0.024, '#fff8e6', 0.045, F0 + 0.012, 0.14, { scale: [1, 0.35, 1], seg: 10 }); for (const [w, d, x, z] of [[0.16, 0.009, 0, -0.051], [0.16, 0.009, 0, 0.051], [0.009, 0.11, -0.076, 0], [0.009, 0.11, 0.076, 0]]) b.box(w, 0.028, d, '#8fd0dc', x, F0, z + 0.125, { r: 0.004 });
  // 食物盆：葵花籽與飼料
  b.cyl(0.04, 0.032, 0.022, '#f3a24a', 0.15, F0, 0.13, { seg: 16 }).cyl(0.034, 0.034, 0.005, '#8a5a3f', 0.15, F0 + 0.019, 0.13, { seg: 14 }); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.0085 * Math.sqrt(i); b.ball(0.0072, ['#f6dc8a', '#5d4a3f', '#c98f58', '#8cc760'][i % 4], 0.15 + Math.cos(a) * r, F0 + 0.026, 0.13 + Math.sin(a) * r, { seg: 6, scale: [1, 0.7, 1.4], ry: a }); }
  // 斜梯、有欄杆的二樓、小木屋
  { const [x0, , z0] = N.low, [x1] = N.high, len = Math.hypot(x1 - x0, F1 - F0) + 0.012, a = Math.atan2(F1 - F0, x1 - x0), cx = (x0 + x1) / 2, cy = (F0 + F1) / 2; b.box(len, 0.009, 0.07, WOOD, cx, cy - 0.015, z0, { rz: a, r: 0.003 }); for (let i = 1; i < 9; i++) { const k = i / 9; b.box(0.008, 0.01, 0.07, WOOD2, x0 + (x1 - x0) * k, F0 + (F1 - F0) * k - 0.01, z0, { rz: a, r: 0 }); } }
  b.box(0.28, 0.014, 0.2, WOOD, 0.215, F1 - 0.014, -0.105, { r: 0.004 }); for (let i = 0; i < 5; i++) b.box(0.004, 0.016, 0.2, WOOD2, 0.1 + i * 0.056, F1 - 0.0145, -0.105, { r: 0 }); for (let i = 0; i < 9; i++) if (i < 5 || i > 7) b.box(0.011, 0.028, 0.007, WOOD2, 0.085 + i * 0.032, F1, -0.009, { r: 0.002 });
  const hx = 0.25, hz = -0.142; b.box(0.14, 0.088, 0.008, WOOD, hx, F1, hz - 0.048).box(0.008, 0.088, 0.1, WOOD, hx - 0.066, F1, hz).box(0.008, 0.088, 0.1, WOOD, hx + 0.066, F1, hz).box(0.026, 0.088, 0.008, WOOD, hx - 0.057, F1, hz + 0.048).box(0.026, 0.088, 0.008, WOOD, hx + 0.057, F1, hz + 0.048).box(0.14, 0.016, 0.008, WOOD, hx, F1 + 0.078, hz + 0.048);
  for (const s of [-1, 1]) b.box(0.088, 0.01, 0.125, WOOD2, hx + s * 0.036, F1 + 0.096, hz, { rz: -s * 0.36, r: 0.003 });
  // 喝水器：掛在籠子側面，水管伸進來
  b.cyl(0.023, 0.023, 0.1, '#cdeaf5', W / 2 + 0.03, F0 + 0.12, 0.04, { seg: 12 }).cyl(0.0235, 0.0235, 0.055, '#8fcbe8', W / 2 + 0.03, F0 + 0.12, 0.04, { seg: 12 }).cyl(0.026, 0.024, 0.022, '#fbfaf5', W / 2 + 0.03, F0 + 0.1, 0.04, { seg: 12 }).ball(0.023, '#fbfaf5', W / 2 + 0.03, F0 + 0.22, 0.04, { scale: [1, 0.5, 1], seg: 10 });
  b.tube([[W / 2 + 0.026, F0 + 0.1, 0.04], [W / 2 - 0.02, F0 + 0.08, 0.04], [W / 2 - 0.055, F0 + 0.062, 0.04]], 0.0055, '#c9ced2', { seg: 8 }).ball(0.0062, '#e9eef0', W / 2 - 0.056, F0 + 0.06, 0.04, { seg: 6 });
  // 滾輪支架
  b.box(0.01, WR + 0.02, 0.01, '#f7f5ee', WHEEL[0], F0, WHEEL[2] - 0.052).box(0.11, 0.009, 0.045, '#f7f5ee', WHEEL[0], F0, WHEEL[2] - 0.048).cyl(0.01, 0.01, 0.025, '#d9d4c6', WHEEL[0], WHEEL[1] - 0.012, WHEEL[2] - 0.048, { rx: PI / 2, seg: 10 });
  const still = b.build();
  // 鐵網
  const w = B(), cc = '#fbfbf8', n = 18, m = 10, wire = (a, h, d, x, y, z) => w.box(a, h, d, cc, x, y, z, { r: 0 }), y0 = 0.08, h = TOP - y0, k = 0.0034;
  for (let i = 0; i <= n; i++) { for (const z of [-1, 1]) wire(k, h, k, -W / 2 + (W / n) * i, y0, (z * D) / 2); wire(k, k, D, -W / 2 + (W / n) * i, TOP, 0); } for (let i = 1; i < m; i++) for (const x of [-1, 1]) wire(k, h, k, (x * W) / 2, y0, -D / 2 + (D / m) * i);
  for (const y of [y0 + 0.004, F1 + 0.018, TOP]) for (const s of [-1, 1]) { wire(W, 0.0075, 0.0075, 0, y, (s * D) / 2); wire(0.0075, 0.0075, D, (s * W) / 2, y, 0); }
  for (const x of [-0.11, 0.11]) wire(0.006, 0.17, 0.006, x, 0.11, D / 2 + 0.006); for (const y of [0.11, 0.28]) wire(0.22, 0.006, 0.006, 0, y, D / 2 + 0.006);
  const net = w.build({ outline: false });
  const r = B(), edge = c.wheel; for (const z of [-0.036, 0.04]) r.ring(WR, 0.006, edge, 0, 0, z, { seg: 26 }); for (let i = 0; i < 22; i++) { const a = (i / 22) * PI * 2; r.box(0.011, 0.006, 0.078, i % 2 ? edge : '#ffffff', Math.cos(a) * WR, Math.sin(a) * WR - 0.003, 0.002, { r: 0, rz: a + PI / 2 }); } for (let i = 0; i < 4; i++) r.box(WR * 2, 0.006, 0.005, edge, 0, -0.003, -0.037, { r: 0, rz: (i / 4) * PI });
  const wheel = r.build({ outline: false, cast: false }); wheel.position.set(...WHEEL); return { still, net, wheel };
}

// 名牌：紙板上的字與小插圖
const nameCard = (c) => canvasTex(320, 170, (g, w, h) => {
  g.fillStyle = '#d3ab72'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b98d52'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.strokeStyle = g.fillStyle = INK; g.lineWidth = 6; g.lineJoin = 'round'; g.textBaseline = 'middle'; g.font = '800 58px "PingFang TC","Noto Sans TC","Noto Sans CJK TC",sans-serif';
  if (c.card === 'pudding') { g.beginPath(); g.moveTo(28, 118); g.lineTo(40, 66); g.quadraticCurveTo(70, 44, 100, 66); g.lineTo(112, 118); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(40, 66); g.quadraticCurveTo(54, 92, 66, 72); g.quadraticCurveTo(82, 98, 100, 66); g.stroke(); g.font = '800 54px "PingFang TC","Noto Sans TC","Noto Sans CJK TC",sans-serif'; g.fillText(c.name, 130, 90); }
  else { g.beginPath(); g.arc(80, 88, 42, 0.15 * PI, 0.85 * PI); g.stroke(); g.beginPath(); g.arc(80, 82, 50, PI, 2 * PI); g.lineTo(136, 112); g.moveTo(30, 82); g.lineTo(24, 112); g.stroke(); for (const x of [64, 96]) { g.beginPath(); g.arc(x, 92, 5, 0, 7); g.fill(); } g.fillText(c.name, 200, 90); }
});

function body({ fur, back }) { // 面朝 +z、腳底 y=0
  const root = new THREE.Group(), roll = new THREE.Group(), tilt = new THREE.Group(), mk = (f, o) => { const b = B(); f(b); return b.build({ cast: false, ...o }); };
  roll.position.y = 0.036; tilt.position.y = -0.036; root.add(roll); roll.add(tilt);
  tilt.add(mk((b) => b.ball(0.042, fur, 0, 0.042, -0.012, { scale: [0.95, 0.9, 1.3] }).ball(0.036, '#fff6e4', 0, 0.034, -0.004, { scale: [0.95, 0.85, 1.35] }).ball(0.02, back, 0, 0.074, -0.02, { scale: [0.7, 0.3, 1.8] }).ball(0.007, '#f2b5a5', 0, 0.036, -0.067, { seg: 6 })));
  const head = new THREE.Group(); head.position.set(0, 0.05, 0.042); tilt.add(head);
  head.add(mk((b) => { b.ball(0.033, fur, 0, 0.004, 0, { scale: [1.05, 0.95, 0.95] }).ball(0.017, '#fff6e4', 0, -0.006, 0.02, { scale: [1.2, 0.85, 1] }).ball(0.005, '#e58b8b', 0, 0.001, 0.037, { seg: 6 }); for (const s of [-1, 1]) b.ball(0.0135, fur, s * 0.023, 0.032, -0.006, { scale: [1, 1.1, 0.5], seg: 8 }).ball(0.008, '#f2a59d', s * 0.023, 0.032, -0.001, { scale: [1, 1.1, 0.4], seg: 6 }).ball(0.0062, INK, s * 0.0185, 0.01, 0.0265, { seg: 8 }).ball(0.002, '#ffffff', s * 0.0195, 0.0125, 0.032, { seg: 5 }).ball(0.012, '#fff6e4', s * 0.02, -0.009, 0.014, { seg: 8 }); }));
  const feet = [[1, 0.024], [-1, 0.024], [1, -0.036], [-1, -0.036]].map(([s, z]) => { const f = mk((b) => b.ball(0.0085, '#f6c3a4', 0, 0, 0, { scale: [0.9, 0.7, 1.5], seg: 8 }), { outline: false }); f.position.set(s * 0.022, 0.006, z); f.userData.z = z; tilt.add(f); return f; });
  const shade = new THREE.Mesh(new THREE.CircleGeometry(0.045, 16), new THREE.MeshBasicMaterial({ color: '#4b2f22', transparent: true, opacity: 0.22, depthWrite: false })); shade.rotation.x = -PI / 2; shade.position.y = 0.003; shade.scale.y = 1.35; root.add(shade);
  return { root, roll, tilt, head, feet };
}

const START = ['在小屋睡覺', '跑滾輪', '吃飼料', '東聞西聞'], busy = new Set(); // busy：現在有倉鼠在做的事，別隻就先做別的
function makePet(c, i) {
  const { still, net, wheel } = cage(c), h = body(c), g = new THREE.Group(); g.add(h.root, wheel);
  let out = '', at = DO[START[i]][0], path = [], job = START[i], left = 5 + i * 2.5, hop = 0, night = false, run = 0, stride = 0; const p = new THREE.Vector3(...N[at]); let ry = 0.4; busy.add(job);
  const choose = () => { const w = night ? 5 : 4, list = Object.entries(DO).filter(([k]) => !busy.has(k)); let r = Math.random() * list.reduce((s, [, d]) => s + d[w], 0); return (list.find(([, d]) => (r -= d[w]) <= 0) ?? list[0])[0]; };
  const go = (k) => { busy.delete(job); busy.add(k); job = k; const d = DO[k]; path = route(at, d[0]); left = d[2] + Math.random() * (d[3] - d[2]); };
  const pet = {
    name: c.name, go, poke() { if (hop <= 0) hop = 1; if (job === '在小屋睡覺' && !path.length) left = 0; }, look: c, leave(t) { out = t; h.root.visible = !t; }, get text() { return out || (path.length ? (path.includes('high') || path.includes('low') ? '爬樓梯' : '散步') : job); }, get where() { return p; },
    update(dt, t, min) {
      night = min < 360 || min > 1110; let pitch = 0, roll = 0, goal = ry, lift = 0, nod = 0, moving = 0, spinTo = 0;
      if (path.length) {
        const [x, y, z] = N[path[0]], dx = x - p.x, dy = y - p.y, dz = z - p.z, d = Math.hypot(dx, dy, dz), s = 0.17 * dt; moving = 1; goal = Math.atan2(dx, dz); pitch = -Math.atan2(dy, Math.hypot(dx, dz) + 1e-4) * (Math.abs(dy) > 0.02 ? 1 : 0);
        if (d <= s) { p.set(x, y, z); at = path.shift(); } else p.set(p.x + (dx / d) * s, p.y + (dy / d) * s, p.z + (dz / d) * s);
      } else {
        goal = DO[job][1]; left -= dt;
        if (job === '跑滾輪') { moving = 2.1; spinTo = -8; lift = Math.abs(Math.sin(t * 17)) * 0.004; pitch = -0.08; }
        else if (job === '洗沙浴') { roll = Math.sin(t * 4.2) * 2.5; lift = 0.004 + Math.abs(Math.sin(t * 4.2)) * 0.008; moving = 0.7; }
        else if (job === '吃飼料') { pitch = 0.12 + Math.sin(t * 1.3) * 0.12; nod = Math.sin(t * 19) * 0.07; }
        else if (job === '喝水') { pitch = -0.3; nod = Math.sin(t * 13) * 0.08; }
        else if (job === '上二樓張望') { pitch = -0.95 * Math.min(1, Math.max(0, Math.sin(t * 0.9) * 2 + 1)); goal = Math.sin(t * 0.7) * 0.9; nod = Math.sin(t * 9) * 0.05; }
        else if (job === '在小屋睡覺') { nod = 0.35; h.tilt.scale.set(1, 1 + Math.sin(t * 1.7) * 0.05, 1); }
        else { goal = 0.3 + Math.sin(t * 1.3) * 0.8; nod = Math.sin(t * 11) * 0.1; }
        if (left <= 0) go(choose());
      }
      if (job !== '在小屋睡覺' || path.length) h.tilt.scale.set(1, 1, 1);
      const k = Math.min(1, dt * 9); let dr = (goal - ry) % (PI * 2); if (dr > PI) dr -= PI * 2; if (dr < -PI) dr += PI * 2; ry += dr * k; hop = Math.max(0, hop - dt * 2.2);
      h.root.position.copy(p); h.root.rotation.y = ry; h.roll.position.y = 0.036 + lift + (hop > 0 ? Math.sin((1 - hop) * PI) * 0.09 : 0); h.roll.rotation.z += (roll - h.roll.rotation.z) * k; h.tilt.rotation.x += (pitch - h.tilt.rotation.x) * k; h.head.rotation.x += (nod - h.head.rotation.x) * Math.min(1, dt * 20);
      stride += dt * 16 * moving; h.feet.forEach((f, i) => { f.position.z = f.userData.z + (moving ? Math.sin(stride + (i === 0 || i === 3 ? 0 : PI)) * 0.011 : 0); });
      run += (spinTo - run) * Math.min(1, dt * 2.5); wheel.rotation.z += run * dt;
    },
  };
  pet.update(0.001, i * 7, 720); return { pet, still, net, moving: g };
}

// 整疊籠子放在 (x, z)；回傳由上到下的四隻倉鼠
export function hamsterTower(place, reg, x, z, ry) {
  const pets = CAGES.map((c, i) => {
    const y = (CAGES.length - 1 - i) * HIGH + 0.012, { pet, still, net, moving } = makePet(c, i), m = c.flip ? -1 : 1;
    // 左右相反的籠子：整籠轉 180 度會變成背面，所以用鏡射
    const all = group(still, net, moving); if (m < 0) mirror(still, net, moving);
    const box = new THREE.Mesh(new THREE.BoxGeometry(W, HIGH - 0.02, D), new THREE.MeshBasicMaterial({ visible: false })); box.position.y = HIGH / 2; box.userData.click = box; box.userData.hamster = pet; reg.clicks.push(box); reg.free.push(moving); all.add(box);
    if (c.card) all.add(panel(0.17, 0.09, nameCard(c), (c.card === 'girl' ? 1 : -1) * 0.2, 0.13, D / 2 + 0.014));
    place(all, x, z, ry, { y }); pet.tagAt = new THREE.Vector3(x, y + HIGH * 0.52, z); return pet;
  });
  // 籠頂：放玩具的紙箱、小木屋、托盤
  const top = B(), y = CAGES.length * HIGH + 0.006; top.box(0.34, 0.02, 0.3, '#c99a62', -0.02, y, 0, { r: 0.004 }); for (const [w, d, dx, dz] of [[0.34, 0.012, 0, 0.145], [0.34, 0.012, 0, -0.145], [0.012, 0.3, 0.165, 0], [0.012, 0.3, -0.165, 0]]) top.box(w, 0.13, d, '#c99a62', dx - 0.02, y, dz, { r: 0.004 }); top.ball(0.05, '#e8776a', -0.09, y + 0.12, 0.02).ball(0.045, '#6f9fd1', 0.02, y + 0.13, -0.05).box(0.09, 0.07, 0.07, '#f6cf6b', 0.07, y + 0.09, 0.05, { ry: 0.4, r: 0.012 });
  top.box(0.13, 0.09, 0.11, WOOD, 0.26, y, 0.05).cyl(0.026, 0.026, 0.004, '#5b4038', 0.26, y + 0.045, 0.106, { rx: PI / 2 }); for (const s of [-1, 1]) top.box(0.09, 0.01, 0.13, WOOD2, 0.26 + s * 0.034, y + 0.105, 0.05, { rz: -s * 0.55, r: 0.003 }); top.box(0.2, 0.025, 0.16, '#f4f1ea', -0.29, y, 0.05, { r: 0.01, ry: 0.1 });
  place(top.build(), x, z, ry, { solid: [W + 0.06, D + 0.03] }); return pets;
}
// 左右鏡射：頂點翻面並把三角形順序反過來，描邊與光影才會正確；會動的部分交給外層縮放
function mirror(still, net, moving) {
  for (const o of [still, net]) { const g = o.geometry; for (const n of ['position', 'normal']) { const a = g.attributes[n]; for (let i = 0; i < a.count; i++) a.setX(i, -a.getX(i)); } for (const n of Object.keys(g.attributes)) { const a = g.attributes[n], s = a.itemSize, v = a.array; for (let i = 0; i < a.count; i += 3) for (let k = 0; k < s; k++) { const q = v[(i + 1) * s + k]; v[(i + 1) * s + k] = v[(i + 2) * s + k]; v[(i + 2) * s + k] = q; } } }
  moving.scale.x = -1;
}
export const JOBS = Object.keys(DO);

// ---- 放風 ----
// 有人陪玩時，倉鼠一隻隻從籠子跳下來，在小孩們的臥室地板上跑；人要離開了就自己跑回籠子。能跑的範圍 YARD 寫在 plan.js
const BIG = 1.45; // 在地板上畫大一點，才看得清楚
export function playground(scene, reg, nav) {
  const inside = (x, z) => YARD.some(([a, b, c, d]) => x >= a && x <= c && z >= b && z <= d) && nav.dist(x, z) > 0.06; let feet = [], hosts = [];
  const clear = (x0, z0, x1, z1) => { for (let i = 1; i <= 14; i++) { const x = x0 + ((x1 - x0) * i) / 14, z = z0 + ((z1 - z0) * i) / 14; if (!inside(x, z) || (i > 5 && feet.some(([a, b, r]) => Math.hypot(x - a, z - b) < r))) return false; } return true; };
  const spot = () => { for (let i = 0; i < 60; i++) { const [a, b, c, d] = YARD[Math.random() < 0.88 ? 0 : 1], x = a + Math.random() * (c - a), z = b + Math.random() * (d - b); if (inside(x, z) && !feet.some(([p, q, r]) => Math.hypot(x - p, z - q) < r)) return [x, z]; } return [1.7, -1.3]; };
  const runners = reg.pets.map((pet, i) => {
    const h = body(pet.look), cage = pet.tagAt.clone(), foot = [1.66 + i * 0.19, -0.66]; h.root.visible = false; scene.add(h.root); reg.free.push(h.root); reg.clicks.push(h.root); h.root.traverse((o) => (o.userData.click = h.root)); h.root.userData.hamster = pet; const poke = pet.poke; const r = { pet, h, cage, foot, state: 'in', k: 0, x: foot[0], z: foot[1], ry: PI, goal: PI, to: null, rest: 0, stride: 0, jump: 0, act: '', wait: 0.5 + i * 0.8 }; pet.poke = () => { poke(); r.jump = 1; }; return r;
  });
  // 下一步做什麼：跑去別的地方、去吃地上的飼料、去聞聞陪牠玩的人、追另一隻
  function decide(r, i) {
    const w = hosts[Math.floor(Math.random() * hosts.length)], q = Math.random(), pts = []; r.act = '在地板上跑跑';
    if (w && q < 0.24) { const c = Math.cos(w.ry), s = Math.sin(w.ry), a = Math.random() * 0.24 - 0.12; pts.push([w.x + (0.3 + a) * c + 0.56 * s, w.z - (0.3 + a) * s + 0.56 * c, '吃地上的飼料', 2.6]); }
    else if (w && q < 0.42) { const c = Math.cos(w.ry), s = Math.sin(w.ry), a = -0.05 + Math.random() * 0.12; pts.push([w.x + a * c + 0.52 * s, w.z - a * s + 0.52 * c, `聞聞${w.name}`, 2.2]); }
    else if (q < 0.55) { const o = runners[(i + 1 + Math.floor(Math.random() * 3)) % 4]; if (o.state === 'run') pts.push([o.x + 0.12, o.z + 0.05, `追著${o.pet.name}跑`, 0.5]); }
    for (let n = 0; n < 10; n++) pts.push([...spot(), '東聞西聞', 0.4 + Math.random() * 1.6]); const p = pts.find(([x, z]) => clear(r.x, r.z, x, z)); if (p) { r.to = p; r.v = 0.5 + Math.random() * 0.55; } else r.rest = 0.6;
  }
  function update(dt, t, playing, people, snap) {
    hosts = playing; feet = people.filter((w) => w.x > 0 && w.z < 0).map((w) => [w.x, w.z, 0.3]); const on = playing.length > 0;
    runners.forEach((r, i) => {
      if (snap) { r.state = on ? 'run' : 'in'; r.to = null; r.rest = Math.random(); if (on) { [r.x, r.z] = spot(); r.act = '在地板上跑跑'; } }
      if (on) r.wait -= dt; else r.wait = 0.4 + i * 0.8;
      if (r.state === 'in' && on && r.wait <= 0) { r.state = 'down'; r.k = 0; } else if (r.state === 'run' && !on) { r.state = 'back'; r.to = [...r.foot, '跑回籠子', 0]; r.v = 1.25; }
      r.h.root.visible = r.state !== 'in'; if (r.state === 'in') { r.pet.leave(''); r.pet.tagAt.copy(r.cage); return; }
      let y = 0, size = BIG, moving = 0, nod = 0, pitch = 0;
      if (r.state === 'down' || r.state === 'up') {
        r.k = Math.min(1, r.k + dt / 0.75); const k = r.state === 'down' ? r.k : 1 - r.k, cz = r.cage.z - 0.24, cy = r.cage.y - 0.12; r.x = r.cage.x + (r.foot[0] - r.cage.x) * k; r.z = cz + (r.foot[1] - cz) * k; y = cy * (1 - k * k) + Math.sin(k * PI) * 0.12; size = 1 + (BIG - 1) * k; r.goal = r.state === 'down' ? PI : 0; pitch = r.state === 'down' ? 0.4 : -0.7; r.act = r.state === 'down' ? '跳出籠子' : '跳回籠子';
        if (r.k >= 1) { r.state = r.state === 'down' ? 'run' : 'in'; r.k = 0; r.to = null; r.rest = 0.2; }
      } else if (r.to) {
        const dx = r.to[0] - r.x, dz = r.to[1] - r.z, d = Math.hypot(dx, dz), s = r.v * dt; r.goal = Math.atan2(dx, dz); moving = r.v * 2.6; y = Math.abs(Math.sin(t * 15 + i)) * 0.012;
        if (d <= s) { r.x = r.to[0]; r.z = r.to[1]; r.rest = r.to[3]; if (r.state === 'run') r.act = r.to[2]; r.to = null; if (r.state === 'back') { r.state = 'up'; r.k = 0; } } else { r.x += (dx / d) * s; r.z += (dz / d) * s; if (r.state === 'back') r.act = '跑回籠子'; }
      } else {
        r.rest -= dt; const eat = r.act === '吃地上的飼料', w = hosts[0]; nod = Math.sin(t * (eat ? 19 : 11) + i) * 0.1; if (eat) pitch = 0.12 + Math.sin(t * 1.3) * 0.12; else if (w && r.act.startsWith('聞聞')) { r.goal = Math.atan2(w.x - r.x, w.z - r.z); pitch = -0.75; }
        if (r.rest <= 0) decide(r, i);
      }
      r.jump = Math.max(0, r.jump - dt * 2.2); let dr = (r.goal - r.ry) % (PI * 2); if (dr > PI) dr -= PI * 2; if (dr < -PI) dr += PI * 2; const k = Math.min(1, dt * 11); r.ry += dr * k; r.stride += dt * 16 * moving;
      r.h.root.position.set(r.x, y + 0.004 + (r.jump > 0 ? Math.sin((1 - r.jump) * PI) * 0.12 : 0), r.z); r.h.root.rotation.y = r.ry; r.h.root.scale.setScalar(size); r.h.tilt.rotation.x += (pitch - r.h.tilt.rotation.x) * k; r.h.head.rotation.x += (nod - r.h.head.rotation.x) * Math.min(1, dt * 20); r.h.feet.forEach((f, n) => { f.position.z = f.userData.z + (moving ? Math.sin(r.stride + (n === 0 || n === 3 ? 0 : PI)) * 0.013 : 0); });
      r.pet.leave(r.act); r.pet.tagAt.set(r.x, y + 0.2, r.z);
    });
  }
  return { update, runners, inside };
}
