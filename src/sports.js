// 庭園裡的活動：沿著街道慢跑、騎腳踏車、打羽球、拿相機拍照；還有下雨天撐的傘。
// 這裡放動作、道具和羽球怎麼飛；什麼時候做寫在 schedule.js，在哪裡做寫在 activities.js
import * as THREE from 'three';
import { canvasTex } from './kit.js';
import { B, shade } from './props.js';
import { G, COURT, RIDE } from './grounds.js';
import { POSES, PROPS, NECK, mk, set, up } from './people.js';

const PI = Math.PI, HIP = 0.78, sin = Math.sin, cos = Math.cos, lerp = (a, b, k) => a + (b - a) * k, ease = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
const rand = (a) => { const x = Math.sin(a * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };

// ---- 腳踏車：面朝 +z，輪子貼著 y=0；userData.turn 讓輪子和踏板轉動 ----
const WHEEL = 0.3, CRANK = 0.1;
export function bicycle(color, k = 1) {
  const g = new THREE.Group(), f = B(), ink = '#4a4b55', bb = [0, 0.3, -0.05], seat = [0, 0.74, -0.21], head = [0, 0.74, 0.31], front = [0, WHEEL, 0.47], back = [0, WHEEL, -0.47];
  const bar = (a, b, r = 0.019, c = color) => f.tube([a, a.map((v, i) => (v + b[i]) / 2), b], r, c, { seg: 4 });
  bar(bb, seat); bar([0, 0.68, -0.19], [0, 0.69, 0.3]); bar(bb, [0, 0.62, 0.34]); for (const x of [-0.035, 0.035]) { bar([x, 0.3, -0.05], [x, WHEEL, -0.47], 0.011); bar([x, 0.66, -0.18], [x, WHEEL, -0.47], 0.011); bar([x, 0.6, 0.35], [x, WHEEL, 0.47], 0.013, '#d9dde0'); }
  bar([0, 0.58, 0.355], [0, 0.93, 0.25], 0.017, '#d9dde0'); f.tube([[-0.22, 0.96, 0.17], [-0.12, 0.95, 0.235], [0.12, 0.95, 0.235], [0.22, 0.96, 0.17]], 0.013, '#d9dde0', { seg: 14 }); for (const x of [-0.215, 0.215]) f.cyl(0.018, 0.018, 0.085, ink, x, 0.92, 0.15, { rx: PI / 2 - 0.25 });
  f.box(0.13, 0.045, 0.23, '#6a4a3a', 0, 0.755, -0.22, { r: 0.02 }).box(0.24, 0.15, 0.17, '#d9b478', 0, 0.68, 0.46, { r: 0.012 }).box(0.255, 0.018, 0.185, '#b98548', 0, 0.82, 0.46, { r: 0.006 }).ball(0.026, '#fff4c2', 0, 0.64, 0.41, { seg: 8 }).box(0.1, 0.03, 0.03, '#e8453c', 0, 0.6, -0.3, { r: 0.008 });
  for (const [, y, z] of [front, back]) f.add(new THREE.TorusGeometry(WHEEL + 0.03, 0.011, 5, 18, PI * 0.8), shade(color, -0.06), 0, y, z, { ry: PI / 2, rx: 0 }); g.add(f.build());
  const spin = [front, back].map((p) => { const w = B(); w.ring(WHEEL - 0.022, 0.022, ink, 0, 0, 0, { ry: PI / 2, seg: 28 }).cyl(0.024, 0.024, 0.07, '#c9ced2', 0, -0.035, 0, { rz: PI / 2, seg: 8 }); for (let i = 0; i < 6; i++) w.box(0.006, (WHEEL - 0.03) * 2, 0.006, '#dfe5e8', 0, -(WHEEL - 0.03) * cos((i * PI) / 6), -(WHEEL - 0.03) * sin((i * PI) / 6), { r: 0, rx: (i * PI) / 6 }); const m = w.build(); m.position.set(...p); g.add(m); return m; });
  const crank = B().cyl(0.045, 0.045, 0.014, ink, 0.03, -0.007, 0, { rz: PI / 2, seg: 14 }).box(0.014, 0.022, CRANK + 0.02, '#c9ced2', 0.055, -0.011, CRANK / 2, { r: 0 }).box(0.014, 0.022, CRANK + 0.02, '#c9ced2', -0.055, -0.011, -CRANK / 2, { r: 0 }).box(0.08, 0.018, 0.06, ink, 0.1, -0.009, CRANK, { r: 0.004 }).box(0.08, 0.018, 0.06, ink, -0.1, -0.009, -CRANK, { r: 0.004 }).build(); crank.position.set(...bb); g.add(crank);
  g.scale.setScalar(k); g.userData.k = k; g.userData.turn = (d) => { spin.forEach((m) => (m.rotation.x = (d / (WHEEL * k)) % (PI * 2))); crank.rotation.x = (d / (WHEEL * k) / 2.1) % (PI * 2); }; return g;
}
const BIKE = [['#e8833a', 0.86], ['#5b8fcb', 1], ['#e59ab0', 0.94]];

// ---- 傘 ----
const SHADE = { dad: '#4d7fb8', mom: '#e8776a', haru: '#55b5ab', natsu: '#b195dc', umi: '#f3c64a' };
function umbrella(c) {
  const g = new THREE.Group(), b = B(), n = 8, R = 0.5, H = 0.17; const pos = [], at = (i, k) => { const a = (i / n) * PI * 2, sag = 1 - 0.07 * k * k; return [cos(a) * R * k * sag, H * (1 - k ** 2.2), sin(a) * R * k * sag]; }, mid = (i, k) => { const a = ((i + 0.5) / n) * PI * 2; return [cos(a) * R * k * 0.94, H * (1 - k ** 2) + 0.012 * k, sin(a) * R * k * 0.94]; };
  for (let i = 0; i < n; i++) { const o = B(), t = []; for (const [k0, k1] of [[0, 0.36], [0.36, 0.7], [0.7, 1]]) { const p = [at(i, k0), mid(i, k0), at(i + 1, k0)], q = [at(i, k1), mid(i, k1), at(i + 1, k1)]; for (const j of [0, 1]) t.push(p[j], q[j + 1], q[j], p[j], p[j + 1], q[j + 1]); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(t.flat(), 3)); geo.computeVertexNormals(); o.add(geo, i % 2 ? shade(c, 0.08) : c, 0, 0, 0); pos.push(o.parts[0]); }
  const top = B(); top.parts = pos; const m = top.build(); m.material = m.material.clone(); m.material.side = THREE.DoubleSide; g.add(m);
  b.cyl(0.009, 0.009, 0.74, '#8a5a3f', 0, -0.57, 0, { seg: 8 }).cyl(0.004, 0.012, 0.06, '#f3c64a', 0, H, 0, { seg: 8 }).tube([[0, -0.55, 0], [0, -0.62, 0], [0.025, -0.65, 0], [0.05, -0.62, 0]], 0.012, '#6a4a3a', { seg: 10 }); g.add(b.build({ cast: false })); return g;
}
Object.assign(PROPS, {
  brella: (r) => umbrella(SHADE[r.id]),
  brellaShut: (r) => B().cyl(0.034, 0.008, 0.52, SHADE[r.id], 0, -0.56, 0, { seg: 10 }).cyl(0.012, 0.03, 0.05, shade(SHADE[r.id], -0.08), 0, -0.05, 0, { seg: 10 }).tube([[0, -0.03, 0], [0, 0.03, 0], [0, 0.06, 0.025], [0, 0.03, 0.05]], 0.012, '#6a4a3a', { seg: 10 }).build({ cast: false }),
  bike: (r) => { const [c, k] = BIKE[RIDE[r.id]]; return bicycle(c, k); },
  racket: (r) => { const c = { dad: '#5b8fcb', mom: '#e8776a', haru: '#55b5ab', natsu: '#b195dc', umi: '#8ec255' }[r.id], g = B(); g.cyl(0.014, 0.016, 0.13, '#4a4b55', 0, -0.05, 0, { seg: 8 }).cyl(0.007, 0.008, 0.2, '#d9dde0', 0, 0.08, 0, { seg: 8 }).ring(0.095, 0.0085, c, 0, 0.385, 0, { scale: [1, 1.18, 1], seg: 24 }); for (let i = -3; i <= 3; i++) g.box(0.0025, 0.2 * Math.sqrt(1 - (i / 4) ** 2), 0.0025, '#fffaf0', i * 0.024, 0.385 - 0.1 * Math.sqrt(1 - (i / 4) ** 2), 0, { r: 0 }).box(0.18 * Math.sqrt(1 - (i / 4) ** 2), 0.0025, 0.0025, '#fffaf0', 0, 0.385 + i * 0.027, 0, { r: 0 }); return g.build({ cast: false }); },
  camera: mk((b) => b.box(0.15, 0.09, 0.055, '#3f4250', 0, -0.045, 0, { r: 0.014 }).box(0.152, 0.03, 0.057, '#c9b48f', 0, -0.012, 0, { r: 0.01 }).box(0.05, 0.026, 0.04, '#3f4250', 0, 0.043, 0, { r: 0.008 }).cyl(0.034, 0.036, 0.05, '#2f313b', 0, -0.025, 0.05, { rx: PI / 2, seg: 18 }).cyl(0.027, 0.027, 0.006, '#8fc6f0', 0, -0.003, 0.076, { rx: PI / 2, seg: 18 }).ball(0.008, '#e8453c', 0.055, 0.047, 0.0, { seg: 8 })),
  flash: () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { g.translate(64, 64); g.fillStyle = '#fffef0'; for (let i = 0; i < 8; i++) { g.rotate(PI / 4); g.beginPath(); g.moveTo(-7, 0); g.lineTo(0, i % 2 ? -38 : -62); g.lineTo(7, 0); g.fill(); } g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fill(); }), transparent: true, depthWrite: false })); m.raycast = () => {}; return m; },
  // 剛拍好的那一張：拍立得慢慢浮上來
  snap: () => { const g = new THREE.Group(); SNAP.forEach((draw) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(150, 176, (c) => { c.fillStyle = '#4b342b'; c.beginPath(); c.roundRect(2, 2, 146, 172, 10); c.fill(); c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(6, 6, 138, 164, 7); c.fill(); c.save(); c.beginPath(); c.rect(17, 17, 116, 112); c.clip(); c.translate(17, 17); draw(c); c.restore(); }), transparent: true, depthWrite: false })); m.raycast = () => {}; g.add(m); }); return g; },
});
const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, wash = (g, a, b, y) => { g.fillStyle = a; g.fillRect(0, 0, 116, 112); g.fillStyle = b; g.fillRect(0, y, 116, 112); };
const SNAP = [
  (g) => { wash(g, '#bfe6f2', '#a9d58f', 74); for (let i = 0; i < 12; i++) { g.save(); g.translate(58, 50); g.rotate((i / 12) * PI * 2); g.fillStyle = '#ffd23f'; g.beginPath(); g.ellipse(0, -26, 7, 14, 0, 0, 7); g.fill(); g.restore(); } dot(g, 58, 50, 17, '#7a4a30'); g.fillStyle = '#6fa84f'; g.fillRect(55, 76, 6, 40); },
  (g) => { wash(g, '#7accd2', '#7accd2', 0); for (const [x, y, a, c] of [[42, 42, 0.5, '#ee6f3c'], [76, 74, -0.6, '#fffaf0']]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 24, 9, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-20, 0); g.lineTo(-36, -9); g.lineTo(-36, 9); g.fill(); g.restore(); } dot(g, 92, 24, 11, '#6fb35a'); },
  (g) => { wash(g, '#ffe9c2', '#dd8763', 76); dot(g, 62, 36, 11, '#f6cfae'); g.strokeStyle = '#5b8fcb'; g.lineWidth = 13; g.lineCap = 'round'; const l = (...p) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }; l([58, 52], [54, 70]); g.lineWidth = 7; g.strokeStyle = '#5f6472'; l([54, 72], [70, 80], [66, 98]); l([54, 72], [40, 84], [24, 82]); g.strokeStyle = '#f6cfae'; g.lineWidth = 6; l([58, 52], [74, 60], [82, 50]); l([57, 52], [42, 58], [38, 68]); },
  (g) => { wash(g, '#ffdcc0', '#a9d58f', 84); g.fillStyle = '#ee5a34'; for (let i = 0; i < 16; i++) dot(g, 28 + (i % 6) * 13, 24 + Math.floor(i / 6) * 14 + (i % 2) * 6, 9, i % 3 ? '#ee5a34' : '#f7a04a'); g.fillStyle = '#a87850'; g.fillRect(56, 56, 8, 40); },
];

