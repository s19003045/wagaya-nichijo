// 家裡的小習慣：端菜上桌、坐下來穿鞋、夾菜扒飯、邊做別的邊吃、靠著牆滑手機玩平板、翻身、跟倉鼠玩。
// 這裡只放動作與小道具；什麼時候做寫在 schedule.js，在哪裡做寫在 activities.js
import * as THREE from 'three';
import { glowMat } from './kit.js';
import { B } from './props.js';
import { POSES, PROPS, WITH, NECK, mk, set, up } from './people.js';

const PI = Math.PI, HIP = 0.78, sin = Math.sin, cos = Math.cos, lerp = (a, b, k) => a + (b - a) * k, ease = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };

// ---- 桌上的菜、飯、湯：手上端的和放到餐桌上的是同一個樣子 ----
const steam = (b, x = 0, y = 0.12, z = 0) => b.tube([[x - 0.02, y, z], [x + 0.012, y + 0.035, z], [x - 0.012, y + 0.07, z], [x + 0.01, y + 0.105, z]], 0.0045, '#ffffff', { seg: 10 }).tube([[x + 0.035, y, z], [x + 0.06, y + 0.03, z], [x + 0.04, y + 0.06, z], [x + 0.058, y + 0.09, z]], 0.004, '#ffffff', { seg: 10 });
const heap = (b, x, y, z, colors, n, k) => { for (let i = 0; i < n; i++) b.ball(0.021 * k, colors[i % colors.length], x + cos(i * 2.4) * 0.021 * k * Math.sqrt(i), y + 0.012 * (1 - i / n), z + sin(i * 2.4) * 0.021 * k * Math.sqrt(i), { seg: 7, scale: [1.25, 0.7, 1] }); };
const FOOD = {
  snack: (b) => { b.cyl(0.125, 0.085, 0.022, '#ffffff', 0, 0, 0, { seg: 22 }).cyl(0.127, 0.126, 0.005, '#f3b45f', 0, 0.02, 0, { seg: 22 }); heap(b, 0, 0.034, 0, ['#e6a95a', '#d9924a', '#f0be72', '#c97f3c'], 20, 1.05); for (let i = 0; i < 6; i++) b.ball(0.014, '#4f8a4a', cos(i * 1.9) * 0.05, 0.052, sin(i * 1.9) * 0.045, { seg: 6, scale: [1.5, 0.25, 0.9], ry: i }); b.ball(0.009, '#e8453c', 0.02, 0.058, 0.01, { seg: 6 }).ball(0.009, '#e8453c', -0.035, 0.052, -0.02, { seg: 6 }); steam(b, 0, 0.08); },
  dish: (b) => { b.cyl(0.115, 0.075, 0.022, '#ffffff', 0, 0, 0, { seg: 22 }).cyl(0.117, 0.116, 0.005, '#6f9fd1', 0, 0.02, 0, { seg: 22 }); heap(b, 0, 0.03, 0, ['#e8685a', '#f3a24a', '#8cc760', '#c9784a'], 18, 1); steam(b, 0, 0.07); },
  greens: (b) => { b.cyl(0.11, 0.072, 0.022, '#fffaf0', 0, 0, 0, { seg: 22 }).cyl(0.112, 0.111, 0.005, '#e59ab0', 0, 0.02, 0, { seg: 22 }); heap(b, 0, 0.03, 0, ['#6fb35a', '#8cc760', '#5fa56b', '#fff0cf'], 18, 1); },
  soup: (b) => { b.cyl(0.11, 0.095, 0.09, '#e2705f', 0, 0, 0, { seg: 22 }).ring(0.11, 0.008, '#c95a4e', 0, 0.09, 0, { rx: PI / 2 }).cyl(0.102, 0.102, 0.006, '#f6dfa0', 0, 0.079, 0, { seg: 22 }).box(0.05, 0.016, 0.035, '#c95a4e', -0.13, 0.055, 0).box(0.05, 0.016, 0.035, '#c95a4e', 0.13, 0.055, 0).ball(0.018, '#fffaf0', 0.03, 0.086, 0.02, { seg: 8, scale: [1.2, 0.5, 1] }).ball(0.016, '#8cc760', -0.035, 0.086, -0.02, { seg: 8, scale: [1.3, 0.4, 1] }).ball(0.017, '#f3a24a', -0.01, 0.086, 0.045, { seg: 8, scale: [1.1, 0.5, 1] }); steam(b, 0, 0.12); },
  rice: (b) => { b.cyl(0.105, 0.09, 0.1, '#f4f6f4', 0, 0, 0, { seg: 22 }).cyl(0.107, 0.107, 0.012, '#c9ced2', 0, 0.09, 0, { seg: 22 }).ball(0.095, '#ffffff', 0, 0.09, 0, { scale: [1, 0.36, 1], seg: 16 }).cyl(0.01, 0.01, 0.13, '#d9a566', 0.05, 0.1, 0, { rz: -0.7, seg: 8 }).box(0.034, 0.05, 0.008, '#d9a566', 0.0, 0.095, 0, { rz: -0.7 }); steam(b, -0.03, 0.14); },
  bowls: (b) => { for (let i = 0; i < 4; i++) b.cyl(0.064, 0.036, 0.042, i % 2 ? '#fffaf0' : '#e9f1f6', -0.04, i * 0.022, 0, { seg: 18 }).cyl(0.066, 0.065, 0.005, ['#6f9fd1', '#e59ab0', '#8ec255', '#f3b45f'][i], -0.04, i * 0.022 + 0.039, 0, { seg: 18 }); for (let i = 0; i < 6; i++) b.cyl(0.0035, 0.0045, 0.2, '#a8503f', 0.06 + (i % 3) * 0.011, 0.008 + (i > 2 ? 0.009 : 0), -0.1, { rx: PI / 2, seg: 6 }); },
  tray: (b) => { b.box(0.42, 0.014, 0.27, '#c98f58', 0, 0, 0, { r: 0.006 }).box(0.42, 0.024, 0.012, '#b07a48', 0, 0.006, 0.13).box(0.42, 0.024, 0.012, '#b07a48', 0, 0.006, -0.13); b.cyl(0.085, 0.072, 0.075, '#e2705f', -0.1, 0.014, 0, { seg: 20 }).cyl(0.079, 0.079, 0.005, '#f6dfa0', -0.1, 0.08, 0, { seg: 20 }).cyl(0.082, 0.07, 0.08, '#f4f6f4', 0.1, 0.014, 0, { seg: 20 }).ball(0.074, '#ffffff', 0.1, 0.09, 0, { scale: [1, 0.36, 1], seg: 14 }); steam(b, -0.1, 0.11); },
  meal: (b) => { b.box(0.3, 0.012, 0.21, '#c98f58', 0, 0, 0, { r: 0.006 }).cyl(0.062, 0.036, 0.045, '#fffaf0', -0.065, 0.012, 0, { seg: 18 }).ball(0.053, '#ffffff', -0.065, 0.054, 0, { scale: [1, 0.5, 1], seg: 12 }).cyl(0.06, 0.044, 0.014, '#ffffff', 0.07, 0.012, 0, { seg: 18 }); heap(b, 0.07, 0.03, 0, ['#8cc760', '#e8685a', '#f3a24a'], 9, 0.8); },
};
for (const [k, f] of Object.entries(FOOD)) PROPS[`on-${k}`] = mk(f);
export const food = (k) => { const b = B(); FOOD[k](b); return b.build(); };

