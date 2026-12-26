// 可重複使用的家具與小物。每個函式回傳以中心為原點、正面朝 +z 的物件
import * as THREE from 'three';
import { Builder, panel, rnd, pick, texMat, glowMat, curtain, INK } from './kit.js';
import * as tx from './textures.js';

export const B = () => new Builder();
const PI = Math.PI;
const DARK = '#5b4038', CREAM = '#f7ead0', HONEY = '#dea763', PALE = '#efd9ae';
export const group = (...o) => { const g = new THREE.Group(); o.forEach((x) => x && g.add(x)); return g; };
export const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };

const seat = (o, top) => { o.userData.top = top; return o; }; // 椅子能站的高度是椅面，不是椅背
export function diningChair(extra) {
  const b = B();
  for (const x of [-0.18, 0.18]) { b.cyl(0.022, 0.028, 0.42, DARK, x, 0, 0.17); b.box(0.045, 0.98, 0.045, DARK, x, 0, -0.2, { rx: -0.09 }); }
  b.box(0.44, 0.05, 0.42, DARK, 0, 0.4, 0, { r: 0.02 }).box(0.43, 0.07, 0.4, CREAM, 0, 0.435, 0.01, { r: 0.034 });
  b.box(0.4, 0.13, 0.04, DARK, 0, 0.87, -0.245, { rx: -0.09 }).box(0.4, 0.06, 0.035, DARK, 0, 0.56, -0.215, { rx: -0.09 });
  for (const x of [-0.09, 0.09]) b.box(0.035, 0.34, 0.03, DARK, x, 0.58, -0.225, { rx: -0.09 });
  for (const y of [0.66, 0.78]) for (const r of [-0.75, 0.75]) b.box(0.18, 0.025, 0.024, DARK, 0, y, -0.228, { rz: r });
  extra?.(b);
  return seat(b.build(), 0.5);
}

export function officeChair(color, base = '#3e3f4a') {
  const b = B();
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; b.box(0.3, 0.035, 0.05, base, Math.cos(a) * 0.14, 0.07, Math.sin(a) * 0.14, { ry: -a }); b.ball(0.035, base, Math.cos(a) * 0.28, 0.035, Math.sin(a) * 0.28, { seg: 8 }); }
  b.cyl(0.03, 0.03, 0.34, base, 0, 0.08, 0).box(0.48, 0.09, 0.46, color === '#b7dd4a' ? base : color, 0, 0.42, 0, { r: 0.04 });
  b.box(0.06, 0.4, 0.05, base, 0, 0.42, -0.24).box(0.44, 0.56, 0.06, color, 0, 0.6, -0.24, { r: 0.03, rx: -0.1 });
  if (color === '#b7dd4a') { b.box(0.28, 0.15, 0.07, color, 0, 1.2, -0.28, { r: 0.034 }); for (const x of [-0.27, 0.27]) b.box(0.05, 0.03, 0.26, base, x, 0.68, -0.05).box(0.035, 0.24, 0.05, base, x, 0.46, -0.08); }
  return seat(b.build(), 0.51);
}

export function table(w, d, h, top, leg, { t = 0.06, l = 0.1, apron = true } = {}) {
  const b = B();
  b.box(w, t, d, top, 0, h - t, 0, { r: 0.022 });
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(l, h - t, l, leg, x * (w / 2 - l * 0.7), 0, z * (d / 2 - l * 0.7));
  if (apron) b.box(w - 0.1, 0.1, d - 0.1, leg, 0, h - t - 0.1, 0);
  return b;
}

export function bookcase(w, h, d, rows, color, { fill = 0.95, back = true, palette, metal = false } = {}) {
  const b = B(), t = metal ? 0.035 : 0.03, gap = (h - t) / rows;
  if (metal) { for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(t, h, t, color, x * (w / 2 - t / 2), 0, z * (d / 2 - t / 2), { r: 0.006 }); }
  else { for (const x of [-1, 1]) b.box(t, h, d, color, x * (w / 2 - t / 2), 0, 0, { r: 0.008 }); if (back) b.box(w - 0.02, h, 0.015, color, 0, 0, -d / 2 + 0.01, { r: 0 }); }
  for (let i = 0; i <= rows; i++) b.box(w - 0.01, t, d - 0.01, color, 0, i * gap, 0, { r: 0.006 });
  for (let i = 0; i < rows; i++) if (rnd() < fill) b.books(-w / 2 + t + 0.01, w / 2 - t - rnd(0.01, 0.14), i * gap + t, d / 2 - 0.11, gap - t - 0.02, 0.17, palette);
  return b;
}

