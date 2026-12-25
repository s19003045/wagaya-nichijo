// 窗外的鐵窗花架、花架上的盆栽，以及後陽台的設備
import * as THREE from 'three';
import { B, group, shade, panel, tx } from './props.js';
import { rnd, glassMat } from './kit.js';

const RED = '#b5533f', WHITE = '#f8f6ef', SOIL = '#5d4437', STEEL = '#d5dbdc', PI = Math.PI;

// ---- 葉片：先傾斜、再繞著盆子轉到定位 ----
const spin = (b, geo, color, tilt, a, x = 0, y = 0, z = 0) => b.add(geo.rotateX(tilt).rotateY(a).translate(x, y, z), color, 0, 0, 0);
const blade = (w, l, t) => new THREE.SphereGeometry(1, 8, 6).scale(w, l / 2, t).translate(0, l / 2, 0);
const thorn = (r, h) => new THREE.ConeGeometry(r, h, 6).translate(0, h / 2, 0);
const flat = (half, size, bend = 0.25) => {
  const s = new THREE.Shape(); half.forEach(([x, y], i) => (i ? s.lineTo(x * size, y * size) : s.moveTo(x * size, y * size))); [...half].reverse().slice(1, -1).forEach(([x, y]) => s.lineTo(-x * size, y * size)); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false }), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + (bend * p.getY(i) ** 2) / size); g.computeVertexNormals(); return g;
};
const MONSTERA = [[0, 0.06], [0.2, -0.1], [0.42, 0], [0.52, 0.2], [0.2, 0.27], [0.53, 0.36], [0.49, 0.52], [0.18, 0.47], [0.45, 0.63], [0.36, 0.78], [0.14, 0.66], [0.22, 0.9], [0, 1]];
const HEART = [[0, 0.08], [0.18, -0.06], [0.38, 0.04], [0.42, 0.26], [0.3, 0.6], [0, 1]];
const ANTLER = [[0, 0], [0.045, 0.02], [0.075, 0.25], [0.15, 0.44], [0.27, 0.6], [0.41, 0.74], [0.5, 0.92], [0.42, 0.95], [0.32, 0.82], [0.2, 0.7], [0.21, 0.88], [0.17, 1.06], [0.1, 1.04], [0.08, 0.84], [0, 0.66]];

// ---- 盆器 ----
const round = (b, r, h, c) => b.cyl(r, r * 0.76, h, c, 0, 0, 0, { seg: 18 }).cyl(r * 1.08, r * 1.05, h * 0.16, c, 0, h * 0.86, 0, { seg: 18 }).cyl(r * 0.92, r * 0.92, 0.008, SOIL, 0, h * 1.0, 0, { seg: 16 });
const square = (b, w, h, c) => b.box(w, h, w, c, 0, 0, 0, { r: 0.008 }).box(w * 0.86, 0.008, w * 0.86, SOIL, 0, h - 0.003, 0, { r: 0 });
const fluted = (b, r, h, c = WHITE) => { b.cyl(r * 0.92, r * 0.86, h, c, 0, 0, 0, { seg: 20 }).cyl(r * 0.8, r * 0.8, 0.008, SOIL, 0, h - 0.004, 0); for (let i = 0; i < 14; i++) { const a = (i / 14) * PI * 2; b.cyl(r * 0.19, r * 0.18, h + 0.006, c, Math.cos(a) * r * 0.9, 0, Math.sin(a) * r * 0.9, { seg: 7 }); } return b; };
const rosette = (b, y, k, c, x = 0, z = 0) => { for (const [n, t, l] of [[8, 1.15, 0.05], [7, 0.75, 0.045], [4, 0.3, 0.035]]) for (let i = 0; i < n; i++) spin(b, blade(0.014 * k, l * k, 0.009 * k), i % 2 ? c : shade(c, 0.05), t, (i / n) * PI * 2 + t, x, y, z); };

