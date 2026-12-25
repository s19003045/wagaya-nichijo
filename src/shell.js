// 牆、地板、天花板、門窗與屋外的小島
import * as THREE from 'three';
import { H, T, CUT, X, Z, WALLS, ROOMS } from './plan.js';
import { Builder, cut, texMat, glassMat, glowMat, canvasTex, rnd, pick, INK } from './kit.js';
import * as tx from './textures.js';
import { B, group, at, panel } from './props.js';
import { PLANTS, DROP, windowBox, slidingSash, trough } from './outdoor.js';
import { garden, taken } from './garden.js';

const WALL = '#fbf0dc', BASE = '#7a5142', FRAME = '#a4b3bd';

export function buildShell(scene, reg) {
  const walls = new Builder(), trim = new Builder(), caps = new Builder(), frames = new Builder();
  for (const w of WALLS) {
    const h = w.h ?? H, lowWall = !!w.h, color = lowWall ? '#f3efe4' : WALL;
    const seg = (a, b, y0, y1) => {
      if (b - a < 0.005 || y1 - y0 < 0.005) return;
      const mid = (a + b) / 2, len = b - a, alongX = w.axis === 'x';
      const put = (bd, L, hh, t, c, y) => (alongX ? bd.box(L, hh, t, c, mid, y, w.at, { r: 0 }) : bd.box(t, hh, L, c, w.at, y, mid, { r: 0 }));
      put(walls, len, y1 - y0, T, color, y0);
      if (y0 === 0) {
        if (!lowWall) put(trim, len + 0.002, 0.09, T + 0.03, BASE, 0);
        put(caps, len + 0.02, 0.03, T + 0.035, '#fffaf0', lowWall ? 1.05 : 0);
        caps.parts.at(-1).userData.low = lowWall || y1 < CUT;
        reg.solids.push(alongX ? { x0: a, x1: b, z0: w.at - T / 2, z1: w.at + T / 2, wall: !lowWall } : { x0: w.at - T / 2, x1: w.at + T / 2, z0: a, z1: b, wall: !lowWall });
      }
    };
    let c = w.from - T / 2;
    for (const o of [...w.open].sort((p, q) => p.from - q.from)) {
      seg(c, o.from, 0, h); seg(o.from, o.to, 0, o.y0); seg(o.from, o.to, o.y1, h); c = o.to; frame(frames, w, o); if (o.kind === 'window') (o.box ? flowerWindow : glass)(scene, w, o);
    }
    seg(c, w.to + T / 2, 0, h);
  }
  scene.add(walls.build({ cut: true }), trim.build({ cut: true, outline: false }), frames.build({ cut: true }));
  // 剖切面的蓋子，跟著切高移動；矮牆與窗台的蓋子固定不動
  const low = caps.parts.filter((p) => p.userData.low), hi = caps.parts.filter((p) => !p.userData.low);
  low.forEach((p) => p.dispose());
  const lid = new Builder(); lid.parts = hi;
  const cap = lid.build({ cast: false }); scene.add(cap); reg.cap = cap;
  const para = B(); for (const w of WALLS.filter((v) => v.h)) w.axis === 'x' ? para.box(w.to - w.from + 0.2, 0.05, T + 0.08, '#e4d8bf', (w.from + w.to) / 2, w.h, w.at) : para.box(T + 0.08, 0.05, w.to - w.from + 0.1, '#e4d8bf', w.at, w.h, (w.from + w.to) / 2);
  scene.add(para.build());

  // 地板與天花板：UV 直接用世界座標，跨房間木紋才會連續
  const rect = ([x0, z0, x1, z1], y, mat, scale, down) => {
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0), uv = g.attributes.uv, p = g.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, ((x0 + x1) / 2 + p.getX(i)) / scale, ((z0 + z1) / 2 - p.getY(i)) / scale);
    const m = new THREE.Mesh(g, mat); m.rotation.x = down ? Math.PI / 2 : -Math.PI / 2; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = !down; return m;
  };
  const wood = texMat(tx.woodFloor), tile = texMat(tx.tileFloor), ceil = new THREE.Group();
  const cream = new THREE.MeshBasicMaterial({ color: '#fdf6e8' }), slat = new THREE.MeshBasicMaterial({ map: tx.woodPanel, color: '#fff2dc' });
  for (const r of ROOMS) for (const q of r.rects) {
    scene.add(rect(q, 0, r.floor === 'tile' ? tile : wood, r.floor === 'tile' ? 1.2 : 2.3));
    const lowC = ['bar', 'kitchen', 'bath', 'vestibule'].includes(r.id);
    if (!r.open) ceil.add(rect(q, lowC ? 2.42 : H - 0.005, lowC ? slat : cream, 1.6, true));
  }
  scene.add(rect([X.KIT, Z.HALL, X.NOOK, Z.KITS], 0.001, wood, 2.3)); // 走道與廚房之間的縫
  scene.add(ceil); reg.ceiling = ceil; reg.ceilMats = [cream, slat];

  const slab = B();
  slab.box(X.E - X.W + 0.5, 0.16, Z.S - Z.HALL + 0.5, '#e9d5ae', (X.E + X.W) / 2, -0.19, (Z.S + Z.HALL) / 2, { r: 0.05 });
  slab.box(X.E - X.KIT + 0.5, 0.16, 4, '#e9d5ae', (X.E + X.KIT) / 2, -0.191, Z.N + 1.75, { r: 0.05 }).box(X.KIT - X.W + 0.5, 0.16, 3.6, '#e9d5ae', (X.W + X.KIT) / 2, -0.192, Z.BALC + 1.55, { r: 0.05 });
  slab.box(X.E - X.MID + 0.5, 0.16, 4, '#e9d5ae', (X.E + X.MID) / 2, -0.193, Z.PIANO - 1.75, { r: 0.05 });
  scene.add(slab.build());
  doors(scene, reg); outside(scene, reg);
}