export function cabinet(w, h, d, color, { cols = 2, rows = 1, handle = '#c9b48f', inset = 0.012, y = 0, face } = {}) {
  const b = B(), cw = w / cols, rh = h / rows;
  b.box(w, h, d, color, 0, y, 0, { r: 0.014 });
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x = -w / 2 + cw * (i + 0.5), yy = y + rh * j;
    b.box(cw - 0.02, rh - 0.02, 0.022, face?.(i, j) ?? color, x, yy + 0.01, d / 2 + inset * 0.6, { r: 0.008 });
    if (handle) rows > cols || rh < 0.35 ? b.box(Math.min(0.14, cw * 0.4), 0.02, 0.03, handle, x, yy + rh * 0.66, d / 2 + 0.034) : b.box(0.02, 0.13, 0.03, handle, x + (i % 2 ? -1 : 1) * (cw / 2 - 0.06), yy + rh * 0.5 - 0.05, d / 2 + 0.034);
  }
  return b;
}

export function bed(w, l, h, frame, sheet) {
  const b = B(); b.box(w, h * 0.6, l, frame, 0, 0, 0, { r: 0.02 });
  const g = group(b.build());
  if (sheet.isTexture) {
    const geo = new Builder(); geo.box(w - 0.04, h * 0.42, l - 0.04, '#5a4a94', 0, h * 0.58, 0, { r: 0.05 });
    const t = panel(w - 0.13, l - 0.13, sheet, 0, 0, 0); t.rotation.x = -Math.PI / 2; t.position.y = h * 1.002 + 0.002;
    g.add(geo.build(), t);
  } else g.add(B().box(w - 0.02, h * 0.45, l - 0.02, sheet, 0, h * 0.58, 0, { r: 0.05 }).build());
  return g;
}

// 蓬鬆的棉被：不規則起伏的扁平橢球
export function puff(w, d, h, color, wob = 0.18) {
  const g = new THREE.SphereGeometry(0.5, 28, 14), a = g.attributes.position, o = rnd(0, 9);
  for (let i = 0; i < a.count; i++) {
    let x = a.getX(i), y = a.getY(i), z = a.getZ(i);
    const n = Math.sin(x * 9 + o) * Math.cos(z * 8 - o) + 0.5 * Math.sin((x + z) * 15 + o);
    const k = 1 + n * wob * 0.35; const sq = Math.pow(Math.max(Math.abs(x), Math.abs(z)) * 2, 3) * 0.12;
    a.setXYZ(i, x * k * (1 + sq), Math.max(y, -0.12) * (1 + n * wob), z * k * (1 + sq));
  }
  g.computeVertexNormals();
  return B().add(g, color, 0, h * 0.12, 0, { scale: [w, h, d] }).build();
}

export function pillow(w, d, color) { return B().box(w, 0.12, d, color, 0, 0, 0, { r: 0.058, seg: 4 }).build(); }

export function fan(color = '#ffffff', y = 0.72, blades = '#eef3f4') {
  const b = B(); b.cyl(0.13, 0.15, 0.04, color).cyl(0.018, 0.018, y, color, 0, 0.03, 0).box(0.09, 0.09, 0.12, color, 0, y - 0.03, -0.05, { r: 0.03 });
  b.ring(0.18, 0.012, color, 0, y, 0.05).ring(0.11, 0.005, color, 0, y, 0.075).ball(0.035, color, 0, y, 0.085);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; b.box(0.15, 0.006, 0.006, color, Math.cos(a) * 0.105, y - 0.003 + Math.sin(a) * 0.105, 0.072, { rz: a, r: 0 }); }
  const s = B(); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; s.ball(0.07, blades, Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0, { scale: [1, 0.62, 0.12], rz: a, seg: 10 }); }
  const spin = s.build({ outline: false }); spin.position.set(0, y, 0.035);
  const g = group(b.build(), spin); g.userData.spin = { obj: spin, axis: 'z', speed: 7 }; return g;
}

export function suitcase(w, h, d, color) {
  const b = B(); b.box(w, h, d, color, 0, 0.05, 0, { r: 0.05 });
  for (let i = -2; i <= 2; i++) b.box(0.012, h - 0.12, 0.01, shade(color, -0.1), i * w * 0.17, 0.11, d / 2, { r: 0.004 });
  for (const x of [-1, 1]) b.ball(0.028, '#3b3b46', x * (w / 2 - 0.05), 0.028, 0, { seg: 8 });
  b.box(w * 0.4, 0.03, 0.03, '#3b3b46', 0, h + 0.09, 0).box(0.02, 0.06, 0.02, '#3b3b46', -w * 0.18, h + 0.04, 0).box(0.02, 0.06, 0.02, '#3b3b46', w * 0.18, h + 0.04, 0);
  return b.build();
}
export const shade = (c, k) => { const o = new THREE.Color(c), t = {}; o.getHSL(t); return '#' + o.setHSL(t.h, t.s, Math.min(1, Math.max(0, t.l + k))).getHexString(); };