export const PLANTS = {
  // 小孩們的臥室：仙人掌與多肉
  woolly: () => { const b = round(B(), 0.062, 0.1, RED); b.cyl(0.036, 0.04, 0.3, '#a5b295', 0, 0.09, 0, { seg: 16 }).ball(0.036, '#f3efe4', 0, 0.39, 0, { scale: [1, 1.1, 1] }); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; b.box(0.006, 0.29, 0.006, '#d3dac6', Math.cos(a) * 0.038, 0.1, Math.sin(a) * 0.038, { r: 0 }); } for (let i = 0; i < 9; i++) { const a = i * 2.4; b.ball(0.009, '#3f8fd0', Math.cos(a) * 0.046, 0.104, Math.sin(a) * 0.046, { seg: 6 }); } return b.build(); },
  zebra: () => { const b = round(B(), 0.056, 0.095, RED); for (const [n, t, l] of [[9, 0.95, 0.09], [8, 0.55, 0.11], [5, 0.2, 0.12]]) for (let i = 0; i < n; i++) spin(b, thorn(0.012, l), i % 2 ? '#3f6f5a' : '#5a8a70', t, (i / n) * PI * 2 + t, 0, 0.09, 0); return b.build(); },
  jade: () => { const b = square(B(), 0.15, 0.09, WHITE); for (const [x, z, k] of [[-0.03, 0.02, 1.1], [0.035, -0.02, 1.2], [0.03, 0.04, 0.9], [-0.04, -0.04, 0.95]]) rosette(b, 0.105 + k * 0.02, k, '#86c47e', x, z); return b.ball(0.018, '#d9443f', -0.05, 0.1, 0.055).ball(0.016, WHITE, 0.0, 0.105, 0.065).ball(0.011, WHITE, 0.0, 0.128, 0.068).build(); },
  bunny: () => { const b = round(B(), 0.055, 0.1, WHITE); for (const [x, y, z, h, r] of [[-0.012, 0.1, 0, 0.17, 0.12], [0.03, 0.1, 0.01, 0.15, -0.22], [0.045, 0.22, 0.01, 0.08, -0.4]]) b.ball(0.5, '#8fae8b', x, y + h / 2, z, { scale: [0.055, h, 0.024], rz: r, seg: 12 }); return b.build(); },
  bulb: () => { const b = round(B(), 0.06, 0.1, RED); b.ball(0.034, '#93a384', 0, 0.115, 0).cyl(0.009, 0.024, 0.13, '#93a384', 0.004, 0.13, 0); for (let i = 0; i < 6; i++) spin(b, blade(0.014, 0.075, 0.004), '#8cc760', 1.0, i * 1.05, 0.006, 0.255, 0); return b.build(); },
  leggy: () => { const b = round(B(), 0.055, 0.09, RED); b.tube([[0, 0.08, 0], [-0.012, 0.2, 0.01], [0.01, 0.34, 0]], 0.006, '#7a4f45').tube([[0.005, 0.09, 0], [0.06, 0.16, 0.0], [0.11, 0.26, 0.01]], 0.005, '#7a4f45'); rosette(b, 0.34, 1.15, '#a6d391', 0.01, 0); rosette(b, 0.26, 0.8, '#a6d391', 0.11, 0.01); return b.build(); },
  bonsai: () => { const b = round(B(), 0.062, 0.09, RED); for (let i = 0; i < 6; i++) { const a = i * 1.05, x = Math.cos(a) * 0.075, z = Math.sin(a) * 0.06, y = 0.2 + (i % 3) * 0.035; b.tube([[0, 0.09, 0], [x * 0.4, 0.14, z * 0.4], [x, y, z]], 0.006, '#8a7568'); for (let k = 0; k < 4; k++) spin(b, blade(0.016, 0.04, 0.005), k % 2 ? '#a9d3a0' : '#e4efd6', 1.1, k * 1.57 + i, x, y, z); } return b.build(); },
  fluted: () => fluted(B(), 0.095, 0.17).build(),
  // 客廳：龜背芋、蕨與合果芋
  monstera: () => {
    const b = B(); b.cyl(0.1, 0.075, 0.25, '#e9ebe6', 0, 0, 0, { seg: 20 }).cyl(0.09, 0.09, 0.008, SOIL, 0, 0.245, 0).box(0.1, 0.012, 0.004, '#8b9490', 0, 0.16, 0.088, { r: 0, rx: 0.1 }).box(0.07, 0.012, 0.004, '#8b9490', 0, 0.13, 0.086, { r: 0, rx: 0.1 });
    [[0.16, 0.44, 0.02, 0.24, 1.15, 1.2], [-0.16, 0.36, 0.05, 0.22, 1.2, -1.3], [0.03, 0.56, 0.06, 0.24, 0.7, 0.25], [-0.09, 0.6, -0.03, 0.2, 0.9, -2.2], [0.1, 0.3, 0.1, 0.17, 1.4, 0.6]].forEach(([x, y, z, k, t, a], i) => { b.tube([[0, 0.24, 0], [x * 0.35, 0.24 + (y - 0.24) * 0.7, z * 0.35], [x, y, z]], 0.007, '#5f8f5c'); spin(b, flat(MONSTERA, k), i % 2 ? '#4f9a63' : '#63ad70', t, a, x, y, z); });
    return b.build();
  },
  fern: () => {
    const b = B(); b.cyl(0.075, 0.06, 0.16, '#8d979b', 0, 0, 0, { seg: 18 }).cyl(0.066, 0.066, 0.008, SOIL, 0, 0.156, 0);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2 + 0.2, L = 0.17 + (i % 3) * 0.035, p = (k) => [Math.cos(a) * L * k, 0.16 + Math.sin(k * 2.3) * 0.13, Math.sin(a) * L * k]; b.tube([p(0), p(0.35), p(0.7), p(1)], 0.0035, '#5c9a5c', { seg: 10 }); for (let k = 0.25; k <= 1; k += 0.125) for (const s of [-1, 1]) spin(b, blade(0.01, 0.05 * (1.15 - k * 0.7), 0.003), i % 2 ? '#7cbd6c' : '#69ab62', 1.45, PI / 2 - a + s * 1.25, ...p(k)); }
    for (const [x, y, z, a] of [[0.03, 0.34, 0.02, 0.4], [-0.06, 0.3, 0.03, -1], [0.07, 0.27, -0.03, 2]]) { b.tube([[0, 0.16, 0], [x * 0.5, y - 0.05, z * 0.5], [x, y, z]], 0.004, '#7fb573'); spin(b, flat(HEART, 0.11), '#8cc87c', 1.0, a, x, y, z); }
    return b.build();
  },
  empty: () => round(B(), 0.085, 0.14, '#a4604a').build(),
  // 主臥室：波葉山蘇、彩葉芋、陶盆
  nest: () => { const b = B(); b.cyl(0.07, 0.064, 0.14, WHITE, 0, 0, 0, { seg: 20 }).cyl(0.062, 0.062, 0.008, SOIL, 0, 0.136, 0); for (let i = 0; i < 4; i++) b.ring(0.069, 0.0022, '#e2ded2', 0, 0.03 + i * 0.026, 0, { rx: PI / 2 }); for (const [n, t, l] of [[9, 1.05, 0.21], [7, 0.62, 0.23], [4, 0.25, 0.2]]) for (let i = 0; i < n; i++) { const g = blade(0.022, l, 0.005), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, p.getZ(k) + Math.sin(p.getY(k) * 60) * 0.006 + p.getY(k) ** 2 * 1.1); g.computeVertexNormals(); spin(b, g, i % 2 ? '#8fcf78' : '#7bbf6c', t * 0.8, (i / n) * PI * 2 + t * 2, 0, 0.13, 0); } return b.build(); },
  caladium: () => { const b = square(B(), 0.13, 0.13, WHITE); for (const [x, y, z, a, k] of [[0.1, 0.24, 0.02, 1.2, 0.1], [-0.05, 0.28, 0.03, -0.7, 0.09], [0.02, 0.21, 0.08, 0.1, 0.08]]) { b.tube([[0, 0.13, 0], [x * 0.4, y - 0.03, z * 0.4], [x, y, z]], 0.0045, '#a9b878'); spin(b, flat(HEART, k), '#a8cc82', 1.05, a, x, y, z); spin(b, flat(HEART, k * 0.62), '#e99a94', 1.05, a, x, y + 0.006, z); } return b.build(); },
  small: () => round(B(), 0.055, 0.1, WHITE).build(),
  tipped: () => { const m = round(B(), 0.06, 0.1, '#cf7d62').build(); m.rotation.z = 0.5; return group(m); },
};