export const SNAP_AT = 0.51; // 拍照一輪 3.4 秒，進行到這裡時按快門
// 下雨天撐傘走路、進屋前收傘：左手拿傘，右手照常
export function hold(r, t, c) {
  const s = r.s, q = r.goal[0].p.y * s; if (c.brella === 'open') { const x = 0.1 * s, y = q + 0.36 * s, o = r.prop('brella'); r.hand('L', x, y, 0.17 * s, 0.7); set(o, x - 0.02, y + 0.56, 0.12 * s, -0.09, 0, 0.05 + sin(t * 2.1) * 0.02); o.scale.setScalar(0.98 * Math.max(0.94, s)); }
  else { r.hand('L', 0.2 * s, q - 0.02, 0.06); set(r.prop('brellaShut'), 0.205 * s, q - 0.04, 0.075, 0.12); }
}

// ---- 動作 ----
Object.assign(POSES, {
  run(r, t, c) {
    const a = c.stride, s = r.s, L = sin(a), up2 = Math.abs(cos(a)); r.body((HIP - 0.035 + up2 * 0.05) * s, 0, 0, 0.17, L * 0.16);
    for (const [k, q] of [['L', a], ['R', a + PI]]) r.leg(k, -0.12 - sin(q) * 0.82, 0.3 + up(cos(q)) * 1.25 + up(sin(q)) * 0.25, 0.03);
    r.hand('L', 0.2 * s, (1.0 + L * 0.06) * s, (0.17 - L * 0.17) * s, 1); r.hand('R', -0.2 * s, (1.0 - L * 0.06) * s, (0.17 + L * 0.17) * s, 1); r.look3(-0.06, 0, L * 0.03);
  },
  bike(r, t, c) {
    const s = r.s, b = r.prop('bike'), k = b.userData.k ?? 1, d = c.dist ?? 0, a = d / (WHEEL * k) / 2.1; b.userData.turn?.(d); set(b, 0, 0, 0, 0, 0, sin(a) * 0.02); b.scale.setScalar(k);
    const y = 0.8 * k + 0.085 * s, z = -0.2 * k; r.body(y, z, 0, 0.47, 0, sin(a) * 0.025); const py = (q) => 0.3 * k - sin(q) * CRANK * k + 0.085, pz = (q) => -0.05 * k + cos(q) * CRANK * k + 0.0;
    r.foot('L', py(a), pz(a), 0.04); r.foot('R', py(a + PI), pz(a + PI), 0.04); r.hand('L', 0.2 * k, 0.985 * k, 0.17 * k, 0.8); r.hand('R', -0.2 * k, 0.985 * k, 0.17 * k, 0.8); r.look3(-0.36, sin(t * 0.5) * 0.12);
  },
  // 並肩散步：靠裡面的手牽在一起，輪流轉頭看著對方說話；下雨時爸爸撐傘，媽媽挽著他
  stroll(r, t, c) {
    const s = r.s, a = c.stride, dad = r.id === 'dad', [near, out] = dad ? ['R', 'L'] : ['L', 'R'], x = dad ? -1 : 1, wet = c.wet, turn = ease((sin(t * 0.55 + (dad ? 0 : 1.7)) + 0.35) * 1.4), lift = up(sin(t * 1.7 + (dad ? 0 : 3)));
    r.body((HIP - 0.012 + Math.abs(cos(a)) * 0.018) * s, 0, 0, 0.03, sin(a) * 0.05); for (const [k, q] of [['L', a], ['R', a + PI]]) r.leg(k, -sin(q) * 0.36, 0.1 + up(cos(q)) * 0.55, 0.02);
    if (wet && dad) { r.hand('R', -0.13, 1.08 * s, 0.17, 0.7); set(r.prop('brella'), -0.15, 1.08 * s + 0.56, 0.12, -0.05, 0, 0.05); r.prop('brella').scale.setScalar(1.22); } else if (wet) r.hand('L', 0.2, 1.0 * s, 0.13, 1); else r.hand(near, x * 0.21, 0.79 * s, 0.03 + (c.mate ? 0.03 * sin(a) : 0), 0.7);
    r.hand(out, -x * (0.22 + 0.04 * lift * turn) * s, (0.8 + 0.28 * lift * turn) * s, (0.05 + 0.2 * lift * turn - (1 - turn) * sin(a) * 0.12) * s, 1); r.look3(-0.02, x * turn * 0.95, x * 0.05 * turn);
  },
  // c.play：swing 是揮拍的進度（-1 還沒、0 打到、1 收拍），cheer 得分時跳一下，hold 發球的人手上拿著球
  shuttle(r, t, c) {
    const s = r.s, p = c.play ?? { swing: -1 }, q = p.swing, g = r.prop('racket'), hop = Math.abs(sin(t * 5.2)) * 0.022, on = q > -1 && q < 1, step = p.move ?? 0; let hx = -0.28, hy = 1.03, hz = 0.27, tilt = 0.25, roll = 0.35;
    if (on) { const e = q < 0 ? ease(q + 1) : ease(q); const A = q < 0 ? [-0.28, 1.03, 0.27, 0.25, 0.35] : [-0.2, 1.63, 0.2, 0.3, 0.05], M = [-0.3, 1.45, -0.13, -1.0, 0.25], Zz = q < 0 ? [-0.2, 1.63, 0.2, 0.3, 0.05] : [0.05, 1.0, 0.36, 2.0, -0.25]; const v = q < 0 ? (e < 0.6 ? A.map((x, i) => lerp(x, M[i], e / 0.6)) : M.map((x, i) => lerp(x, Zz[i], (e - 0.6) / 0.4))) : A.map((x, i) => lerp(x, Zz[i], e)); [hx, hy, hz, tilt, roll] = v; }
    const jump = on ? up(cos((q * PI) / 2)) * 0.05 : p.cheer ? Math.abs(sin(t * 9)) * 0.13 : hop; r.body((HIP - 0.07) * s + jump, 0, 0, on ? 0.12 + q * 0.12 : 0.16, on ? -0.2 + q * 0.3 : 0); const w = sin(t * 11) * step; r.foot('L', 0.06 + jump + up(w) * 0.1, (0.13 + w * 0.05) * s, 0.13); r.foot('R', 0.06 + jump + up(-w) * 0.1, (-0.11 - w * 0.05) * s, 0.13);
    if (p.cheer) { r.hand('L', 0.3 * s, 1.6 * s, 0.1, 1); hx = -0.3; hy = 1.55; hz = 0.1; tilt = 0; roll = 0.2; } else if (p.hold) r.hand('L', 0.08 * s, 0.98 * s, 0.33 * s); else r.hand('L', 0.27 * s, (on ? 1.3 : 1.04) * s, 0.2 * s, 0.9);
    r.hand('R', hx * s, hy * s, hz * s, 0.7); set(g, hx * s - 0.005, hy * s + 0.02, hz * s + 0.02, tilt, 0, roll); r.look3(p.cheer ? -0.1 : p.tilt ?? -0.2, p.yaw ?? 0);
  },
  // 拿相機拍照：對準一下、按快門（閃光）、低頭看剛拍的那一張。c.low：蹲著拍
  photo(r, t, c) {
    const s = r.s, q = (c.here % 3.4) / 3.4, shoot = q < 0.7, low = c.low && shoot, y = low ? 0.4 : HIP, cam = r.prop('camera'), f = r.prop('flash'), pic = r.prop('snap'), eye = (y + NECK + 0.17) * s, tip = c.tilt ?? 0;
    r.body(y * s, low ? -0.05 : 0, 0, low ? 0.12 : 0.05); low ? r.feet(0.045, 0.05, 0.16, 0.05) : r.bothLegs(0, 0.02, 0.05);
    if (shoot) { const z = 0.27 * s; r.hand('L', 0.085, eye - 0.045, z - 0.03, 0.9); r.hand('R', -0.085, eye - 0.045, z - 0.03, 0.9); set(cam, 0, eye, z, tip); r.look3(0.03 + tip, 0, sin(t * 0.8) * 0.04); } else { r.hand('L', 0.085, eye - 0.4 * s, 0.26 * s, 0.6); r.hand('R', -0.085, eye - 0.4 * s, 0.26 * s, 0.6); set(cam, 0, eye - 0.35 * s, 0.28 * s, -0.5); r.look3(0.4); }
    const k = (q - 0.5) / 0.055; f.position.set(0.02, eye + 0.03, 0.36 * s); f.scale.setScalar(k > 0 && k < 1 ? 0.18 + sin(k * PI) * 0.34 : 0.001);
    const e = (q - 0.56) / 0.42, n = c.pic ?? 0; pic.position.set(0.34, eye - 0.12 + ease(e) * 0.42, 0.1); pic.children.forEach((m, i) => { const on = i === n % SNAP.length && e > 0 && e < 1, z = on ? Math.min(1, e * 6, (1 - e) * 5) : 0; m.visible = on; m.scale.set(0.2 * z + 0.001, 0.235 * z + 0.001, 1); });
  },
});