const steel = '#c9ced2';
Object.assign(PROPS, {
  side: mk((b) => { b.cyl(0.07, 0.05, 0.016, '#ffffff', 0, 0, 0, { seg: 18 }); heap(b, 0, 0.022, 0, ['#8cc760', '#e8685a', '#f3a24a'], 11, 0.85); }),
  // 裝飼料：罐子、小勺子、往下掉的葵花籽
  jar: mk((b) => b.cyl(0.062, 0.062, 0.15, '#f6cf6b', 0, 0, 0, { seg: 18 }).box(0.075, 0.07, 0.006, '#fffaf0', 0, 0.035, 0.061, { r: 0.004 }).ball(0.015, '#3b3b46', 0, 0.075, 0.066, { scale: [0.7, 1.3, 0.4], seg: 8 }).cyl(0.056, 0.056, 0.008, '#8a5a3f', 0, 0.147, 0, { seg: 18 })),
  scoop: mk((b) => b.add(new THREE.SphereGeometry(0.034, 14, 8, 0, PI * 2, PI * 0.5, PI * 0.5), steel, 0, 0.018, 0.05, { scale: [1, 0.8, 1.3] }).ball(0.026, '#5d4a3f', 0, 0.016, 0.05, { scale: [1, 0.4, 1.3], seg: 8 }).cyl(0.007, 0.007, 0.1, '#8a5a3f', 0, 0.014, -0.04, { rx: PI / 2, seg: 8 })),
  seeds: () => { const g = new THREE.Group(); for (let i = 0; i < 8; i++) g.add(new THREE.Mesh(new THREE.SphereGeometry(0.0085, 6, 5).scale(0.7, 1.3, 0.6), glowMat(i % 3 ? '#4b3a30' : '#f1dfae'))); return g; },
  petdish: mk((b) => { b.cyl(0.062, 0.05, 0.024, '#8fd0dc', 0, 0, 0, { seg: 18 }).cyl(0.053, 0.053, 0.005, '#8a5a3f', 0, 0.021, 0, { seg: 16 }); for (let i = 0; i < 16; i++) b.ball(0.009, ['#f6dc8a', '#5d4a3f', '#c98f58', '#8cc760'][i % 4], cos(i * 2.4) * 0.0115 * Math.sqrt(i), 0.029, sin(i * 2.4) * 0.0115 * Math.sqrt(i), { seg: 6, scale: [1, 0.7, 1.4], ry: i }); }),
});
Object.assign(WITH, { jar: ['scoop', 'seeds'], petdish: ['seed'] });