// 掛在鐵窗上的長條白盆
export function trough() {
  const b = B(); b.box(0.4, 0.13, 0.14, WHITE, 0, -0.17, 0.0, { r: 0.03 }).box(0.35, 0.01, 0.1, SOIL, 0, -0.045, 0, { r: 0 }); for (const x of [-0.13, 0.13]) b.tube([[x, -0.05, -0.05], [x, 0.02, -0.03], [x, 0.03, 0.03], [x, 0.0, 0.05]], 0.005, '#8d9296');
  for (let i = 0; i < 4; i++) { const x = -0.15 + i * 0.06 + rnd(0, 0.03), d = rnd(0.05, 0.17); b.tube([[x, -0.045, -0.03], [x + 0.01, -0.03, -0.078], [x - 0.012, -0.05 - d * 0.6, -0.08], [x + 0.01, -0.05 - d, -0.078]], 0.0026, i % 3 ? '#8a6f5c' : '#8fae78'); }
  return b.build({ cut: true });
}

// 窗外的鐵窗花架。x 沿牆、z 向外、y=0 是窗台高；架子比窗台低一點，盆栽才露得出來
export const DROP = 0.05;
export function windowBox(len, h, D, { bars = STEEL, rack = '#8f979a', arch = false, roof = false } = {}) {
  const b = B(), lo = -DROP, hi = h + 0.05, H = hi - lo, n = Math.round(len / 0.15), box = (w, hh, d, x, y, z) => b.box(w, hh, d, bars, x, y, z, { r: 0 });
  for (const x of [-len / 2, len / 2]) { box(0.026, H, 0.026, x, lo, D); for (const k of [1 / 3, 2 / 3]) box(0.013, H, 0.013, x, lo, D * k); }
  for (let i = 1; i < n; i++) box(0.013, arch ? H - 0.12 : H, 0.013, -len / 2 + (len / n) * i, lo, D);
  for (const y of [lo - 0.012, lo + H * 0.32, lo + H * 0.66, hi]) { box(len, 0.024, 0.02, 0, y, D); for (const x of [-len / 2, len / 2]) box(0.02, 0.024, D, x, y, D / 2); }
  if (arch) for (let i = 0; i < n; i++) b.ring(len / n / 2, 0.0065, bars, -len / 2 + (len / n) * (i + 0.5), hi - 0.13, D, { arc: PI, seg: 10 });
  for (let i = 1; i < 6; i++) b.box(len, 0.007, 0.007, rack, 0, lo, (D / 6) * i, { r: 0 }); for (let i = 1, m = Math.round(len / 0.09); i < m; i++) b.box(0.006, 0.006, D, rack, -len / 2 + (len / m) * i, lo - 0.005, D / 2, { r: 0 });
  const g = group(b.build({ cut: true, outline: false }));
  if (roof) { const r = new THREE.Mesh(new THREE.PlaneGeometry(len + 0.12, D + 0.16), glassMat('#8fd3bd', 0.6)); r.rotation.x = -PI / 2 + 0.22; r.position.set(0, hi + 0.06, D / 2 + 0.02); g.add(r); }
  return g;
}