// ---- 羽球：兩邊輪流打，打到第 12 拍球落地，得分的那邊跳一下，再重新發球 ----
const BEAT = 1.05, RALLY = 12, ROUND = RALLY + 3, floor = G + 0.03;
export function badminton(scene) {
  const ball = B().ball(0.022, '#fff6e2', 0, 0, 0, { seg: 8 }).cyl(0.042, 0.018, 0.06, '#ffffff', 0, 0.008, 0, { seg: 10, open: true }).cyl(0.043, 0.041, 0.01, '#8fd0dc', 0, 0.058, 0, { seg: 10 }).build({ cast: false }); ball.scale.setScalar(1.35); scene.add(ball); const at = new Map(), pos = new THREE.Vector3(), old = new THREE.Vector3(), UP = new THREE.Vector3(0, -1, 0); let beat = '';
  function update(t, players) {
    const side = [players.filter((w) => w.spot[0] < COURT.x), players.filter((w) => w.spot[0] > COURT.x)], on = side[0].length > 0 && side[1].length > 0; ball.visible = on; beat = ''; at.clear(); if (!on) { for (const w of players) at.set(w, { x: w.spot[0], z: w.spot[1], swing: -1 }); return; }
    const n = Math.floor(t / BEAT), q = t / BEAT - n, round = Math.floor(n / ROUND), i = n % ROUND, base = n - i, first = round % 2;
    // 第 j 拍是誰打、在哪裡打到球
    const who = (j) => { const l = side[(j + first) % 2]; return l[Math.floor(rand(base + j * 3.7) * l.length)]; }, spot = (j) => { const w = who(j), s = w.spot[0] < COURT.x ? -1 : 1; return [w.spot[0] + (rand(base + j * 1.3) - 0.5) * 0.7 * s, w.spot[1] + (rand(base + j * 2.1) - 0.5) * 0.6]; }, high = (j) => { const w = who(j); return G + 2.0 * w.h / 1.6; };
    const L = Math.min(i, RALLY), fly = i < RALLY, last = who(RALLY - 1), win = last.spot[0] < COURT.x;
    for (const w of players) {
      const [hx, hz] = [w.spot[0], w.spot[1]]; let x = hx, z = hz, swing = -1, move = 0, near = 9; for (let j = Math.max(0, i - 1); j <= Math.min(RALLY - 1, i + 1); j++) if (who(j) === w) { const d = n - i + j - t / BEAT, k = Math.abs(d) < 1.1 ? ease(1 - Math.abs(d) / 1.1) : 0, [px, pz] = spot(j); if (Math.abs(d) < near) { near = Math.abs(d); x = lerp(hx, px + (hx < COURT.x ? -0.12 : 0.12), k); z = lerp(hz, pz - (hx < COURT.x ? 0.2 : -0.2), k); move = Math.abs(d) > 0.12 ? 0.8 : 0; swing = Math.max(-1, Math.min(1, -d * 2.6)); } }
      const serve = i >= RALLY + 1 && w === [...side[(round + 1) % 2]][Math.floor(rand(base + ROUND) * side[(round + 1) % 2].length)]; at.set(w, { x, z, swing, move, cheer: i === RALLY && (hx < COURT.x) === win, hold: serve });
    }
    if (fly) { const [ax, az] = spot(L), end = L === RALLY - 1, [bx, bz] = end ? [COURT.x + (win ? 1 : -1) * 1.9, COURT.z + (rand(base) - 0.5) * 1.6] : spot(L + 1), ay = high(L), by = end ? floor : high(L + 1), k = 1 - (1 - q) ** 1.25; pos.set(lerp(ax, bx, k), lerp(ay, by, k) + 4 * k * (1 - k) * (end ? 0.75 : 0.95 + rand(base + L) * 0.5), lerp(az, bz, k)); beat = `${n}`; }
    else if (i > RALLY) { const w = [...at].find(([, p]) => p.hold)?.[0]; if (w) { const s = w.p.root.rotation.y, p = at.get(w); pos.set(p.x + sin(s) * 0.36 + cos(s) * 0.08, G + 1.02 * w.h / 1.6, p.z + cos(s) * 0.36 - sin(s) * 0.08); } }
    old.subVectors(pos, ball.position); if (fly && old.lengthSq() > 1e-6) ball.quaternion.setFromUnitVectors(UP, old.normalize()); else if (!fly) ball.rotation.set(i === RALLY ? 1.4 : 0, 0, 0); ball.position.copy(pos);
    for (const [w, p] of at) { const dx = pos.x - p.x, dz = pos.z - p.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz), face = w.spot[4]; let y = (a - face) % (PI * 2); if (y > PI) y -= PI * 2; if (y < -PI) y += PI * 2; p.yaw = Math.max(-0.9, Math.min(0.9, y)); p.tilt = Math.max(-0.75, Math.min(0.5, -Math.atan2(pos.y - G - 1.35 * w.h / 1.6, Math.max(0.3, d)))); }
  }
  return { update, of: (w) => at.get(w), get on() { return ball.visible; }, get beat() { return beat; } };
}