function frame(b, w, o) {
  const d = T + 0.05, t = 0.06, mid = (o.from + o.to) / 2, len = o.to - o.from, isWin = o.kind === 'window', c = isWin ? '#f6f3ea' : FRAME;
  const put = (L, h, a, y) => (w.axis === 'x' ? b.box(L, h, d, c, a, y, w.at, { r: 0.012 }) : b.box(d, h, L, c, w.at, y, a, { r: 0.012 }));
  put(t, o.y1 - o.y0, o.from + t / 2 - 0.01, o.y0); put(t, o.y1 - o.y0, o.to - t / 2 + 0.01, o.y0); put(len + 0.04, t, mid, o.y1 - t / 2);
  if (isWin) { put(len + 0.12, 0.045, mid, o.y0 - 0.03); if (len > 0.6 && !o.box) put(0.04, o.y1 - o.y0, mid, o.y0); }
}
// 橫拉窗＋外推鐵窗花架＋盆栽。群組座標：x 沿牆、z 朝屋外、y=0 是窗台
function flowerWindow(scene, w, o) {
  const { D, open, plants, hang, ...look } = o.box, len = o.to - o.from, h = o.y1 - o.y0, mid = (o.from + o.to) / 2, out = w.at > 0 ? 1 : -1, g = new THREE.Group();
  w.axis === 'x' ? g.position.set(mid, o.y0, w.at) : g.position.set(w.at, o.y0, mid); g.rotation.y = w.axis === 'x' ? (out > 0 ? 0 : Math.PI) : (out * Math.PI) / 2;
  const box = windowBox(len, h, D, look); box.position.z = T / 2; g.add(slidingSash(len, h, open), box);
  for (const [name, x, z, ry = 0] of plants) g.add(at(PLANTS[name](), x, 0.004 - DROP, T / 2 + z, ry));
  if (hang) g.add(at(trough(), hang[0], hang[1], T / 2 + D - 0.08));
  scene.add(g);
}
function glass(scene, w, o) {
  const len = o.to - o.from, h = o.y1 - o.y0, m = new THREE.Mesh(new THREE.PlaneGeometry(len, h), glassMat('#c9f0e6', 0.28));
  const y = (o.y0 + o.y1) / 2, mid = (o.from + o.to) / 2;
  w.axis === 'x' ? m.position.set(mid, y, w.at) : (m.position.set(w.at, y, mid), (m.rotation.y = Math.PI / 2));
  scene.add(m);
  if (len < 0.6) return;
  const g = B(), n = Math.round(len / 0.16); // 鐵窗花
  for (let i = 1; i < n; i++) g.box(0.014, h, 0.014, '#ffffff', -len / 2 + (len / n) * i, o.y0, 0, { r: 0 });
  for (const k of [0.3, 0.62]) g.box(len, 0.014, 0.014, '#ffffff', 0, o.y0 + h * k, 0, { r: 0 });
  for (let i = 0; i < n; i++) g.ring(len / n / 2, 0.007, '#ffffff', -len / 2 + (len / n) * (i + 0.5), o.y0 + h * 0.8, 0, { arc: Math.PI, seg: 10 });
  const gm = g.build({ cut: true, outline: false }); const out = w.at > 0 ? 0.045 : -0.045;
  w.axis === 'x' ? gm.position.set(mid, 0, w.at + out) : (gm.position.set(w.at + out, 0, mid), (gm.rotation.y = Math.PI / 2)); scene.add(gm);
}