// 橫拉窗：一扇固定，另一半是拉開的。side：-1 拉開 x 較小的那一側
export function slidingSash(len, h, side, color = '#a8998d') {
  const b = B(), w = len / 2 + 0.02, x = -side * (len / 4 - 0.01), g = new THREE.Group();
  for (const [z, c] of [[0, color], [-0.028, shade(color, -0.05)]]) { for (const s of [-1, 1]) b.box(0.04, h - 0.04, 0.022, c, x + (s * (w - 0.04)) / 2, 0.02, z, { r: 0.004 }); for (const y of [0.02, h - 0.06]) b.box(w, 0.04, 0.022, c, x, y, z, { r: 0.004 }); }
  b.box(0.022, 0.05, 0.02, '#3b3b46', x + side * (w / 2 - 0.03), h * 0.42, 0.018);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.06, h - 0.1), glassMat('#8fd0c4', 0.4)); m.position.set(x, h / 2, 0); g.add(b.build({ cut: true }), m); return g;
}

// ---- 後陽台 ----
export function staghorn() { // 釘在木板上的鹿角蕨；y=0 是掛鉤，正面朝 +z
  const b = B(); b.box(0.3, 0.42, 0.026, '#e3b680', 0, -0.52, 0, { r: 0.006 }); for (const [x, y, w] of [[-0.07, -0.2, 0.1], [0.05, -0.31, 0.13], [-0.03, -0.42, 0.15], [0.08, -0.17, 0.07]]) b.box(w, 0.004, 0.002, '#c8935a', x, y, 0.0142, { r: 0 });
  for (const x of [-0.035, 0.035]) b.box(0.008, 0.05, 0.036, '#6b7075', x, -0.135, 0.0, { r: 0 }); b.ring(0.035, 0.004, '#8d9296', 0, -0.09, 0, { arc: PI }).ring(0.02, 0.004, '#8d9296', 0, -0.035, 0);
  b.ball(0.095, '#5a4030', 0.0, -0.36, 0.035, { scale: [1.05, 1.15, 0.6] }); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.03 + (i % 5) * 0.016; b.ball(0.016, i % 2 ? '#6d4e3b' : '#4a3428', Math.cos(a) * r, -0.37 + Math.sin(a) * r * 1.2, 0.083 - r * 0.28, { seg: 6 }); }
  b.ball(0.085, '#a4714a', -0.01, -0.315, 0.062, { scale: [1.05, 1.05, 0.35], rx: -0.2 }).ball(0.06, '#c08d5e', 0.03, -0.29, 0.08, { scale: [1, 1.1, 0.3], rx: -0.3 });
  // 向前伸出、末端分岔的孢子葉
  for (const [rz, tilt, k, c, bend] of [[-0.62, 0.3, 0.44, '#9ad968', 0.3], [0.7, 0.34, 0.4, '#86c95f', 0.32], [-1.75, 0.38, 0.36, '#7fc05c', 0.4], [1.85, 0.4, 0.38, '#93d163', 0.4], [-2.85, 0.5, 0.3, '#a9de74', 0.4]]) b.add(flat(ANTLER, k, bend).rotateX(tilt).rotateZ(rz).translate(Math.sin(-rz) * 0.03, -0.33 + Math.cos(rz) * 0.03, 0.08), c, 0, 0, 0);
  return b.build();
}