// 道具跟著手一起慢半拍，換動作時才不會瞬間跳過去
export const soft = (r, key, vals, t, k) => { const m = ((r.mem ??= {})[key] ??= { t: -9, v: [] }); if (t - m.t > 0.4 || t < m.t || k >= 1) m.v = [...vals]; else vals.forEach((x, i) => (m.v[i] += (x - m.v[i]) * k)); m.t = t; return m.v; };

// ---- 筷子 ----
// 依序是：碗的上方 → 伸出去夾菜 → 夾住 → 送進嘴裡 → 扒飯 → 再一口。每一格 [時刻, 尖端 x, y, z, 轉向, 往下的角度, 張開多少, 有沒有夾著菜]
const REACH = 0.145;
function sticks(r, t, k, tip, food) {
  const [x, y, z, yaw, dip, gap] = soft(r, 'tip', tip, t, k), hx = x - sin(yaw) * cos(dip) * REACH, hy = y + sin(dip) * REACH, hz = z - cos(yaw) * cos(dip) * REACH;
  const [tx, ty, tz, a, d] = tip; r.hand('R', tx - sin(a) * cos(d) * REACH - 0.012, ty + sin(d) * REACH - 0.012, tz - cos(a) * cos(d) * REACH);
  const g = r.prop('sticks'); set(g, hx, hy, hz, dip, yaw, 0); if (!g.children.length) return; const [p, q, f] = g.children; p.position.set(0.007, 0.003, 0); q.position.set(-0.007, -0.003, 0); p.rotation.y = -0.045 + gap; q.rotation.y = 0.045 - gap; f.visible = food;
}
export function eating(r, t, c, { my, mz, bowl, dish }) {
  const T = dish ? 4.4 : 2.6, q = ((t + r.phase) % T) / T, [bx, by, bz] = bowl, mouth = [0.012, my, mz, 2.15, -0.2, 0.01], over = [bx - 0.01, by + 0.06, bz, 0.75, 0.75, 0.07], dig = [bx - 0.01, by + 0.022, bz + 0.01, 0.75, 0.85, 0.02];
  const keys = dish ? [[0, over, 0], [0.16, [dish[0], dish[1] + 0.05, dish[2], 0.2, 0.85, 0.13], 0], [0.22, [dish[0], dish[1] + 0.012, dish[2], 0.2, 0.9, 0.12], 0], [0.28, [dish[0], dish[1] + 0.02, dish[2], 0.2, 0.9, 0], 1], [0.46, mouth, 1], [0.52, mouth, 0], [0.64, dig, 0], [0.7, [...dig.slice(0, 5), 0], 0], [0.8, mouth, 0], [0.86, mouth, 0], [1, over, 0]] : [[0, over, 0], [0.2, dig, 0], [0.32, [...dig.slice(0, 5), 0], 0], [0.55, mouth, 0], [0.68, mouth, 0], [1, over, 0]];
  const i = keys.findLastIndex(([a]) => a <= q), [a, A, f] = keys[i], [b, Z] = keys[i + 1] ?? [1, over], e = ease((q - a) / Math.max(1e-3, b - a));
  if (c.talk?.say) { sticks(r, t, c.k, [-0.13 + sin(t * 2.6) * 0.05, my - 0.1 + sin(t * 5.2) * 0.025, mz + 0.13, 0.5, -0.35, 0.05], false); return { out: 0, chew: 0, lift: -0.03 }; } // 說話時筷子停在半空比劃
  sticks(r, t, c.k, A.map((x, n) => lerp(x, Z[n], e)), !!f); const chew = dish ? q > 0.52 && q < 0.62 || q > 0.86 : q > 0.68; return { out: dish ? up(sin(((q - 0.02) / 0.42) * PI)) * (q < 0.44) : 0, chew: chew ? 1 : 0, lift: dish ? up(sin(((q - 0.58) / 0.34) * PI)) * (q > 0.58 && q < 0.92) * 0.05 : 0.02 };
}
const bread = POSES.eat;
Object.assign(POSES, {
  eat(r, t, c) {
    if (r.prop('bread').children.length || c.bread) return bread(r, t, c); const s = r.s, gz = c.gaze ?? 0, my = 0.57 + (NECK + 0.11) * s, tw = c.dish?.[0] ?? 0;
    const q = eating(r, t, c, { my, mz: 0.2 * s + 0.02, bowl: [0.05, my - 0.12, 0.3], dish: c.dish === null ? null : c.dish ?? [0.0, 0.79, 0.5] });
    r.sit(0.57, 0.08 + q.out * 0.2, -1.42, 0.06, gz * 0.3 + q.out * tw * 0.5); r.hand('L', 0.1, my - 0.17 + q.lift, 0.27); const [y] = soft(r, 'bowl', [my - 0.13 + q.lift], t, c.k); set(r.prop('rice'), 0.05, y, 0.3); r.look3(gz ? 0.02 : 0.14 + q.out * 0.16 + (q.chew ? sin(t * 15) * 0.035 : 0), gz * 0.62 + q.out * tw * 0.8);
  },
  // 站在電腦前吃：扒幾口飯、眼睛看螢幕，再把碗放下打幾個字
  standEat(r, t, c) {
    const s = r.s, my = (HIP + NECK + 0.11) * s, w = (t * 0.075) % 1, type = w > 0.7 && !c.talk, top = 0.995; r.body(HIP * s + sin(t * 1.4) * 0.002, 0, 0, 0.04); r.bothLegs(0, 0.02, 0.06); set(r.prop('side'), 0.27, top, 0.4);
    if (type) { r.hand('L', 0.08, 1.025 + up(sin(t * 15)) * 0.014, 0.39); r.hand('R', -0.09, 1.025 + up(sin(t * 13 + 2)) * 0.014, 0.39); const g = r.prop('sticks'); set(g, 0.2, top + 0.06, 0.3, 0.1, 0.7, 0); if (g.children.length) g.children[2].visible = false; r.look3(0.04, sin(t * 0.55) > 0.3 ? 0.42 : -0.12); }
    else { const q = eating(r, t, c, { my, mz: 0.2 * s, bowl: [0.05, my - 0.14, 0.27], dish: null }); r.hand('L', 0.1, my - 0.19 + q.lift, 0.24); r.look3(0.03 + (q.chew ? sin(t * 15) * 0.03 : 0), sin(t * 0.5) * 0.2); }
    const [x, y, z] = soft(r, 'bowl', type ? [0.2, top + 0.034, 0.31] : [0.05, my - 0.15, 0.27], t, c.k); set(r.prop('rice'), x, y, z);
  },
  // 在書桌前寫幾行、吃幾口
  eatWrite(r, t, c) {
    const s = r.s, w = (t * 0.085 + r.phase) % 1, write = w < 0.5 && !c.talk, my = 0.56 + (NECK + 0.11) * s, p = r.prop('pencil'); set(r.prop('workbook'), -0.04, 0.742, 0.39); set(r.prop('side'), 0.33, 0.742, 0.4);
    if (write) { r.sit(0.56, 0.22); r.hand('L', 0.12, 0.775, 0.32); const x = -0.1 + sin(t * 1.1) * 0.05, z = 0.34 + sin(t * 9) * 0.006; r.hand('R', x, 0.785, z); set(p, x + 0.03, 0.765, z + 0.035, -0.45, 0, 0.3); const g = r.prop('sticks'); set(g, 0.22, 0.81, 0.24, 0.08, 0.5, 0); if (g.children.length) g.children[2].visible = false; r.look3(0.42, -0.08); }
    else { const q = eating(r, t, c, { my, mz: 0.2 * s + 0.03, bowl: [0.05, my - 0.12, 0.29], dish: [0.24, 0.775, 0.4] }); r.sit(0.56, 0.12 + q.out * 0.1); set(p, -0.12, 0.765, 0.36, PI / 2, 0.5, 0); r.hand('L', 0.1, my - 0.17 + q.lift, 0.26); r.look3(0.3 + q.out * 0.1 + (q.chew ? sin(t * 15) * 0.035 : 0), -0.05 + q.out * 0.3); }
    const [x, y, z] = soft(r, 'bowl', write ? [0.24, 0.775, 0.28] : [0.05, my - 0.13, 0.29], t, c.k); set(r.prop('rice'), x, y, z);
  },

  // ---- 端菜 ----
  call(r, t) { const s = r.s, y = (HIP + NECK + 0.1) * s, k = sin(t * 5) * 0.01; r.body(HIP * s + Math.abs(k), 0, 0, 0.04); r.bothLegs(0, 0.02, 0.05); r.hand('L', 0.085, y - 0.02, 0.2, 1.1); r.hand('R', -0.085, y - 0.02, 0.2, 1.1); r.look3(-0.12, sin(t * 1.3) * 0.25); },
  pickup(r, t, c) { const s = r.s, k = ease(c.here / 0.75), y = lerp(0.87, 0.93, k), z = lerp(0.42, 0.3, k), g = r.prop(c.item); r.body(HIP * s, 0, 0, 0.2 - k * 0.12); r.bothLegs(0, 0.02, 0.05); set(g, 0, y, z); g.scale.setScalar(1); r.hand('L', 0.15, y + 0.06, z - 0.03); r.hand('R', -0.15, y + 0.06, z - 0.03); r.look3(0.38); },
  putdown(r, t, c) { const s = r.s, k = ease(c.here / 0.55), b = ease((c.here - 0.62) / 0.3), g = r.prop(c.item), [sx, , sz] = c.slot, y = lerp(0.84 * s, 0.745, k), x = sx * k, z = lerp(0.28, sz, k); r.body(HIP * s, 0, 0, 0.05 + 0.33 * k * (1 - b)); r.bothLegs(0, 0.02, 0.05); set(g, x, y, z); g.scale.setScalar(c.here < 0.6 ? 1 : 0.001); const hx = x * (1 - b), hz = lerp(z, 0.2, b), hy = lerp(y + 0.06, 0.84 * s, b); r.hand('L', hx + 0.14, hy, hz - 0.03); r.hand('R', hx - 0.14, hy, hz - 0.03); r.look3(0.4 - b * 0.3, x * 0.8); },
  seated(r, t) { r.sit(0.57, 0.05 + sin(t * 1.3) * 0.01); r.hand('L', 0.13, 0.77, 0.27); r.hand('R', -0.12, 0.77, 0.28); r.look3(0.06, sin(t * 0.6) * 0.45); },

  // ---- 坐下來穿鞋：先左腳、再右腳，拉一拉鞋帶 ----
  lace(r, t, c) {
    const s = r.s, q = c.done, left = q < 0.48, a = up(sin(((left ? q / 0.48 : (q - 0.48) / 0.4)) * PI)) ** 0.5 * (q < 0.88 ? 1 : 0), e = Math.min(1, a * 1.3), tug = sin(t * 11) * 0.014 * e, y0 = 0.52, fy = 0.05 + e * 0.27, fz = 0.42 - e * 0.05;
    r.sit(y0, 0.1 + e * 0.72, -1.42, 0.08); r.foot(left ? 'L' : 'R', fy, fz * s, 0.03); r.foot(left ? 'R' : 'L', 0.045, 0.4 * s, 0.08); const x = (left ? 0.07 : -0.07) * s;
    r.hand('L', lerp(0.15, x + 0.045 + Math.abs(tug), e), lerp(0.62, fy + 0.07, e), lerp(0.24, fz * s + 0.07, e), 0.9); r.hand('R', lerp(-0.15, x - 0.045 - Math.abs(tug), e), lerp(0.62, fy + 0.07, e), lerp(0.24, fz * s + 0.07, e), 0.9); r.look3(0.1 + e * 0.28, (left ? 0.1 : -0.1) * e);
    const g = c.carry && r.prop(c.carry); if (g) { g.scale.setScalar(1); set(g, 0.36, 0.33, 0.1); }
  },

  // ---- 坐在床上，背靠著牆角：滑手機（膝蓋立起來）或玩平板（腳伸直一隻） ----
  lean(r, t, c) {
    const y = c.y, s = r.s, f = r.prop('phone'), d = r.prop('tablet'), tab = d.children.length > 0; r.body(y + 0.1, 0, 0, -0.24, 0, 0); r.foot('L', y + 0.045, 0.36 * s, 0.05);
    if (tab) { r.foot('R', y + 0.045, 0.43 * s, 0.08); const k = up(sin(t * 2.3)); d.rotation.order = 'YXZ'; set(d, 0, y + 0.3 * s, 0.27 * s, -0.42, PI, 0); r.hand('L', 0.135, y + 0.33 * s, 0.25 * s, 0.8); r.hand('R', -0.05 + sin(t * 0.7) * 0.05, y + 0.4 * s + k * 0.02, 0.225 * s - k * 0.01, 0.9); r.look3(0.6, sin(t * 0.7) * 0.05, 0.04); }
    else { r.foot('R', y + 0.045, (0.36 + 0.05 * (1 + sin(t * 0.35))) * s, 0.06); const h = y + 0.4 * s; f.rotation.order = 'YXZ'; set(f, 0, h + 0.055, 0.215 * s, -0.62, PI, 0); r.hand('L', 0.045, h, 0.19 * s, 0.7); r.hand('R', -0.05, h + 0.01 + up(sin(t * 3)) * 0.014, 0.19 * s, 0.7); r.look3(0.6, -0.02, 0.1); }
  },

  // ---- 跟倉鼠玩：先蹲在籠子前裝飼料，再到地板上蹲著或盤腿坐著陪牠們跑 ----
  feedPet(r, t, c) {
    const s = r.s, k = (1 + sin(t * 1.9)) / 2, pour = up(sin(t * 1.9)), hy = 0.4 * s, y = 0.6 + (1 - k) * -0.06; r.body(hy, -0.06, 0, 0.16); r.feet(0.045, 0.04, 0.16, 0.03); const x = -0.06, z = 0.33;
    set(r.prop('jar'), 0.19, 0.4 * s, 0.22, 0.3, -0.3); r.hand('L', 0.2, 0.46 * s, 0.2); r.hand('R', x - 0.02, y, z - 0.07); set(r.prop('scoop'), x, y + 0.01, z - 0.03, 0.1 + pour * 0.75, 0, 0);
    r.prop('seeds').children.forEach((m, i) => { const q = (t * 1.6 + i / 8) % 1; m.position.set(x + ((i % 3) - 1) * 0.012, y - 0.01 - q * q * 0.13, z + 0.05 + q * 0.02); m.scale.setScalar(pour > 0.35 ? 1 : 0.001); }); r.look3(0.28, 0.06);
  },
  petPlay(r, t, c) {
    const s = r.s, squat = (c.here % 22) < 9, k = (1 + sin(t * 1.2)) / 2, x = -0.05 + sin(t * 0.6) * 0.1, z = 0.42;
    if (squat) { r.body(0.25 * s, -0.05, 0, 0.42); r.feet(0.045, 0.09, 0.2, 0.02); r.hand('L', 0.17, 0.36 * s, 0.24); } else { r.body(0.11, 0, 0, 0.34); r.leg('L', -1.45, 2.25, 0.8); r.leg('R', -1.45, 2.25, 0.8); r.hand('L', 0.24, 0.2, 0.26); }
    r.hand('R', x, 0.1 + k * 0.05, z - 0.04, 0.6); set(r.prop('seed'), x + 0.005, 0.085 + k * 0.05, z + 0.005, 1.2); set(r.prop('petdish'), 0.3, 0.0, 0.46); r.look3(0.42, 0.1 + sin(t * 0.8) * 0.35);
  },
});

