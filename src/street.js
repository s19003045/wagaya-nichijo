// 庭園外面的街道：蜿蜒的柏油路、人行道、斑馬線、電線桿與路燈、反射鏡、自動販賣機、郵筒，還有沿著街道的籬笆與護欄。
// 街道彎成什麼樣子、東西放在哪裡寫在 grounds.js 的 BEND 與 POLES，這裡只負責畫。整條街是自由創作
import * as THREE from 'three';
import { canvasTex, glowMat, texMat } from './kit.js';
import { B, group, at } from './props.js';
import { G, CORE, STREET, POLES, MIRRORS, VENDING, POSTBOX, GATE, EDGE, coast } from './grounds.js';

const PI = Math.PI, { long, half, walk } = STREET, ROAD = '#9b9ca6', PATCH = '#8f909b', WHITE = '#fffaf0', YELLOW = '#f5c84c', KERB = '#d3cec0';

// 沿著街道鋪的一條帶子：從第 d0 到 d1 公尺、離中線 s0 到 s1 公尺（左手邊是正的）
function ribbon(d0, d1, s0, s1) {
  const n = Math.max(1, Math.ceil((d1 - d0) / 0.55)), pos = [], at = (i, s) => { const [x, z] = STREET.at(d0 + ((d1 - d0) * i) / n, s); return [x, 0, z]; };
  for (let i = 0; i < n; i++) { const a = at(i, s1), b = at(i, s0), c = at(i + 1, s1), d = at(i + 1, s0); pos.push(...b, ...d, ...c, ...b, ...c, ...a); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); return g;
}
// 小島：上緣和下緣各比海岸線縮進幾公尺
export function slab(top, low, h) {
  const n = 144, pos = [], nor = [], P = (i, k, y) => { const a = (i / n) * PI * 2, r = coast(a) - k; return [Math.sin(a) * r, y, Math.cos(a) * r]; }, N = (i) => { const a = (i / n) * PI * 2; return [Math.sin(a), 0, Math.cos(a)]; };
  for (let i = 0; i < n; i++) { const a = P(i, top, h), b = P(i + 1, top, h), c = P(i, low, 0), d = P(i + 1, low, 0); pos.push(0, h, 0, ...a, ...b, ...c, ...d, ...b, ...c, ...b, ...a); nor.push(0, 1, 0, 0, 1, 0, 0, 1, 0, ...N(i), ...N(i + 1), ...N(i + 1), ...N(i), ...N(i + 1), ...N(i)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g;
}

const paint = (text, w, h, c = WHITE) => texMat(canvasTex(w, h, (g) => { g.font = `900 ${Math.min(w, h) * 0.86}px "PingFang TC","Noto Sans TC",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(text, w / 2, h * 0.54); }), { transparent: true });

export function street(scene, reg, { glow, halo }) {
  const f = B(), b = B(), lay = (d0, d1, s0, s1, c, y = 0.012) => f.add(ribbon(d0, d1, s0, s1), c, 0, G + y, 0), spot = (d, s) => STREET.at(d, s);
  // ---- 路面、邊線、中間的黃虛線、修補過的地方 ----
  lay(0, long, -half, half, ROAD); for (const [d, l, s, w] of [[9.5, 2.6, -0.7, 0.9], [31, 1.8, 0.1, 1.0], [52, 3.2, -1.0, 0.8], [71, 2.2, 0.2, 0.9], [89, 1.6, -0.5, 1.2]]) lay(d, d + l, s, s + w, PATCH, 0.015);
  for (const s of [-1, 1]) lay(1.1, long - 1.1, s * 1.19 - 0.035, s * 1.19 + 0.035, WHITE, 0.018); for (let d = 2.4; d < long - 2.6; d += 2.1) lay(d, d + 1.1, -0.04, 0.04, YELLOW, 0.018);
  // ---- 兩側的路緣石；靠庭園這側是鋪磚的人行道 ----
  lay(0, long, -half - 0.16, -half, KERB, 0.03); lay(0, long, half, half + 0.13, KERB, 0.034); const N = 160; for (let i = 0; i < N; i++) for (const q of [0, 1]) lay((i * long) / N, ((i + 0.94) * long) / N, half + 0.14 + q * (walk / 2 - 0.05), half + 0.12 + (q + 1) * (walk / 2 - 0.05), (i + q) % 2 ? '#ecd9b8' : '#e3c79c', 0.026); lay(0, long, half + 0.12, half + walk, '#cdb48b', 0.02);
  // ---- 院子門口的斑馬線與停止線 ----
  for (let i = 0; i < 6; i++) { const s = -1.22 + i * 0.44; lay(-0.75, 0.75, s, s + 0.25, WHITE, 0.019); } lay(-1.35, -1.17, -1.16, -0.08, WHITE, 0.019); lay(1.17, 1.35, 0.08, 1.16, WHITE, 0.019);
  // ---- 路上的「慢」字、人孔蓋、水溝蓋 ----
  const slow = paint('慢', 160, 220); for (const [d, s, back] of [[12.4, -0.62, 0], [36.5, 0.62, 1], [62, -0.62, 0], [83, 0.62, 1]]) { const [x, z, ry] = spot(d, s), m = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 1.15), slow); m.rotation.set(-PI / 2, 0, ry - (back ? 0 : PI)); m.position.set(x, G + 0.022, z); m.receiveShadow = true; scene.add(m); }
  for (const [d, s] of [[6.2, 0.45], [25, -0.35], [44, 0.5], [66, 0.4], [91, -0.4]]) { const [x, z] = spot(d, s); f.cyl(0.24, 0.24, 0.006, '#7d7e8a', x, G + 0.014, z, { seg: 20 }); f.ring(0.17, 0.012, '#a9aab3', x, G + 0.02, z, { rx: PI / 2, seg: 20 }); }
  for (let d = 3.4; d < long - 2; d += 8.7) { const [x, z, ry] = spot(d, half + 0.02); f.box(0.13, 0.008, 0.5, '#7d7e8a', x, G + 0.034, z, { r: 0, ry }); for (let i = -2; i < 3; i++) { const [a, c] = spot(d + i * 0.09, half + 0.02); f.box(0.1, 0.004, 0.03, '#c5c6cc', a, G + 0.042, c, { r: 0, ry }); } }

  // ---- 電線桿：頂端拉著電線，每一根都有一盞路燈 ----
  const TOP = 3.55, arm = (i, y, s) => { const [x, z, ry] = POLES[i], h = ry + PI / 2; return [x + Math.sin(h) * s, G + y, z + Math.cos(h) * s]; };
  POLES.forEach(([x, z, ry], i) => {
    b.cyl(0.062, 0.095, TOP, '#c3bfb6', x, G, z, { seg: 12 }); for (let q = 0; q < 6; q++) b.cyl(0.101, 0.103, 0.1, q % 2 ? '#4a4b55' : '#f3c64a', x, G + 0.32 + q * 0.1, z, { seg: 12 });
    b.box(0.95, 0.05, 0.055, '#8a8d96', x, G + TOP - 0.24, z, { r: 0.008, ry }).box(0.62, 0.045, 0.05, '#8a8d96', x, G + TOP - 0.52, z, { r: 0.008, ry }); for (const s of [-0.42, 0.42, -0.26, 0.26]) { const [a, , c] = arm(i, 0, s), y = Math.abs(s) > 0.3 ? TOP - 0.19 : TOP - 0.475; b.cyl(0.022, 0.028, 0.07, '#f4efe2', a, G + y, c, { seg: 8 }); }
    if (i % 3 === 1) { const [a, , c] = arm(i, 0, -0.19); b.cyl(0.115, 0.115, 0.34, '#a9b0b8', a, G + TOP - 1.05, c, { seg: 14 }).cyl(0.03, 0.03, 0.05, '#f4efe2', a, G + TOP - 0.71, c, { seg: 8 }); }
    b.tube([arm(i, 2.5, 0.03), arm(i, 2.72, 0.35), arm(i, 2.7, 0.85)], 0.02, '#8a8d96', { seg: 10 }); const [a, , c] = arm(i, 0, 0.92); b.box(0.36, 0.07, 0.16, '#6f7480', a, G + 2.66, c, { r: 0.03, ry }); glow(0.24, 0.04, 0.1, a, G + 2.625, c); halo(a, c, 1.7);
    // 電線：到下一根桿子，中間微微垂下來
    const n = (i + 1) % POLES.length; for (const [y, s, sag] of [[TOP - 0.12, -0.42, 0.2], [TOP - 0.12, 0.42, 0.26], [TOP - 0.4, 0.26, 0.34]]) { const p = arm(i, y, s), q = arm(n, y, s); f.tube([0, 0.25, 0.5, 0.75, 1].map((k) => [p[0] + (q[0] - p[0]) * k, p[1] - 4 * k * (1 - k) * sag, p[2] + (q[2] - p[2]) * k]), 0.009, '#55525c', { seg: 12 }); }
  });
  // ---- 彎道的反射鏡、街名牌 ----
  const sky = texMat(canvasTex(128, 128, (g) => { const k = g.createLinearGradient(0, 0, 0, 128); k.addColorStop(0, '#cfeaf7'); k.addColorStop(0.55, '#eef8f6'); k.addColorStop(0.56, '#a9d58f'); k.addColorStop(1, '#9b9ca6'); g.fillStyle = k; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.beginPath(); g.moveTo(28, 52); g.lineTo(56, 24); g.stroke(); }));
  for (const [x, z, ry] of MIRRORS) { b.cyl(0.035, 0.04, 2.0, '#ef8a3a', x, G, z, { seg: 10 }); const h = ry + PI / 2, o = group(B().cyl(0.3, 0.3, 0.05, '#ef8a3a', 0, -0.025, 0, { rx: PI / 2, seg: 26 }).box(0.5, 0.1, 0.12, '#ef8a3a', 0, 0.27, 0.03, { r: 0.03 }).build()), m = new THREE.Mesh(new THREE.CircleGeometry(0.255, 26), sky); m.position.z = 0.034; o.add(m); scene.add(at(o, x + Math.sin(h) * 0.05, G + 1.95, z + Math.cos(h) * 0.05, h - 0.35)); }
  { const [x, z, ry] = spot(2.3, -1.78); b.cyl(0.026, 0.03, 1.72, '#c9ced2', x, G, z, { seg: 10 }); for (const q of [0, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.23), texMat(canvasTex(312, 92, (g) => { g.fillStyle = '#2f8a63'; g.fillRect(0, 0, 312, 92); g.strokeStyle = WHITE; g.lineWidth = 5; g.strokeRect(6, 6, 300, 80); g.fillStyle = WHITE; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 54px "PingFang TC","Noto Sans TC",sans-serif'; g.fillText('日常街', 156, 50); }))), h = ry + PI / 2 + q * PI; m.rotation.y = h; m.position.set(x + Math.sin(h) * 0.036, G + 1.58, z + Math.cos(h) * 0.036); scene.add(m); } b.box(0.8, 0.25, 0.03, '#2f8a63', x, G + 1.455, z, { r: 0.006, ry: ry + PI / 2 }); }
  // ---- 自動販賣機：晚上會亮 ----
  { const [x, z, ry] = VENDING, C = ['#e8594c', '#f3c64a', '#4d86cf', '#6fb35a', '#f08a3c', '#9a7fd0', '#55b5ab', '#f7a8c6'], o = group(B().box(0.72, 1.36, 0.46, '#f6f3ea', 0, 0.04, 0, { r: 0.03 }).box(0.66, 0.05, 0.4, '#4a4b55', 0, 0, 0, { r: 0 }).box(0.74, 0.07, 0.48, '#e8594c', 0, 1.36, 0, { r: 0.02 }).build()); const face = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.2), glowMat('#ffffff', { map: canvasTex(248, 480, (g, w, h) => { g.fillStyle = '#e8594c'; g.fillRect(0, 0, w, h); g.fillStyle = '#fffdf4'; g.fillRect(12, 12, w - 24, 268); for (let r = 0; r < 3; r++) { for (let i = 0; i < 6; i++) { const X = 24 + i * 34, Y = 26 + r * 84; g.fillStyle = C[(i * 3 + r * 2) % 8]; g.beginPath(); g.roundRect(X, Y, 26, 48, 6); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(X + 4, Y + 16, 18, 12); } g.fillStyle = r === 2 ? '#e8453c' : '#4d86cf'; g.fillRect(16, 78 + r * 84, w - 32, 12); g.fillStyle = '#fff'; g.font = '700 11px sans-serif'; g.textAlign = 'center'; g.fillText(r === 2 ? '熱　的' : '冰　的', w / 2, 88 + r * 84); } g.fillStyle = '#4a4b55'; g.beginPath(); g.roundRect(w - 74, 296, 54, 40, 6); g.fill(); g.fillStyle = '#8df0a8'; g.font = '700 22px sans-serif'; g.fillText('20', w - 47, 324); g.fillStyle = '#c9ced2'; g.fillRect(w - 52, 348, 10, 22); g.fillStyle = '#4a4b55'; g.beginPath(); g.roundRect(28, 396, w - 56, 56, 8); g.fill(); g.fillStyle = '#6a6c78'; g.fillRect(38, 404, w - 76, 20); }) })); face.position.set(0, 0.7, 0.236); o.add(face); scene.add(at(o, x, G, z, ry + PI / 2)); halo(...spot(4.6, -1.15), 1.0); }
  // ---- 紅綠兩個郵筒 ----
  { const [x, z, ry] = POSTBOX, o = B(); for (const [dx, c, d] of [[-0.17, '#3f9a63', '#2f7a4d'], [0.17, '#d9443f', '#a8322f']]) o.box(0.07, 0.42, 0.07, d, dx, 0, 0).box(0.3, 0.46, 0.27, c, dx, 0.4, 0, { r: 0.03 }).ball(0.15, c, dx, 0.85, 0, { scale: [1, 0.6, 0.9] }).box(0.19, 0.03, 0.02, '#3b3036', dx, 0.76, 0.135, { r: 0 }).box(0.16, 0.12, 0.012, WHITE, dx, 0.56, 0.136, { r: 0.004 }).box(0.1, 0.016, 0.006, c, dx, 0.61, 0.143, { r: 0 }).box(0.1, 0.016, 0.006, c, dx, 0.58, 0.143, { r: 0 }); scene.add(at(o.build(), x, G, z, ry + PI / 2)); }

  // ---- 沿著街道外側的圍籬：直的地方是竹籬笆，彎道是白色護欄；院子門口留一個缺口 ----
  { const door = Math.atan2(GATE - CORE[0], 16.6), open = 0.064, n = 168, BENDS = [[46, 76], [124, 160], [226, 262], [296, 324]], P = (i, y) => { const a = door + open + (i / n) * (PI * 2 - open * 2), r = coast(a) - EDGE.fence; return [CORE[0] + Math.sin(a) * r, G + y, CORE[1] + Math.cos(a) * r]; }, rail = (i) => { const a = (((door + open + (i / n) * (PI * 2 - open * 2)) * 180) / PI + 360) % 360; return BENDS.some(([p, q]) => a > p && a < q); };
    let from = 0; for (let i = 0; i <= n; i++) { const [x, , z] = P(i, 0), on = rail(i); if (!on) b.cyl(0.03, 0.03, 0.42 + (i % 2) * 0.06, i % 2 ? '#cfc07a' : '#c2b26b', x, G, z, { seg: 5 }); else if (i % 3 === 0 || !rail(i - 1) || !rail(i + 1)) b.cyl(0.035, 0.035, 0.5, '#f2efe6', x, G, z, { seg: 8 });
      if (i === n || rail(i + 1) !== on) { const pts = Array.from({ length: i - from + 1 }, (_, k) => from + k); if (pts.length > 1) for (const [y, r, c] of on ? [[0.3, 0.032, '#fffdf6'], [0.42, 0.032, '#fffdf6']] : [[0.14, 0.016, '#a8965a'], [0.32, 0.016, '#a8965a']]) b.tube(pts.map((k) => P(k, y)), r, c, { seg: pts.length * 2 }); from = i + 1; } } }
  scene.add(f.build({ outline: false, cast: false }), b.build());
}