export function washer() { // 上掀蓋洗衣機，罩著粉灰色防塵套；背面朝 -z
  const c = '#c4a9ad', b = B(); b.box(0.62, 0.82, 0.6, c, 0, 0, 0, { r: 0.045 }); for (const x of [-0.18, 0.02, 0.2]) b.box(0.008, 0.72, 0.008, shade(c, -0.07), x, 0.04, 0.3, { r: 0 }); for (const [y, r] of [[0.62, 0.05], [0.44, -0.04], [0.26, 0.05]]) b.box(0.56, 0.009, 0.008, shade(c, -0.06), 0, y, 0.3, { r: 0, rz: r }); b.box(0.64, 0.03, 0.62, shade(c, 0.05), 0, 0.79, 0, { r: 0.012 }).box(0.035, 0.17, 0.014, '#f4e6a8', -0.24, 0.62, 0.306, { r: 0.005, rz: 0.12 });
  b.box(0.58, 0.075, 0.56, '#eceae6', 0, 0.815, 0, { r: 0.03 }).box(0.44, 0.012, 0.36, '#7c8790', 0, 0.884, 0.04, { r: 0.006 }).ring(0.165, 0.026, '#cfd6d8', 0, 0.897, 0.04, { rx: PI / 2 }).cyl(0.15, 0.15, 0.01, '#4f6670', 0, 0.888, 0.04, { seg: 24 }).box(0.1, 0.02, 0.05, '#f4e6a8', 0, 0.893, -0.13);
  b.box(0.5, 0.43, 0.026, '#7f878f', 0, 0.885, -0.215, { r: 0.012, rx: -0.12 }).box(0.34, 0.24, 0.012, '#c8e2dc', 0, 0.98, -0.205, { r: 0.005, rx: -0.12 });
  b.box(0.09, 0.02, 0.44, '#f7f6f2', 0.235, 0.885, 0.03, { r: 0.006 }); for (let i = 0; i < 6; i++) b.ball(0.01, i % 2 ? '#5fb7b0' : '#4d86cf', 0.235, 0.907, -0.13 + i * 0.045, { seg: 6 }); b.cyl(0.02, 0.02, 0.016, '#c9ced2', 0.235, 0.9, 0.2);
  return b.build();
}