// ---- 睡覺：平躺、往左側躺、往右側躺；c.side 從 -1（右）到 1（左），中間就是翻身的過程 ----
const back = POSES.sleep;
POSES.sleep = (r, t, c) => {
  const q = c.side ?? 0, a = Math.abs(q); if (a < 0.02 || c.snore) return back(r, t, c);
  const y = c.y, s = r.s, d = Math.sign(q), [low, top] = d > 0 ? ['L', 'R'] : ['R', 'L'], br = sin(t * 1.3 + r.phase), over = sin(Math.min(1, a) * PI); // over：翻到一半時身體會拱起來
  r.body(y + 0.1 + a * 0.07 + over * 0.035 + br * 0.004, 0.02, -PI / 2, 0.16 * a, 0, q * 1.42); const n = c.slim ? 0.6 : 1; r.leg(top, (-0.72 * a - over * 0.25) * n, (1.2 * a + over * 0.25) * n, 0.04); r.leg(low, -0.34 * a * n, 0.7 * a * n, 0.03);
  r.hand(low, d * 0.2, y + 0.07, -(NECK - 0.03) * s, 0.7); r.hand(top, d * (0.27 - over * 0.05), y + 0.1 + over * 0.14, -0.2 * s, 0.9); r.look3(0.16 * a, 0.2 * (1 - a), 0);
  const b = r.prop('blanket'); set(b, d * 0.1 * a, y + 0.015, 0.27 * s, 0, 0, -d * over * 0.12); b.scale.x = (c.slim ?? 1) * (1 + (c.slim ? 0.25 : 0.08) * a); b.scale.y = 1 + a * 0.6 + br * 0.05 + over * 0.15;
  const p = r.prop('dollBlue'); if (p.children.length) { p.scale.setScalar(0.9); set(p, d * 0.2, y + 0.13, -0.2 * s, 0, 0, -d * PI / 2); r.hand(top, d * 0.25, y + 0.2, -0.16 * s, 0.9); }
};

// ---- 腳趾抽筋：先扳一扳、甩一甩腳趾，再踮腳活動，最後弓箭步拉筋 ----
const shake = POSES.toes;
POSES.toes = (r, t, c) => {
  const q = c.here % 17; if (q < 6) return shake(r, t, c);
  if (q >= 11) return POSES.calf(r, t, c);
  const s = r.s, k = (1 - cos((q - 6) * 2.5)) / 2; r.body((HIP + 0.045 * k) * s, 0, 0, 0.05); r.leg('L', -0.04, 0.05, 0.04); r.leg('R', -0.04, 0.05, 0.04); r.hand('L', 0.22, 0.86 * s, 0.03, 0.9); r.hand('R', -0.22, 0.86 * s, 0.03, 0.9); r.look3(0.34, sin(t * 0.8) * 0.1); const p = r.prop('pain'); set(p, -0.09, 0.16 * s, 0.2 * s); p.scale.setScalar(0.5 + up(sin(t * 6)) * 0.3);
};