export function openBox(w, h, d, color = '#c99a62') {
  const b = B(), i = shade(color, 0.07);
  b.box(w, 0.02, d, color).box(0.02, h, d, color, -w / 2).box(0.02, h, d, color, w / 2).box(w, h, 0.02, color, 0, 0, d / 2).box(w, h, 0.02, color, 0, 0, -d / 2);
  b.box(w * 0.4, 0.015, d * 0.96, i, -w * 0.66, h + 0.03, 0, { rz: 0.45 }).box(w * 0.4, 0.015, d * 0.96, i, w * 0.66, h + 0.03, 0, { rz: -0.45 });
  return b.build();
}

export function monitor(w, h, tex, { stand = 0.12, color = '#3a3b46' } = {}) {
  const b = B(); b.box(w, h, 0.035, color, 0, stand, 0, { r: 0.014 });
  if (stand > 0.02) b.box(0.05, stand + 0.05, 0.03, color, 0, 0, -0.03).box(0.22, 0.02, 0.15, color, 0, 0, -0.02);
  const s = panel(w - 0.03, h - 0.03, tex, 0, stand + 0.015, 0.021, { glow: true });
  return group(b.build(), s);
}

export function plush(color, { beak, ears, belly, bag } = {}) {
  const b = B(); b.ball(0.11, color, 0, 0.11, 0, { scale: [1, 1.05, 0.9] }).ball(0.095, color, 0, 0.27, 0.01);
  for (const x of [-1, 1]) { b.ball(0.012, INK, x * 0.036, 0.285, 0.098, { seg: 8 }).ball(0.035, color, x * 0.06, 0.03, 0.08).ball(0.034, color, x * 0.115, 0.15, 0.04, { scale: [0.7, 1.4, 0.7] }).ball(0.016, '#f2a59d', x * 0.062, 0.258, 0.083, { scale: [1, 0.7, 0.4], seg: 8 }); if (ears) b.ball(0.05, color, x * 0.1, 0.33, -0.01, { scale: [0.5, 1.4, 0.4], rz: -x * 0.7 }); }
  if (beak) b.cyl(0, 0.022, 0.04, beak, 0, 0.24, 0.115, { rx: Math.PI / 2 }); if (belly) b.ball(0.08, belly, 0, 0.11, 0.045, { scale: [0.9, 1, 0.7] });
  return b.build();
}

// 小海最喜歡的藍色玩偶藍藍：大耳朵、淺色肚皮（自己畫的簡化造型）。躺著，臉朝上、頭朝 -z
export function dollBlue(k = 1, o) {
  const b = B(), c = '#5f8fd6', d = '#4a74bd'; b.ball(0.1 * k, c, 0, 0.075 * k, 0.09 * k, { scale: [1, 0.78, 1.45] }).ball(0.075 * k, '#cfe6c4', 0, 0.105 * k, 0.1 * k, { scale: [0.95, 0.7, 1.4] }).ball(0.105 * k, c, 0, 0.095 * k, -0.13 * k, { scale: [1.12, 0.88, 1] }).ball(0.034 * k, d, 0, 0.18 * k, -0.115 * k, { scale: [1.15, 0.6, 0.85], seg: 10 });
  for (const s of [-1, 1]) b.ball(0.018 * k, INK, s * 0.052 * k, 0.178 * k, -0.145 * k, { scale: [0.9, 0.5, 1.3], seg: 10 }).ball(0.006 * k, '#ffffff', s * 0.048 * k, 0.187 * k, -0.155 * k, { seg: 6 }).ball(0.075 * k, c, s * 0.165 * k, 0.085 * k, -0.17 * k, { scale: [1.35, 0.32, 0.72], ry: s * 0.45, seg: 12 }).ball(0.055 * k, '#f0a9bd', s * 0.17 * k, 0.1 * k, -0.17 * k, { scale: [1.3, 0.28, 0.65], ry: s * 0.45, seg: 10 }).ball(0.04 * k, c, s * 0.115 * k, 0.08 * k, 0.045 * k, { scale: [1.5, 0.75, 0.8], ry: -s * 0.5, seg: 10 }).ball(0.045 * k, c, s * 0.062 * k, 0.07 * k, 0.24 * k, { scale: [0.85, 0.85, 1.35], seg: 10 }).ball(0.024 * k, d, s * 0.062 * k, 0.075 * k, 0.292 * k, { scale: [1, 1, 0.5], seg: 8 });
  b.ring(0.018 * k, 0.003 * k, INK, 0, 0.176 * k, -0.075 * k, { rx: PI / 2, arc: PI, seg: 10 }); return b.build(o);
}