export function heater() { // 熱水器；背面貼牆，朝 +z
  const b = B(); b.box(0.34, 0.56, 0.05, '#7c8288', 0, 0.0, 0.025).box(0.36, 0.52, 0.14, '#fbfaf5', 0, 0.03, 0.12, { r: 0.025 }).box(0.1, 0.022, 0.006, '#d9443f', 0.02, 0.47, 0.192, { r: 0.002 }); for (let i = 0; i < 7; i++) b.box(0.006, 0.026, 0.004, '#4a4b55', -0.03 + i * 0.016, 0.42, 0.191, { r: 0 });
  b.box(0.075, 0.13, 0.004, '#8fcfe4', -0.11, 0.31, 0.191, { r: 0 }).box(0.075, 0.09, 0.004, '#f1efe8', -0.11, 0.19, 0.191, { r: 0 }).cyl(0.034, 0.034, 0.03, '#33343c', 0.05, 0.24, 0.205, { rx: PI / 2, seg: 8 }); for (let i = 0; i < 9; i++) { const a = 0.6 + i * 0.25; b.ball(0.005, '#d9443f', 0.05 - Math.cos(a) * 0.055, 0.255 + Math.sin(a) * 0.055, 0.192, { seg: 5 }); }
  b.box(0.05, 0.06, 0.006, '#33343c', -0.02, 0.08, 0.192, { r: 0.003 }); b.tube([[-0.1, 0.04, 0.1], [-0.1, -0.12, 0.1], [-0.07, -0.3, 0.05], [-0.07, -0.42, 0.02]], 0.011, '#c9ced2').tube([[0.02, 0.04, 0.1], [0.03, -0.1, 0.12], [-0.02, -0.26, 0.08], [0.0, -0.44, 0.02]], 0.013, '#8a4a72').tube([[0.1, 0.04, 0.1], [0.1, -0.2, 0.08], [0.1, -0.44, 0.02]], 0.011, '#c9ced2');
  return b.build({ cut: true });
}

// 一排晾著的衣服，掛在 y=0 的桿子上，沿 x 排開
export function laundry(list) {
  const b = B(); let x = 0;
  for (const [kind, c, w, h] of list) {
    const cx = x + w / 2; b.tube([[cx, 0.02, 0], [cx + 0.018, 0.04, 0], [cx + 0.022, 0.0, 0], [cx, -0.03, 0]], 0.0035, '#7fa9d8', { seg: 8 }).box(w * 0.86, 0.012, 0.014, '#7fa9d8', cx, -0.05, 0, { r: 0 });
    if (kind === 'pants') { for (const s of [-1, 1]) b.box(w * 0.46, h, 0.045, c, cx + s * w * 0.24, -0.05 - h, 0, { r: 0.02, rz: s * 0.02 }); b.box(w * 0.94, 0.15, 0.055, c, cx, -0.2, 0, { r: 0.02 }); }
    else if (kind === 'dress') { b.box(w * 0.62, h * 0.45, 0.05, c, cx, -0.05 - h * 0.45, 0, { r: 0.022 }).add(new THREE.CylinderGeometry(w * 0.32, w * 0.55, h * 0.58, 14), c, cx, -0.05 - h * 0.7, 0, { scale: [1, 1, 0.28] }); }
    else { b.box(w * 0.74, h, 0.05, c, cx, -0.05 - h, 0, { r: 0.022 }); for (const s of [-1, 1]) b.box(w * 0.26, h * (kind === 'long' ? 0.82 : 0.36), 0.045, shade(c, -0.03), cx + s * w * 0.43, -0.07 - h * (kind === 'long' ? 0.82 : 0.36), 0, { r: 0.02, rz: s * (kind === 'long' ? 0.1 : 0.45) }); b.box(w * 0.26, 0.02, 0.054, shade(c, -0.12), cx, -0.075, 0, { r: 0.008 }); }
    x += w + 0.035;
  }
  return b.build();
}
export function sockHanger() { // 夾襪子的圓形曬衣夾
  const b = B(); b.tube([[0, 0.02, 0], [0.018, 0.04, 0], [0.02, 0, 0], [0, -0.03, 0], [0, -0.1, 0]], 0.0035, '#8d9296', { seg: 10 }).ring(0.13, 0.005, '#7fa9d8', 0, -0.12, 0, { rx: PI / 2 });
  ['#8d9296', '#a9485a', '#3f4a78', '#e9e2cf', '#7f8f86', '#c4a9c8', '#5a5f6b', '#e59ab0'].forEach((c, i) => { const a = (i / 8) * PI * 2, x = Math.cos(a) * 0.13, z = Math.sin(a) * 0.13; b.box(0.014, 0.035, 0.012, '#f3cf6a', x, -0.15, z, { r: 0 }).box(0.05, 0.15, 0.022, c, x, -0.3, z, { r: 0.01, ry: a }).box(0.05, 0.04, 0.07, c, x, -0.32, z + 0.022, { r: 0.012 }); });
  return b.build();
}

