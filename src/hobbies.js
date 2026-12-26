// 孩子們各自喜歡做的事：拉筋劈腿、跟著音樂跳舞、跳起來碰門框、玩積木、發明小東西、做實驗、畫畫。
// 這裡只放動作與小道具；什麼時候做寫在 schedule.js，在哪裡做寫在 activities.js
import * as THREE from 'three';
import { canvasTex, glowMat, panel } from './kit.js';
import { B } from './props.js';
import { POSES, PROPS, mk, set, up } from './people.js';
import { hold } from './sports.js';

const PI = Math.PI, HIP = 0.78, TABLE = 0.742, sin = Math.sin, cos = Math.cos, lerp = (a, b, k) => a + (b - a) * k, ease = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
export const TEMPO = 116; // 跳舞的拍子，一分鐘幾下；音樂在 dance.js，也用這個速度
export const LINTEL = 2.05; // 門框的高度
export const HOP = 0.66; // 跳一下多久

// ---- 小道具 ----
const BRICK = ['#e8594c', '#f3c64a', '#4d86cf', '#6fb35a', '#f08a3c', '#9a7fd0'], TOWER = [[0, 0, 0], [0.11, 0, 0.01], [-0.1, 0, -0.02], [0.05, 1, 0], [-0.05, 1, 0.01], [0, 2, 0], [0.03, 3, 0], [-0.02, 4, 0.01], [0.01, 5, 0], [0, 6, 0]];
const brick = (c, w = 0.1) => { const b = B(); b.box(w, 0.058, 0.066, c, 0, 0, 0, { r: 0.006, seg: 1 }); for (const x of w > 0.08 ? [-0.025, 0.025] : [0]) b.cyl(0.015, 0.015, 0.012, c, x, 0.057, 0, { seg: 10 }); return b.build({ cast: false }); };
const PAINT = [
  (g) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 300, 220); g.strokeStyle = '#b9ab98'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 150); g.quadraticCurveTo(150, 120, 300, 152); g.stroke(); g.strokeRect(96, 82, 92, 62); g.beginPath(); g.moveTo(86, 84); g.lineTo(142, 44); g.lineTo(198, 84); g.stroke(); g.beginPath(); g.arc(236, 92, 34, 0, 7); g.stroke(); },
  (g) => { g.globalAlpha = 0.9; g.fillStyle = '#bfe6f2'; g.fillRect(0, 0, 300, 132); g.fillStyle = '#a9d58f'; g.beginPath(); g.moveTo(0, 150); g.quadraticCurveTo(150, 120, 300, 152); g.lineTo(300, 220); g.lineTo(0, 220); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(48, 44, 19, 0, 7); g.fill(); },
  (g) => { g.globalAlpha = 1; g.fillStyle = '#fff0cf'; g.fillRect(96, 82, 92, 62); g.fillStyle = '#d9544d'; g.beginPath(); g.moveTo(86, 84); g.lineTo(142, 44); g.lineTo(198, 84); g.fill(); g.fillStyle = '#8a5a3f'; g.fillRect(130, 110, 22, 34); g.fillRect(230, 110, 12, 44); g.fillStyle = '#ee5a34'; g.beginPath(); g.arc(236, 88, 34, 0, 7); g.fill(); g.fillStyle = '#f7a04a'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(216 + (i % 3) * 20, 70 + Math.floor(i / 3) * 17, 6, 0, 7); g.fill(); } },
  (g) => { for (let i = 0; i < 5; i++) { const x = 24 + i * 40, y = 182 + (i % 2) * 14, c = ['#ffd23f', '#f7a8c6', '#fffaf0'][i % 3]; g.strokeStyle = '#5fa56b'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 24); g.stroke(); g.fillStyle = c; for (let j = 0; j < 6; j++) { g.beginPath(); g.arc(x + cos(j) * 9, y + sin(j) * 9, 6, 0, 7); g.fill(); } g.fillStyle = '#7a4a30'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } g.fillStyle = '#4b342b'; for (const [x, k] of [[150, 1], [168, 0.86], [184, 0.74]]) { g.beginPath(); g.arc(x + 40, 168 - 22 * k, 6 * k, 0, 7); g.fill(); g.fillRect(x + 40 - 5 * k, 168 - 16 * k, 10 * k, 26 * k); } },
];
Object.assign(PROPS, {
  mat: mk((b) => b.box(1.72, 0.012, 0.98, '#e9b3c4', 0, 0, 0.02, { r: 0.005 }).box(1.6, 0.004, 0.03, '#fffaf0', 0, 0.011, -0.36, { r: 0 }).box(1.6, 0.004, 0.03, '#fffaf0', 0, 0.011, 0.4, { r: 0 })),
  speaker: mk((b) => b.box(0.24, 0.14, 0.11, '#5b6f95', 0.62, 0, 0.42, { r: 0.03, ry: -0.5 }).cyl(0.042, 0.042, 0.012, '#2f3a55', 0.565, 0.07, 0.44, { rx: PI / 2, rz: 0.5, seg: 16 }).cyl(0.042, 0.042, 0.012, '#2f3a55', 0.65, 0.07, 0.49, { rx: PI / 2, rz: 0.5, seg: 16 })),
  bricks: () => { const g = new THREE.Group(); TOWER.forEach((_, i) => g.add(brick(BRICK[i % 6], i > 5 && i % 2 ? 0.066 : 0.1))); const b = B(); for (let i = 0; i < 13; i++) { const a = -0.9 + i * 0.31, r = 0.44 + (i % 3) * 0.07; b.box(i % 4 ? 0.1 : 0.066, 0.052, 0.066, BRICK[(i * 5) % 6], sin(a) * r, 0, 0.2 + cos(a) * r * 0.8, { r: 0.006, seg: 1, ry: i * 1.3 }); } g.add(b.build({ cast: false })); return g; },
  // 紙箱做的飛行車：螺旋槳會轉、燈會亮；旁邊放著膠帶、剪刀和零件
  gadget: () => { const g = new THREE.Group(), car = new THREE.Group(); car.name = 'car'; car.add(B().box(0.19, 0.1, 0.13, '#d2a56d', 0, 0.035, 0, { r: 0.008 }).box(0.09, 0.07, 0.11, '#c08f56', -0.02, 0.13, 0, { r: 0.008 }).box(0.05, 0.04, 0.112, '#bfe6f2', 0.005, 0.145, 0, { r: 0.004 }).box(0.2, 0.012, 0.03, '#5b8fcb', 0, 0.08, 0.052, { r: 0.002 }).cyl(0.006, 0.006, 0.07, '#8d949c', -0.02, 0.19, 0, { seg: 8 }).cyl(0.028, 0.028, 0.02, '#4a4b55', 0.055, 0.03, 0.068, { rx: PI / 2, seg: 14 }).cyl(0.028, 0.028, 0.02, '#4a4b55', -0.06, 0.03, 0.068, { rx: PI / 2, seg: 14 }).cyl(0.028, 0.028, 0.02, '#4a4b55', 0.055, 0.03, -0.09, { rx: PI / 2, seg: 14 }).cyl(0.028, 0.028, 0.02, '#4a4b55', -0.06, 0.03, -0.09, { rx: PI / 2, seg: 14 }).build({ cast: false })); const fan = B().box(0.2, 0.006, 0.026, '#e8594c', 0, 0, 0, { r: 0.002 }).box(0.026, 0.006, 0.2, '#f3c64a', 0, 0, 0, { r: 0.002 }).build({ cast: false }); fan.position.set(-0.02, 0.262, 0); fan.name = 'fan'; const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), glowMat('#fff0a8')); lamp.position.set(0.1, 0.09, 0); lamp.name = 'lamp'; car.add(fan, lamp); g.add(car); g.add(B().ring(0.03, 0.012, '#f3e2b0', 0.2, 0.014, 0.05, { rx: PI / 2, seg: 18 }).box(0.09, 0.05, 0.07, '#c9ced2', -0.22, 0, 0.05, { r: 0.006 }).cyl(0.01, 0.01, 0.045, '#e8594c', 0.17, 0.01, -0.07, { rz: PI / 2, seg: 8 }).cyl(0.01, 0.01, 0.045, '#4d86cf', 0.2, 0.01, -0.1, { rz: PI / 2, ry: 0.6, seg: 8 }).cyl(0.018, 0.018, 0.008, '#8d949c', -0.17, 0, -0.08, { seg: 8 }).build({ cast: false })); return g; },
  driver: mk((b) => b.cyl(0.011, 0.013, 0.07, '#f3c64a', 0, 0, 0, { seg: 10 }).cyl(0.004, 0.004, 0.075, '#c9ced2', 0, -0.075, 0, { seg: 8 })),
  // 實驗：燒瓶裡的水會變色、冒泡泡，量筒和護目鏡
  lab: () => { const g = new THREE.Group(), wet = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.066, 0.062, 20), new THREE.MeshBasicMaterial({ color: '#6fc0e8', transparent: true, opacity: 0.86 })); wet.position.y = 0.036; wet.name = 'wet'; const glass = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.072, 0.002], [0.074, 0.012], [0.03, 0.1], [0.026, 0.155], [0.032, 0.16]].map(([x, y]) => new THREE.Vector2(x, y)), 24), new THREE.MeshBasicMaterial({ color: '#eaf8fd', transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false })); g.add(wet, glass); const foam = new THREE.Group(); foam.name = 'foam'; for (let i = 0; i < 12; i++) foam.add(new THREE.Mesh(new THREE.SphereGeometry(0.02 + (i % 3) * 0.006, 9, 7), new THREE.MeshBasicMaterial({ color: ['#ffffff', '#ffe3ef', '#e4f6ff'][i % 3], transparent: true, opacity: 0.88 }))); g.add(foam);
    const b = B(); b.box(0.15, 0.012, 0.05, '#d2a56d', 0.23, 0, 0.04, { r: 0.004 }).box(0.15, 0.012, 0.05, '#d2a56d', 0.23, 0.07, 0.04, { r: 0.004 }); ['#e8594c', '#f3c64a', '#6fb35a'].forEach((c, i) => b.cyl(0.012, 0.01, 0.07, c, 0.185 + i * 0.045, 0.012, 0.04, { seg: 10 })); b.box(0.16, 0.004, 0.12, '#fffdf4', -0.22, 0, 0.02, { r: 0, ry: 0.2 }).box(0.09, 0.006, 0.008, '#4b342b', -0.23, 0.004, 0.0, { r: 0, ry: 0.2 }).box(0.06, 0.006, 0.008, '#e8594c', -0.24, 0.004, 0.03, { r: 0, ry: 0.2 }); g.add(b.build({ cast: false })); return g; },
  tubeR: () => { const g = new THREE.Group(); g.add(B().cyl(0.013, 0.01, 0.055, '#f7a8c6', 0, -0.05, 0, { seg: 10 }).ring(0.0145, 0.003, '#ffffff', 0, 0.045, 0, { rx: PI / 2, seg: 14 }).build({ cast: false }), new THREE.Mesh(new THREE.CylinderGeometry(0.0145, 0.012, 0.1, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#eaf8fd', transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }))); return g; },
  goggles: mk((b) => { for (const x of [-0.05, 0.05]) b.ring(0.04, 0.011, '#f3c64a', x, 0, 0, { seg: 18 }).cyl(0.036, 0.036, 0.004, '#cfeaf7', x, 0, 0.002, { rx: PI / 2, seg: 16 }); b.box(0.02, 0.016, 0.012, '#f3c64a', 0, -0.006, 0, { r: 0.003 }); }),
  sketch: () => { const g = new THREE.Group(); g.add(B().box(0.34, 0.012, 0.25, '#8fd0dc', 0, 0, 0, { r: 0.004 }).box(0.32, 0.006, 0.232, '#fffdf6', 0, 0.01, 0, { r: 0 }).build({ cast: false })); PAINT.forEach((_, n) => { const p = panel(0.3, 0.215, canvasTex(300, 220, (c) => PAINT.slice(0, n + 1).forEach((f) => f(c))), 0, 0, 0); p.rotation.x = -PI / 2; p.rotation.z = PI; p.position.y = 0.018; p.name = `p${n}`; g.add(p); }); g.add(B().cyl(0.075, 0.075, 0.01, '#fffaf0', 0.27, 0, 0.0, { seg: 22, scale: [1, 1, 1.2] }).cyl(0.032, 0.028, 0.06, '#cfeaf7', 0.3, 0, 0.16, { seg: 14 }).build({ cast: false })); const b = B(); ['#e8594c', '#f3c64a', '#4d86cf', '#6fb35a', '#f7a8c6', '#fffaf0'].forEach((c, i) => b.ball(0.014, c, 0.27 + cos(i * 1.05) * 0.048, 0.013, sin(i * 1.05) * 0.056, { seg: 8, scale: [1, 0.4, 1] })); g.add(b.build({ outline: false, cast: false })); return g; },
  brushP: mk((b) => b.cyl(0.0045, 0.006, 0.15, '#c98f58', 0, 0.02, 0, { seg: 8 }).cyl(0.0065, 0.0055, 0.018, '#c9ced2', 0, 0.004, 0, { seg: 8 }).cyl(0.006, 0.001, 0.024, '#e8594c', 0, -0.02, 0, { seg: 8 })),
});

// 跳起來時離地多高：k 從 0 到 1 是一次起跳到落地；reach 是這個人往上伸手差多少才碰得到門框
export const leap = (k, reach) => Math.max(0, 4 * k * (1 - k)) * reach;
const short = (s) => LINTEL - 1.55 * s; // 1.55：舉手時手掌的高度（以 1.6 公尺的人為準）
const touch = (r, h) => { const s = r.s; r.hand('R', -0.2 * s, 1.545 * s + h, 0.12, 1); r.hand('L', 0.3 * s, 0.95 * s + h, -0.02, 1); r.look3(-0.5); };

// 走路時：下雨撐傘；小海經過門口順便跳起來碰一下門框（c.hop 從 0 到 1）
const walk = POSES.walk;
POSES.walk = (r, t, c) => { walk(r, t, c); if (c.brella) hold(r, t, c); if (c.hop) { const h = leap(c.hop, Math.min(short(r.s), LINTEL - 0.04 - 1.63 * r.s)); r.body(HIP * r.s + h, 0, 0, -0.05); r.leg('L', -0.75, 1.3); r.leg('R', 0.12, 0.7); touch(r, h); } };

Object.assign(POSES, {
  // 劈腿：左右劈腿往前趴 → 往旁邊伸展 → 前後劈腿、雙手舉高
  splits(r, t, c) {
    const s = r.s, q = (t % 18) / 18, k = (1 - cos(t * 1.1)) / 2; if (q < 0.36) { r.body(0.105 * s, -0.06, 0, 0.2 + k * 0.95); for (const l of ['L', 'R']) r.leg(l, -PI / 2, 0.02, 1.4); const z = 0.16 + k * 0.34; r.hand('L', 0.14, 0.2 - k * 0.12, z); r.hand('R', -0.14, 0.2 - k * 0.12, z); r.look3(0.1 - k * 0.35); }
    else if (q < 0.62) { const d = q < 0.49 ? 1 : -1, a = 0.35 + k * 0.45; r.body(0.105 * s, -0.04, 0, 0.05, 0); r.goal[1].q.setFromEuler(new THREE.Euler(0.05, 0, -d * a)); for (const l of ['L', 'R']) r.leg(l, -PI / 2, 0.02, 1.4); r.m.compose(r.goal[0].p, r.goal[0].q, new THREE.Vector3(1, 1, 1)).multiply(r.n.compose(r.goal[1].p, r.goal[1].q, new THREE.Vector3(1, 1, 1))).invert(); r.hand(d > 0 ? 'R' : 'L', d * 0.42 * s, 0.82 * s - k * 0.2, 0.02, 1); r.hand(d > 0 ? 'L' : 'R', d * 0.4 * s, 0.1, 0.12, 0.6); r.look3(0, 0, -d * 0.1); }
    else { r.body(0.105 * s, 0, 0, -0.02 - k * 0.1); r.leg('L', -PI / 2 + 0.06, 0.03, 0.02); r.leg('R', PI / 2 - 0.08, 0.04, 0.02); r.hand('L', 0.1 + (1 - k) * 0.24, 0.62 * s + k * 0.33 * s, 0.03, 1); r.hand('R', -0.1 - (1 - k) * 0.24, 0.62 * s + k * 0.33 * s, 0.03, 1); r.look3(-0.1 - k * 0.12); }
    set(r.prop('mat'), 0, 0, 0, 0, q < 0.62 ? 0 : PI / 2);
  },
  // 跳舞：四段舞步輪流，每段八拍。c.beat 是音樂現在數到第幾拍（沒開聲音時自己數）
  dance(r, t, c) {
    const s = r.s, b = c.beat ?? (t * TEMPO) / 60, n = Math.floor(b), q = b - n, part = Math.floor(b / 8) % 4, e = n % 8, d = n % 2 ? 1 : -1, hit = ease(q * 3), dip = Math.abs(cos(b * PI)) * 0.05, L = (a, z) => lerp(a, z, hit); let y = HIP * s - 0.03 - dip, sway = L(-d, d) * 0.05, spin = 0;
    const feet = (l = 0, f = 0) => { r.foot('L', 0.06 + up(l) * 0.13, 0.03 + f, 0.16 + up(l) * 0.12); r.foot('R', 0.06 + up(-l) * 0.13, 0.03 - f, 0.16 + up(-l) * 0.12); };
    if (part === 0) { r.body(y, 0, 0, 0.08, sway * 5, 0, sway); feet(d * sin(q * PI)); const a = L(-d, d); r.hand('L', (0.26 + a * 0.06) * s, (1.12 + up(a) * 0.28) * s, 0.22 * s, 1); r.hand('R', (-0.26 + a * 0.06) * s, (1.12 + up(-a) * 0.28) * s, 0.22 * s, 1); r.look3(0.05 + dip * 2, a * 0.25, a * 0.08); }
    else if (part === 1) { r.body(y, 0, 0, 0.02, -sway * 6, 0, sway * 1.6); feet(d * sin(q * PI) * 0.6); const hi = e % 4 < 2 ? 'R' : 'L', x = hi === 'R' ? -1 : 1, k = n % 2 ? 1 : hit; r.hand(hi, x * (0.18 + 0.2 * k) * s, (1.15 + 0.45 * k) * s, 0.12 * s, 1); r.hand(hi === 'R' ? 'L' : 'R', -x * 0.17 * s, 0.86 * s, 0.1 * s, 1.4); r.look3(-0.18, x * 0.45 * k, x * 0.1); }
    else if (part === 2) { const roll = sin(b * PI * 0.5); r.body(y - 0.03, 0, 0, 0.1 + roll * 0.2, sway * 3, 0, sway); feet(0, d * 0.05 * hit); const k = e % 4 === 3 ? 1 : 0, w = 0.12 + 0.05 * cos(b * PI) + k * 0.2 * hit; r.hand('L', w * s, (1.36 + 0.06 * roll - k * 0.2) * s, 0.26 * s, 1.2); r.hand('R', -w * s, (1.36 - 0.06 * roll - k * 0.2) * s, 0.26 * s, 1.2); r.look3(0.02, sway * 4, sway * 1.5); }
    else { const j = e < 6 ? sin(q * PI) * 0.09 : 0; if (e >= 6) spin = ease((e - 6 + q) / 1.8) * PI * 2; r.body(y + j, 0, 0, -0.02, 0, spin); r.foot('L', 0.06 + j, 0.04, 0.2); r.foot('R', 0.06 + j, 0.0, 0.2); const h = e < 6 ? L(d > 0 ? 1.12 : 1.58, d > 0 ? 1.58 : 1.12) : 1.3; if (e < 6) { r.hand('L', 0.3 * s, h * s + j, 0.1, 1); r.hand('R', -0.3 * s, h * s + j, 0.1, 1); } r.look3(-0.08); }
    set(r.prop('speaker'), 0, 0, 0); r.prop('notes').children.forEach((m, i) => { const k = (b / 8 + i / 4) % 1; m.position.set((i % 2 ? 0.42 : -0.44) + sin(b * 0.8 + i * 2) * 0.06, 1.05 + k * 0.8, 0.12 + (i % 3) * 0.06); m.scale.setScalar(Math.min(1, k * 5, (1 - k) * 4) * 1.15 + 0.001); });
  },
  // 站在門口：蹲、跳、手碰到門框、落地，看一看再來一次
  reach(r, t, c) {
    const s = r.s, q = c.here % 2.5, a = 0.34, k = (q - a) / HOP, h = k > 0 && k < 1 ? leap(k, short(s)) : 0, crouch = q < a ? ease(q / a) : k >= 1 ? up(1 - (q - a - HOP) / 0.28) : 0, f = r.prop('flash'), z = up(1 - Math.abs(k - 0.52) / 0.24);
    if (h > 0) { r.body(HIP * s + h, 0, 0, -0.04); r.leg('L', -0.35 - z * 0.5, 0.5 + z * 0.9); r.leg('R', -0.1, 0.4 + z * 0.4); touch(r, h); } else { r.body((HIP - crouch * 0.2) * s, 0, 0, 0.08 + crouch * 0.4); r.feet(0.06, 0.03, 0.08); r.hand('L', 0.23 * s, (0.8 - crouch * 0.05) * s, 0.02 - crouch * 0.3, 0.9); r.hand('R', -0.23 * s, (0.8 - crouch * 0.05) * s, 0.02 - crouch * 0.3, 0.9); r.look3(-0.42 + crouch * 0.2); }
    f.position.set(-0.2 * s, LINTEL + 0.02, 0.17); f.scale.setScalar(z > 0 ? z * 0.24 : 0.001);
  },
  // 坐在地上疊積木：一塊一塊往上疊，疊到頂看一看，再推倒重來
  blocks(r, t, c) {
    const s = r.s, n = TOWER.length, T = 1.7, q = (c.here % (T * (n + 3))) / T, i = Math.floor(q), k = q - i, g = r.prop('bricks'), fall = q > n + 2 ? ease((q - n - 2) * 2.2) : 0;
    r.body(0.1, -0.03, 0, 0.24 + (i < n ? sin(k * PI) * 0.12 : 0)); r.leg('L', -1.35, 1.9, 0.62); r.leg('R', -1.35, 1.9, 0.62); set(g, 0, 0, 0); const pile = [-0.3, 0.05, 0.38], goal = (j) => [TOWER[j][0], TOWER[j][1] * 0.058, 0.4 + TOWER[j][2]];
    g.children.forEach((m, j) => { if (j >= n) return; const p = goal(j); m.visible = j <= i || i >= n; if (j === i && i < n) { const e = ease((k - 0.25) / 0.55); m.position.set(lerp(pile[0], p[0], e), lerp(pile[1], p[1], e) + sin(e * PI) * 0.13 + (1 - e) * 0.02, lerp(pile[2], p[2], e)); m.rotation.set(0, (1 - e) * 0.8, 0); m.visible = k > 0.12; } else { m.position.set(p[0] + fall * sin(j * 2.3) * 0.22, p[1] * (1 - fall), p[2] + fall * cos(j * 1.7) * 0.12); m.rotation.set(0, fall * j, fall * (j % 2) * PI * 0.5); } });
    if (i < n) { const m = g.children[i].position ?? { x: 0, y: 0, z: 0.4 }; r.hand('R', m.x - 0.02, m.y + 0.09, m.z - 0.03, 0.7); r.hand('L', 0.17, 0.14 + goal(i)[1] * 0.4, 0.33, 0.7); r.look3(0.5 - TOWER[i][1] * 0.05, m.x * 0.6); } else if (!fall) { const w = Math.abs(sin(t * 8)) * 0.06; r.hand('L', 0.2, 0.62 * s + w, 0.16, 1.2); r.hand('R', -0.2, 0.62 * s + w, 0.16, 1.2); r.look3(0.16); } else { r.hand('L', 0.19, 0.3, 0.24, 1); r.hand('R', -0.12, 0.3, 0.42, 1); r.look3(0.4); }
  },
  // 用紙箱和零件做飛行車：鎖螺絲、裝零件，再轉轉看螺旋槳
  invent(r, t, c) {
    const g = r.prop('gadget'), q = (c.here % 13) / 13, run = q > 0.7, car = g.getObjectByName('car'), fan = g.getObjectByName('fan'), lamp = g.getObjectByName('lamp'), d = r.prop('driver'); r.sit(0.56, run ? 0.05 : 0.24); set(g, 0, TABLE, 0.42); if (car) { car.position.y = run ? sin(((q - 0.7) / 0.3) * PI) * 0.1 : 0; car.rotation.y = -0.4 + (run ? 0 : sin(t * 0.5) * 0.18); fan.rotation.y = run ? t * 24 : t * 0.3; lamp.visible = run ? sin(t * 14) > -0.4 : false; }
    if (run) { const w = 0.86 + car.position.y; r.hand('L', 0.2, w, 0.33); r.hand('R', -0.2, w, 0.33); r.look3(0.25 - car.position.y); set(d, 0.3, TABLE + 0.02, 0.36, 0, 0, PI / 2); } else { const k = sin(t * 6); r.hand('L', 0.1, 0.83, 0.37); r.hand('R', -0.1, 0.9 + sin(t * 0.9) * 0.01, 0.36, 0.8); set(d, -0.075, 0.895, 0.385, 0.35, k * 1.6, -0.35); r.look3(0.44, sin(t * 0.7) * 0.05); }
  },
  // 戴著護目鏡把試管倒進燒瓶：水變色、泡泡一直冒出來
  lab(r, t, c) {
    const g = r.prop('lab'), q = (c.here % 12) / 12, pour = q > 0.12 && q < 0.4, pop = q > 0.42 && q < 0.86 ? (q - 0.42) / 0.44 : 0, n = Math.floor(c.here / 12), tint = ['#6fc0e8', '#f7a8c6', '#8cc760', '#f3b45f', '#b195dc'], wet = g.getObjectByName('wet'); r.sit(0.56, 0.18 - pop * 0.12); set(g, 0, TABLE, 0.41);
    if (wet) { wet.material.color.set(tint[n % 5]).lerp(new THREE.Color(tint[(n + 1) % 5]), ease((q - 0.2) / 0.25)); g.getObjectByName('foam').children.forEach((m, i) => { const k = (pop * 2.2 + i / 12) % 1, on = pop > 0 && pop < 0.98; m.visible = on; m.position.set(sin(i * 2.4) * (0.012 + k * 0.05), 0.13 + k * 0.16, cos(i * 2.4) * (0.012 + k * 0.05)); m.scale.setScalar(Math.min(1, k * 5, (1 - k) * 4) * 0.95 + 0.001); }); }
    const e = ease((q - 0.04) / 0.1) * (1 - ease((q - 0.4) / 0.08)), x = lerp(-0.16, -0.055, e), y = lerp(0.86, 0.99, e), o = r.prop('tubeR'); r.hand('R', x - 0.02, y, 0.37); set(o, x + 0.012, y + 0.02, 0.4, 0, 0, pour ? -1.9 : -0.25 - e * 0.6); pop > 0 ? r.hand('L', 0.22, 0.98 + sin(t * 9) * 0.02, 0.26, 1) : r.hand('L', 0.1, 0.79, 0.38); r.look3(0.34 - pop * 0.16, sin(t * 0.8) * 0.04); r.prop('goggles').position.set(0, 0.162, 0.17); r.prop('goggles').rotation.set(0, 0, 0);
  },
  // 畫庭園：先打草稿，再一層一層上色
  paint(r, t, c) {
    const g = r.prop('sketch'), n = Math.min(3, Math.floor((c.here % 44) / 10)), dab = t % 7 < 1.2; r.sit(0.56, 0.22); set(g, 0, TABLE, 0.41, 0, 0.08); for (let i = 0; i < 4; i++) { const p = g.getObjectByName(`p${i}`); if (p) p.visible = i === n; }
    const x = dab ? 0.22 : -0.05 + sin(t * 1.3) * 0.09, z = dab ? 0.39 : 0.4 + cos(t * 2.1) * 0.05, y = TABLE + 0.05 + (dab ? 0 : up(sin(t * 3)) * 0.012); r.hand('R', x - 0.02, y + 0.04, z - 0.05); set(r.prop('brushP'), x, y, z, -0.4, 0, 0.35); r.hand('L', 0.15, 0.785, 0.31); r.look3(0.44, x * 0.4);
  },
});