function doors(scene, reg) {
  // 門扇以鉸鍊為原點，沿 +x 伸出
  const leaf = (w, { color = '#f0f1ec', h = 1.99, knob = '#c9c2b2', style = 'panel', deco } = {}) => {
    const b = B(), g = new THREE.Group(); b.box(w, h, 0.04, color, w / 2, 0.01, 0, { r: 0.01 });
    const lo = style === 'dark' ? '#4a4a50' : '#dfe3df';
    if (style !== 'glass') for (const z of [-1, 1]) for (const [y, hh] of [[0.16, 0.66], [0.98, 0.86]]) b.box(w - 0.24, hh, 0.012, lo, w / 2, y, z * 0.02, { r: 0.006 }).box(w - 0.32, hh - 0.08, 0.012, color, w / 2, y + 0.04, z * 0.025, { r: 0.006 });
    for (const z of [-1, 1]) b.ball(0.032, knob, w - 0.075, 0.95, z * 0.06, { seg: 10 }).cyl(0.012, 0.012, 0.05, knob, w - 0.075, 0.925, z * 0.035, { rx: Math.PI / 2, seg: 8 });
    g.add(b.build({ cut: true })); deco?.(g, w); return g;
  };
  const add = (g, x, z, closed, open, isOpen, name) => {
    g.position.set(x, 0, z); g.rotation.y = isOpen ? open : closed; g.userData.door = { closed, open, isOpen, name }; g.traverse((o) => (o.userData.click = g)); reg.clicks.push(g); reg.doors.push(g); scene.add(g); return g;
  };
  add(leaf(0.75), -0.25, -0.03, Math.PI, Math.PI - 1.62, true, '書房門');
  add(leaf(0.75, { deco: (g, w) => { const s = panel(0.34, 0.34, tx.swan, w / 2, 1.18, 0.034, { cut: true, transparent: true }); g.add(s); } }), 0.25, -0.03, 0, 1.5, true, '小孩們的臥室門');
  add(leaf(0.7), 0.35, Z.S + 0.03, 0, -1.55, true, '主臥室門');
  add(leaf(0.8, { color: '#3d3d43', style: 'dark', knob: '#e3bd5e', deco: (g, w) => { const s = panel(0.3, 0.3, tx.couplet('福'), w / 2, 1.42, -0.036, { cut: true, transparent: true, ry: Math.PI }); g.add(s); } }), -1.3, Z.S - 0.02, 0, -1.4, false, '大門');
  add(leaf(0.6, { color: '#e4ebe2' }), X.BATH - 0.03, 2.57, Math.PI / 2, Math.PI / 2 + 1.86, true, '浴室門');
  // 後陽台的咖啡色框玻璃門
  const al = new THREE.Group(), b = B(); const w = 0.64;
  for (const x of [0.025, w - 0.025]) b.box(0.05, 2.05, 0.035, '#8c7060', x, 0.02, 0); for (const y of [0.02, 0.95, 2.0]) b.box(w, 0.07, 0.035, '#8c7060', w / 2, y, 0); b.ball(0.028, '#d9d4c6', w - 0.05, 1.05, 0.04);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.08, 1.95), glassMat('#c9f0e6', 0.35)); gl.position.set(w / 2, 1.03, 0); al.add(b.build({ cut: true }), gl);
  add(al, -3.27, Z.KITN - 0.03, Math.PI, Math.PI - 1.5, true, '後陽台門');
}