// 後陽台外推的鐵窗：長 len、外推 D、從矮牆頂往上 h
export function balconyCage(len, h, D) {
  const b = B(), n = Math.round(len / 0.2), box = (w, hh, d, x, y, z) => b.box(w, hh, d, STEEL, x, y, z, { r: 0 }), rows = [0, h * 0.42, h * 0.78, h];
  for (const x of [-len / 2, len / 2]) { box(0.035, h, 0.035, x, 0, D); for (const k of [0.3, 0.62]) box(0.014, h, 0.014, x, 0, D * k); for (const y of rows) box(0.026, 0.026, D, x, y - 0.013, D / 2); }
  for (let i = 1; i < n; i++) box(0.014, h, 0.014, -len / 2 + (len / n) * i, 0, D); for (const y of rows) box(len, 0.026, 0.024, 0, y - 0.013, D); for (const x of [-len / 6, len / 6]) box(0.03, h, 0.03, x, 0, D);
  for (let i = 1; i < 6; i++) box(len, 0.012, 0.016, 0, -0.012, (D / 6) * i); for (let i = 1; i < 8; i++) box(0.014, 0.01, D, -len / 2 + (len / 8) * i, -0.022, D / 2);
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(len + 0.1, D + 1.42), glassMat('#e6f3ec', 0.62, false)); roof.rotation.x = -PI / 2 + 0.1; roof.position.set(0, h + 0.12, D / 2 - 0.68);
  const edge = B(); for (const z of [D + 0.02, -1.36]) edge.box(len + 0.1, 0.035, 0.03, '#7fbfa2', 0, h + 0.03 + (D - z) * 0.1, z, { r: 0 }); for (let i = 0; i <= 3; i++) edge.box(0.03, 0.03, D + 1.4, '#7fbfa2', -len / 2 + (len / 3) * i, h + 0.095, D / 2 - 0.68, { r: 0, rx: 0.1 });
  return { cage: b.build({ outline: false }), roof: group(roof, edge.build({ outline: false, cast: false })) };
}

export const yellowBin = () => { const b = B(); b.cyl(0.17, 0.13, 0.5, '#efe6b8', 0, 0, 0, { seg: 20 }).cyl(0.18, 0.18, 0.03, '#f7f0cc', 0, 0.48, 0, { seg: 20 }).cyl(0.155, 0.155, 0.008, '#c9bf90', 0, 0.505, 0, { seg: 18 }); for (let i = 0; i < 12; i++) { const a = i * 2.4; b.ball(0.012, '#d9b45f', Math.cos(a) * 0.152, 0.08 + (i % 5) * 0.08, Math.sin(a) * 0.152, { seg: 6, scale: [1, 1.4, 1] }); } return b.build(); };
export const blueHangers = () => { const b = B(); for (let i = 0; i < 5; i++) b.tube([[0, 0, 0.012 * i], [-0.17, -0.12, 0.012 * i], [0, -0.13, 0.012 * i], [0.17, -0.12, 0.012 * i], [0, 0, 0.012 * i]], 0.005, i % 2 ? '#7fb4e4' : '#5f9bd8', { seg: 16 }); return b.build({ cut: true, outline: false }); };
export { panel, tx };