export function plant(pot = '#d9835f', n = 7, s = 1) {
  const b = B(); b.cyl(0.07 * s, 0.05 * s, 0.1 * s, pot).cyl(0.062 * s, 0.062 * s, 0.01, '#6b4a3a', 0, 0.095 * s, 0);
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + rnd(0, 0.5), r = rnd(0.05, 0.11) * s, y = rnd(0.17, 0.32) * s; b.ball(0.05 * s, pick(['#7fbf7a', '#5fa56b', '#9ad08a']), Math.cos(a) * r, y, Math.sin(a) * r, { scale: [1.1, 0.28, 0.7], ry: -a, rz: 0.5, seg: 10 }).cyl(0.005, 0.005, y - 0.08 * s, '#5fa56b', Math.cos(a) * r * 0.5, 0.09 * s, Math.sin(a) * r * 0.5, { seg: 5 }); }
  return b.build();
}

export function bag(w, h, d, color, strap = shade(color, -0.12)) {
  return B().box(w, h, d, color, 0, 0, 0, { r: Math.min(w, h, d) * 0.4 }).box(w * 0.7, h * 0.4, d * 0.4, shade(color, 0.05), 0, h * 0.1, d * 0.42, { r: 0.03 }).ring(w * 0.22, 0.012, strap, 0, h, 0, { arc: Math.PI }).build();
}

export function jacket(color, w = 0.44, h = 0.62) {
  const b = B(); b.box(w, h, 0.16, color, 0, -h, 0, { r: 0.075, seg: 4 });
  for (const x of [-1, 1]) b.box(0.13, h * 0.86, 0.13, color, x * (w / 2 + 0.03), -h * 0.92, 0.01, { r: 0.06, rz: x * 0.12 });
  for (let i = 1; i < 5; i++) b.box(w * 0.96, 0.012, 0.165, shade(color, -0.1), 0, -h + (h / 5) * i, 0, { r: 0.004 });
  return b.build();
}

export function mug(color) { return B().cyl(0.036, 0.032, 0.085, color).ring(0.024, 0.007, color, 0.042, 0.043, 0).build(); }

export function windowAC(cutIt = true) {
  const b = B(); b.box(0.68, 0.46, 0.05, '#cdbf95', 0, 0, 0).box(0.6, 0.38, 0.09, '#e9dfc0', 0, 0.04, 0.02).box(0.42, 0.31, 0.03, '#8d968f', -0.07, 0.075, 0.06);
  for (let i = 0; i < 9; i++) b.box(0.4, 0.008, 0.012, '#b8c0b4', -0.07, 0.1 + i * 0.032, 0.075, { r: 0 });
  for (let i = 0; i < 7; i++) b.box(0.09, 0.02, 0.02, '#b7a878', 0.22, 0.09 + i * 0.042, 0.062, { r: 0 });
  return b.build({ cut: cutIt });
}

// 左右兩片、可以拉開的窗簾。slide(0) 收合遮住窗，slide(1) 拉開收到兩側
export function drapes(w, h, map, folds = 6) {
  const g = new THREE.Group(), half = w / 2 + 0.03;
  const sides = [-1, 1].map((s) => { const p = new THREE.Group(), m = curtain(half, h, map, { folds }); m.position.x = (-s * half) / 2; p.position.x = (s * w) / 2; p.add(m); g.add(p); return p; });
  g.userData.slide = (k) => sides.forEach((p) => p.scale.set(1 - 0.74 * k, 1, 1 + 0.35 * k)); g.userData.slide(0); return g;
}

export function lamp(color = '#ffd9a0') {
  const g = group(B().cyl(0.05, 0.06, 0.02, '#a97b54').cyl(0.01, 0.01, 0.14, '#a97b54', 0, 0.02, 0).build());
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.085, 0.12, 16, 1, true), glowMat(color)); m.material.side = THREE.DoubleSide; m.position.y = 0.2; g.add(m); return g;
}

export { panel, curtain, texMat, glowMat, tx, DARK, CREAM, HONEY, PALE };
