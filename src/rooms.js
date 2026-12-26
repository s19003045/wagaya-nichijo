// 每個房間的家具擺放。place(物件, x, z, 朝向, {y, solid, top, soft})；top 是跳上去能站的高度（沒寫就是物件頂端），soft 是會彈的床
// 朝向：S=面南 E=面東 N=面北 W=面西
import * as THREE from 'three';
import { X, Z, T } from './plan.js';
import { rnd, pick, BOOKS, glowMat, swagCloth } from './kit.js';
import * as P from './props.js';
import { B, group, at, panel, curtain, tx, DARK, CREAM, HONEY, PALE, shade } from './props.js';
import * as O from './outdoor.js';
import { hamsterTower } from './hamster.js';
import { SHOE } from './people.js';

const S = 0, E = Math.PI / 2, N = Math.PI, W = -Math.PI / 2;
const h2 = T / 2; // 牆面到牆中心
const ASH = '#f3eadb', ASH2 = '#dccfb9'; // 灰白木紋（主臥室床頭板與書桌）

export function buildRooms(scene, reg) {
  const place = (o, x, z, ry = S, { y = 0, solid, tilt, top, soft } = {}) => {
    at(o, x, y, z, ry); if (tilt) o.rotation.z = tilt; scene.add(o);
    o.traverse((c) => c.userData.spin && reg.spins.push(c.userData.spin));
    if (solid) { const [w, d] = Math.abs(Math.sin(ry)) > 0.7 ? [solid[1], solid[0]] : solid; reg.solids.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, soft: !!soft, top: top ?? o.userData.top ?? new THREE.Box3().setFromObject(o).max.y }); }
    return o;
  };
  const wallArt = (w, h, map, x, y, z, ry = S, o = {}) => { const p = panel(w, h, map, x, y, z, { cut: true, ry, ...o }); scene.add(p); return p; };
  const skin = (w, h, map, x, z, ry, rep, y = 0) => { const t = map.clone(); t.repeat.set(...rep); t.needsUpdate = true; return wallArt(w, h, t, x, y, z, ry); };
  const plate = (x, y, z, ry) => place(B().box(0.12, 0.075, 0.014, '#fffaf0', 0, 0, 0, { r: 0.006 }).box(0.03, 0.035, 0.012, '#e2d8c4', 0, 0.02, 0.008).build({ cut: true }), x, z, ry, { y });
  const glows = (pts, r, color, cutIt) => { const g = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 8, 6), glowMat(color, { cut: cutIt }), pts.length), m = new THREE.Matrix4(); pts.forEach((p, i) => g.setMatrixAt(i, m.makeTranslation(...p))); g.frustumCulled = false; scene.add(g); reg.twinkles.push(g); return g; };
  const swag = (a, b, n, sag) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t]; });
  // 會開合的窗簾（可以點）；width、height 是收合時蓋住的範圍
  reg.curtains = {};
  const drape = (id, width, height, map, x, z, ry, y) => {
    const c = place(P.drapes(width, height, map), x, z, ry, { y }); c.traverse((o) => (o.userData.click = c)); c.userData.curtain = id; c.userData.k = 0; reg.clicks.push(c); reg.curtains[id] = c;
    place(B().cyl(0.013, 0.013, width + 0.2, '#6b7686', 0, -(width + 0.2) / 2, 0, { rz: Math.PI / 2 }).ball(0.024, '#6b7686', -width / 2 - 0.1).ball(0.024, '#6b7686', width / 2 + 0.1).build({ cut: true }), x, z, ry, { y: y + height / 2 + 0.01 });
  };
  const lampAt = (x, y, z, i, d) => reg.lamps.push({ x, y, z, i, d });

  // reg.movers：會打開的門，life.js 依活動帶入 0（關）到 1（開）；slider：用到時才拉出來的椅凳
  reg.movers = {};
  const slider = (o, shut, out) => { reg.free.push(o); o.userData.slide = (k) => { o.position.x = shut[0] + (out[0] - shut[0]) * k; o.position.z = shut[1] + (out[1] - shut[1]) * k; }; return o; };

  living(); bar(); piano(); bedroom(); study(); kitchen(); bath();

  function living() {
    const n = Z.HALL + h2;
    wallArt(0.52, 1.72, tx.giraffe, -1.72, 0.02, n + 0.006, S, { transparent: true });
    plate(-1.36, 1.08, n, S); plate(1.3, 1.12, n, S);
    place(B().box(0.24, 0.3, 0.08, '#d9544d', 0, 0, 0, { r: 0.03 }).box(0.2, 0.26, 0.03, '#ffffff', 0, 0.02, 0.045, { r: 0.012 }).box(0.09, 0.04, 0.02, '#3b3b46', -0.02, 0.17, 0.062).build({ cut: true }), 1.55, n + 0.045, S, { y: 1.18 });
    wallArt(1.62, 1.3, tx.tapestry, 2.6, 0.98, n + 0.012);
    place(B().ball(0.05, '#d9443f', -0.07, 0, 0, { scale: [1.4, 1, 0.5] }).ball(0.05, '#d9443f', 0.07, 0, 0, { scale: [1.4, 1, 0.5] }).ball(0.03, '#b8332f').build({ cut: true }), 2.75, n + 0.04, S, { y: 2.29 });
    place(B().cyl(0.15, 0.15, 0.04, '#e7a7ad', 0, -0.02, 0, { rx: Math.PI / 2, seg: 28 }).cyl(0.125, 0.125, 0.045, '#fffaf0', 0, -0.02, 0.004, { rx: Math.PI / 2, seg: 28 }).box(0.012, 0.08, 0.01, P.DARK, 0, 0, 0.032).box(0.012, 0.06, 0.01, P.DARK, 0.025, -0.022, 0.032, { rz: -1.4 }).build({ cut: true }), 3.53, n + 0.03, S, { y: 1.72 });

    const cab = P.cabinet(0.5, 2.2, 0.5, '#b4644c', { cols: 1, rows: 2, handle: '#e2c79d' }); place(cab.build(), 3.88, n + 0.27, S, { solid: [0.5, 0.5] });

    // 餐桌
    place(P.table(1.3, 0.82, 0.74, '#f9e6bd', DARK, { l: 0.11 }).build(), 2.05, n + 0.45, S, { solid: [1.3, 0.82] });
    const d = B(); const ty = 0.74;
    d.box(0.2, 0.15, 0.015, '#fffdf4', 1.62, ty, 0.2, { rx: -0.25 }).box(0.22, 0.03, 0.09, '#e9b95f', 1.62, ty, 0.2).box(0.22, 0.09, 0.12, '#7fd0e6', 1.88, ty, 0.26, { ry: 0.3 }).ball(0.045, '#ffffff', 1.88, ty + 0.1, 0.26, { scale: [1.2, 0.8, 0.7] });
    const u = B(); u.cyl(0.045, 0.036, 0.13, '#fdf3dd', 1.62, ty, 0.62).cyl(0.047, 0.047, 0.015, '#f3cd55', 1.62, ty + 0.13, 0.62).ring(0.035, 0.02, '#a9894f', 1.85, ty + 0.022, 0.72, { rx: Math.PI / 2 });
    u.cyl(0.1, 0.055, 0.035, '#fffaf0', 2.1, ty, 0.62).cyl(0.09, 0.05, 0.03, '#fffaf0', 2.38, ty, 0.68).cyl(0.045, 0.042, 0.2, '#5d5a63', 2.52, ty, 0.42).cyl(0.047, 0.047, 0.03, '#3b3b46', 2.52, ty + 0.2, 0.42);
    d.cyl(0.036, 0.036, 0.15, '#fffaf0', 2.08, ty, 0.2).box(0.02, 0.05, 0.05, '#4d7fc4', 2.08, ty + 0.15, 0.21).box(0.15, 0.2, 0.06, '#86b84e', 2.32, ty, 0.22, { ry: -0.2 }).box(0.1, 0.05, 0.062, '#f4c84a', 2.32, ty + 0.1, 0.222, { ry: -0.2 });
    u.cyl(0.09, 0.06, 0.07, '#f3a8b5', 2.2, ty, 0.42); scene.add(d.build()); reg.clutter = u.build(); scene.add(reg.clutter); reg.free.push(reg.clutter); // 靠外側的杯盤，開飯時會移開
    place(P.diningChair(), 1.2, 0.5, E, { solid: [0.4, 0.4] }); place(P.diningChair(), 2.42, 1.2, N, { solid: [0.4, 0.4] });
    // 全家一起吃飯時才拉出來的圓凳
    reg.stools = {}; for (const [id, x] of [['mom', 1.42], ['haru', 1.92]]) { const st = B().cyl(0.17, 0.17, 0.05, CREAM, 0, 0.45, 0, { seg: 22 }); for (const a of [0.8, 2.37, 3.94, 5.5]) st.cyl(0.018, 0.022, 0.45, DARK, Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12, { seg: 8 }); reg.stools[id] = place(st.build(), x, 1.2); reg.free.push(reg.stools[id]); }
    reg.stools.dad = reg.stools.mom.clone(); reg.stools.dad.position.set(3.74, 0, 1.02); scene.add(reg.stools.dad); reg.free.push(reg.stools.dad); // 爸爸陪小海做遊戲時坐的

    // 小海的電腦桌：綠色椅子前面，雙螢幕，主機放在桌上右邊
    const desk = P.table(0.88, 0.62, 0.7, '#e6e8e4', '#cfd4d3', { l: 0.05, apron: false }), dy = 0.7;
    desk.box(0.15, 0.36, 0.38, '#26272f', 0.355, dy, -0.08, { r: 0.012 }).box(0.006, 0.31, 0.32, '#59606e', 0.277, dy + 0.025, -0.08, { r: 0 }).box(0.12, 0.31, 0.006, '#3d404c', 0.355, dy + 0.025, 0.112, { r: 0 }).ring(0.042, 0.005, '#7fd0f0', 0.355, dy + 0.1, 0.116, { seg: 18 }).ring(0.042, 0.005, '#7fd0f0', 0.355, dy + 0.22, 0.116, { seg: 18 });
    desk.box(0.34, 0.018, 0.12, '#2f313b', 0.03, dy, 0.18, { r: 0.006 }).ball(0.028, '#2f313b', 0.27, dy + 0.012, 0.2, { scale: [0.8, 0.6, 1.25] }); for (let i = 0; i < 4; i++) desk.box(0.31, 0.005, 0.017, '#6b6f7d', 0.03, dy + 0.017, 0.138 + i * 0.026, { r: 0 });
    ['#e8776a', '#f7efe0', '#6f9fd1', '#fffdf4', '#f6cf6b', '#fffdf4'].forEach((c, i) => desk.box(0.2 - i * 0.008, 0.02, 0.15, c, -0.31 + (i % 2) * 0.012, dy + i * 0.02, 0.2, { r: 0.003, ry: [0.12, -0.2, 0.05, 0.3, -0.1, 0.18][i] })); desk.box(0.19, 0.045, 0.06, '#f7b3c8', -0.3, dy + 0.12, 0.2, { r: 0.02, ry: 0.25 }).ball(0.012, '#e8608f', -0.27, dy + 0.168, 0.2, { seg: 6 });
    place(desk.build(), 3.18, n + 0.34, S, { solid: [0.88, 0.62] });
    const cam = P.monitor(0.37, 0.25, tx.off, { stand: 0.13 }), wc = B().box(0.07, 0.028, 0.03, '#2f313b', 0, 0.385, 0.004, { r: 0.01 }).ball(0.009, '#8fd0ea', 0, 0.399, 0.02, { seg: 6 }).cyl(0.1, 0.11, 0.014, '#3a3b46', 0, 0, -0.01, { seg: 22 }).build(); cam.children.unshift(wc); wc.parent = cam;
    reg.screens = { umi: [place(P.monitor(0.37, 0.25, tx.off, { stand: 0.13 }), 2.94, n + 0.15, 0.2, { y: dy }), place(cam, 3.3, n + 0.15, -0.06, { y: dy })] };
    reg.swivel = place(P.officeChair('#b7dd4a'), 3.16, 0.96, N, { solid: [0.4, 0.4] }); reg.free.push(reg.swivel);

    // 窗、窗簾、窗台盆栽
    const ex = X.E - h2;
    for (const [z, w] of [[0.76, 0.26], [2.05, 0.26]]) { place(curtain(w, 1.38, tx.curtainBlue, { folds: 5 }), ex - 0.09, z, W, { y: 1.62 }).scale.z = 1.4; place(B().box(w * 0.92, 0.05, 0.12, '#6f82a3', 0, 0, 0, { r: 0.02 }).build({ cut: true }), ex - 0.09, z, W, { y: 1.42 }); }
    place(B().cyl(0.015, 0.015, 1.6, '#5f738f', 0, -0.8, 0, { rz: Math.PI / 2 }).build({ cut: true }), ex - 0.09, 1.42, E, { y: 2.32 });
    // 窗台內側：噴水瓶、鵝卵石、木板、紅剪刀、紙星星、白花盆
    { const b = B(); b.box(1.3, 0.035, 0.2, '#efe6d6', 0, -0.035, 0).box(0.24, 0.02, 0.15, '#d9a566', 0.4, 0, 0, { r: 0.004, ry: 0.12 }).cyl(0.036, 0.042, 0.11, '#f4f6f4', 0.42, 0.02, -0.01).cyl(0.012, 0.02, 0.03, '#d9443f', 0.42, 0.13, -0.01).box(0.03, 0.03, 0.07, '#d9443f', 0.42, 0.155, 0.01, { r: 0.008 });
      [[0.25, 0.05, '#8d949c'], [0.2, 0.03, '#d9d4c6'], [0.22, 0.065, '#6b7580'], [0.17, 0.06, '#e6e0d2']].forEach(([x, z, c]) => b.ball(0.024, c, x, 0.012, z, { scale: [1.2, 0.7, 0.9], seg: 8 })); for (const s of [-1, 1]) b.ring(0.016, 0.005, '#d9443f', 0.24 + s * 0.018, 0.006, -0.05, { rx: Math.PI / 2, seg: 12 }).box(0.055, 0.004, 0.008, '#c9ced2', 0.185, 0.004, -0.05, { r: 0, ry: s * 0.22 });
      for (let i = 0; i < 6; i++) b.cyl(0, 0.013, 0.045, i % 2 ? '#e9c9b8' : '#cfd6e4', 0.1 + Math.cos(i * 1.047) * 0.022, 0.004 + Math.sin(i * 1.047) * 0.022, -0.02, { rz: i * 1.047 - Math.PI / 2, seg: 4 }); place(b.build(), ex - 0.1, 1.4, E, { y: 1.05 }); place(O.PLANTS.fluted(), ex - 0.11, 1.86, 0, { y: 1.05 }).scale.setScalar(0.72); }
    place(P.windowAC(), ex, 2.72, W, { y: 1.78 });

    // 爸爸的升降桌：原木抽屜桌上放黑色兩層升降架，兩台橫式螢幕用支臂架高
    const wd = P.table(1.0, 0.58, 0.72, '#ecd3a0', '#e0c08a', { l: 0.05, apron: false }), BK = '#2c2d36', up1 = 0.98;
    for (const x of [-0.34, 0, 0.34]) wd.box(0.31, 0.11, 0.02, '#f0dbb0', x, 0.55, 0.275, { r: 0.006 }).ball(0.012, '#a8834f', x, 0.605, 0.292, { seg: 6 });
    wd.box(1.0, 0.028, 0.5, BK, 0, up1 - 0.028, -0.03, { r: 0.012 }).box(0.92, 0.022, 0.2, BK, 0, 0.8, 0.24, { r: 0.008 }); for (const x of [-0.45, 0.45]) wd.box(0.03, 0.27, 0.05, BK, x, 0.7, 0.12).box(0.03, 0.27, 0.05, BK, x, 0.7, -0.2).box(0.03, 0.03, 0.34, BK, x, 0.79, 0.1).box(0.03, 0.03, 0.5, BK, x, 0.72, -0.03);
    wd.box(0.4, 0.035, 0.16, '#8a5a3f', 0.05, 0.822, 0.245, { r: 0.005 }).box(0.37, 0.024, 0.13, '#f3e7cf', 0.05, 0.857, 0.245, { r: 0.006 }); for (let r = 0; r < 4; r++) for (let i = 0; i < 11; i++) wd.box(0.026, 0.012, 0.022, i === 0 && r === 0 ? '#ee7b3a' : i > 9 ? '#ee7b3a' : i < 2 || r === 3 ? '#33476e' : '#fff4df', 0.05 - 0.155 + i * 0.031, 0.879, 0.2 + r * 0.029, { r: 0 });
    wd.box(0.37, 0.016, 0.115, '#fbfaf5', 0.04, up1, 0.13, { r: 0.005 }); for (let r = 0; r < 4; r++) wd.box(0.34, 0.005, 0.017, '#dfe3e6', 0.04, up1 + 0.015, 0.09 + r * 0.026, { r: 0 }); wd.ball(0.028, '#fbfaf5', 0.31, up1 + 0.012, 0.13, { scale: [0.8, 0.6, 1.25] });
    ['#c98f58', '#5fa8a6', '#e8776a'].forEach((c, i) => wd.box(0.27, 0.028, 0.2, c, -0.33, up1 + i * 0.028, -0.06, { r: 0.004, ry: 0.35 + i * 0.05 })); wd.box(0.29, 0.014, 0.2, '#c9ced2', -0.33, up1 + 0.084, -0.05, { r: 0.004, ry: 0.42 }).box(0.29, 0.19, 0.01, '#c9ced2', -0.372, up1 + 0.09, -0.15, { r: 0.004, rx: -0.2, ry: 0.42 }).box(0.265, 0.165, 0.004, '#4a5464', -0.368, up1 + 0.1, -0.141, { r: 0, rx: -0.2, ry: 0.42 });
    wd.cyl(0.032, 0.036, 0.012, BK, -0.12, up1, -0.03).cyl(0.006, 0.006, 0.14, BK, -0.12, up1, -0.03).ball(0.026, '#4a4b55', -0.12, up1 + 0.16, -0.03, { scale: [1, 1.35, 1] }).cyl(0.034, 0.03, 0.09, '#8fcbb0', 0.44, up1, 0.1);
    wd.cyl(0.02, 0.02, 0.52, BK, 0, up1, -0.21).box(0.26, 0.026, 0.03, BK, -0.13, 1.41, -0.2, { ry: 0.1 }).box(0.26, 0.026, 0.03, BK, 0.13, 1.41, -0.2, { ry: -0.1 }).cyl(0.045, 0.05, 0.02, BK, 0.43, up1, -0.18).cyl(0.007, 0.007, 0.74, BK, 0.43, up1, -0.18).box(0.007, 0.007, 0.2, BK, 0.43, 1.715, -0.09, { r: 0 }).cyl(0.085, 0.085, 0.014, BK, 0.43, 1.7, 0.03, { seg: 24 }).cyl(0.07, 0.07, 0.006, '#fff2c0', 0.43, 1.696, 0.03, { seg: 24 });
    wd.box(0.05, 0.3, 0.24, '#c9a878', -0.54, 0.36, 0.05, { r: 0.022 }).ring(0.07, 0.008, '#a8834f', -0.54, 0.66, 0.05, { arc: Math.PI, ry: Math.PI / 2 });
    place(wd.build(), ex - 0.33, 2.25, W, { solid: [1.0, 0.58] });
    const dm = [place(P.monitor(0.5, 0.31, tx.off, { stand: 0 }), ex - 0.2, 1.99, W + 0.3, { y: 1.27 }), place(P.monitor(0.5, 0.31, tx.off, { stand: 0 }), ex - 0.2, 2.51, W - 0.16, { y: 1.27 })]; reg.screens.dad = dm;
    place(B().box(0.08, 0.028, 0.03, BK, 0, 0, 0, { r: 0.01 }).ball(0.009, '#8fd0ea', 0, 0.014, 0.016, { seg: 6 }).build(), ex - 0.2, 2.51, W - 0.16, { y: 1.582 });
    const rk = P.bookcase(0.5, 1.4, 0.36, 4, '#45444e', { metal: true, fill: 0.8 }); rk.box(0.2, 0.32, 0.3, '#30313a', -0.1, 0.05, 0.02).box(0.02, 0.26, 0.01, '#6fc4ff', -0.1, 0.08, 0.172); place(rk.build(), ex - 0.2, 3.03, W, { solid: [0.5, 0.36] });
    place(P.bag(0.36, 0.46, 0.24, '#4b4c57'), 3.4, 3.0, W + 0.4); place(P.bag(0.3, 0.3, 0.16, '#c08a58'), 3.12, 2.98, W); place(P.bag(0.2, 0.14, 0.12, '#f08bab'), 3.1, 2.72, 0.4);

    // 南側木作牆：玻璃櫃、矮櫃、書架、層板、書桌
    const s = Z.S - h2;
    skin(3.02, 2.4, tx.woodPanel, 2.65, s - 0.006, N, [1.6, 1.3]);
    const sf = B(); sf.box(3.02, 0.24, 0.6, HONEY, 0, 0, 0, { r: 0.01 }); place(sf.build({ cut: true }), 2.65, s - 0.3, N, { y: 2.38 }); glows([[1.6, 2.375, 3.3], [2.4, 2.375, 3.3], [3.2, 2.375, 3.3]], 0.03, '#fff2c0', true);
    const gc = B(); gc.box(0.6, 2.1, 0.36, HONEY, 0, 0, 0).box(0.5, 1.15, 0.02, '#cfe6e4', 0, 0.85, 0.178, { r: 0 }).box(0.03, 1.15, 0.03, HONEY, 0, 0.85, 0.185);
    for (const y of [1.2, 1.55]) gc.box(0.5, 0.025, 0.025, HONEY, 0, y, 0.187); for (let i = 0; i < 7; i++) gc.cyl(0.028, 0.024, 0.1, pick(['#e8776a', '#f6cf6b', '#6f9fd1', '#fffaf0']), -0.2 + i * 0.065, [0.87, 1.225, 1.575][i % 3], 0.195, { seg: 8 });
    place(gc.build(), 3.8, s - 0.2, N, { solid: [0.6, 0.36] });
    const lo = P.cabinet(1.75, 0.72, 0.4, HONEY, { cols: 4 }); lo.box(1.8, 0.035, 0.44, PALE, 0, 0.72, 0.01); place(lo.build(), 2.62, s - 0.22, N, { solid: [1.75, 0.42] });
    const up = P.bookcase(1.3, 0.62, 0.26, 2, '#a9603f', { fill: 1 }); up.books(-0.6, -0.1, 0.63, 0.02, 0.3); place(up.build(), 2.5, s - 0.15, N, { y: 0.76 });
    place(P.plush('#ffe25e', { beak: '#f3a24a' }), 2.3, s - 0.17, N, { y: 1.39 }).scale.setScalar(1.15); place(P.plush('#e0764e', { ears: true, belly: '#f8d8b0' }), 2.62, s - 0.15, N, { y: 1.39 }).scale.setScalar(0.75);
    const ph = B(); for (let i = 0; i < 9; i++) ph.box(0.11, 0.13, 0.008, pick(['#f7c6d0', '#fffaf0', '#e59ab0', '#f6cf6b']), 0.1 - (i % 3) * 0.14 + rnd(-0.01, 0.01), 0.3 - Math.floor(i / 3) * 0.16, 0.01, { r: 0.003, rz: rnd(-0.12, 0.12) }); place(ph.build({ cut: true }), 3.02, s - 0.012, N, { y: 1.5 });
    const sh = B(); for (const y of [1.55, 2.0]) sh.box(0.95, 0.035, 0.26, PALE, 0, y, 0);
    sh.box(0.42, 0.17, 0.18, '#e7f3f4', -0.05, 1.585, 0).box(0.3, 0.05, 0.12, '#f7c6d0', -0.08, 1.59, 0.06); for (let i = 0; i < 6; i++) sh.box(0.06, 0.035, 0.035, pick(BOOKS), -0.22 + i * 0.07, 1.755, 0.02, { r: 0.012 });
    sh.box(0.3, 0.05, 0.16, '#4a4b55', 0.1, 2.035, 0); for (const x of [0, 0.1, 0.2]) sh.box(0.02, 0.2, 0.012, '#4a4b55', x, 2.06, -0.05);
    place(sh.build({ cut: true }), 1.68, s - 0.14, N);
    const md = B(); ['#4fae5a', '#3f63c4', '#d9447a'].forEach((c, i) => md.box(0.045, 0.17, 0.01, c, 0, -0.17 * (i + 1), 0, { r: 0 })); md.cyl(0.05, 0.05, 0.015, '#f3c64a', 0, -0.62, 0, { rx: Math.PI / 2 }); place(md.build({ cut: true }), 1.27, s - 0.3, N, { y: 2.0 });

    const wt = B(); wt.box(0.56, 0.035, 1.12, '#f6f1e4', 0, 0.72, 0).box(0.56, 0.72, 0.03, '#f6f1e4', 0, 0, -0.54).box(0.54, 0.72, 0.03, '#f6f1e4', 0, 0, 0.26).box(0.54, 0.72, 0.03, '#f6f1e4', 0, 0, 0.54); for (const y of [0.05, 0.27, 0.49]) wt.box(0.5, 0.025, 0.28, '#f6f1e4', 0, y, 0.4);
    wt.box(0.34, 0.24, 0.42, '#4d86cf', 0.02, 0.02, -0.2, { r: 0.04 }).box(0.2, 0.012, 0.28, '#4d86cf', -0.1, 0.756, -0.36, { ry: 0.3 }).box(0.19, 0.012, 0.27, '#f3a24a', 0.08, 0.756, -0.4, { ry: -0.2 }).box(0.24, 0.03, 0.18, '#a6d95a', -0.08, 0.765, 0.02, { ry: 0.5 }).box(0.13, 0.26, 0.07, '#54b9d3', 0.12, 0.756, -0.06);
    wt.books(-0.02, 0.24, 0.756, 0.2, 0.26, 0.16); wt.box(0.2, 0.26, 0.18, '#a9b37c', 0.12, 0.756, 0.42).ball(0.1, '#b99d6c', -0.12, 0.8, 0.42, { scale: [1.1, 0.6, 1] });
    place(wt.build(), 1.52, s - 0.44 - 0.6, S, { solid: [0.56, 1.12] });
    place(P.openBox(0.42, 0.32, 0.36), 2.12, 2.5, 0.2, { solid: [0.45, 0.4] }); place(P.puff(0.56, 0.46, 0.34, '#86aee0'), 2.12, 2.48, 0.4, { y: 0.32 });
    place(B().box(0.42, 0.14, 0.3, '#3f74c9', 0, 0, 0, { r: 0.03 }).box(0.36, 0.02, 0.24, '#f2f5f7', 0, 0.12, 0).build(), 1.42, 1.88, 0.15);

    // 大門邊白櫃、掛粉紅外套的椅子
    place(P.cabinet(0.5, 0.95, 0.32, '#f7f1e6', { cols: 2 }).build(), -0.08, s - 0.18, N, { solid: [0.5, 0.32] }); place(P.lamp(), -0.18, s - 0.18, 0, { y: 0.95 }); lampAt(-0.18, 1.15, 3.3, 1.2, 2);
    const cc = group(P.diningChair(), at(P.jacket('#ee6f9e', 0.46, 0.6), 0, 1.02, -0.24)); place(cc, -0.1, 2.9, W + 0.1, { solid: [0.38, 0.38] });
    // 穿鞋椅：坐著穿鞋，下面一層放全家人的鞋子
    { const b = B(); b.box(0.3, 0.05, 1.06, HONEY, 0, 0.38, 0, { r: 0.014 }).box(0.27, 0.03, 0.98, '#e9a79a', 0, 0.425, 0, { r: 0.014 }).box(0.28, 0.025, 1.0, PALE, 0, 0.07, 0, { r: 0.006 }); for (const z of [-0.5, 0.5]) b.box(0.28, 0.38, 0.035, HONEY, 0, 0, z, { r: 0.006 }); place(b.build(), -1.335, 3.1, 0, { solid: [0.3, 1.06] }); }
    reg.shoes = {}; Object.entries(SHOE).forEach(([id, [c, sole]], i) => { reg.shoes[id] = [-1, 1].map((k) => { const s = place(B().ball(0.069, c, 0, 0.04, 0.036, { scale: [0.88, 0.72, 1.45] }).cyl(0.058, 0.06, 0.05, c, 0, 0.05, -0.012, { seg: 14 }).cyl(0.046, 0.046, 0.004, '#5b4038', 0, 0.099, -0.012, { seg: 14 }).ball(0.07, sole, 0, 0.012, 0.037, { scale: [0.9, 0.3, 1.47] }).build(), -1.34, 2.72 + i * 0.19 + k * 0.043, E, { y: 0.098 }); s.scale.setScalar(0.66); reg.free.push(s); return s; }); });
    // 深藍地墊、紅水桶
    place(B().box(1.76, 0.014, 0.64, '#4a6f94', 0, 0, 0, { r: 0.006 }).box(1.66, 0.016, 0.014, '#7fa3c4', 0, 0, 0.25, { r: 0 }).box(1.66, 0.016, 0.014, '#7fa3c4', 0, 0, -0.25, { r: 0 }).box(0.014, 0.016, 0.5, '#7fa3c4', 0, 0, 0, { r: 0 }).build({ cast: false }), 0, 1.12);
    // 主臥室門口的單槓
    { const pb = B(); for (const x of [0.27, 1.13]) pb.box(0.05, 1.05, 0.04, '#5a5f6b', x, 1.14, Z.S - h2 - 0.02).box(0.045, 0.045, 0.26, '#5a5f6b', x, 2.08, 3.56); pb.cyl(0.018, 0.018, 0.92, '#c9ced2', 0.7, 2.1 - 0.46, 3.44, { rz: Math.PI / 2 }); for (const x of [0.48, 0.92]) pb.cyl(0.027, 0.027, 0.15, '#d9443f', x, 2.1 - 0.075, 3.44, { rz: Math.PI / 2 }); scene.add(pb.build()); }
    place(B().cyl(0.19, 0.14, 0.3, '#d9443f', 0, 0, 0, { seg: 20 }).cyl(0.175, 0.175, 0.01, '#a8322f', 0, 0.296, 0, { seg: 20 }).ball(0.12, '#f7dcd6', 0, 0.29, 0, { scale: [1.1, 0.4, 0.9] }).build(), -0.98, 1.08);

    // 吊扇燈
    const hub = B(); hub.cyl(0.07, 0.05, 0.06, '#d8b568', 0, -0.06, 0).cyl(0.014, 0.014, 0.16, '#d8b568', 0, -0.2, 0).cyl(0.1, 0.1, 0.09, '#d8b568', 0, -0.3, 0); const fanG = group(hub.build({ cut: true }));
    const bl = B(); for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; bl.box(0.48, 0.012, 0.13, '#c98f58', Math.cos(a) * 0.38, 0, Math.sin(a) * 0.38, { ry: -a, r: 0.005 }); } const blades = bl.build({ cut: true }); blades.position.y = -0.25; fanG.add(blades); fanG.userData.spin = { obj: blades, axis: 'y', speed: 2.2 };
    place(fanG, 1.6, 1.85, 0, { y: 2.74 }); glows([0, 1, 2, 3].map((i) => [1.6 + Math.cos(i * 1.57) * 0.13, 2.38, 1.85 + Math.sin(i * 1.57) * 0.13]), 0.055, '#fff3cf', true); lampAt(1.6, 2.2, 1.85, 5.5, 6);

    // 掛牆燈串
    glows([...swag([-1.4, 2.44, n + 0.04], [0.6, 2.42, n + 0.04], 20, 0.1), ...swag([0.6, 2.42, n + 0.04], [2.0, 2.44, n + 0.04], 14, 0.09), ...swag([2.0, 2.44, n + 0.04], [3.6, 2.4, n + 0.04], 16, 0.08), ...swag([3.6, 2.4, n + 0.04], [3.62, 1.3, n + 0.06], 11, 0), ...swag([4.1, 2.45, 0.7], [4.1, 2.4, 3.1], 22, 0.12)], 0.018, '#ffe9a8', true);
  }

  function bar() {
    const bx = X.BAR;
    // 木作門楣與松果花圈
    const f = B(); f.box(0.07, 0.36, 3.6, HONEY, bx + 0.02, 2.24, 1.88, { r: 0.008 }); scene.add(f.build({ cut: true }));
    const gl = B(); for (let i = 0; i < 26; i++) { const t = i / 25, z = 0.35 + t * 3.0, y = 2.46 - Math.abs(Math.sin(t * Math.PI * 3)) * 0.1; i % 3 === 0 ? gl.ball(0.042, '#8a5a3f', bx + 0.09, y - 0.03, z, { scale: [1, 1.25, 1], seg: 8 }) : i % 3 === 1 ? gl.ball(0.05, '#5c9566', bx + 0.08, y, z, { scale: [0.6, 0.5, 1.4], seg: 8 }) : gl.ball(0.022, '#d9443f', bx + 0.08, y, z, { seg: 8 }); } scene.add(gl.build({ cut: true }));

    // 高櫃（貼春聯與便條）
    place(P.cabinet(0.72, 2.24, 0.58, HONEY, { cols: 1, rows: 2, handle: '#e9e1cf' }).build(), bx - 0.27, 3.32, E, { solid: [0.72, 0.58] });
    const fx = bx + 0.045; wallArt(0.32, 0.32, tx.couplet('春'), fx, 1.72, 3.24, E, { transparent: true, cut: false }); wallArt(0.32, 0.32, tx.couplet('福'), fx, 1.44, 3.4, E, { transparent: true, cut: false }); wallArt(0.2, 0.28, tx.notes, fx, 1.14, 3.38, E, { cut: false }); wallArt(0.13, 0.24, tx.notes, fx, 1.2, 3.12, E, { cut: false });
    wallArt(0.2, 0.28, tx.notes, fx, 0.74, 3.38, E, { cut: false }); place(B().box(0.15, 0.17, 0.05, '#5f9f7a', 0, 0.02, 0, { r: 0.024 }).ball(0.075, '#5f9f7a', 0, 0.19, 0, { scale: [1, 0.8, 0.34] }).ball(0.034, '#5f9f7a', 0.092, 0.11, 0, { scale: [0.8, 1.5, 0.7], rz: -0.5 }).box(0.17, 0.05, 0.06, '#d9443f', 0, 0, 0, { r: 0.02 }).box(0.1, 0.012, 0.008, '#fff3b8', 0, 0.16, 0.026, { r: 0 }).box(0.08, 0.012, 0.008, '#fff3b8', 0, 0.125, 0.027, { r: 0 }).ball(0.022, '#d9443f', 0, 0.08, 0.026, { scale: [1, 1, 0.5], seg: 8 }).build(), fx + 0.02, 3.06, E, { y: 0.76 });

    // 吧台：圓弧端朝北
    const sh = new THREE.Shape(), w = 0.27, L = 1.5; sh.moveTo(-w, 0); sh.lineTo(-w, L); sh.absarc(0, L, w, Math.PI, 0, true); sh.lineTo(w, 0); sh.closePath();
    const c = B(); c.extrude(sh, 0.045, PALE, bx - 0.27, 1.0, 2.94, { rx: -Math.PI / 2 }).cyl(0.03, 0.03, 0.98, '#b9bdb8', bx - 0.27, 0, 1.36).box(0.36, 0.92, 0.7, HONEY, bx - 0.3, 0, 2.58); scene.add(c.build()); reg.solids.push({ x0: bx - 0.54, x1: bx, z0: 1.2, z1: 2.95, top: 1.05 });
    const cl = curtain(1.32, 0.95, tx.doodle(0), { folds: 13, depth: 0.018, cut: false }); cl.material.map = null; cl.material.color.set('#fffaf0'); place(cl, bx - 0.02, 2.28, E, { y: 0.51 });
const o = B(), y = 1.05; o.books(-0.2, 0.06, 0, 0, 0.25, 0.18); place(o.build(), bx - 0.27, 2.78, E, { y });
    // 笛音壺放在木板上、咖啡豆研磨機（深紅機身、琥珀色豆槽）
    const k = B(); k.box(0.26, 0.02, 0.24, '#d9a566', 0, 0, 0, { r: 0.006 }).ball(0.105, '#c9ced2', 0, 0.11, 0, { scale: [1, 0.85, 1] }).cyl(0.05, 0.06, 0.03, '#dfe3e6', 0, 0.185, 0).ball(0.016, '#3b3b46', 0, 0.23, 0).cyl(0.014, 0.024, 0.13, '#c9ced2', 0.12, 0.09, 0, { rz: -0.9 }).ring(0.085, 0.01, '#8a5a3f', 0, 0.2, 0, { arc: Math.PI }); place(k.build(), bx - 0.14, 2.42, 0.4, { y });
    const gr = B(); gr.box(0.13, 0.05, 0.17, '#8e2f33', 0, 0, 0, { r: 0.02 }).box(0.1, 0.19, 0.1, '#8e2f33', 0, 0.04, -0.03, { r: 0.03 }).box(0.13, 0.07, 0.17, '#8e2f33', 0, 0.2, 0, { r: 0.025 }).cyl(0.026, 0.026, 0.016, '#dfe3e6', 0, 0.228, 0.086, { rx: Math.PI / 2, seg: 16 }).cyl(0.045, 0.03, 0.05, '#4a4b55', 0, 0.27, 0).cyl(0.075, 0.045, 0.11, '#c98a3a', 0, 0.31, 0, { seg: 18 }).cyl(0.066, 0.045, 0.06, '#6a4232', 0, 0.314, 0, { seg: 16 }).cyl(0.078, 0.078, 0.014, '#5b4038', 0, 0.42, 0, { seg: 18 }).cyl(0.034, 0.03, 0.07, '#4a4b55', 0, 0.05, 0.05).cyl(0.018, 0.018, 0.04, '#4a4b55', 0, 0.17, 0.05); place(gr.build(), bx - 0.36, 2.62, W, { y });
    const it = B(); it.box(0.24, 0.012, 0.3, '#c9ced2', -0.14, 0.012, 2.08, { r: 0 }).box(0.25, 0.008, 0.31, '#f4f1e8', -0.14, 0.026, 2.08, { r: 0.002 }).box(0.17, 0.015, 0.03, '#9aa3a8', -0.13, 0.036, 2.06, { ry: 0.5 }).box(0.16, 0.012, 0.022, '#c98f58', -0.15, 0.036, 2.15, { ry: -0.4 }).cyl(0.038, 0.034, 0.08, '#fdf3cf', -0.09, 0, 1.84).cyl(0.045, 0.036, 0.05, '#f3a8b5', -0.2, 0, 1.82).box(0.2, 0.12, 0.3, '#ffffff', -0.13, 0, 1.58, { r: 0.03 }).box(0.3, 0.17, 0.2, '#ffffff', -0.27, 0, 1.24, { ry: -0.25, r: 0.03 }).box(0.16, 0.16, 0.03, '#8fcbe8', -0.24, 0.1, 1.28, { ry: 0.9 }).cyl(0.065, 0.065, 0.13, '#e8703a', -0.38, 0, 1.42).cyl(0.067, 0.067, 0.02, '#ffffff', -0.38, 0.13, 1.42); const im = it.build(); im.position.set(bx, y, 0); scene.add(im);
    // 吧台下：麵包機、疊好的容器、黃色袋子
    place(B().box(0.24, 0.32, 0.3, '#fbfaf6', 0, 0, 0, { r: 0.03 }).box(0.18, 0.03, 0.22, '#dfe3e6', 0, 0.31, 0).box(0.012, 0.08, 0.12, '#9aa3a8', -0.122, 0.2, 0).box(0.24, 0.1, 0.24, '#cdeaf5', 0, 0, 0.36).box(0.22, 0.1, 0.22, '#f3f7f4', 0, 0.105, 0.36).box(0.2, 0.08, 0.2, '#f7c6d0', 0, 0.21, 0.36).box(0.2, 0.24, 0.12, '#f3cf55', 0, 0, 0.62, { r: 0.04 }).build(), bx - 0.3, 1.5);
    // 門楣下兩排鍍鉻掛鉤：靠南一排葉子圖案白杯與綠杯，靠北一排玻璃杯
    const gc = B(); for (const [z0, kind] of [[2.62, 0], [1.72, 1]]) {
      gc.box(0.02, 0.02, 0.5, '#c9ced2', bx - 0.14, 2.06, z0); for (const q of [-0.2, 0.2]) gc.box(0.012, 0.03, 0.012, '#c9ced2', bx - 0.14, 2.075, z0 + q);
      for (let i = 0; i < 5; i++) { const z = z0 - 0.2 + i * 0.1, sx = i % 2 ? 0.035 : -0.035, c = kind ? '#e6f3f3' : i === 4 ? '#8fc79a' : '#fdfcf6', cx = bx - 0.14 + sx; gc.tube([[cx, 2.06, z], [cx, 2.03, z], [cx + 0.012, 2.015, z], [cx + 0.018, 2.03, z]], 0.0035, '#c9ced2', { seg: 8 }).cyl(0.036, 0.03, 0.085, c, cx, 1.9, z, { rx: 0.5, seg: 16 }).ring(0.024, 0.006, kind ? '#cfe3e3' : c, cx, 1.985, z - 0.01, { ry: Math.PI / 2 }); if (!kind && i < 4) for (let j = 0; j < 5; j++) gc.ball(0.009, '#7fae6d', cx + 0.034 * Math.cos(j * 1.3), 1.93 + (j % 2) * 0.025, z + 0.034 * Math.sin(j * 1.3), { scale: [1, 1.6, 1], seg: 6 }); if (kind) gc.cyl(0.037, 0.036, 0.008, '#bfe0e0', cx, 1.9, z + 0.02, { rx: 0.5, seg: 16 }); }
    } scene.add(gc.build({ cut: true }));
    glows([...swag([bx + 0.07, 2.3, 2.9], [bx + 0.07, 1.06, 2.94], 13, 0), ...swag([bx + 0.09, 2.36, 0.3], [bx + 0.09, 2.36, 3.3], 26, 0.06)], 0.017, '#ffe9a8', true);

    // 南側備餐櫃（面向它由左到右）：黑色電熱水壺、手沖壺、大同電鍋、紅柄小工具、水波爐
    skin(1.1, 2.4, tx.woodPanel, -2.66, Z.S - h2 - 0.005, N, [0.7, 1.3]); skin(2.3, 2.4, tx.woodPanel, X.NOOK + h2 + 0.005, 2.54, E, [1.3, 1.3]);
    const base = P.cabinet(1.04, 0.84, 0.46, '#d59a56', { cols: 3 }); base.box(1.08, 0.035, 0.5, PALE, 0, 0.84, 0.01); place(base.build(), -2.66, Z.S - h2 - 0.25, N, { solid: [1.04, 0.5] });
{ const y0 = 0.875, ov = B(), dr = B(), ox = -2.93, oz = 3.47; ov.box(0.5, 0.34, 0.03, '#34343c', 0, 0, -0.17).box(0.5, 0.03, 0.36, '#34343c').box(0.5, 0.045, 0.36, '#34343c', 0, 0.295, 0).box(0.03, 0.34, 0.36, '#34343c', -0.235).box(0.09, 0.34, 0.36, '#34343c', 0.205).box(0.36, 0.25, 0.02, '#5a4a46', -0.03, 0.035, -0.14).box(0.36, 0.01, 0.28, '#8d949c', -0.03, 0.1, 0, { r: 0 }).box(0.24, 0.02, 0.18, '#f4f1e8', -0.03, 0.115, 0).cyl(0.02, 0.02, 0.014, '#c9ced2', 0.205, 0.08, 0.186, { rx: Math.PI / 2, seg: 14 }).box(0.05, 0.03, 0.006, '#7fd0f0', 0.205, 0.22, 0.182, { r: 0 });
      ov.box(0.34, 0.018, 0.26, '#c9ced2', -0.04, 0.342, 0, { r: 0.004 }).cyl(0.045, 0.045, 0.07, '#e3f1f5', -0.1, 0.36, 0).cyl(0.047, 0.047, 0.02, '#d9443f', -0.1, 0.43, 0);
      dr.box(0.42, 0.29, 0.028, '#34343c', 0, 0, 0, { r: 0.008 }).box(0.32, 0.19, 0.008, '#6b5a4e', 0, 0.05, 0.014, { r: 0 }).box(0.3, 0.014, 0.02, '#c9ced2', 0, 0.255, 0.026); const door = dr.build(), glow = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.18), glowMat('#ffb25c')); door.position.set(-0.03, 0.02, 0.19); glow.position.set(0, 0.14, 0.0195); glow.visible = false; door.add(glow); reg.free.push(door);
      // 平常爐門往前放平；退冰時關起來、亮燈
      reg.movers.oven = (k) => { door.rotation.x = (Math.PI / 2) * (1 - k); glow.visible = k > 0.95; }; reg.movers.oven(0); place(group(ov.build(), door), ox, oz, N, { y: y0 });
      const pot = B(); pot.cyl(0.125, 0.115, 0.17, '#e0453c', 0, 0.02, 0, { seg: 22 }).cyl(0.13, 0.13, 0.016, '#e6eaec', 0, 0.185, 0, { seg: 22 }).cyl(0.1, 0.1, 0.006, '#fffdf6', 0, 0.197, 0, { seg: 20 }).ball(0.125, '#e6eaec', 0.0, 0.27, -0.085, { scale: [1, 0.22, 1], rx: 1.15 }).ball(0.017, '#3b3b46', 0, 0.285, -0.12).box(0.05, 0.03, 0.03, '#3b3b46', 0, 0.05, 0.115); for (const x of [-1, 1]) pot.box(0.05, 0.03, 0.06, '#3b3b46', x * 0.142, 0.12, 0); place(pot.build(), -2.5, 3.43, N, { y: y0 });
      place(B().cyl(0.05, 0.066, 0.1, '#c9ced2', 0, 0.01, 0, { seg: 18 }).cyl(0.018, 0.048, 0.022, '#c9ced2', 0, 0.11, 0).ball(0.012, '#3b3b46', 0, 0.14, 0, { seg: 8 }).tube([[-0.055, 0.035, 0], [-0.1, 0.06, 0], [-0.105, 0.12, 0], [-0.145, 0.135, 0]], 0.008, '#c9ced2').tube([[0.045, 0.1, 0], [0.1, 0.105, 0], [0.105, 0.04, 0], [0.065, 0.025, 0]], 0.011, '#a9764a').build(), -2.34, 3.34, N + 0.5, { y: y0 });
      place(B().cyl(0.075, 0.08, 0.025, '#c9ced2', 0, 0, 0, { seg: 18 }).cyl(0.055, 0.07, 0.17, '#33343c', 0, 0.025, 0, { seg: 18 }).cyl(0.03, 0.053, 0.02, '#33343c', 0, 0.195, 0).ball(0.013, '#c9ced2', 0, 0.222, 0, { seg: 8 }).box(0.025, 0.03, 0.04, '#33343c', 0, 0.17, 0.06, { rx: -0.5 }).ring(0.05, 0.011, '#33343c', 0, 0.11, -0.075, { ry: Math.PI / 2 }).build(), -2.23, 3.52, N - 0.6, { y: y0 });
      place(B().box(0.05, 0.1, 0.05, '#e3e7e9', 0, 0, 0).cyl(0.012, 0.016, 0.09, '#d9443f', 0, 0.1, 0).build(), -2.655, 3.32, 0.4, { y: y0 }); }
    const upc = P.cabinet(1.04, 0.72, 0.32, '#e6b878', { cols: 3 }); place(upc.build({ cut: true }), -2.66, Z.S - h2 - 0.17, N, { y: 1.62 }); lampAt(-2.4, 2.1, 2.3, 2.6, 3.4);
    // 黑鐵架與回收桶
    const rk = P.bookcase(0.7, 1.62, 0.36, 4, '#45444e', { metal: true, fill: 0 }), bx2 = [['#c0384f', 0.2, 0.16], ['#f4f1e8', 0.24, 0.18], ['#4d86cf', 0.2, 0.2], ['#f3c64a', 0.16, 0.16], ['#e9d3a6', 0.22, 0.2], ['#9ccaa0', 0.18, 0.14]]; for (let i = 0; i < 12; i++) { const [cc, a, b] = bx2[i % 6]; rk.box(a, b, 0.26, cc, -0.22 + (i % 3) * 0.22, 0.035 + Math.floor(i / 3) * 0.396, 0, { r: 0.025 }); }
    for (let i = 0; i < 4; i++) rk.box(0.15, 0.1, 0.16, ['#f6e08a', '#dfeee2', '#b9885a', '#3f7a5c'][i], -0.24 + i * 0.16, 1.62, 0); place(rk.build(), X.NOOK + h2 + 0.2, 2.52, E, { solid: [0.7, 0.36] });
    const bins = B(); ['#ee8fae', '#ee8fae', '#f4cf3f', '#ee8fae'].forEach((lc, i) => { const yy = i * 0.33; bins.box(0.4, 0.27, 0.3, '#fdfaf2', 0, yy, 0, { r: 0.03 }).box(0.4, 0.03, 0.17, lc, 0, yy + 0.275, -0.07).box(0.38, 0.03, 0.2, lc, 0, yy + 0.215, 0.1, { rx: 0.75 }); }); bins.box(0.12, 0.22, 0.07, '#d9443f', 0.05, 1.33, -0.02); place(bins.build(), X.NOOK + h2 + 0.19, 1.98, E, { solid: [0.4, 0.34] });
    place(P.openBox(0.26, 0.3, 0.26), X.NOOK + 0.24, 1.6, 0.05, { solid: [0.26, 0.26] });

    // 聖誕布置小桌
    const tb = B(), tx0 = -1.1, tz = 2.0; tb.box(0.62, 0.03, 1.14, '#faf3e0', 0, 0.7, 0, { r: 0.012 }); for (const x of [-1, 1]) for (const z of [-1, 1]) tb.cyl(0.014, 0.014, 0.7, '#c9ced2', x * 0.24, 0, z * 0.5);
    for (const x of [-1, 1]) tb.box(0.015, 0.3, 1.14, '#f6ecd3', x * 0.315, 0.42, 0, { rz: x * 0.05 }); for (const z of [-1, 1]) tb.box(0.62, 0.26, 0.015, '#f6ecd3', 0, 0.46, z * 0.572, { rx: -z * 0.05 });
    tb.box(0.34, 0.24, 0.26, '#3f63c4', 0.02, 0.0, 0.1, { r: 0.05 });
    for (const [z, k] of [[0.18, 1], [0.05, 0.72], [-0.06, 0.55]]) for (let i = 0; i < 4; i++) tb.cyl(0, (0.075 - i * 0.013) * k, 0.1 * k, i % 2 ? '#4f8f74' : '#457f67', -0.18, 0.74 + i * 0.065 * k, z, { seg: 10 });
    tb.ball(0.13, '#ffffff', -0.17, 0.725, 0.06, { scale: [0.8, 0.3, 1.5] });
    for (let i = 0; i < 8; i++) tb.box(0.028, 0.06, 0.028, pick(['#d9544d', '#6fb1a0', '#8a7bc0', '#f3b45f']), 0.02 + (i % 3) * 0.055, 0.73, -0.02 - i * 0.045, { r: 0.012 }).ball(0.016, '#ffe3cc', 0.02 + (i % 3) * 0.055, 0.805, -0.02 - i * 0.045, { seg: 8 });
    tb.box(0.07, 0.42, 0.62 * 0.9, '#2d3f57', -0.2, 0.73, -0.33, { rz: 0 }); const tg = group(tb.build()); const ad = panel(0.53, 0.39, tx.advent, -0.162, 0.745, -0.33, { ry: E }); const sm = panel(0.36, 0.27, tx.starmap, 0, 0, 0); sm.rotation.set(-Math.PI / 2, 0, 1.4); sm.position.set(0.08, 0.737, 0.32); tg.add(ad, sm);
    place(tg, tx0, tz, 0, { solid: [0.62, 1.14] }); glows(Array.from({ length: 12 }, () => [tx0 + rnd(0.05, 0.27), 0.75, tz + rnd(-0.48, 0.12)]), 0.017, '#ffd98a', false); lampAt(tx0 + 0.15, 1.05, tz, 1.1, 1.8);
    // 走道的椅子（披著毛巾與袋子）
    const hc = group(P.diningChair((b) => b.box(0.2, 0.4, 0.05, '#dcebb0', 0.1, 0.55, -0.27, { r: 0.022 }).box(0.16, 0.4, 0.05, '#4d72c4', -0.12, 0.5, -0.28, { r: 0.022 }).ball(0.13, '#cdb7d8', 0, 0.56, 0.02, { scale: [1.2, 0.6, 1] }))); place(hc, -2.16, 0.98, E + 0.2, { solid: [0.36, 0.36] });
  }

  function piano() {
    const s = Z.PIANO - h2, n = Z.S + h2, e = X.E - h2, w = X.MID + h2;
    const pn = B(); pn.box(1.5, 0.78, 0.36, '#34323a', 0, 0.42, -0.1, { r: 0.015 }).box(1.5, 0.62, 0.3, '#3b3942', 0, 0, -0.13).box(1.5, 0.09, 0.62, '#34323a', 0, 0.6, 0.03).box(1.36, 0.03, 0.17, '#fffdf4', 0, 0.685, 0.22, { r: 0.006 }).box(1.4, 0.012, 0.02, '#b8332f', 0, 0.714, 0.13);
    for (let i = 0; i < 35; i++) { if ([0, 1, 3, 4, 5].includes(i % 7)) pn.box(0.02, 0.022, 0.1, '#34323a', -0.66 + i * 0.0385, 0.708, 0.185, { r: 0.004 }); pn.box(0.003, 0.004, 0.165, '#b9b2a6', -0.68 + i * 0.0385, 0.712, 0.22, { r: 0 }); }
    pn.box(1.38, 0.115, 0.018, '#34323a', 0, 0.722, 0.115, { r: 0.004, rx: -0.12 }).box(1.4, 0.008, 0.02, '#e3bd5e', 0, 0.715, 0.128, { r: 0 });
    for (const x of [-1, 1]) pn.box(0.07, 0.62, 0.08, '#34323a', x * 0.7, 0, 0.27).box(0.07, 0.15, 0.3, '#34323a', x * 0.715, 0.62, 0.17); for (const x of [-0.08, 0, 0.08]) pn.box(0.035, 0.02, 0.08, '#e3bd5e', x, 0.05, 0.06);
    pn.box(1.56, 0.02, 0.44, '#fffaf6', 0, 1.2, -0.08); pn.cyl(0.04, 0.03, 0.12, '#dfeef0', 0.18, 1.22, -0.08).ball(0.06, '#e9d9f0', 0.18, 1.38, -0.08).ball(0.045, '#ffe25e', 0.4, 1.26, -0.05).ball(0.03, '#ffe25e', 0.4, 1.32, -0.04).box(0.12, 0.07, 0.08, '#f4cf3f', 0.58, 1.22, -0.06).box(0.34, 0.03, 0.24, '#9a86c4', -0.42, 1.22, -0.08);
    const lace = panel(1.56, 0.25, tx.lace, 0, 0.97, 0.09, { transparent: true }), sc = panel(0.36, 0.26, tx.score, -0.05, 0.85, 0.125), ym = panel(0.36, 0.0675, tx.pianoLid, 0, 0.752, 0.1275); sc.rotation.x = -0.1; ym.rotation.x = -0.12; const pg = group(pn.build(), lace, sc, ym); pg.traverse((o) => (o.userData.click = pg)); pg.userData.piano = true; reg.clicks.push(pg); place(pg, 2.75, s - 0.31, N, { solid: [1.5, 0.62] });
    reg.benches = { piano: slider(place(P.table(0.62, 0.32, 0.46, '#3b3942', '#34323a', { t: 0.09, l: 0.05 }).build(), 2.75, 6.34, S), [2.75, 6.34], [2.75, 6.08]) };
    place(P.suitcase(0.46, 0.7, 0.3, '#6a4a7c'), 3.82, s - 0.24, N, { solid: [0.46, 0.3] }); place(P.bag(0.4, 0.26, 0.22, '#5f6d86'), 3.82, s - 0.24, N, { y: 0.8 });
    const dr = P.bookcase(0.36, 0.62, 0.3, 4, '#3f3f49', { metal: true, fill: 0 }); for (let i = 0; i < 4; i++) dr.box(0.3, 0.1, 0.26, '#50505c', 0, 0.04 + i * 0.146, 0, { r: 0.015 }); place(dr.build(), e - 0.18, 6.24, W, { solid: [0.36, 0.3] }); place(P.fan('#ffffff', 0.7, '#dfe6ea'), 3.66, 6.06, W - 0.3);
    // 鋼琴旁的白色四層門櫃：放雜物的儲物櫃，櫃頂是包著膠帶的呼拉圈
    const wc = B(); for (let i = 0; i < 4; i++) { const y = i * 0.46; wc.box(0.62, 0.45, 0.42, '#fbf9f4', 0, y, 0, { r: 0.02 }); for (const x of [-1, 1]) { wc.box(0.28, 0.37, 0.014, '#fffdf9', x * 0.146, y + 0.04, 0.212, { r: 0.005 }).box(0.022, 0.13, 0.025, '#8a5f4a', x * 0.035, y + 0.17, 0.225); for (let k = 0; k < 4; k++) wc.box(0.004, 0.34, 0.004, '#e4dfd4', x * (0.17 + k * 0.022), y + 0.055, 0.22, { r: 0 }); } }
    wc.ring(0.24, 0.03, '#e8954a', 0.02, 1.87, 0, { rx: Math.PI / 2, scale: [1, 0.8, 1] }); for (let i = 0; i < 7; i++) wc.ring(0.24, 0.032, '#fff4e2', 0.02, 1.87, 0, { rx: Math.PI / 2, rz: 0, arc: 0.16, seg: 3, scale: [1, 0.8, 1], ry: 0 }); place(wc.build(), 1.62, s - 0.23, N, { solid: [0.62, 0.42] });
    place(P.suitcase(0.42, 0.62, 0.24, '#77747c'), 1.42, 6.3, N + 0.12, { solid: [0.42, 0.24] }); place(B().box(0.36, 0.03, 0.2, '#e9e4d6', 0, 0, 0, { r: 0.012 }).box(0.16, 0.02, 0.18, '#d9d2c0', 0.08, 0.025, 0.01, { r: 0.008, ry: 0.4 }).build(), 1.42, 6.3, N + 0.12, { y: 0.67 });
    // 轉角過去靠牆的兩座衣物斗櫃：深棕色四層、咖啡色五斗。最上面能拉開的那格是活動的（收衣服、換衣服時會拉開）
    const drawer = (w0, h0, c, deco) => { const b = B(); b.box(w0, h0, 0.022, c, 0, 0, 0, { r: 0.006 }).box(w0 - 0.06, h0 * 0.62, 0.3, shade(c, 0.05), 0, 0.02, -0.16, { r: 0 }); ['#6f9fd1', '#f7efe0', '#ee8a80', '#8cc152'].forEach((k, i) => b.box((w0 - 0.12) / 4 - 0.01, 0.05, 0.22, k, -w0 / 2 + 0.06 + ((w0 - 0.12) / 4) * (i + 0.5), h0 * 0.62, -0.15, { r: 0.016 })); deco(b); return b.build(); };
    const DK = '#3d302d', dk = B(), dkY = [0.06, 0.34, 0.62], grip = (b, x, y, z) => b.box(0.085, 0.034, 0.012, '#dfe3e6', x, y, z, { r: 0.004 }).box(0.06, 0.012, 0.006, '#8d949c', x, y + 0.004, z + 0.007, { r: 0 });
    dk.box(0.86, 1.08, 0.44, DK, 0, 0, 0, { r: 0.01 }).box(0.9, 0.035, 0.47, '#4a3b37', 0, 1.08, 0); for (const y of dkY.slice(0, 2)) { dk.box(0.77, 0.265, 0.02, '#46373a', 0, y, 0.222, { r: 0.005 }); for (const x of [-0.25, 0.25]) grip(dk, x, y + 0.13, 0.234); } dk.box(0.77, 0.15, 0.02, '#46373a', 0, 0.9, 0.222, { r: 0.005 }); for (const x of [-0.25, 0.25]) grip(dk, x, 0.96, 0.234); dk.box(0.74, 0.25, 0.006, '#241c1b', 0, 0.625, 0.221, { r: 0 });
    dk.box(0.075, 0.075, 0.004, '#f4f1e8', 0, 0.44, 0.234, { r: 0 }).ball(0.024, '#4a4b55', 0, 0.478, 0.236, { scale: [1, 1.1, 0.2], seg: 8 }).box(0.05, 0.012, 0.004, '#8cc79a', 0, 0.985, 0.234, { r: 0 }).box(0.07, 0.01, 0.004, '#e59ab0', 0, 0.965, 0.234, { r: 0 });
    // 櫃頂：透明窗的灰色衣物收納箱、購物袋、粉紅色布
    const bin = (b, x, y, w0, h0, d0, cl) => { b.box(w0, h0, d0, '#8d95a0', x, y, 0, { r: 0.02 }).box(w0 - 0.08, h0 - 0.07, 0.012, '#f0b59f', x, y + 0.03, d0 / 2, { r: 0.03 }).box(w0 - 0.11, h0 - 0.1, 0.012, '#dfe8ea', x, y + 0.045, d0 / 2 + 0.003, { r: 0.02 }); cl.forEach((c, i) => b.box((w0 - 0.15) / 2, 0.034, 0.012, c, x + (i % 2 ? 1 : -1) * (w0 - 0.13) / 4, y + 0.052 + (i >> 1) * 0.038, d0 / 2 + 0.006, { r: 0.008 })); };
    bin(dk, 0.13, 1.115, 0.5, 0.3, 0.36, ['#3f5f9f', '#c8453f', '#5b8fcb', '#c8453f', '#8fc0ea', '#4a5a80', '#a8cbb4', '#55678f']); dk.box(0.52, 0.16, 0.34, '#e9e6da', 0.12, 1.415, 0, { r: 0.05 }).box(0.36, 0.02, 0.1, '#33343c', 0.1, 1.565, 0.02, { r: 0.008 }); for (let i = 0; i < 9; i++) dk.box(0.05, 0.035, 0.006, ['#e07a6a', '#6f9fd1', '#e3b84a'][i % 3], -0.08 + (i % 5) * 0.1, 1.45 + (i % 2) * 0.05, 0.172, { r: 0, rz: i * 0.7 });
    dk.ball(0.1, '#f3a8c4', -0.3, 1.17, 0, { scale: [0.8, 1, 0.9], seg: 10 }).box(0.16, 0.012, 0.11, '#e0a98a', -0.26, 1.115, 0.15, { r: 0.003, ry: 0.3 });
    const dkIn = at(drawer(0.77, 0.265, '#46373a', (b) => { for (const x of [-0.25, 0.25]) grip(b, x, 0.13, 0.012); b.box(0.08, 0.024, 0.004, '#8cc79a', -0.02, 0.17, 0.0125, { r: 0 }).box(0.11, 0.014, 0.004, '#e59ab0', -0.01, 0.145, 0.0125, { r: 0 }); }), 0, 0.62, 0.222); reg.free.push(dkIn); place(group(dk.build(), dkIn), w + 0.24, 6.13, E, { solid: [0.88, 0.46] });
    const BR = '#b9592f', br = B(), slot = (b, x, y, z) => b.box(0.12, 0.024, 0.008, '#8a3d1c', x, y, z, { r: 0.004 }), penguin = (b, y, z) => b.box(0.08, 0.08, 0.004, '#7fb0de', 0, y, z, { r: 0 }).ball(0.026, '#2f313b', 0, y + 0.036, z + 0.003, { scale: [0.7, 1.15, 0.2], seg: 8 }).ball(0.018, '#ffffff', 0, y + 0.03, z + 0.006, { scale: [0.7, 1.1, 0.2], seg: 8 });
    br.box(0.94, 1.12, 0.46, BR, 0, 0, 0, { r: 0.01 }).box(1.02, 0.045, 0.52, '#c76838', 0, 1.12, 0.01, { r: 0.018 }).box(0.96, 0.1, 0.47, '#a54d27', 0, 0, 0.004); for (const x of [-0.227, 0.227]) { br.box(0.435, 0.23, 0.02, '#c4622f', x, 0.87, 0.232, { r: 0.006 }); slot(br, x, 0.985, 0.243); } for (const y of [0.12, 0.37]) { br.box(0.89, 0.225, 0.02, '#c4622f', 0, y, 0.232, { r: 0.006 }); for (const x of [-0.25, 0.25]) slot(br, x, y + 0.12, 0.243); penguin(br, y + 0.085, 0.244); } br.box(0.86, 0.21, 0.006, '#5f2a14', 0, 0.625, 0.231, { r: 0 }); for (const y of [0.105, 0.355, 0.605, 0.855]) br.box(0.92, 0.01, 0.012, '#8a3d1c', 0, y, 0.234, { r: 0 });
    bin(br, -0.13, 1.165, 0.58, 0.36, 0.38, ['#ffffff', '#3b3f4c', '#f3b9c2', '#4a4e5c', '#cfe6d2', '#5a5f6e', '#f3c6b4', '#d3b08c', '#ffffff', '#c9a888']); br.cyl(0.13, 0.14, 0.012, '#efe0bd', -0.2, 1.525, 0, { seg: 20 }).cyl(0.07, 0.085, 0.07, '#efe0bd', -0.2, 1.53, 0, { seg: 18 }).cyl(0.037, 0.04, 0.16, '#fdfcf8', 0.26, 1.165, 0.08, { seg: 14 }).box(0.03, 0.05, 0.05, '#2f6fc4', 0.26, 1.325, 0.09).box(0.17, 0.12, 0.14, '#fffdf9', 0.4, 1.165, -0.06, { r: 0.02 }).cyl(0.05, 0.05, 0.045, '#86b84e', 0.3, 1.165, 0.18, { seg: 14 }).cyl(0.03, 0.03, 0.04, '#f4f1e8', 0.16, 1.165, 0.2, { seg: 12 }).box(0.1, 0.02, 0.05, '#c98fd0', 0.4, 1.165, 0.14, { r: 0.006, ry: 0.3 });
    const brIn = at(drawer(0.89, 0.225, '#c4622f', (b) => { for (const x of [-0.25, 0.25]) slot(b, x, 0.12, 0.011); penguin(b, 0.085, 0.012); }), 0, 0.62, 0.232); reg.free.push(brIn); place(group(br.build(), brIn), w + 0.25, 5.18, E, { solid: [0.98, 0.5] });
    reg.movers.wardrobe = (k) => { dkIn.position.z = 0.222 + 0.24 * k; }; reg.movers.closet = (k) => { brIn.position.z = 0.232 + 0.24 * k; };
    // 斗櫃右邊：黑色琴袋、插在紙箱裡的木吉他；深棕櫃與白櫃之間的牆角還有一把吉他袋
    const gt = new THREE.Shape(); gt.moveTo(-0.1, 0); gt.bezierCurveTo(-0.26, 0.02, -0.24, 0.34, -0.13, 0.42); gt.bezierCurveTo(-0.2, 0.56, -0.16, 0.68, -0.07, 0.72); gt.lineTo(-0.06, 1.12); gt.lineTo(0.06, 1.12); gt.lineTo(0.07, 0.72); gt.bezierCurveTo(0.16, 0.68, 0.2, 0.56, 0.13, 0.42); gt.bezierCurveTo(0.24, 0.34, 0.26, 0.02, 0.1, 0); gt.closePath();
    { const b = B(); b.extrude(gt, 0.11, '#33343c', 0, 0, 0).box(0.2, 0.34, 0.03, '#3f4150', 0, 0.06, 0.13, { r: 0.012 }); const m = b.build(); place(m, w + 0.04, 4.57, E); m.rotation.x = 0.05; const c = B(); c.extrude(gt, 0.1, '#3a3b46', 0, 0, 0); for (const y of [0.2, 0.55]) c.box(0.04, 0.03, 0.02, '#d9b45f', 0.17, y, 0.11); place(c.build(), 0.98, s - 0.02, N);
      const g0 = B(), body = new THREE.Shape(); body.moveTo(-0.09, 0); body.bezierCurveTo(-0.24, 0.02, -0.21, 0.24, -0.12, 0.28); body.bezierCurveTo(-0.17, 0.4, -0.13, 0.47, 0, 0.46); body.bezierCurveTo(0.13, 0.47, 0.17, 0.4, 0.12, 0.28); body.bezierCurveTo(0.21, 0.24, 0.24, 0.02, 0.09, 0); body.closePath(); g0.extrude(body, 0.085, '#e3a448', 0, 0, 0).cyl(0.05, 0.05, 0.006, '#4b342b', 0, 0.3, 0.095, { rx: Math.PI / 2, seg: 18 }).ring(0.055, 0.006, '#8a5a3f', 0, 0.303, 0.097, { seg: 18 }).box(0.14, 0.03, 0.014, '#3f302b', 0, 0.12, 0.098, { r: 0.004 }).box(0.05, 0.56, 0.03, '#5b4038', 0, 0.38, 0.09, { r: 0.006 }).box(0.075, 0.15, 0.022, '#8a4a2c', 0, 0.94, 0.082, { r: 0.008 }).ball(0.05, '#33343c', 0.075, 0.2, 0.094, { scale: [0.8, 1.5, 0.1], seg: 10 }); for (const x of [-1, 1]) for (const y of [0.97, 1.01, 1.05]) g0.ball(0.011, '#e3bd5e', x * 0.046, y, 0.09, { seg: 6 });
      const gm = g0.build(); place(gm, w + 0.12, 4.52, E - 0.15, { y: 0.1 }); gm.rotation.order = 'YXZ'; gm.rotation.x = -0.14; gm.rotation.z = -0.08; place(P.openBox(0.34, 0.26, 0.3, '#c9965a'), w + 0.22, 4.5, E - 0.1, { solid: [0.34, 0.3] }); }
    // 雙人床
    const bw = 1.75, bl = 1.86, bcx = 2.32, bcz = n + 0.05 + bl / 2; { // 灰白木紋床頭板，右邊接同一塊木料的書桌
      const hb = B(); hb.box(1.84, 1.0, 0.045, ASH, 0, 0, 0, { r: 0.012 }).box(1.86, 0.03, 0.06, ASH2, 0, 0.98, 0); for (let i = 0; i < 22; i++) hb.box(0.004, 0.94, 0.004, ASH2, -0.88 + i * 0.084 + rnd(-0.02, 0.02), 0.02, 0.0225, { r: 0 }); place(hb.build(), 2.32, n + 0.025, S); } place(P.bed(bw, bl, 0.46, '#f3e7cf', tx.dots), bcx, bcz, S, { solid: [bw, bl], top: 0.5, soft: true });
    reg.duvets.mom = place(P.puff(0.8, 0.85, 0.24, '#f79a90'), bcx + 0.42, bcz + 0.36, 0.1, { y: 0.47 }); reg.duvets.dad = place(P.puff(0.78, 0.9, 0.18, '#fbd3b4'), bcx - 0.42, bcz + 0.38, 0.2, { y: 0.47 }); for (const x of [-0.5, 0.5]) place(P.pillow(0.56, 0.36, x < 0 ? '#cfeae0' : '#f4ecd8'), bcx + x, n + 0.3, 0.05, { y: 0.47 });
    // 床邊洗衣籃、收納箱
    const lb = B(); lb.box(0.26, 0.46, 0.26, '#4c4450', 0, 0, 0, { r: 0.03 }).ball(0.18, '#a9bfe6', 0, 0.48, 0, { scale: [1, 0.5, 1] }).ball(0.11, '#ffffff', 0.07, 0.55, 0.05, { scale: [1, 0.6, 1] }); place(lb.build(), 1.26, 5.64, 0.2, { solid: [0.26, 0.26] });
// 媽媽的書桌：床旁靠窗的角落，抽屜微開；桌上白書架、面紙、紅色圓鏡、筆電、書和粉紅滑鼠
    { const k = B(), dx = e - 0.45, y = 0.74; k.box(0.86, 0.045, 0.54, ASH, 0, y - 0.045, 0, { r: 0.008 }); for (const x of [-1, 1]) k.box(0.035, y - 0.045, 0.52, ASH, x * 0.41, 0, 0, { r: 0.006 }).box(0.004, 0.66, 0.44, ASH2, x * 0.43, 0.02, 0, { r: 0 }); k.box(0.78, 0.4, 0.02, ASH, 0, 0.29, -0.2);
      for (let i = 0; i < 7; i++) k.box(0.84, 0.003, 0.004, ASH2, 0, y - 0.001, -0.22 + i * 0.075, { r: 0 }); k.box(0.42, 0.1, 0.36, ASH, 0.16, 0.585, 0.12, { r: 0.006 }).box(0.44, 0.115, 0.02, ASH, 0.16, 0.58, 0.31, { r: 0.006 }).ball(0.013, '#b9a78c', 0.16, 0.637, 0.327, { seg: 8 });
      k.box(0.44, 0.02, 0.2, '#fdfcf8', 0.17, y + 0.4, -0.16).box(0.02, 0.4, 0.2, '#fdfcf8', -0.05, y, -0.16).box(0.02, 0.4, 0.2, '#fdfcf8', 0.39, y, -0.16).box(0.42, 0.02, 0.19, '#fdfcf8', 0.17, y + 0.2, -0.16).books(-0.03, 0.36, y, -0.16, 0.19, 0.15).books(-0.03, 0.2, y + 0.22, -0.16, 0.17, 0.15, ['#8fb7d9', '#f7f3ea', '#d9cfe8', '#f3d9a0']).box(0.13, 0.12, 0.13, '#f1b9a5', 0.3, y + 0.22, -0.15);
      k.box(0.2, 0.08, 0.11, '#9fd4ee', 0.08, y + 0.42, -0.16, { r: 0.02 }).ball(0.035, '#ffffff', 0.08, y + 0.51, -0.16, { scale: [1.2, 0.8, 0.7], seg: 10 }).cyl(0.045, 0.055, 0.015, '#d9443f', 0.3, y + 0.42, -0.16).cyl(0.007, 0.007, 0.08, '#d9443f', 0.3, y + 0.43, -0.16).ring(0.062, 0.01, '#d9443f', 0.3, y + 0.57, -0.16, { seg: 24 }).cyl(0.058, 0.058, 0.006, '#e3f1f5', 0.3, y + 0.567, -0.16, { rx: Math.PI / 2, seg: 24 });
      [['#f7efe0', 0.2], ['#8a5a3f', 0.19], ['#6f9fd1', 0.18], ['#fbe6dc', 0.17]].forEach(([c, w0], i) => k.box(w0, 0.03, 0.15, c, -0.28, y + i * 0.03, -0.1, { r: 0.004, ry: [0.05, -0.1, 0.12, -0.04][i] })); k.ball(0.028, '#f3a8c0', 0.27, y + 0.012, 0.13, { scale: [0.8, 0.6, 1.25], seg: 10 }); place(k.build(), dx, n + 0.275, S, { solid: [0.88, 0.54] });
      const lid = group(B().box(0.32, 0.016, 0.21, '#aeb4ba', 0, 0, 0, { r: 0.006 }).box(0.3, 0.006, 0.19, '#c3c8cd', 0, 0.015, 0, { r: 0.003 }).build()); reg.notebook = place(lid, dx - 0.02, n + 0.4, 0.06, { y }); reg.free.push(lid); }
    place(P.diningChair(), e - 0.45, 4.68, N, { solid: [0.4, 0.36] });
    drape('piano', 1.46, 1.5, tx.curtainGrey, e - 0.12, 5.075, W, 1.62); place(B().box(1.34, 0.03, 0.07, '#f6efe0').build(), e - 0.03, 5.075, W, { y: 0.92 }); place(P.windowAC(), e, 6.42, W, { y: 1.8 });
    // 門後掛衣
    const ck = group(at(P.jacket('#c39a68', 0.36, 0.72), 0, 0, 0), at(P.jacket('#4b5163', 0.38, 0.95), 0.0, -0.02, 0.13)); place(ck, 0.24, 4.42, E, { y: 1.85 }); reg.over.push(ck); lampAt(2.1, 2.3, 5.3, 4, 5);
  }

  function bedroom() {
    const n = Z.N + h2, s = Z.HALL - h2, w = X.MID + h2, e = X.E - h2;
    // 門邊紅木紋衣櫃（條紋）
    const wr = B(); ['#d69a55', '#97463c', '#97463c', '#d69a55', '#97463c', '#97463c', '#e2b06e'].forEach((c, i) => wr.box(0.52, 0.305, 0.5, c, 0, i * 0.305, 0, { r: 0.006 })); place(wr.build(), w + 0.27, -1.24, E, { solid: [0.52, 0.5] });
    // 左床（小春）：深灰＋黃被
    place(B().box(1.92, 1.02, 0.04, '#efe5cf', 0, 0, 0, { r: 0.01 }).box(1.92, 0.03, 0.07, '#dccba6', 0, 1.0, 0.01).build(), w + 0.02, -2.46, E); { const pl = B(); for (let i = 1; i < 6; i++) pl.box(1.9, 0.008, 0.01, '#cdbb95', 0, i * 0.17, 0, { r: 0 }); place(pl.build({ outline: false }), w + 0.042, -2.46, E); }
    place(P.bed(0.95, 1.86, 0.42, '#d9a566', '#6b6f7a'), w + 0.54, -2.46, S, { solid: [0.95, 1.86], top: 0.46, soft: true }); reg.duvets.haru = place(P.puff(0.62, 1.15, 0.2, '#f6c95c'), w + 0.46, -2.82, 0.1, { y: 0.43 }); { const o = place(P.pillow(0.5, 0.34, '#93a9cf'), w + 0.5, -1.74, 0.1, { y: 0.43 }); reg.free.push(o); reg.leanPillow = o; let up = false; o.userData.prop = (v) => { if (v === up) return; up = v; v ? (o.position.set(w + 0.4, 0.46, -1.52), o.rotation.set(-1.32, 0, 0)) : (o.position.set(w + 0.5, 0.43, -1.74), o.rotation.set(0, 0.1, 0)); reg.moved = true; }; } // 靠在床頭滑手機時，枕頭立起來墊在背後
    const hd = B(); hd.box(0.16, 0.09, 0.08, '#b8384a', 0, 0.03, 0, { r: 0.038 }).box(0.05, 0.12, 0.05, '#b8384a', 0.03, -0.06, 0, { rz: 0.2 }); place(hd.build(), w + 0.72, -3.0, 0.6, { y: 0.56 });
    // 晾衣架與洗衣籃
    const dk = B(); for (const x of [-0.42, 0.42]) { for (const r of [-0.16, 0.16]) dk.cyl(0.014, 0.014, 1.75, '#c9ced2', x, 0, 0, { rx: r }); dk.box(0.06, 0.1, 0.08, '#4d72c4', x, 0.86, 0).ball(0.035, '#4d72c4', x, 1.74, 0.1).ball(0.035, '#4d72c4', x, 1.74, -0.1); } for (const z of [-0.14, 0.14]) dk.cyl(0.013, 0.013, 0.84, '#c9ced2', 0, 1.32, z, { rz: Math.PI / 2 }); dk.box(0.26, 0.36, 0.03, '#f7ecd4', -0.18, 1.38, 0.14, { r: 0.012 }).box(0.1, 0.34, 0.03, '#b8384a', -0.36, 0.55, 0.05, { r: 0.012 }); place(dk.build(), 0.5, n + 0.2, S);
    place(B().cyl(0.19, 0.15, 0.32, '#7f8fc0', 0, 0, 0, { seg: 18 }).ball(0.16, '#b8384a', 0, 0.33, 0, { scale: [1, 0.35, 1] }).build(), 1.36, -0.7);
    // 窗下矮床（書本墊高）
    place(P.bed(1.5, 0.78, 0.34, '#d9a566', '#cdbca4'), 2.16, n + 0.42, S, { solid: [1.5, 0.78], top: 0.38, soft: true }); const mg = B(); for (const x of [1.5, 1.95]) for (let i = 0; i < 7; i++) mg.box(0.24, 0.026, 0.18, pick(BOOKS), x, i * 0.027, n + 0.86, { r: 0.004, ry: rnd(-0.1, 0.1) }); scene.add(mg.build());
    reg.kidToys = place(B().box(0.24, 0.01, 0.2, '#fffdf4', 0.2, 0, 0.12, { ry: 0.3 }).box(0.006, 0.012, 0.2, '#d9cfbd', 0.2, 0, 0.12, { ry: 0.3, r: 0 }).box(0.2, 0.014, 0.15, '#5f9fd6', -0.12, 0, 0.14, { ry: -0.2 }).cyl(0.005, 0.005, 0.13, '#f3c64a', -0.1, 0.018, 0.13, { rx: Math.PI / 2, seg: 6 }).box(0.13, 0.08, 0.07, '#33499a', 0.0, 0.0, -0.16, { r: 0.025 }).ball(0.08, '#33456e', -0.5, 0.03, -0.1, { scale: [1.3, 0.5, 0.8] }).build(), 2.05, n + 0.4, 0, { y: 0.345 }), reg.free.push(reg.kidToys);
    // 小海最喜歡的藍藍：一大一小，睡覺時大的抱在懷裡
    reg.dollBlue = place(P.dollBlue(1), 2.62, n + 0.36, -0.5, { y: 0.345 }); reg.free.push(reg.dollBlue); place(P.dollBlue(0.66), 2.72, n + 0.64, -0.2, { y: 0.345 }); // 枕頭和棉被會被小海踢來踢去，位置由 night.js 決定
    reg.kidPillow = place(P.pillow(0.3, 0.46, '#a9c4e4'), 2.72, n + 0.36, 0, { y: 0.335 }); reg.kidQuilt = place(P.puff(0.66, 0.6, 0.17, '#9cc4ec', 0.26), 1.78, n + 0.4, 0.12, { y: 0.35 }); reg.free.push(reg.kidPillow, reg.kidQuilt);
    drape('bedroom', 1.5, 1.38, tx.curtainLeaf, 1.61, n + 0.1, S, 1.69); place(B().box(1.4, 0.03, 0.07, '#f6efe0').build(), 1.6, n + 0.03, S, { y: 1.07 });
    // 分離式冷氣
    place(B().box(0.86, 0.28, 0.2, '#fffdf9', 0, 0, 0, { r: 0.05 }).box(0.78, 0.025, 0.03, '#cfd6d8', 0, 0.045, 0.095).build({ cut: true }), 2.98, n + 0.1, S, { y: 2.3 });
    // 布簾轉角櫃
    const cc = P.bookcase(0.52, 1.9, 0.34, 4, HONEY, { fill: 0.4 }); cc.box(0.26, 0.14, 0.2, '#8fbfe0', 0.05, 1.48, 0.04); place(cc.build(), 3.2, n + 0.19, S, { solid: [0.52, 0.34] }); place(swagCloth(1.0, 1.05, tx.drape), 3.08, n + 0.5, 0.22, { y: 1.42 });
    // 右側整面衣櫃
    const cw = P.cabinet(2.4, 2.32, 0.56, HONEY, { cols: 3, handle: null }); for (const x of [-0.72, 0.08, 0.5]) cw.box(0.04, 0.16, 0.012, '#e9e1cf', x, 1.02, 0.3); [['#f7f3ea', 0.5, 1.2], ['#f3a8c0', 0.74, 1.2], ['#ee8f6e', 0.52, 0.86], ['#d95a94', 0.76, 0.84], ['#c9b45a', 0.3, 1.0]].forEach(([c, x, y]) => cw.box(0.19, 0.14, 0.07, c, x, y, 0.33, { r: 0.034 }).box(0.17, 0.06, 0.03, shade(c, -0.09), x, y + 0.075, 0.362, { r: 0.014 }).ball(0.012, '#e3bd5e', x, y + 0.075, 0.385, { seg: 8 }).ring(0.06, 0.006, shade(c, -0.15), x, y + 0.13, 0.32, { arc: Math.PI, scale: [1, 2, 1] }));
    place(cw.build(), e - 0.29, -2.16, W, { solid: [2.4, 0.56] }); const nx = e - 0.6; wallArt(0.3, 0.3, tx.doodle(3), nx, 1.72, -2.1, W, { cut: false }); wallArt(0.3, 0.42, tx.notes, nx, 1.6, -1.55, W, { cut: false });
    // 右床（小夏）：深灰＋白被
    place(P.bed(0.92, 1.86, 0.4, '#8a6a52', '#6b6f7a'), 3.08, -1.86, S, { solid: [0.92, 1.86], top: 0.44, soft: true }); reg.duvets.natsu = place(P.puff(0.7, 0.8, 0.2, '#fff6e2'), 3.1, -2.2, 0.2, { y: 0.41 }); place(P.pillow(0.52, 0.36, '#a9b7c6'), 3.12, -1.16, 0.08, { y: 0.41 }); const cu = P.pillow(0.36, 0.36, '#f4f0e2'); place(cu, 3.36, -2.6, -0.2, { y: 0.55 }); cu.rotation.x = 1.1;
    // 窄窗凹間：抽屜櫃、電子琴、藍色玩偶
    place(P.cabinet(0.56, 0.95, 0.44, HONEY, { cols: 1, rows: 4 }).build(), e - 0.23, -0.52, W, { solid: [0.56, 0.44] }); place(B().box(0.2, 0.12, 0.16, '#7fb4dd', 0, 0, 0).box(0.3, 0.1, 0.2, '#c99a62', 0.02, 0, -0.1).build(), e - 0.22, -0.46, W, { y: 0.95 });
// 白色電鋼琴：平常蓋著奶油色麋鹿琴罩，彈的時候才掀開
    { const kb = B(), W1 = '#fbfaf6'; kb.box(1.24, 0.1, 0.32, W1, 0, 0.63, 0, { r: 0.012 }).box(1.24, 0.075, 0.13, W1, 0, 0.73, -0.09, { r: 0.012 }).box(1.14, 0.008, 0.13, '#fffef8', 0, 0.728, 0.075, { r: 0 }).box(1.24, 0.42, 0.02, W1, 0, 0.2, -0.13); for (const x of [-1, 1]) kb.box(0.035, 0.65, 0.3, W1, x * 0.6, 0, 0).box(0.045, 0.045, 0.13, W1, x * 0.597, 0.725, 0.08); for (let i = 0; i < 49; i++) { if ([0, 1, 3, 4, 5].includes(i % 7)) kb.box(0.013, 0.012, 0.075, '#3b3942', -0.546 + i * 0.0233, 0.735, 0.047, { r: 0 }); kb.box(0.002, 0.003, 0.13, '#c9c2b6', -0.558 + i * 0.0233, 0.7355, 0.075, { r: 0 }); }
      kb.box(0.26, 0.02, 0.1, W1, 0, 0.06, 0).box(0.34, 0.1, 0.05, W1, 0, 0.0, -0.06); for (const x of [-0.06, 0, 0.06]) kb.box(0.025, 0.012, 0.07, '#c9b48f', x, 0.055, 0.07); place(kb.build(), 3.0, s - 0.19, N, { solid: [1.24, 0.34] });
      const cloth = group(B().box(1.27, 0.115, 0.36, '#f6ecd6', 0, 0.715, 0, { r: 0.02 }).box(1.27, 0.26, 0.012, '#f6ecd6', 0, 0.47, 0.175, { r: 0.004 }).build(), panel(1.25, 0.3, tx.reindeer, 0, 0.5, 0.186)); const sc = panel(0.3, 0.22, tx.score, 0.05, 0.81, -0.05); sc.rotation.x = -0.25; const ks = group(sc); reg.pianoCloth = [cloth, ks]; reg.free.push(cloth, ks); place(cloth, 3.0, s - 0.19, N); place(ks, 3.0, s - 0.19, N);
      const st = B().box(0.34, 0.05, 0.26, '#f7f1e4', 0, 0.45, 0, { r: 0.02 }); for (const x of [-1, 1]) for (const z of [-1, 1]) st.box(0.03, 0.45, 0.03, '#fbfaf6', x * 0.14, 0, z * 0.1); reg.benches.kids = slider(place(st.build(), 3.0, -0.36, S), [3.0, -0.36], [3.0, -0.7]); }
    // 四層倉鼠籠
    reg.pets = hamsterTower(place, reg, 1.95, s - 0.23, N); place(P.fan('#ffffff', 0.62), 3.52, -0.66, N + 0.5);
    place(P.diningChair((b) => b.box(0.32, 0.42, 0.05, '#fbe6dc', 0, 0.62, -0.235, { r: 0.02, rx: -0.09 }).box(0.32, 0.44, 0.03, '#fbe6dc', 0, 0.58, -0.3, { r: 0.014, rx: -0.09 }).box(0.33, 0.014, 0.034, '#e59ab0', 0, 0.63, -0.3, { rx: -0.09 })), 2.32, -1.5, E + 0.3, { solid: [0.4, 0.4] }); place(P.openBox(0.36, 0.4, 0.32), 1.3, -0.3, 0.05, { solid: [0.36, 0.34] }); lampAt(2.0, 2.3, -1.8, 4, 5);
  }

  function study() {
    const n = Z.N + h2, s = Z.HALL - h2, w = X.KIT + h2, e = X.MID - h2;
    //小夏的書桌（靠近門）
    const d = P.table(1.0, 0.52, 0.72, '#f9ecd0', '#dcdcd6', { l: 0.05, apron: false }), y = 0.72; d.box(0.2, 0.32, 0.26, '#ee6fa5', -0.38, y, -0.1); for (let i = 0; i < 4; i++) d.box(0.17, 0.06, 0.012, '#ffd9e8', -0.38, y + 0.025 + i * 0.073, 0.035); d.box(0.2, 0.12, 0.22, '#fffdf9', -0.38, y + 0.32, -0.1, { r: 0.025 }).books(-0.24, 0.02, y, -0.12, 0.3).box(0.4, 0.2, 0.17, '#fffdf9', 0.26, y, -0.14).books(0.09, 0.44, y + 0.01, -0.03, 0.18, 0.05, ['#8fcbe8', '#a6d9c0', '#f6e08a', '#7fb3a0']);
d.box(0.24, 0.17, 0.02, '#f6dc4a', 0.24, y + 0.2, -0.14, { rx: -0.2 }).box(0.17, 0.08, 0.006, '#fffdf4', 0.24, y + 0.25, -0.122, { r: 0, rx: -0.2 }).box(0.17, 0.24, 0.014, '#e9dcc0', 0.06, y, -0.0, { rx: -0.16, r: 0.006 }).box(0.145, 0.205, 0.006, '#3a3f63', 0.06, y + 0.016, 0.009, { rx: -0.16, r: 0 });
    d.box(0.17, 0.012, 0.22, '#fffef6', 0.13, y, 0.14, { ry: 0.12, r: 0.003 }).box(0.17, 0.018, 0.22, '#fffef6', 0.3, y, 0.12, { ry: 0.12, r: 0.004, rz: 0.06 }).cyl(0.006, 0.006, 0.14, '#6b7580', 0.12, y + 0.022, 0.12, { rx: Math.PI / 2, rz: 1.2, seg: 7 }).box(0.13, 0.06, 0.1, '#8a5a4a', 0.42, y + 0.05, 0.02, { r: 0.008 }).box(0.2, 0.05, 0.14, '#7fbfe0', 0.4, y, 0.03, { ry: -0.1 });
    { const cb = [['#e0453c', '#f3a24a', '#4fae5a'], ['#f6dc4a', '#4fae5a', '#e0453c'], ['#ffffff', '#f3a24a', '#4d86cf']]; d.box(0.066, 0.066, 0.066, '#3b3b46', -0.12, y, 0.02, { r: 0.004, ry: 0.4 }); cb.forEach((r, i) => r.forEach((c, j) => { const u = (j - 1) * 0.021, a = 0.4; d.box(0.018, 0.018, 0.004, c, -0.12 + Math.cos(a) * u + Math.sin(a) * 0.033, y + 0.003 + i * 0.021, 0.02 - Math.sin(a) * u + Math.cos(a) * 0.033, { r: 0, ry: a }).box(0.018, 0.004, 0.018, cb[(i + 1) % 3][j], -0.12 + Math.cos(a) * u + Math.sin(a) * (i - 1) * 0.021, y + 0.065, 0.02 - Math.sin(a) * u + Math.cos(a) * (i - 1) * 0.021, { r: 0, ry: a }); })); }
    d.box(0.2, 0.05, 0.12, '#d9443f', -0.26, y, 0.16, { ry: 0.4, r: 0.024 }).box(0.09, 0.1, 0.08, '#f4efe4', -0.42, y, 0.14, { r: 0.02 }).box(0.018, 0.09, 0.01, '#5f8fd6', -0.41, y + 0.07, 0.14, { rz: 0.2 });
    for (let i = 0; i < 3; i++) d.ball(0.022, ['#7fb0d8', '#b79ae0', '#9ad05a'][i], -0.46 + i * 0.06, y + 0.445, 0.02, { scale: [1, 0.6, 1], seg: 8 }); place(d.build(), -1.72, s - 0.28, N, { solid: [1.0, 0.52] });
    // 兩張書桌之間的藍色摺疊桌：背包與綠色提袋
    place(B().box(0.2, 0.02, 0.34, '#3f9fdc', 0, 0.56, 0, { r: 0.004 }).box(0.02, 0.56, 0.3, '#3f9fdc', 0, 0, 0).box(0.17, 0.26, 0.2, '#8fb4d6', 0, 0.58, -0.04, { r: 0.05 }).box(0.17, 0.14, 0.1, '#33343c', 0, 0.58, 0.1, { r: 0.03 }).box(0.16, 0.26, 0.05, '#3f8f5d', 0.0, 0.05, 0.19, { r: 0.015 }).build(), -2.35, s - 0.19, N);
    place(B().box(0.13, 0.1, 0.03, '#f29ab8', 0, 0, 0, { r: 0.014 }).box(0.09, 0.05, 0.01, '#ffffff', 0, 0.03, 0.017, { r: 0 }).build({ cut: true }), -2.42, s - 0.02, N, { y: 1.62 });
    // 掛繩小卡
    const ln = [[-1.22, 2.02], [-1.42, 1.9], [-1.62, 1.84], [-1.82, 1.84], [-2.0, 1.94]]; ln.forEach(([x, yy], i) => { const p = wallArt(0.15, 0.19, tx.doodle(i), x, yy - 0.2, s - 0.015, N); p.rotation.z = (i - 2) * 0.09; }); scene.add(B().tube([[-1.08, 2.14, s - 0.02], ...ln.map(([x, yy]) => [x, yy, s - 0.02]), [-2.2, 2.2, s - 0.02]], 0.004, '#b98d5c').build({ cut: true, outline: false }));
    place(B().box(0.12, 0.012, 0.12, '#33343c', 0, 0.05, 0.03, { ry: 0.78, rx: 0.35, r: 0 }).box(0.06, 0.04, 0.05, '#33343c', 0, 0.02, 0.03).cyl(0.004, 0.004, 0.13, '#d9443f', 0.05, -0.1, 0.04).ball(0.04, '#d9443f', -0.3, 0.1, 0.03, { seg: 10 }).ball(0.022, '#b8332f', -0.3, 0.115, 0.055, { seg: 8 }).cyl(0.004, 0.004, 0.12, '#5f8f5a', -0.3, -0.05, 0.03).build({ cut: true }), -1.62, s - 0.01, N, { y: 1.58 });
    plate(-1.24, 1.28, s, N);
    //小春的書桌（面向書桌牆時在右邊）：粉紅框升降桌、綠色切割墊、灰色燈臂掛著口罩、洋紅椅
    const pd = P.table(1.0, 0.58, 0.74, '#fff6f0', '#f5f3f0', { l: 0.05, apron: false }); pd.box(1.02, 0.03, 0.035, '#ee7fa8', 0, 0.7, 0.29).box(0.5, 0.012, 0.42, '#3f8f6d', 0.18, 0.74, 0.02).box(0.03, 0.44, 0.03, '#7d848c', -0.14, 0.74, 0.1).box(0.3, 0.025, 0.05, '#7d848c', 0.0, 1.17, 0.1, { rz: 0.12 }).box(0.13, 0.13, 0.04, '#ffffff', 0.02, 1.03, 0.12, { r: 0.02 }).box(0.12, 0.13, 0.04, '#ffffff', 0.1, 1.05, 0.1, { r: 0.02, ry: 0.4 }).box(0.11, 0.12, 0.04, '#3b3b46', -0.06, 1.02, 0.1, { r: 0.02, ry: -0.3 }).ball(0.035, '#cdeae6', -0.3, 1.12, -0.18).ball(0.028, '#cdeae6', -0.3, 1.17, -0.175).ball(0.03, '#f7efe0', -0.42, 1.11, -0.18).ball(0.024, '#f7efe0', -0.42, 1.16, -0.175).box(0.13, 0.1, 0.05, '#d9544d', 0.33, 0.752, -0.17, { r: 0.02 }).box(0.2, 0.06, 0.07, '#f4efe4', 0.36, 0.752, 0.02, { ry: 1.2, r: 0.02 }).box(0.08, 0.012, 0.06, '#33343c', 0.18, 0.752, 0.02, { ry: 0.5 });
    ['#4d86cf', '#f3b45f', '#fffaf0', '#6f9fd1', '#c99a62'].forEach((c, i) => pd.cyl(0.026, 0.026, 0.12 + (i % 3) * 0.03, c, -0.42 + i * 0.06, 0.74, 0.12 + (i % 2) * 0.07, { seg: 10 })); pd.books(-0.45, -0.16, 0.74, -0.18, 0.24).box(0.2, 0.1, 0.14, '#fffdf9', -0.36, 0.98, -0.2).box(0.94, 0.3, 0.02, '#ee5f9a', 0, 0.38, -0.26);
    place(pd.build(), w + 0.31, -0.66, E, { solid: [1.0, 0.58] }); place(P.officeChair('#e83e86', '#f1eee8'), -2.2, -0.78, W, { solid: [0.4, 0.4] }); place(P.bag(0.32, 0.42, 0.18, '#3f414c'), -1.85, -1.42, 0.6);
    // 整面書櫃
    for (let i = 0; i < 3; i++) { const bc = P.bookcase(0.6, 2.0, 0.28, 6, '#74483a', { fill: 1 }); bc.box(0.4, 0.2, 0.22, ['#8fd0ea', '#a6d95a', '#e9c98f'][i], 0, 2.0, 0); place(bc.build(), w + 0.15, -1.62 - i * 0.61, E, { solid: [0.6, 0.28] }); }
    // 黑鐵書架
    const mr = P.bookcase(0.9, 1.75, 0.38, 4, '#3f3f49', { metal: true, fill: 1 }); [['#e8436a', -0.3], ['#f0764a', -0.1], ['#4b4c57', 0.12], ['#e8436a', 0.3]].forEach(([c, x]) => mr.ball(0.13, c, x, 1.84, 0, { scale: [1, 0.75, 1] })); place(mr.build(), -2.2, n + 0.21, S, { solid: [0.9, 0.38] });
    const cl = B(); cl.box(0.36, 0.22, 0.28, '#e9f3f4', 0, 0, 0).box(0.38, 0.03, 0.3, '#46b6cc', 0, 0.22, 0).box(0.26, 0.2, 0.22, '#ee5f8a', -0.4, 0, -0.05).box(0.24, 0.16, 0.2, '#c99a62', 0.36, 0, 0.12, { ry: 0.4 }); ['#54b9d3', '#f3a8c0', '#a9c97c'].forEach((c, i) => cl.cyl(0.03, 0.035, 0.13, c, -0.1 + i * 0.09, 0.25, 0, { seg: 10 })); cl.cyl(0.05, 0.07, 0.03, '#8a5a3f', -0.4, 0.2, -0.05).ball(0.105, '#5fa3d6', -0.4, 0.35, -0.05).ball(0.075, '#8cc77c', -0.36, 0.38, -0.015, { scale: [1, 0.8, 1] }).ring(0.12, 0.008, '#d8b568', -0.4, 0.35, -0.05); place(cl.build(), -2.1, n + 0.62, S);
    const ws = P.suitcase(0.36, 0.52, 0.22, '#f4f2ec'); place(ws, -2.52, -2.32, E);
    for (const x of [-1.62, -1.08]) place(curtain(0.54, 1.75, tx.curtainDot, { folds: 4 }), x, n + 0.08, S, { y: 1.45 });
    // 保冰箱與衛生紙
    const co = B(); co.box(0.4, 0.36, 0.32, '#4f6a7c', 0, 0.02, 0, { r: 0.04 }).box(0.42, 0.06, 0.34, '#7f98a6', 0, 0.36, 0).box(0.22, 0.2, 0.02, '#f1efe8', 0, 0.06, 0.165).box(0.14, 0.12, 0.022, '#4f6a7c', 0, 0.1, 0.17); for (let i = 0; i < 6; i++) co.cyl(0.075, 0.075, 0.15, i % 2 ? '#c9ece4' : '#ffffff', -0.13 + (i % 3) * 0.13, 0.42 + Math.floor(i / 3) * 0.15, 0.02); place(co.build(), -1.12, n + 0.3, S, { solid: [0.42, 0.34] });
    // 冰箱
// 三層冰箱：上、中層冷藏，最下層冷凍（拿食材時會打開）
    { const fr = B(), MINT = '#bfe0d6', FACE = '#f4f7f2', [d1, d2, d3] = [B(), B(), B()]; fr.box(0.6, 1.72, 0.58, MINT, 0, 0, 0, { r: 0.035 }).box(0.54, 0.7, 0.008, '#e6f1f2', 0, 0.99, 0.289, { r: 0 }).box(0.54, 0.4, 0.008, '#e6f1f2', 0, 0.54, 0.289, { r: 0 }).box(0.54, 0.44, 0.008, '#cfe0ea', 0, 0.05, 0.289, { r: 0 }); for (const y2 of [0.955, 0.505]) fr.box(0.57, 0.02, 0.05, '#d8c98a', 0, y2, 0.29);
      for (const y2 of [1.22, 1.45]) fr.box(0.53, 0.012, 0.016, '#b9d3da', 0, y2, 0.292, { r: 0 }); [['#e8776a', -0.19, 1.0, 0.1, 0.12], ['#f6cf6b', -0.05, 1.0, 0.12, 0.09], ['#8cc760', 0.13, 1.0, 0.15, 0.13], ['#fffdf4', -0.17, 1.235, 0.08, 0.17], ['#6f9fd1', -0.06, 1.235, 0.09, 0.12], ['#f3a24a', 0.1, 1.235, 0.16, 0.1], ['#fbe6dc', -0.12, 1.465, 0.2, 0.09], ['#a6d9c0', 0.13, 1.465, 0.13, 0.13], ['#7fbf6a', -0.14, 0.56, 0.2, 0.16], ['#e8685a', 0.05, 0.56, 0.12, 0.11], ['#f0a35e', 0.18, 0.56, 0.1, 0.14]].forEach(([c, x, y2, ww, hh]) => fr.box(ww, hh, 0.02, c, x, y2, 0.29, { r: 0.008 }));
      fr.box(0.5, 0.05, 0.46, '#c99a62', 0, 1.72, 0).box(0.46, 0.04, 0.44, '#d9ae78', 0.02, 1.77, 0, { ry: 0.12 });
      d1.box(0.57, 0.72, 0.04, FACE, 0.285, 0, 0, { r: 0.018 }); [[-0.18, 1.56, '#e9b98d'], [-0.08, 1.5, '#c98a5a'], [-0.2, 1.44, '#f3b45f'], [-0.12, 1.3, '#e0635a'], [0.2, 1.55, '#6fc4c0'], [0.22, 1.4, '#e8436a']].forEach(([x, y2, c]) => d1.cyl(0.028, 0.028, 0.012, c, x + 0.285, y2 - 0.98, 0.02, { rx: Math.PI / 2 })); d1.box(0.17, 0.24, 0.006, '#fffef6', 0.345, 0.36, 0.023, { r: 0.002 }).box(0.13, 0.19, 0.006, '#f1f5ea', 0.465, 0.14, 0.023, { r: 0.002 }).box(0.13, 0.2, 0.006, '#fffef6', 0.285, 0.1, 0.024, { r: 0.002 });
      d2.box(0.57, 0.42, 0.04, FACE, 0, 0, 0, { r: 0.018 }).box(0.53, 0.2, 0.012, '#dfeef0', 0, 0.02, -0.14, { r: 0 }); d3.box(0.57, 0.46, 0.04, FACE, 0, 0, 0, { r: 0.018 }).box(0.5, 0.24, 0.24, '#dbe9f1', 0, 0.03, -0.14, { r: 0.01 }).box(0.2, 0.06, 0.16, '#e58f86', -0.12, 0.25, -0.13, { r: 0.02 }).box(0.18, 0.06, 0.15, '#f7d3c8', 0.12, 0.25, -0.13, { r: 0.02 });
      const D = [at(d1.build(), -0.285, 0.98, 0.31), at(d2.build(), 0, 0.53, 0.31), at(d3.build(), 0, 0.04, 0.31)]; reg.free.push(...D); reg.movers.fridge = (k) => { D[0].rotation.y = -1.75 * k; }; reg.movers.freezer = (k) => { D[2].position.z = 0.31 + 0.24 * k; }; place(group(fr.build(), ...D), -0.42, n + 0.32, S, { solid: [0.6, 0.6] }); }
    // 包包樹
    const bt = B(); bt.cyl(0.02, 0.02, 1.7, '#5a5560').box(0.42, 0.025, 0.04, '#5a5560', 0, 0, 0).box(0.04, 0.025, 0.42, '#5a5560', 0, 0, 0); const btg = group(bt.build()); [['#8fd0cf', 0.12, 0.95, 0.1], ['#4f6596', -0.12, 0.82, 0.06], ['#3f414c', 0.02, 1.32, -0.1], ['#f07a3f', -0.06, 1.2, 0.12], ['#d8b27a', 0.1, 0.36, -0.08], ['#c4467c', -0.1, 1.45, -0.02]].forEach(([c, x, yy, z], i) => btg.add(at(P.bag(0.26, 0.28, 0.14, c), x, yy, z, i))); btg.add(at(P.plush('#fff0c0', { beak: '#f3a24a' }), 0.15, 1.24, 0.12, 0.4)); place(btg, -0.34, -1.35, 0, { solid: [0.34, 0.34] });
    place(P.fan('#f3ecd0', 0.66, '#d9e6cf'), -0.26, -1.0, W + 0.5); place(P.diningChair((b) => b.box(0.46, 0.5, 0.1, '#3f4250', 0, 0.55, -0.24, { r: 0.045 }).box(0.42, 0.3, 0.08, '#3fa3c4', 0, 0.36, -0.27, { r: 0.035 })), -1.66, -0.9, S, { solid: [0.38, 0.38] }); lampAt(-1.5, 2.3, -1.8, 4, 4.6);
  }

  function kitchen() {
    const w = X.W + h2, n = Z.KITN + h2, s = Z.KITS - h2, e = X.KIT - h2, RED = '#d63f55';
    const tl = [[4.6, 3]]; skin(3.13, 2.42, tx.wallTile, w + 0.004, -0.275, E, tl[0]); skin(1.62, 2.42, tx.wallTile, -5.02, s - 0.004, N, [2.4, 3]); skin(1.78, 2.42, tx.wallTile, e - 0.004, -0.95, W, [2.6, 3]); skin(1.85, 2.42, tx.wallTile, -4.9, n + 0.004, S, [2.7, 3]);
    // L 型紅色廚具
    // 長邊（靠西牆，由轉角往外）：備料區、刀架與砧板、洗碗精、水槽；短邊（靠北牆）是瓦斯爐
    const STEEL2 = '#c9ced2', wl = B(), door = (b, x, w0, y = 0.01, h0 = 0.78) => { b.box(w0 - 0.012, h0, 0.022, RED, x, y, 0.278, { r: 0.008 }).box(Math.min(0.2, w0 * 0.55), 0.018, 0.024, '#d9dcd9', x, y + h0 - 0.06, 0.298, { r: 0.006 }); };
    wl.box(2.0, 0.8, 0.54, RED, 0, 0, 0, { r: 0.014 }); door(wl, -0.79, 0.4); door(wl, -0.37, 0.44); for (const [y, h0] of [[0.01, 0.3], [0.32, 0.23], [0.56, 0.23]]) door(wl, 0.04, 0.38, y, h0); door(wl, 0.42, 0.38);
    // 不鏽鋼檯面圍出一個凹下去的水槽
    const SX0 = -0.52, SW = 0.62, SD = 0.38; wl.box(1.0 + SX0 - SW / 2, 0.045, 0.58, STEEL2, (-1.0 + SX0 - SW / 2) / 2, 0.8, 0.01, { r: 0.008 }).box(1.0 - SX0 - SW / 2, 0.045, 0.58, STEEL2, (1.0 + SX0 + SW / 2) / 2, 0.8, 0.01, { r: 0.008 }).box(SW, 0.045, 0.09, STEEL2, SX0, 0.8, 0.255, { r: 0.008 }).box(SW, 0.045, 0.11, STEEL2, SX0, 0.8, -0.225, { r: 0.008 }).box(SW, 0.012, SD, '#8f999f', SX0, 0.803, 0.02, { r: 0 }).box(SW - 0.06, 0.006, SD - 0.06, '#a9b3b8', SX0, 0.814, 0.02, { r: 0 }).cyl(0.03, 0.03, 0.006, '#5f686e', SX0, 0.82, 0.02, { seg: 14 });
    for (const [w0, d0, x, z] of [[SW, 0.012, SX0, 0.21], [SW, 0.012, SX0, -0.17], [0.012, SD, SX0 - SW / 2, 0.02], [0.012, SD, SX0 + SW / 2, 0.02]]) wl.box(w0, 0.01, d0, '#eef2f3', x, 0.842, z, { r: 0 });
    wl.cyl(0.026, 0.03, 0.09, '#dfe3e6', SX0 - 0.16, 0.845, -0.215).tube([[SX0 - 0.16, 0.93, -0.215], [SX0 - 0.1, 0.96, -0.16], [SX0 - 0.02, 0.98, -0.08], [SX0, 0.95, -0.03]], 0.014, '#dfe3e6', { seg: 12 }).box(0.02, 0.018, 0.09, '#dfe3e6', SX0 - 0.17, 0.945, -0.2, { r: 0.006, ry: 0.5 });
    wl.box(0.12, 0.4, 0.02, '#5d8fd6', -0.72, 0.34, 0.312, { r: 0.008 }).box(0.09, 0.03, 0.06, '#f4d94a', SX0 - 0.24, 0.845, 0.235, { r: 0.008, ry: 0.4 }).ball(0.07, '#b8384a', -0.9, 0.855, 0.2, { scale: [1.1, 0.45, 0.8], seg: 10 }).cyl(0.05, 0.045, 0.045, '#fdfcf6', -0.9, 0.845, 0.04, { seg: 16 }).box(0.16, 0.02, 0.12, '#3b3b46', -0.9, 0.845, -0.15, { r: 0.004 });
    [['#d5e6dc', '#cfd6d8', -0.17], ['#4d9fdd', '#f3a8c4', -0.1], ['#3f3a40', '#2f313b', -0.03]].forEach(([c, t, x], i) => wl.cyl(0.027, 0.03, 0.11 + i * 0.012, c, x, 0.845, -0.2).cyl(0.008, 0.008, 0.03, t, x, 0.955 + i * 0.012, -0.2, { seg: 8 }).box(0.018, 0.014, 0.045, t, x, 0.985 + i * 0.012, -0.19, { r: 0.004 }));
    wl.box(0.15, 0.22, 0.09, '#8d949c', 0.1, 0.845, -0.2, { r: 0.008 }).box(0.17, 0.24, 0.02, '#a9603f', 0.14, 0.85, -0.12, { rx: -0.12, r: 0.012 }); for (let i = 0; i < 4; i++) wl.box(0.018, 0.09, 0.022, ['#3b3b46', '#d9443f', '#3b3b46', '#8a5a3f'][i], 0.04 + i * 0.032, 1.05, -0.2, { rz: (i - 1) * 0.14 }); wl.box(0.03, 0.26, 0.2, '#ecd8ac', 0.34, 0.845, -0.15, { rz: 0.06, r: 0.01 }).cyl(0.13, 0.13, 0.035, '#8a5a44', 0.45, 0.965, -0.2, { rx: Math.PI / 2 - 0.16, seg: 24 }).cyl(0.028, 0.028, 0.09, '#f3cf4a', 0.3, 0.845, -0.05).cyl(0.026, 0.026, 0.1, '#e8776a', 0.37, 0.845, -0.05);
    wl.cyl(0.115, 0.08, 0.09, '#33343c', 0.62, 0.845, -0.03, { seg: 22 }).cyl(0.118, 0.115, 0.014, '#e6d3ae', 0.62, 0.93, -0.03, { seg: 22 }).cyl(0.1, 0.1, 0.006, '#33343c', 0.62, 0.942, -0.03, { seg: 20 }).box(0.13, 0.008, 0.028, '#fffdf9', 0.62, 0.95, -0.02, { r: 0.003, ry: 0.7 }).ball(0.09, '#33343c', 0.84, 0.86, 0.02, { scale: [1, 0.55, 1], seg: 14 }).cyl(0.02, 0.018, 0.022, '#33343c', 0.84, 0.905, 0.02);
    place(wl.build(), w + 0.28, n + 1.02, E, { solid: [2.0, 0.56] });
    const nl = P.cabinet(1.22, 0.8, 0.54, RED, { cols: 3, handle: '#d9dcd9' }); nl.box(1.22, 0.045, 0.58, STEEL2, 0, 0.8, 0.01).box(0.66, 0.014, 0.4, '#aab1b6', 0.18, 0.842, 0.02, { r: 0.006 }); for (const x of [0.02, 0.34]) { nl.ring(0.07, 0.01, '#3f4048', x, 0.868, 0.0, { rx: Math.PI / 2 }).cyl(0.035, 0.04, 0.014, '#5a5d66', x, 0.856, 0.0); for (let i = 0; i < 4; i++) nl.box(0.05, 0.016, 0.01, '#3f4048', x + Math.cos(i * 1.571) * 0.07, 0.866, Math.sin(i * 1.571) * 0.07, { r: 0, ry: i * 1.571 }); nl.cyl(0.016, 0.018, 0.014, '#4a4b55', x + 0.05, 0.856, 0.185); }
    nl.cyl(0.085, 0.08, 0.08, '#dfe3e6', 0.34, 0.88, 0.0, { seg: 20 }).cyl(0.078, 0.078, 0.006, '#9aa3a8', 0.34, 0.956, 0, { seg: 20 }).box(0.16, 0.018, 0.022, '#34353d', 0.5, 0.93, 0.02).cyl(0.09, 0.09, 0.012, '#dfe3e6', -0.23, 0.846, 0.1, { seg: 20 }).ball(0.016, '#33343c', -0.23, 0.87, 0.1, { seg: 8 }).cyl(0.085, 0.08, 0.09, '#d5dadd', -0.36, 0.845, -0.12, { seg: 20 }).cyl(0.088, 0.088, 0.01, '#e6eaec', -0.36, 0.935, -0.12, { seg: 20 });
    place(nl.build(), -4.69, n + 0.28, S, { solid: [1.22, 0.56] });
    scene.add(B().box(0.014, 0.6, 2.0, '#8cc04a', w + 0.012, 0.85, n + 1.02, { r: 0 }).box(1.78, 0.6, 0.014, '#8cc04a', -4.96, 0.85, n + 0.012, { r: 0 }).build({ cut: true, outline: false }));
    const ut = B(); [['#d9447a', -0.92, 0.2, 0.05], ['#e0506a', -0.8, 0.13, 0.035], ['#8fc6e8', -0.68, 0.2, 0.024], ['#d9443f', -0.57, 0.17, 0.05]].forEach(([c, x, h0, w0]) => ut.box(w0, h0, 0.018, c, x, 0.14 - h0, 0, { r: 0.008 }).cyl(0.006, 0.006, 0.03, '#d9dcd9', x, 0.14, 0)); ut.ball(0.028, '#d9a566', -0.68, -0.07, 0, { scale: [0.9, 1.3, 0.7], seg: 10 }).box(0.24, 0.012, 0.012, '#fdfcf8', -0.4, 0.13, 0.03).box(0.15, 0.17, 0.016, '#fbe3bd', -0.38, -0.03, 0.035, { r: 0.004 }).cyl(0.05, 0.05, 0.2, '#fffdf9', 0.3, 0.02, 0.06, { rz: Math.PI / 2 }).ball(0.024, '#fffdf9', 0.27, 0.2, 0.01, { scale: [1, 1, 0.5], seg: 10 }); place(ut.build({ cut: true }), w + 0.035, n + 1.02, E, { y: 1.16 });
    // 上櫃、烘碗機、排油煙機
    const u1 = P.cabinet(2.0, 0.42, 0.34, RED, { cols: 4, handle: '#d9dcd9' }); place(u1.build({ cut: true }), w + 0.18, n + 1.02, E, { y: 1.98 });
    const dy = B(); dy.box(0.86, 0.46, 0.34, '#fbfaf6', 0, 0, 0, { r: 0.02 }).box(0.7, 0.34, 0.012, '#7d8a92', -0.04, 0.07, 0.172).box(0.03, 0.2, 0.014, '#cfd6d8', 0.38, 0.12, 0.173); for (let i = 0; i < 4; i++) dy.cyl(0.085, 0.085, 0.012, '#fffaf0', 0.06 + i * 0.05, 0.08, 0.176, { rx: Math.PI / 2, rz: 0.2, scale: [0.35, 1, 1] }); place(dy.build({ cut: true }), w + 0.18, n + 1.58, E, { y: 1.5 }); place(P.cabinet(1.1, 0.46, 0.34, RED, { cols: 2, handle: '#d9dcd9' }).build({ cut: true }), w + 0.18, n + 0.58, E, { y: 1.5 });
    const u2 = P.cabinet(1.28, 0.42, 0.34, RED, { cols: 3, handle: '#d9dcd9' }); place(u2.build({ cut: true }), -4.7, n + 0.18, S, { y: 1.98 }); const hdS = new THREE.Shape(); hdS.moveTo(0, 0.3); hdS.lineTo(0.26, 0.3); hdS.quadraticCurveTo(0.34, 0.16, 0.46, 0.06); hdS.lineTo(0.44, 0); hdS.lineTo(0, 0); hdS.closePath(); const hd = B(); hd.extrude(hdS, 0.76, '#8e8d92', 0.38, 0, 0, { ry: -Math.PI / 2 }).box(0.16, 0.03, 0.012, '#c9ced2', 0, 0.22, 0.31, { rx: -0.6 }); place(hd.build({ cut: true }), -4.5, n + 0.02, S, { y: 1.66 });
    // 掃除角落
    const vc = B(); vc.box(0.06, 0.8, 0.04, '#e8833a', 0, 0.2, 0, { r: 0.018 }).box(0.12, 0.2, 0.12, '#5d5a6a', 0, 0.98, 0.04, { r: 0.04 }).box(0.05, 0.1, 0.05, '#4d54c4', 0, 1.16, 0.05).box(0.22, 0.05, 0.12, '#4d86cf', 0, 0, 0.05); place(vc.build(), w + 0.08, 0.98, E); const tc = B(); tc.cyl(0.15, 0.12, 0.4, '#f7f5ee', 0, 0, 0, { seg: 18 }).ball(0.15, '#f3c6dc', 0, 0.4, 0, { scale: [1.06, 0.4, 1.06] }).ball(0.08, '#ffffff', 0.02, 0.46, 0.02); place(tc.build(), w + 0.24, 0.62, 0.2, { solid: [0.26, 0.26] });
// 掃地機器人與它的集塵座：白色高塔、上面兩個圓形水箱蓋、前面透明窗
    const DX = -5.36; place(B().box(0.36, 0.46, 0.28, '#fdfcf8', 0, 0, -0.01, { r: 0.03 }).cyl(0.078, 0.078, 0.016, '#e9e7df', -0.085, 0.455, -0.01, { seg: 20 }).cyl(0.078, 0.078, 0.016, '#e9e7df', 0.085, 0.455, -0.01, { seg: 20 }).cyl(0.02, 0.02, 0.012, '#c9ced2', -0.085, 0.47, -0.01).cyl(0.02, 0.02, 0.012, '#c9ced2', 0.085, 0.47, -0.01).box(0.24, 0.13, 0.01, '#8fa4ae', 0, 0.28, 0.13, { r: 0.004 }).box(0.3, 0.1, 0.012, '#dfe3e2', 0, 0.02, 0.13, { r: 0.004 }).box(0.42, 0.01, 0.44, '#f4f2ec', 0, 0, 0.34, { r: 0.004 }).build(), DX, s - 0.15, N, { solid: [0.36, 0.28] });
    const rb = B(); rb.cyl(0.16, 0.16, 0.07, '#fdfcf8', 0, 0.016, 0, { seg: 26 }).cyl(0.165, 0.165, 0.02, '#dfe3e2', 0, 0.026, 0, { seg: 26 }).cyl(0.048, 0.05, 0.026, '#eceae2', 0, 0.084, -0.02, { seg: 18 }).cyl(0.03, 0.03, 0.006, '#9aa3a8', 0, 0.108, -0.02, { seg: 14 }).box(0.05, 0.004, 0.012, '#7fd0f0', 0, 0.0855, 0.09, { r: 0 }); const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.19, 24), new THREE.MeshBasicMaterial({ color: '#4b2f22', transparent: true, opacity: 0.24, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.017; reg.robot = place(group(rb.build({ cast: false }), shadow), DX, s - 0.47, N, {}); reg.robot.userData.dock = [DX, s - 0.47, N]; reg.free.push(reg.robot);
    { const m = B(); m.cyl(0.012, 0.012, 1.25, '#c9ced2', 0, 0.12, 0, { rz: 0.05 }).box(0.26, 0.05, 0.08, '#7fc0d9', 0.02, 0.02, 0.02, { r: 0.02 }).cyl(0.012, 0.012, 1.2, '#7fb0d8', -0.1, 0.14, 0, { rz: -0.06 }).ball(0.07, '#f4f1e8', -0.08, 0.09, 0.03, { scale: [1.2, 0.9, 0.7] }); place(m.build(), w + 0.06, 0.3, E); }
    place(B().box(0.34, 0.06, 0.22, '#3f63c4', 0, 0, 0, { r: 0.02 }).cyl(0.026, 0.03, 0.15, '#f4f1e8', -0.1, 0.03, 0).cyl(0.026, 0.03, 0.17, '#8fd0ea', -0.02, 0.03, 0.03).cyl(0.026, 0.03, 0.14, '#fdf3cf', 0.06, 0.03, -0.02).cyl(0.01, 0.018, 0.04, '#d9443f', -0.1, 0.18, 0).cyl(0.01, 0.018, 0.04, '#4d86cf', -0.02, 0.2, 0.03).cyl(0.01, 0.018, 0.04, '#4fae5a', 0.06, 0.17, -0.02).build(), -4.86, s - 0.13, N); place(B().cyl(0.13, 0.1, 0.24, '#3f63c4', 0, 0, 0, { seg: 18 }).build(), -4.52, 1.12); place(B().cyl(0.055, 0.06, 0.2, '#ee6a3a').cyl(0.02, 0.03, 0.05, '#4fae5a', 0, 0.2, 0).build(), -4.3, 1.14);
    [['#f7a8c6', -5.36, 0.44], ['#f7a8c6', -5.14, 0.36], ['#a6d9e6', -4.62, 0.48], ['#c9a98f', -4.86, 0.4]].forEach(([c, x, hh]) => place(B().ball(0.12, c, 0, -hh * 0.62, 0, { scale: [1, 1.5, 0.45] }).box(0.05, 0.16, 0.012, c, 0, -0.16, 0).box(0.05, 0.05, 0.012, '#9ad05a', 0, 0, 0).build({ cut: true }), x, s - 0.05, N, { y: 1.45 }));
    // 東側籃架
    const sk = P.bookcase(0.8, 0.72, 0.36, 2, '#4a4b55', { metal: true, fill: 0 }); sk.box(0.44, 0.16, 0.32, '#f3e3bb', 0.14, 0.735, 0, { r: 0.03 }).box(0.38, 0.02, 0.26, '#dcc793', 0.14, 0.88, 0).box(0.3, 0.22, 0.28, '#7fb4dd', -0.24, 0.735, 0, { r: 0.04 }).box(0.3, 0.03, 0.28, '#fffdf9', -0.24, 0.955, 0).cyl(0.03, 0.03, 0.2, '#f7ead0', 0.02, 0.9, 0.05).box(0.3, 0.22, 0.26, '#a6d95a', 0.15, 0.04, 0, { r: 0.08 }).box(0.28, 0.24, 0.26, '#f4f1e8', -0.18, 0.04, 0, { r: 0.08 }); place(sk.build(), e - 0.2, -0.85, W, { solid: [0.8, 0.36] }); lampAt(-4.5, 2.1, -0.2, 3.2, 4);

    // 後陽台：米色瓷磚、矮牆加外推鐵窗、上掀式洗衣機、熱水器、曬衣桿、鹿角蕨
    const bn = Z.BALC + h2, bs = Z.KITN - h2, be = X.KIT - h2, D = 0.36, low = 1.04;
    skin(1.94, 2.6, tx.balconyTile, -4.93, bs - 0.004, N, [3.2, 4.3]); skin(1.18, 2.6, tx.balconyTile, be - 0.004, -2.55, W, [2, 4.3]); skin(1.18, 2.6, tx.balconyTile, w + 0.004, -2.55, E, [2, 4.3]); skin(2.68, low, tx.balconyTile, -4.5, bn + 0.004, S, [4.5, 1.75]);
    const { cage: grille, roof } = O.balconyCage(2.68, 1.3, D); const oc = group(grille, roof); place(oc, -4.5, Z.BALC - h2, N, { y: 1.1 }); reg.over.push(roof);
    place(O.washer(), w + 0.34, -2.5, E, { solid: [0.62, 0.6] }); place(O.heater(), -4.72, bs, N, { y: 1.3 }); place(B().box(0.12, 0.2, 0.08, '#7fb4e4', 0, 0, 0, { r: 0.025 }).cyl(0.02, 0.02, 0.04, '#fffdf9', 0.02, 0.2, 0).box(0.09, 0.15, 0.07, '#f7a8c6', 0.13, 0, 0, { r: 0.02 }).build(), -5.6, bn - 0.05, S, { y: 1.1 });
    place(O.yellowBin(), be - 0.21, bn + 0.22, 0, { solid: [0.3, 0.3] }); place(O.blueHangers(), be - 0.03, -2.35, W, { y: 1.72 });
    { const b = B(); for (const [z, y] of [[-2.9, 1.98], [-2.16, 2.04]]) b.cyl(0.014, 0.014, 2.6, '#c9ced2', -4.5, y - 1.3, z, { rz: Math.PI / 2 }); scene.add(b.build()); }
    place(B().cyl(0.09, 0.075, 0.05, '#fff3d0', 0, 0, 0.03, { rx: Math.PI / 2, seg: 20 }).cyl(0.1, 0.1, 0.02, '#f4f1e8', 0, 0, 0.01, { rx: Math.PI / 2, seg: 20 }).build({ cut: true }), -4.75, bs - 0.004, N, { y: 2.25 }); lampAt(-4.6, 2.15, -2.35, 2.6, 3.2); // 後陽台壁燈，晚上晾衣服時會亮
    // 靠窗這排是當天洗的：孩子晾上去，隔天媽媽收進來
    reg.wash = [['pants', '#4a4f5e', 0.25, 0.7], ['shirt', '#ee8aa8', 0.3, 0.44], ['long', '#4f6596', 0.3, 0.48], ['shirt', '#8ec255', 0.28, 0.4], ['shirt', '#f7f1e4', 0.3, 0.44]].map((l, i) => place(O.laundry([l]), -5.12 + i * 0.33, -2.9, 0, { y: 1.98 })); reg.free.push(...reg.wash);
    place(O.laundry([['dress', '#9cc9c4', 0.34, 0.74], ['shirt', '#f3e7cf', 0.34, 0.44]]), -5.05, -2.16, 0, { y: 2.04 }); place(O.sockHanger(), -4.1, -2.16, 0.3, { y: 2.04 });
    place(O.staghorn(), w + 0.02, -2.6, E, { y: 2.08 });
    { const b = B(), a = [-4.4, 2.32, bs], c = [-4.55, 2.22, Z.BALC - 0.3]; b.tube([a, [-4.46, 2.3, -2.5], c], 0.07, '#d8d8d0', { seg: 24 }); for (let i = 0; i <= 22; i++) { const k = i / 22; b.ring(0.071, 0.006, '#c2c4bd', a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k + Math.sin(k * Math.PI) * 0.03, a[2] + (c[2] - a[2]) * k, { seg: 14 }); } const m = b.build({ cut: true }); scene.add(m); }
    for (const [name, x, k] of [['nest', -3.86, 0.85], ['jade', -4.1, 1], ['zebra', -3.64, 1.1], ['bulb', -3.44, 1], ['fern', -4.42, 0.8]]) place(O.PLANTS[name](), x, Z.BALC - h2 - 0.16, 0, { y: 1.1 }).scale.setScalar(k);
  }

  function bath() {
    const s = Z.S - h2, n = Z.KITS + h2, w = X.W + h2, e = X.BATH - h2;
    skin(1.63, 2.42, tx.wallTile, -4.99, s - 0.004, N, [2.8, 3]); skin(1.56, 2.42, tx.wallTile, w + 0.004, 2.89, E, [2.7, 3]); skin(0.92, 2.42, tx.wallTile, -4.68, n + 0.004, S, [1.6, 3]); skin(0.6, 2.42, tx.wallTile, -5.13, 1.74, E, [1, 3]); skin(1.0, 2.42, tx.wallTile, e - 0.004, 3.18, W, [1.7, 3]);
    // 浴缸
    const tb = B(), L = 1.56, D = 0.68, wh = '#fdfcf7'; tb.box(L, 0.5, 0.07, wh, 0, 0, D / 2 - 0.035).box(L, 0.5, 0.05, wh, 0, 0, -D / 2 + 0.025).box(0.12, 0.5, D, wh, -L / 2 + 0.06, 0, 0).box(0.12, 0.5, D, wh, L / 2 - 0.06, 0, 0).box(L, 0.12, D, wh, 0, 0, 0).box(L + 0.02, 0.035, 0.1, '#ffffff', 0, 0.49, D / 2 - 0.05).box(L - 0.2, 0.012, D - 0.1, '#a9e0ea', 0, 0.36, 0, { r: 0.004 }).ball(0.05, '#ffe25e', 0.3, 0.41, 0.05).ball(0.034, '#ffe25e', 0.34, 0.47, 0.05).cyl(0, 0.014, 0.03, '#f3a24a', 0.385, 0.455, 0.05, { rz: -Math.PI / 2, seg: 8 }); place(tb.build(), -4.99, s - 0.35, N, { solid: [1.56, 0.68] });
    place(B().box(0.2, 0.05, 0.05, '#c9ced2', 0, 0, 0.05).cyl(0.016, 0.016, 0.1, '#c9ced2', 0, -0.06, 0.09).tube([[0.08, 0, 0.06], [0.16, -0.2, 0.1], [0.04, -0.24, 0.12], [-0.06, -0.02, 0.1]], 0.009, '#f0e3a0').build(), w, 3.32, E, { y: 0.88 }); place(B().cyl(0.17, 0.17, 0.02, '#ffffff', 0, 0, 0, { seg: 24 }).build({ cut: true }), w + 0.06, s - 0.06, 0, { y: 1.4 }); place(B().ball(0.065, '#f79a90', 0, 0, 0, { seg: 10 }).ball(0.05, '#c3a8ea', 0.05, -0.1, 0, { scale: [1, 1.2, 0.5], seg: 10 }).build({ cut: true }), -5.45, s - 0.06, N, { y: 1.25 });
    // 浴簾：洗澡時整片拉上，只看得到水氣
    { const c = place(P.drapes(1.62, 1.78, tx.curtainDot), -4.99, 2.95, S, { y: 1.06 }); c.userData.slide(1); reg.free.push(c); reg.movers.shower = (k) => c.userData.slide(1 - k); place(B().cyl(0.013, 0.013, 1.66, '#dfe3e6', 0, -0.83, 0, { rz: Math.PI / 2 }).build({ cut: true }), -4.99, 2.95, 0, { y: 1.97 });
      reg.steam = new THREE.Group(); for (let i = 0; i < 9; i++) reg.steam.add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false }))); reg.steam.visible = false; reg.free.push(reg.steam); place(reg.steam, -4.99, 3.32, 0); }
    // 馬桶
    const to = B(); to.box(0.38, 0.38, 0.17, '#f7f0dc', 0, 0.36, -0.24, { r: 0.04 }).box(0.4, 0.04, 0.19, '#fbf6e8', 0, 0.73, -0.24).cyl(0.15, 0.11, 0.36, '#f7f0dc', 0, 0, 0.04, { seg: 20 }).ball(0.2, '#f7f0dc', 0, 0.34, 0.05, { scale: [0.92, 0.45, 1.2] }).ring(0.145, 0.035, '#fbf3da', 0, 0.42, 0.06, { rx: Math.PI / 2, scale: [0.95, 1.25, 1] }).cyl(0.165, 0.165, 0.022, '#fbf3da', 0, 0.62, -0.115, { rx: Math.PI / 2 - 0.12, scale: [1, 1, 1.25], seg: 22 }).box(0.09, 0.05, 0.06, '#e3b84a', -0.08, 0.77, -0.24); place(to.build(), w + 0.34, 2.5, E, { solid: [0.4, 0.62] });
    // 洗手台與鏡子
    const sk = B(); sk.box(0.9, 0.06, 0.48, '#f6efdc', 0, 0.76, 0).box(0.9, 0.2, 0.05, '#f6efdc', 0, 0.58, 0.2).cyl(0.2, 0.2, 0.03, '#ffffff', 0.08, 0.81, 0.02, { seg: 26, scale: [1.1, 1, 0.85] }).cyl(0.165, 0.165, 0.032, '#d9e6e8', 0.08, 0.812, 0.02, { seg: 26, scale: [1.1, 1, 0.85] }).cyl(0.02, 0.024, 0.13, '#c9ced2', 0.08, 0.82, -0.18).box(0.03, 0.025, 0.15, '#c9ced2', 0.08, 0.93, -0.12).box(0.18, 0.08, 0.1, '#7fd0e6', -0.3, 0.82, -0.12).cyl(0.018, 0.022, 0.13, '#f4d94a', -0.4, 0.82, 0.02).box(0.1, 0.03, 0.07, '#eaa5a0', -0.14, 0.82, -0.16); place(sk.build(), -4.68, n + 0.25, S, { solid: [0.9, 0.48] });
    place(B().box(0.8, 0.8, 0.025, '#f2f5f3', 0, 0, 0).box(0.74, 0.74, 0.02, '#c4e4ea', 0, 0.03, 0.008, { r: 0 }).box(0.05, 0.66, 0.005, '#eafafc', -0.18, 0.06, 0.018, { rz: -0.5, r: 0 }).box(0.025, 0.5, 0.005, '#eafafc', -0.05, 0.12, 0.018, { rz: -0.5, r: 0 }).build({ cut: true }), -4.68, n + 0.02, S, { y: 1.08 }); lampAt(-4.9, 2.1, 2.6, 2.4, 3);
    // 前室：層架、毛巾、腳踏墊
    const vx = (X.BATH + X.NOOK) / 2, vb = B(); vb.box(0.78, 2.2, 0.02, '#c68f55', 0, 0, -0.13, { r: 0 }); for (const x of [-1, 1]) vb.box(0.03, 2.2, 0.3, PALE, x * 0.375, 0, 0); for (const y of [0.02, 0.86, 1.24, 1.72, 2.17]) vb.box(0.75, 0.03, 0.29, PALE, 0, y, 0);
    ['#fff6df', '#f3a8c0', '#6fb4e8', '#6f86d8', '#3f8fc4', '#7fae7a', '#3fae9c'].forEach((c, i) => vb.cyl(0.036, 0.034, 0.12 + (i % 3) * 0.05, c, -0.3 + i * 0.1, 1.27, 0.04, { seg: 12 })); vb.cyl(0.035, 0.035, 0.22, '#fdfcf8', 0.12, 0.89, 0.04).cyl(0.02, 0.02, 0.04, '#3b3b46', 0.12, 1.11, 0.04).box(0.14, 0.06, 0.1, '#8fa8e0', 0.26, 0.89, 0.04, { r: 0.028 }).cyl(0.18, 0.15, 0.34, '#f3e3a6', -0.08, 0.05, 0.02, { seg: 18 }).ball(0.15, '#4d86cf', -0.16, 0.42, 0.04, { scale: [1, 0.6, 0.9] }).ball(0.12, '#d9443f', 0, 0.45, 0.02, { scale: [1, 0.6, 0.9] }).ball(0.12, '#ffffff', 0.08, 0.42, 0.06, { scale: [1, 0.6, 0.9] }).cyl(0.035, 0.035, 0.2, '#fdfcf8', 0.28, 0.05, 0.05); place(vb.build({ cut: true }), vx, s - 0.16, N, { solid: [0.78, 0.3] });
    const tw = B(); tw.box(0.5, 0.02, 0.02, '#ffffff', 0, 0, 0.07).box(0.2, 0.5, 0.03, '#cfe0cf', -0.12, -0.48, 0.07, { r: 0.012 }).box(0.18, 0.4, 0.03, '#fbe6dc', 0.12, -0.38, 0.075, { r: 0.012 }); place(tw.build({ cut: true }), X.NOOK - h2, 2.75, W, { y: 1.25 }); plate(X.BATH + h2, 1.12, 1.72, E);
    const mt = panel(0.62, 0.4, tx.heartMat, 0, 0, 0); mt.rotation.set(-Math.PI / 2, 0, 0); mt.position.set(vx, 0.008, 2.95); scene.add(mt);
  }
}