function outside(scene, reg) {
  const land = B(); land.cyl(13.5, 12.6, 0.7, '#a9d58f', 0.2, -0.9, 1.2, { seg: 72 }).cyl(12.7, 9.5, 1.6, '#c99f72', 0.2, -2.45, 1.2, { seg: 72 }).cyl(9.6, 5.6, 1.5, '#b58860', 0.2, -3.9, 1.2, { seg: 48 });
  for (let i = 0; i < 5; i++) land.cyl(0.36, 0.38, 0.05, '#efe3cb', -0.95 + Math.sin(i * 1.3) * 0.16, -0.2, 4.35 + i * 0.85, { seg: 12, scale: [1, 1, 0.75] });
  const isl = land.build({ cast: false }); scene.add(isl);
  const t = B(), tree = (x, z, k, other) => { const c = pick(['#84c07a', '#6fb07a', '#9ccf80']); if (other) return; t.cyl(0.1 * k, 0.16 * k, 1.0 * k, '#a87850', x, -0.2, z); t.ball(0.72 * k, c, x, 1.25 * k, z).ball(0.5 * k, c, x + 0.45 * k, 1.0 * k, z + 0.2 * k).ball(0.52 * k, c, x - 0.42 * k, 1.05 * k, z - 0.1 * k).ball(0.45 * k, '#b5dd95', x + 0.05, 1.62 * k, z + 0.15 * k); };
  [[7.4, -1.8, 1.15], [8.4, 1.5, 1.3, 1], [7.3, 4.9, 1.05, 1], [7.4, 8.9, 1.0], [2.1, -6.3, 1.15], [-1.6, -6.9, 1.3], [-7.6, -4.9, 1.1], [-9.4, 0.4, 1.2, 1], [-9.9, 6.1, 1.0], [-5.6, 10.2, 1.05]].forEach((a) => tree(...a));
  for (let i = 0; i < 46; i++) { const a = rnd(0, 6.283), r = rnd(8.6, 12.4), x = Math.cos(a) * r + 0.2, z = Math.sin(a) * r + 1.2; const skip = taken(x, z) || Math.hypot(x - 0.2, z - 1.2) > 12.1, size = i % 3 ? rnd(0.12, 0.26) : 0, col = pick(i % 3 ? ['#8cc77c', '#7dba74'] : ['#ffffff', '#f7b3c2', '#ffe08a']); if (skip) continue; i % 3 ? t.ball(size, col, x, -0.12, z, { seg: 10 }) : t.cyl(0.012, 0.012, 0.2, '#6fa765', x, -0.2, z, { seg: 5 }).ball(0.055, col, x, 0.02, z, { seg: 8 }); }
  // 小信箱
  t.box(0.05, 0.75, 0.05, '#a87850', -0.05, -0.2, 5.6).box(0.3, 0.24, 0.22, '#e0635a', -0.05, 0.55, 5.6, { r: 0.05 }).box(0.16, 0.02, 0.02, '#fff4df', -0.05, 0.69, 5.72);
  scene.add(t.build()); garden(scene, reg);
  const cl = B(); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + rnd(0, 0.4), r = rnd(21, 27), y = rnd(3, 9) - (i % 2) * 7, x = Math.cos(a) * r, z = Math.sin(a) * r; for (let k = 0; k < 5; k++) cl.ball(rnd(0.9, 1.6), '#ffffff', x + (k - 2) * 1.25 * -Math.sin(a), y + (k % 2) * 0.55, z + (k - 2) * 1.25 * Math.cos(a), { scale: [1, 0.72, 1] }); }
  const clouds = cl.build({ outline: false, cast: false, receive: false }); clouds.material = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.92 }); scene.add(clouds); reg.clouds = clouds;
}
