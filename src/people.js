// 五位家人的卡通角色：造型、關節、動作與手上的小道具
// 角色座標：面朝 +z、腳底 y=0；左手在 +x、右手在 -x。長相是自由設計，要改髮型或衣服顏色改 LOOK 即可
import * as THREE from 'three';
import { INK, canvasTex, glowMat } from './kit.js';
import { B, puff, shade, panel, tx, dollBlue } from './props.js';

const LOOK = {
  dad: { skin: '#f6cfae', hair: '#3f322e', top: '#5b8fcb', trim: '#f7f1e4', bottom: '#5f6472', foot: '#f7f1e4', style: 'short', quilt: '#fbd3b4', head: 0.96 },
  mom: { skin: '#ffdcc4', hair: '#6a4334', top: '#ee8a80', trim: '#fff4e2', bottom: '#8a7f9c', foot: '#fff4e2', style: 'bun', long: true, quilt: '#f79a90', head: 0.98 },
  haru: { skin: '#ffdfc8', hair: '#4a352f', top: '#55b5ab', trim: '#ffffff', bottom: '#4f5f86', foot: '#ffffff', style: 'pony', quilt: '#f6c95c', head: 1 },
  natsu: { skin: '#ffdcc4', hair: '#58403a', top: '#b195dc', trim: '#fff4b8', bottom: '#6c7fae', foot: '#fff4e2', style: 'bob', quilt: '#fff6e2', head: 1.04 },
  umi: { skin: '#f9d3b3', hair: '#40322d', top: '#8ec255', trim: '#fff4df', bottom: '#c99a5e', foot: '#ffffff', style: 'boy', quilt: '#9cc4ec', head: 1.1 },
};
// 在家與出門都是短袖、短褲、光腳；只有爸爸媽媽上班時換成短袖、長褲
for (const L of Object.values(LOOK)) L.foot = L.skin;
const WORK = { dad: { ...LOOK.dad, top: '#8db9e2', trim: '#ffffff', bottom: '#3d475e', foot: '#59607a', work: true }, mom: { ...LOOK.mom, top: '#f2a096', trim: '#fffaf0', bottom: '#46506b', foot: '#f1dcc8', work: true } };
export const SHOE = { dad: ['#3d4152', '#f7f1e4'], mom: ['#c9705f', '#fff4e2'], haru: ['#ffffff', '#55b5ab'], natsu: ['#e59ab0', '#ffffff'], umi: ['#4d86cf', '#ffffff'] };
const HIP = 0.78, THIGH = 0.37, SHIN = 0.36, SHO = 0.385, SX = 0.148, UA = 0.205, FA = 0.2, NECK = 0.455;
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), DOWN = v(0, -1, 0), PI = Math.PI;
const cap = (b, r, len, c, x, y, z, o) => b.add(new THREE.CapsuleGeometry(r, len, 4, 12), c, x, y, z, o);

function makeHead(b, L) {
  b.cyl(0.042, 0.05, 0.08, L.skin, 0, -0.03, 0).ball(0.18, L.skin, 0, 0.185, 0, { scale: [1.02, 0.98, 0.96], seg: 22 }).ball(0.02, L.skin, 0, 0.15, 0.172, { seg: 8, scale: [0.8, 0.7, 0.8] });
  for (const s of [-1, 1]) b.ball(0.036, L.skin, s * 0.18, 0.17, -0.005, { scale: [0.5, 1, 0.8], seg: 10 });
  const hair = (len, rx, ry = 0.205) => b.add(new THREE.SphereGeometry(ry, 24, 12, 0, PI * 2, 0, PI * len), L.hair, 0, 0.198, -0.012, { rx });
  const lock = (r, x, y, z, sc, o = {}) => b.ball(r, L.hair, x, y, z, { scale: sc, seg: 12, ...o });
  if (L.style === 'short') { hair(0.5, -0.5); lock(0.1, 0.05, 0.345, 0.075, [1.25, 0.5, 0.95], { rz: -0.2 }); lock(0.07, -0.085, 0.33, 0.085, [1.1, 0.55, 0.9], { rz: 0.5 }); for (const s of [-1, 1]) lock(0.05, s * 0.178, 0.235, 0.02, [0.42, 1.15, 0.9]); }
  if (L.style === 'boy') { hair(0.52, -0.38, 0.21); for (const [x, y, r] of [[-0.11, 0.3, 0.45], [-0.04, 0.29, 0.12], [0.04, 0.295, -0.15], [0.11, 0.3, -0.5]]) lock(0.056, x, y, 0.135, [0.85, 1.05, 0.5], { rz: r }); lock(0.035, 0.02, 0.42, -0.03, [0.5, 1.5, 0.6], { rz: -0.4 }); lock(0.03, -0.03, 0.42, -0.02, [0.5, 1.3, 0.6], { rz: 0.5 }); }
  if (L.style === 'bun') { hair(0.56, -0.42); lock(0.085, -0.07, 0.3, 0.105, [1.25, 0.72, 0.62], { rz: 0.42 }); lock(0.08, 0.09, 0.305, 0.1, [1.05, 0.7, 0.62], { rz: -0.55 }); for (const s of [-1, 1]) lock(0.05, s * 0.178, 0.16, 0.045, [0.42, 1.9, 0.7]); lock(0.085, 0, 0.3, -0.225, [1, 0.95, 0.9]); b.ring(0.06, 0.014, '#f7d774', 0, 0.29, -0.165, { rx: 0.25 }); }
  if (L.style === 'pony') { hair(0.56, -0.4); for (const [x, r] of [[-0.1, 0.35], [-0.035, 0.1], [0.035, -0.1], [0.1, -0.35]]) lock(0.054, x, 0.29, 0.135, [0.85, 0.95, 0.5], { rz: r }); for (const s of [-1, 1]) lock(0.045, s * 0.176, 0.15, 0.05, [0.4, 2.1, 0.6]); b.ball(0.034, '#f2a0b5', 0, 0.315, -0.215, { seg: 10 }); lock(0.07, 0, 0.27, -0.265, [0.95, 1.2, 0.8]); lock(0.066, 0, 0.13, -0.285, [0.9, 1.9, 0.75]); lock(0.045, 0, -0.03, -0.265, [0.7, 1.7, 0.7], { rx: -0.15 }); }
  if (L.style === 'bob') { hair(0.58, -0.3, 0.21); for (const [x, r] of [[-0.115, 0.2], [-0.058, 0.08], [0, 0], [0.058, -0.08], [0.115, -0.2]]) lock(0.047, x, 0.275, 0.14 - Math.abs(x) * 0.22, [0.85, 1.05, 0.5], { rz: r }); lock(0.19, 0, 0.12, -0.045, [1.03, 0.68, 0.82]); for (const s of [-1, 1]) lock(0.055, s * 0.172, 0.115, 0.04, [0.5, 2, 0.8]); b.box(0.055, 0.022, 0.016, '#ffd34d', 0.125, 0.29, 0.145, { ry: 0.7, r: 0.007 }).box(0.022, 0.055, 0.016, '#ffd34d', 0.125, 0.274, 0.145, { ry: 0.7, r: 0.007 }); }
}
function makeFace(L, open) {
  const b = B(), g = new THREE.Group(), child = L.style === 'boy' || L.style === 'bob';
  for (const s of [-1, 1]) {
    if (open) b.ball(0.023, INK, s * 0.07, 0.178, 0.161, { scale: [0.82, 1.38, 0.42], seg: 14, ry: s * 0.36 }).ball(0.0078, '#ffffff', s * 0.07 + 0.007, 0.191, 0.1735, { seg: 8 }).ball(0.0045, '#ffffff', s * 0.07 - 0.006, 0.167, 0.1735, { seg: 6 });
    else b.ring(0.024, 0.0045, INK, s * 0.07, 0.188, 0.166, { arc: PI, rz: PI, seg: 12, ry: s * 0.36 });
    b.box(0.045, 0.0075, 0.006, L.hair, s * 0.072, 0.237, 0.157, { rz: -s * 0.1, ry: s * 0.38, r: 0.002 });
    b.ball(0.026, '#f7a59a', s * 0.112, 0.128, 0.13, { scale: [1, 0.62, 0.3], seg: 10, ry: s * 0.7 });
  }
  b.ring(child ? 0.024 : 0.02, 0.0045, '#a8503f', 0, 0.118, 0.1655, { arc: PI, rz: PI, seg: 12, rx: 0.1 });
  g.add(b.build({ outline: false, cast: false })); return g;
}

class Rig {
  constructor(id, h) {
    const L = (this.look = LOOK[id]); this.id = id; this.s = h / 1.6; this.suits = []; this.root = new THREE.Group(); this.stage = new THREE.Group();
    const G = () => new THREE.Group(), s = this.s, mk = (f, o) => { const b = B(); f(b); return b.build({ cast: false, ...o }); };
    const wear = (f) => { const a = mk((b) => f(b, L)), Q = WORK[id]; if (!Q) return [a]; const c = mk((b) => f(b, Q)); c.visible = false; this.suits.push([a, c]); return [a, c]; };
    this.rig = G(); this.rig.scale.setScalar(s); this.hip = G(); this.torso = G(); this.head = G(); this.head.position.y = NECK; this.head.scale.setScalar(L.head);
    this.torso.add(...wear((b, L) => {
      const prof = [[0.001, -0.07], [0.12, -0.06], [0.142, 0], [0.128, 0.13], [0.132, 0.27], [0.118, 0.37], [0.07, 0.43], [0.046, 0.445]].map(([x, y]) => new THREE.Vector2(x, y));
      b.add(new THREE.LatheGeometry(prof, 20), L.top, 0, 0, 0, { scale: [1.05, 1, 0.78] }).ring(0.052, 0.014, L.trim, 0, 0.435, 0, { rx: PI / 2 });
      if (L.long) b.add(new THREE.LatheGeometry([[0.176, -0.12], [0.158, 0], [0.13, 0.12]].map(([x, y]) => new THREE.Vector2(x, y)), 20), L.top, 0, 0, 0, { scale: [1, 1, 0.82] });
      if (id === 'dad' && !L.work) b.box(0.2, 0.022, 0.012, L.trim, 0, 0.23, 0.1, { r: 0.004 }).box(0.2, 0.012, 0.012, L.trim, 0, 0.2, 0.101, { r: 0.004 }); else if (id === 'dad') b.box(0.012, 0.12, 0.012, L.trim, 0, 0.29, 0.094, { rx: -0.1, r: 0.003 }).ball(0.008, INK, 0, 0.36, 0.088, { seg: 6 });
      if (id === 'mom') for (const y of [0.06, 0.16, 0.26]) b.ball(0.011, L.trim, 0, y, 0.106, { seg: 8 });
      if (id === 'haru') b.box(0.19, 0.03, 0.012, L.trim, 0, 0.24, 0.1, { r: 0.005 });
      if (id === 'natsu') b.ball(0.034, L.trim, 0, 0.24, 0.092, { scale: [1, 1, 0.3], seg: 5 });
      if (id === 'umi') { b.ball(0.04, '#4f9a58', 0, 0.26, 0.09, { scale: [1, 1.05, 0.35] }).box(0.014, 0.045, 0.012, '#9a6a45', 0, 0.19, 0.098, { r: 0.003 }); }
    }));
    this.head.add(mk((b) => makeHead(b, L))); this.open = makeFace(L, true); this.shut = makeFace(L, false); this.head.add(this.open, this.shut); this.torso.add(this.head);
    this.hip.add(this.torso, ...wear((b, L) => b.ball(0.135, L.bottom, 0, -0.03, 0, { scale: [1.04, 0.75, 0.8] })));
    this.arms = {}; this.legs = {};
    for (const [k, x] of [['L', 1], ['R', -1]]) {
      const up = G(), lo = G(), th = G(), sh = G();
      up.position.set(x * SX, SHO, 0); lo.position.y = -UA; up.add(...wear((b, L) => { cap(b, 0.041, UA - 0.03, L.skin, 0, -UA / 2, 0); cap(b, 0.054, 0.05, L.top, 0, -0.045, 0); b.cyl(0.056, 0.058, 0.014, L.trim, 0, -0.118, 0); }), lo);
      lo.add(...wear((b, L) => { cap(b, 0.036, FA - 0.09, L.skin, 0, -0.07, 0); b.ball(0.043, L.skin, 0, -FA + 0.005, 0, { scale: [0.9, 1.1, 0.9] }); })); this.torso.add(up); this.arms[k] = [up, lo, x];
      th.position.set(x * 0.072, -0.02, 0); sh.position.y = -THIGH; th.add(...wear((b, L) => { if (L.work) return cap(b, 0.07, THIGH - 0.06, L.bottom, 0, -THIGH / 2, 0); cap(b, 0.058, THIGH - 0.06, L.skin, 0, -THIGH / 2, 0); cap(b, 0.074, 0.13, L.bottom, 0, -0.1, 0); b.cyl(0.077, 0.08, 0.05, L.bottom, 0, -0.24, 0).cyl(0.0805, 0.0815, 0.012, L.trim, 0, -0.246, 0); }), sh);
      sh.add(...wear((b, L) => { cap(b, L.work ? 0.056 : 0.047, SHIN - 0.1, L.work ? L.bottom : L.skin, 0, -SHIN / 2 + 0.02, 0); b.ball(L.work ? 0.062 : 0.056, L.foot, 0, -SHIN + 0.005, 0.035, { scale: [0.85, 0.66, 1.4] }); })); this.hip.add(th); this.legs[k] = [th, sh];
      const [c, sole] = SHOE[id], shoe = mk((b) => b.ball(0.069, c, 0, -SHIN + 0.008, 0.036, { scale: [0.88, 0.72, 1.45] }).cyl(0.058, 0.06, 0.05, c, 0, -SHIN + 0.02, -0.012, { seg: 14 }).ball(0.07, sole, 0, -SHIN - 0.02, 0.037, { scale: [0.9, 0.3, 1.47] }).box(0.05, 0.012, 0.03, sole, 0, -SHIN + 0.052, 0.062, { r: 0.004, rx: 0.4 }));
      shoe.visible = false; sh.add(shoe); (this.shoes ??= {})[k] = shoe;
    }
    // 說話時張開的嘴巴、頭上的小對話框
    this.mouth = mk((b) => b.ball(0.02, '#8f3d35', 0, 0, 0, { scale: [1, 1, 0.35], seg: 12 }).ball(0.012, '#f0908a', 0, -0.009, 0.004, { scale: [1, 0.5, 0.35], seg: 10 }), { outline: false }); this.mouth.position.set(0, 0.105, 0.168); this.mouth.visible = false; this.head.add(this.mouth);
    this.bubble = null;
    this.rig.add(this.hip); this.root.add(this.rig, this.stage);
    const blob = new THREE.Mesh(new THREE.CircleGeometry(0.21, 24), new THREE.MeshBasicMaterial({ color: '#4b2f22', transparent: true, opacity: 0.26, depthWrite: false })); blob.rotation.x = -PI / 2; blob.position.y = 0.022; this.blob = blob; this.root.add(blob);
    this.bits = [this.hip, this.torso, this.head, ...this.arms.L.slice(0, 2), ...this.arms.R.slice(0, 2), ...this.legs.L, ...this.legs.R];
    this.goal = this.bits.map(() => ({ p: v(), q: new THREE.Quaternion() })); this.bits.forEach((o, i) => this.goal[i].p.copy(o.position));
    this.props = {}; this.shown = ''; this.phase = (h * 97) % 6; this.eyes = true;
    this.root.traverse((o) => (o.userData.click = this.root)); this.root.userData.person = id;
    this.m = new THREE.Matrix4(); this.n = new THREE.Matrix4();
  }
  // ---- 設定目標姿勢（公尺，角色座標）----
  body(y, z = 0, pitch = 0, lean = 0, twist = 0, roll = 0, x = 0) {
    const [a, b] = this.goal; a.p.set(x / this.s, y / this.s, z / this.s); a.q.setFromEuler(E(pitch, roll, 0)); b.q.setFromEuler(E(lean, twist, 0));
    this.m.compose(a.p, a.q, ONE).multiply(this.n.compose(b.p, b.q, ONE)).invert();
  }
  look3(x, y = 0, z = 0) { this.goal[2].q.setFromEuler(E(x, y, z)); }
  leg(k, a, knee, out = 0) { const i = k === 'L' ? 7 : 9; this.goal[i].q.setFromEuler(E(a, 0, (k === 'L' ? 1 : -1) * out)); this.goal[i + 1].q.setFromEuler(E(knee, 0, 0)); }
  // 讓腳踝到達指定的高度 y、前後 z（身體沒有前傾翻倒時才準）
  foot(k, y, z, out = 0.05) {
    const h = this.goal[0].p, dn = h.y - 0.02 - y / this.s, fw = z / this.s - h.z, d = Math.min(Math.hypot(dn, fw), THIGH + SHIN - 0.004), ac = (n) => Math.acos(Math.max(-1, Math.min(1, n)));
    this.leg(k, -(Math.atan2(fw, dn) + ac((THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d))), PI - ac((THIGH * THIGH + SHIN * SHIN - d * d) / (2 * THIGH * SHIN)), out);
  }
  feet(y, z, out, dz = 0) { this.foot('L', y, z + dz, out); this.foot('R', y, z - dz, out); }
  bothLegs(a, knee, out) { this.leg('L', a, knee, out); this.leg('R', a, knee, out); }
  // 兩段式反向運動：讓手掌到達指定位置
  hand(k, x, y, z, flare = 0.45) {
    const side = this.arms[k][2], i = k === 'L' ? 3 : 5, S = v(side * SX, SHO, 0), T = v(x, y, z).divideScalar(this.s).applyMatrix4(this.m), d = T.clone().sub(S), len = Math.min(d.length(), UA + FA - 0.004), dir = d.normalize();
    const ca = Math.max(-1, Math.min(1, (UA * UA + len * len - FA * FA) / (2 * UA * len))), pole = v(side * flare, -1, -0.5); pole.addScaledVector(dir, -pole.dot(dir)).normalize();
    const el = dir.clone().multiplyScalar(ca).addScaledVector(pole, Math.sqrt(1 - ca * ca)); this.goal[i].q.setFromUnitVectors(DOWN, el);
    const wrist = S.clone().addScaledVector(dir, len).sub(S).addScaledVector(el, -UA).normalize().applyQuaternion(this.goal[i].q.clone().invert()); this.goal[i + 1].q.setFromUnitVectors(DOWN, wrist);
  }
  rest(sw = 0) { const s = this.s; this.hand('L', 0.19 * s, 0.79 * s, 0.05 - sw); this.hand('R', -0.19 * s, 0.79 * s, 0.05 + sw); }
  sit(y, lean = 0.08, a = -1.42, out = 0.06, twist = 0) { this.body(y, 0, 0, lean, twist); this.bothLegs(a, -a - 0.06, out); }
  settle(k) { this.bits.forEach((o, i) => { o.quaternion.slerp(this.goal[i].q, k); if (i === 0) o.position.lerp(this.goal[0].p, k); }); }
  dress(sport) { if (this.sporty === sport) return; this.sporty = sport; for (const [a, b] of this.suits) { a.visible = !sport; b.visible = sport; } }
  // 聊天：轉頭看對方，說的人點頭比劃、嘴巴一張一合，聽的人偶爾點頭
  chat(talk, t, pose) {
    const q = sin(t * 3.1), s = this.s, y = this.goal[0].p.y * s; if (talk.say && FREE.L.has(pose)) this.hand('L', 0.2 + sin(t * 2.7) * 0.05, y + (0.3 + up(sin(t * 5.4)) * 0.07) * s, 0.25 + sin(t * 3.7) * 0.03, 0.8);
    if (talk.wave && FREE.R.has(pose)) this.hand('R', -0.3 * s + sin(t * 11) * 0.055, y + 0.68 * s, 0.1, 1);
    const dip = talk.dip ?? 0; talk.wave ? this.look3(-0.04, talk.yaw, 0.05) : talk.say ? this.look3(dip - 0.02 + sin(t * 5.3) * 0.05, talk.yaw, sin(t * 2.3) * 0.07) : this.look3(dip + 0.04 + (sin(t * 0.7) > 0.1 ? up(q) * 0.13 : 0), talk.yaw, 0.03);
  }
  speak(on, t, icon) {
    this.mouth.visible = !!on; if (on) this.mouth.scale.set(1 + sin(t * 9) * 0.15, 0.35 + Math.abs(sin(t * 11)) * 0.95, 1);
    if (!on && !this.bubble) return; if (!this.bubble) { this.bubble = new THREE.Group(); this.root.add(this.bubble); }
    this.bubble.visible = !!on; if (!on) return; const b = this.bubble; let m = b.getObjectByName(icon); if (!m) { m = balloon(icon); m.name = icon; b.add(m); } b.children.forEach((c) => (c.visible = c === m));
    this.head.getWorldPosition(b.position); b.position.x += 0.26; b.position.y += 0.4 * this.s + sin(t * 2.2) * 0.012; this.root.worldToLocal(b.position); grow(m, 1);
  }
  lace(l, r) { this.shoes.L.visible = !!l; this.shoes.R.visible = !!r; }
  setEyes(on) { if (this.eyes === on && this.init) return; this.init = true; this.eyes = on; this.open.visible = on; this.shut.visible = !on; }
  show(list) {
    const key = list.join(); if (key === this.shown) return; this.shown = key; Object.values(this.props).forEach((p) => (p.visible = false));
    for (const n of list) { if (!this.props[n]) { const o = PROPS[n](this); this.props[n] = o; (n === 'goggles' ? this.head : BODY.has(n) ? this.torso : this.stage).add(o); } this.props[n].visible = true; }
  }
  prop(n) { const p = this.props[n]; return p?.visible ? p : NONE; }
}
// 做這些事時，左手或右手空得出來，可以邊說邊比劃、揮揮手
const FREE = { L: new Set(['stand', 'write', 'read', 'phone', 'seated', 'watch', 'pet', 'petPlay', 'stir', 'whisk', 'pour', 'lean', 'craft']), R: new Set(['stand', 'write', 'read', 'phone', 'seated', 'watch', 'type', 'sitType', 'petPlay', 'laptop', 'tablet', 'hang', 'fold']) };
const ONE = v(1, 1, 1), eu = new THREE.Euler(), E = (x, y, z) => eu.set(x, y, z), NONE = new THREE.Group(), BODY = new Set(['apron', 'pack', 'towel']);

// ---- 道具 ----
const pageTex = (a, b) => canvasTex(320, 220, (g) => { g.fillStyle = '#fffdf4'; g.fillRect(0, 0, 320, 220); g.fillStyle = '#e2d6bf'; g.fillRect(157, 0, 6, 220); for (const x of [18, 178]) for (let i = 0; i < 8; i++) { g.fillStyle = i ? '#b9ab98' : a; g.fillRect(x, 20 + i * 23, i ? 90 + ((i * 37) % 36) : 70, i ? 7 : 12); } if (b) { g.fillStyle = b; g.fillRect(186, 86, 112, 90); } });
const book = (c, a, b, w = 0.3, d = 0.2) => { const g = new THREE.Group(); g.add(B().box(w + 0.02, 0.014, d + 0.02, c, 0, 0, 0, { r: 0.005 }).build({ cast: false })); const p = panel(w, d, pageTex(a, b), 0, 0, 0); p.rotation.x = -PI / 2; p.rotation.z = PI; p.position.y = 0.0155; g.add(p); return g; };
const mk = (f) => () => { const b = B(); f(b); return b.build({ cast: false }); };
const PROPS = {
  can: mk((b) => b.cyl(0.075, 0.085, 0.13, '#5fae8f', 0, -0.13, 0.05).ring(0.075, 0.011, '#5fae8f', 0, 0.0, 0.05, { ry: PI / 2, arc: PI }).cyl(0.011, 0.018, 0.26, '#5fae8f', 0, -0.13, 0.2, { rx: 0.95 }).cyl(0.032, 0.014, 0.03, '#f3cf6a', 0, -0.018, 0.305, { rx: 0.95 })),
  drops: () => { const g = new THREE.Group(); for (let i = 0; i < 9; i++) g.add(new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 5), glowMat('#7cc8ee'))); return g; },
  blanket: (r) => puff(0.72, 1.34 * r.s, 0.47, r.look.quilt, 0.12),
  brush: mk((b) => b.box(0.15, 0.013, 0.014, '#6fb8e0', 0, 0, 0, { r: 0.005 }).box(0.03, 0.022, 0.013, '#ffffff', 0.062, 0.005, 0, { r: 0.004 })),
  toast: mk((b) => b.box(0.32, 0.018, 0.2, '#c98f58', 0, 0, 0).box(0.12, 0.022, 0.12, '#f3cf8f', 0.05, 0.018, 0, { r: 0.01 }).box(0.12, 0.012, 0.12, '#8cc760', 0.05, 0.04, 0).box(0.12, 0.012, 0.12, '#e8685a', 0.05, 0.05, 0.004).box(0.12, 0.022, 0.12, '#f3cf8f', 0.05, 0.062, 0, { r: 0.01 }).cyl(0.034, 0.03, 0.09, '#fffdf4', 0.22, 0, 0.02)),
  knife: mk((b) => b.box(0.014, 0.03, 0.14, '#dfe5e8', 0, 0, 0.09, { r: 0.004 }).box(0.018, 0.024, 0.09, '#6a4a3a', 0, 0, -0.02)),
  bread: mk((b) => b.cyl(0.1, 0.085, 0.012, '#fffaf0', 0, 0, 0, { seg: 20 }).cyl(0.034, 0.03, 0.1, '#fffdf4', 0.17, 0, 0.02).cyl(0.031, 0.031, 0.01, '#fff', 0.17, 0.092, 0.02)),
  bite: mk((b) => b.box(0.1, 0.1, 0.026, '#f3cf8f', 0, 0, 0, { r: 0.012 }).box(0.09, 0.09, 0.01, '#fff0cf', 0, 0.005, 0.012, { r: 0.004 })),
  wok: () => { const g = new THREE.Group(), b = B(); b.add(new THREE.SphereGeometry(0.17, 20, 8, 0, PI * 2, PI * 0.62, PI * 0.38), '#4a4b55', 0, 0.125, 0).ring(0.158, 0.009, '#5d5f6a', 0, 0.07, 0, { rx: PI / 2 }).cyl(0.012, 0.012, 0.2, '#8a5a3f', 0.25, 0.0, 0.04, { rz: -1.35 }); for (let i = 0; i < 12; i++) b.ball(0.024, ['#8cc760', '#f3a24a', '#e8685a', '#fff0cf'][i % 4], Math.cos(i * 2.4) * 0.028 * Math.sqrt(i), 0.045, Math.sin(i * 2.4) * 0.028 * Math.sqrt(i), { seg: 7, scale: [1.2, 0.7, 1] }); g.add(b.build({ cast: false })); const st = new THREE.Group(); for (let i = 0; i < 5; i++) st.add(new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, depthWrite: false }))); g.add(st); g.userData.steam = st; return g; },
  spatula: mk((b) => b.cyl(0.008, 0.008, 0.24, '#8a5a3f', 0, -0.2, 0).box(0.06, 0.07, 0.01, '#dfe5e8', 0, -0.25, 0)),
  apron: mk((b) => b.box(0.2, 0.2, 0.018, '#fff4df', 0, 0.12, 0.107, { r: 0.008 }).box(0.25, 0.2, 0.018, '#fff4df', 0, -0.08, 0.128, { r: 0.008 }).box(0.11, 0.07, 0.014, '#f2a59d', 0, -0.03, 0.142, { r: 0.006 }).box(0.012, 0.16, 0.012, '#f2a59d', -0.07, 0.3, 0.095, { rz: -0.15 }).box(0.012, 0.16, 0.012, '#f2a59d', 0.07, 0.3, 0.095, { rz: 0.15 })),
  pack: (r) => { const c = { dad: '#4d5468', haru: '#4f6596', natsu: '#e59ab0', umi: '#e8833a' }[r.id] ?? '#4d5468'; return B().box(0.25, 0.32, 0.13, c, 0, 0.05, -0.165, { r: 0.05 }).box(0.19, 0.13, 0.05, shade(c, 0.07), 0, 0.08, -0.235, { r: 0.022 }).box(0.03, 0.27, 0.02, shade(c, -0.08), -0.085, 0.14, 0.098, { r: 0.008 }).box(0.03, 0.27, 0.02, shade(c, -0.08), 0.085, 0.14, 0.098, { r: 0.008 }).build({ cast: false }); },
  rice: mk((b) => b.cyl(0.068, 0.036, 0.06, '#fffaf0', 0, -0.03, 0, { seg: 18 }).cyl(0.07, 0.069, 0.01, '#6f9fd1', 0, 0.02, 0, { seg: 18 }).ball(0.058, '#ffffff', 0, 0.026, 0, { scale: [1, 0.5, 1] })),
  // 筷子：兩支分開，會一開一合；第三個零件是夾著的菜
  sticks: () => { const g = new THREE.Group(), one = () => { const m = B().cyl(0.0032, 0.0048, 0.2, '#a8503f', 0, -0.05, 0, { seg: 6 }).build({ cast: false }), h = new THREE.Group(); m.rotation.x = PI / 2; h.add(m); return h; }; g.add(one(), one(), B().ball(0.013, '#8cc760', 0, 0, 0.142, { seg: 8, scale: [1.2, 0.8, 1] }).build({ cast: false })); g.rotation.order = 'YXZ'; return g; },
  bible: () => book('#5a3a34', '#a8503f', null, 0.3, 0.21), novel: () => book('#5fa8a6', '#5fa8a6', null, 0.25, 0.18), workbook: () => book('#6f9fd1', '#4d86cf', '#dff0e4', 0.32, 0.22), magazine: () => book('#f3b45f', '#e8685a', '#8fd0ea', 0.34, 0.23),
  pencil: mk((b) => b.cyl(0.006, 0.006, 0.13, '#f3c64a', 0, 0, 0, { seg: 7 }).cyl(0.007, 0.007, 0.018, '#f2a0b5', 0, 0.13, 0, { seg: 7 })),
  dripper: mk((b) => b.cyl(0.062, 0.07, 0.1, '#dcecef', 0, 0, 0, { seg: 18 }).cyl(0.06, 0.068, 0.05, '#8a5a3f', 0, 0.006, 0, { seg: 18 }).cyl(0.03, 0.05, 0.02, '#fffaf0', 0, 0.1, 0).cyl(0.072, 0.026, 0.075, '#fffaf0', 0, 0.115, 0, { seg: 18 }).cyl(0.06, 0.06, 0.01, '#6a4232', 0, 0.182, 0, { seg: 18 }).ring(0.03, 0.008, '#8a5a3f', 0.085, 0.05, 0)),
  kettle: mk((b) => b.cyl(0.055, 0.075, 0.11, '#c9ced2', 0, -0.06, 0, { seg: 18 }).cyl(0.018, 0.052, 0.025, '#c9ced2', 0, 0.05, 0).ball(0.014, INK, 0, 0.083, 0, { seg: 8 }).tube([[0.06, -0.03, 0], [0.12, 0.0, 0], [0.13, 0.06, 0], [0.175, 0.075, 0]], 0.009, '#c9ced2').tube([[-0.05, 0.04, 0], [-0.11, 0.045, 0], [-0.115, -0.03, 0], [-0.07, -0.05, 0]], 0.011, '#4a4b55')),
  tea: mk((b) => { for (const x of [-0.06, 0.09]) b.cyl(0.036, 0.026, 0.05, '#fffaf0', x, 0.012, 0, { seg: 16 }).cyl(0.033, 0.033, 0.006, '#c98a3a', x, 0.055, 0, { seg: 16 }).cyl(0.055, 0.045, 0.01, '#8fcbb0', x, 0, 0, { seg: 16 }); }),
  teapot: mk((b) => b.ball(0.068, '#8fcbb0', 0, 0, 0, { scale: [1, 0.85, 1] }).cyl(0.03, 0.04, 0.015, '#7fb8a0', 0, 0.05, 0).ball(0.012, '#fffaf0', 0, 0.075, 0, { seg: 8 }).cyl(0.009, 0.017, 0.09, '#8fcbb0', 0.09, -0.02, 0, { rz: -0.9 }).ring(0.036, 0.008, '#c98f58', -0.085, 0.0, 0)),
  stream: () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 1, 6), glowMat('#cdeaf5')); return m; },
  laptop: () => { const g = new THREE.Group(); g.add(B().box(0.32, 0.016, 0.21, '#cfd4d8', 0, 0, 0, { r: 0.006 }).box(0.27, 0.004, 0.1, '#8d949c', 0, 0.015, 0.03, { r: 0 }).box(0.32, 0.21, 0.012, '#cfd4d8', 0, 0.012, -0.125, { rx: -0.3, r: 0.005 }).build({ cast: false })); const p = panel(0.3, 0.185, tx.code, 0, 0.022, -0.117, { glow: true, rx: -0.3 }); g.add(p); g.rotation.order = 'YXZ'; return g; },
  phone: () => { const g = new THREE.Group(); g.add(B().box(0.072, 0.14, 0.012, '#4a4b55', 0, -0.07, 0, { r: 0.005 }).build({ cast: false }), panel(0.062, 0.125, tx.videoSide, 0, -0.0625, 0.0068, { glow: true })); return g; },
  cookies: mk((b) => { b.box(0.34, 0.014, 0.24, '#8d949c', 0, 0, 0, { r: 0.006 }); for (let i = 0; i < 12; i++) b.cyl(0.03, 0.03, 0.013, i % 2 ? '#d9a05a' : '#e6b878', -0.12 + (i % 4) * 0.08, 0.014, -0.075 + Math.floor(i / 4) * 0.075, { seg: 12 }).ball(0.007, '#6a4232', -0.115 + (i % 4) * 0.08, 0.028, -0.07 + Math.floor(i / 4) * 0.075, { seg: 6 }); }),
  bowl: mk((b) => b.add(new THREE.SphereGeometry(0.12, 22, 8, 0, PI * 2, PI * 0.5, PI * 0.38), '#f3a8b5', 0, 0.115, 0).ring(0.12, 0.008, '#fffaf0', 0, 0.115, 0, { rx: PI / 2 }).cyl(0.1, 0.1, 0.012, '#fbe2a8', 0, 0.075, 0, { seg: 20 })),
  whisk: mk((b) => b.cyl(0.009, 0.009, 0.12, '#8a5a3f', 0, 0, 0).ball(0.032, '#c9ced2', 0, -0.06, 0, { scale: [1, 1.7, 1], seg: 10 })),
};
Object.assign(PROPS, {
  veg: mk((b) => b.box(0.32, 0.018, 0.2, '#c98f58', 0, 0, 0).cyl(0.012, 0.022, 0.15, '#f08a3a', 0.05, 0.04, 0.02, { rz: 1.5, seg: 10 }).cyl(0.012, 0.022, 0.14, '#f08a3a', 0.04, 0.04, -0.04, { rz: 1.6, seg: 10 }).ball(0.045, '#8cc760', 0.2, 0.05, -0.02, { scale: [1, 0.9, 1] }).ball(0.04, '#6fb35a', 0.23, 0.045, 0.04)),
  basket: mk((b) => { b.cyl(0.15, 0.12, 0.1, '#d9a566', 0, 0, 0, { seg: 18 }).ring(0.15, 0.01, '#b98548', 0, 0.1, 0, { rx: PI / 2 }).box(0.14, 0.05, 0.1, '#e58f86', -0.04, 0.09, 0.03, { r: 0.02, ry: 0.4 }).box(0.13, 0.012, 0.09, '#fff4ee', -0.04, 0.138, 0.03, { r: 0.004, ry: 0.4 }).ball(0.055, '#8cc760', 0.07, 0.13, -0.03, { scale: [1, 0.9, 1] }).ball(0.04, '#e8685a', -0.05, 0.13, -0.07).cyl(0.01, 0.018, 0.16, '#f08a3a', 0.06, 0.1, 0.05, { rz: 1.1, seg: 8 }); for (let i = 0; i < 4; i++) b.ball(0.02, '#5fa56b', 0.09 + (i % 2) * 0.03, 0.16 + (i >> 1) * 0.02, -0.03 + (i % 3) * 0.015, { seg: 7 }); }),
  meat: mk((b) => b.cyl(0.1, 0.08, 0.014, '#ffffff', 0, 0, 0, { seg: 20 }).box(0.12, 0.035, 0.09, '#e58f86', 0, 0.014, 0, { r: 0.014 }).box(0.1, 0.006, 0.02, '#fbe3dc', 0, 0.047, 0.015, { r: 0 }).box(0.1, 0.006, 0.012, '#fbe3dc', 0, 0.047, -0.02, { r: 0 }).box(0.03, 0.012, 0.03, '#dff1f7', 0.04, 0.045, 0.03, { r: 0.004 })),
  plate: mk((b) => b.cyl(0.085, 0.06, 0.014, '#ffffff', 0, 0, 0, { seg: 20 }).ring(0.07, 0.004, '#8fcbe8', 0, 0.013, 0, { rx: PI / 2 })),
  sponge: mk((b) => b.box(0.07, 0.024, 0.045, '#f6cf4a', 0, 0, 0, { r: 0.008 }).box(0.07, 0.01, 0.045, '#5fae5a', 0, -0.009, 0, { r: 0.003 })),
  suds: () => { const g = new THREE.Group(), b = B(); for (let i = 0; i < 16; i++) b.ball(0.018 + (i % 4) * 0.007, '#ffffff', Math.cos(i * 2.4) * 0.03 * Math.sqrt(i), (i % 3) * 0.012, Math.sin(i * 2.4) * 0.022 * Math.sqrt(i), { seg: 8 }); g.add(b.build({ outline: false, cast: false })); return g; },
  coffee: mk((b) => b.cyl(0.036, 0.032, 0.08, '#8fcbb0', 0, 0, 0, { seg: 16 }).cyl(0.032, 0.032, 0.006, '#6a4232', 0, 0.076, 0, { seg: 16 }).ring(0.022, 0.006, '#8fcbb0', 0.042, 0.04, 0, { seg: 14 })),
  craft: mk((b) => { [['#f3a8c0', -0.12, 0.04, 0.3], ['#8fd0dc', -0.05, 0.08, -0.2], ['#f6dc4a', 0.02, 0.05, 0.1], ['#ffffff', 0.0, -0.03, 0]].forEach(([c, x, z, r], i) => b.box(0.14, 0.003, 0.11, c, x, i * 0.003, z, { r: 0, ry: r })); b.ball(0.036, '#e8776a', 0.18, 0.036, 0.05).ring(0.034, 0.004, '#c95a4e', 0.18, 0.036, 0.05, { rx: 0.6 }).ring(0.034, 0.004, '#f3a095', 0.18, 0.036, 0.05, { ry: 0.9 }).box(0.1, 0.022, 0.07, '#cdeaf5', -0.24, 0, 0.06, { r: 0.006 }).cyl(0.012, 0.014, 0.07, '#4d86cf', 0.13, 0, 0.12).cyl(0.004, 0.011, 0.025, '#f3b45f', 0.13, 0.07, 0.12); for (let i = 0; i < 8; i++) b.ball(0.0075, ['#e8436a', '#f6cf6b', '#55b5ab', '#9a86c4'][i % 4], -0.27 + (i % 4) * 0.02, 0.026, 0.045 + (i >> 2) * 0.03, { seg: 6 }); for (let i = 0; i < 5; i++) { const a = i * 1.257; b.ball(0.014, '#e8436a', 0.08 + Math.cos(a) * 0.016, 0.012, 0.0 + Math.sin(a) * 0.016, { scale: [1, 0.35, 1], seg: 8 }); } b.ball(0.009, '#f6cf6b', 0.08, 0.017, 0.0, { seg: 6 }); }),
  scissors: mk((b) => b.box(0.008, 0.006, 0.085, '#dfe5e8', 0.006, 0, 0.05, { ry: 0.12, r: 0 }).box(0.008, 0.006, 0.085, '#dfe5e8', -0.006, 0, 0.05, { ry: -0.12, r: 0 }).ring(0.016, 0.005, '#4d86cf', 0.018, 0.003, -0.01, { rx: PI / 2, seg: 12 }).ring(0.016, 0.005, '#4d86cf', -0.018, 0.003, -0.01, { rx: PI / 2, seg: 12 })),
  tablet: () => { const g = new THREE.Group(); g.add(B().box(0.25, 0.18, 0.012, '#e9dcc0', 0, 0, 0, { r: 0.006 }).box(0.16, 0.012, 0.08, '#d9c9a6', 0, 0, -0.045).build({ cast: false }), panel(0.225, 0.155, tx.video, 0, 0.0125, 0.0068, { glow: true })); g.rotation.order = 'YXZ'; return g; },
  notes: () => { const g = new THREE.Group(); ['#e8776a', '#5fa8a6', '#f3b45f', '#9a86c4'].forEach((c, i) => { const b = B(); b.ball(0.026, c, 0, 0, 0, { scale: [1.25, 0.85, 0.5], rz: 0.4, seg: 10 }).box(0.008, 0.11, 0.008, c, 0.028, 0.005, 0, { r: 0 }); i % 2 ? b.ball(0.026, c, 0.085, 0.012, 0, { scale: [1.25, 0.85, 0.5], rz: 0.4, seg: 10 }).box(0.008, 0.11, 0.008, c, 0.113, 0.017, 0, { r: 0 }).box(0.094, 0.02, 0.009, c, 0.07, 0.108, 0, { rz: 0.13, r: 0 }) : b.box(0.04, 0.014, 0.008, c, 0.046, 0.095, 0, { rz: -0.7, r: 0 }); g.add(b.build({ outline: false, cast: false })); }); return g; },
  hamper: mk((b) => { b.cyl(0.19, 0.15, 0.2, '#f3e3a6', 0, 0, 0, { seg: 18 }).ring(0.19, 0.012, '#e2cd80', 0, 0.2, 0, { rx: PI / 2 }); for (let i = 0; i < 9; i++) b.box(0.012, 0.13, 0.006, '#d9c47a', Math.cos(i * 0.698) * 0.175, 0.03, Math.sin(i * 0.698) * 0.175, { ry: -i * 0.698 + PI / 2, r: 0 }); [['#4d86cf', -0.07, 0.03], ['#d9443f', 0.06, 0.04], ['#ffffff', 0.0, -0.07], ['#8ec255', 0.08, -0.05], ['#f3a8c0', -0.06, -0.05]].forEach(([c, x, z], i) => b.ball(0.085, c, x, 0.21 + (i % 2) * 0.02, z, { scale: [1, 0.6, 0.9], seg: 12 })); }),
  netbag: mk((b) => { b.box(0.27, 0.26, 0.11, '#f3f7fa', 0, 0, 0, { r: 0.05 }).box(0.25, 0.014, 0.115, '#5fa3d6', 0, 0.225, 0, { r: 0.004 }).box(0.02, 0.035, 0.012, '#d9443f', 0.1, 0.2, 0.058); for (let i = 0; i < 6; i++) b.box(0.003, 0.2, 0.003, '#c3d3de', -0.1 + i * 0.04, 0.02, 0.055, { r: 0 }).box(0.23, 0.003, 0.003, '#c3d3de', 0, 0.03 + i * 0.032, 0.055, { r: 0 }); b.box(0.09, 0.08, 0.004, '#8ec255', -0.05, 0.06, 0.053, { r: 0 }).box(0.08, 0.07, 0.004, '#f3a8c0', 0.05, 0.1, 0.053, { r: 0 }); }),
  sock: mk((b) => b.box(0.07, 0.1, 0.035, '#6f9fd1', 0, -0.04, 0, { r: 0.015 }).box(0.09, 0.05, 0.05, '#6f9fd1', 0.02, -0.07, 0.01, { r: 0.02 }).box(0.074, 0.02, 0.038, '#ffffff', 0, 0.045, 0, { r: 0.006 })),
  wet: mk((b) => { b.box(0.24, 0.36, 0.035, '#8fd0dc', 0, -0.38, 0, { r: 0.016 }); for (const x of [-1, 1]) b.box(0.09, 0.15, 0.033, '#7fc0cc', x * 0.15, -0.19, 0, { r: 0.015, rz: x * 0.5 }); b.box(0.09, 0.016, 0.037, '#ffffff', 0, -0.035, 0, { r: 0.004 }).box(0.3, 0.012, 0.014, '#7fa9d8', 0, -0.02, 0, { r: 0 }).tube([[0, -0.01, 0], [0.004, 0.03, 0], [0.02, 0.045, 0], [0.03, 0.03, 0]], 0.0035, '#7fa9d8', { seg: 8 }); }),
  cloth: mk((b) => { b.box(0.26, 0.018, 0.22, '#f2a7b8', 0, 0, 0, { r: 0.007 }); for (const x of [-1, 1]) b.box(0.1, 0.016, 0.1, '#ea96a9', x * 0.16, 0, 0.04, { ry: x * 0.5, r: 0.007 }); }),
  folded: mk((b) => ['#5b8fcb', '#f7efe0', '#8ec255', '#ee8a80', '#b195dc'].forEach((c, i) => b.box(0.22, 0.034, 0.18, c, (i % 2) * 0.008, i * 0.035, 0, { r: 0.014 }))),
  trash: mk((b) => b.ball(0.13, '#f3c6dc', 0, -0.2, 0, { scale: [1, 1.15, 0.9] }).cyl(0.022, 0.05, 0.08, '#f3c6dc', 0, -0.09, 0).ring(0.03, 0.007, '#e59ab8', 0, 0.0, 0, { seg: 12 })),
  shop: mk((b) => b.box(0.2, 0.22, 0.09, '#f3c64a', 0, -0.27, 0, { r: 0.006 }).box(0.13, 0.05, 0.004, '#fffdf4', 0, -0.19, 0.046, { r: 0 }).ring(0.04, 0.005, '#8a5a3f', 0, -0.05, 0, { arc: PI }).cyl(0.007, 0.007, 0.12, '#e8776a', -0.05, -0.1, 0, { rz: 0.15 }).cyl(0.007, 0.007, 0.13, '#4d86cf', 0.03, -0.1, 0, { rz: -0.1 })),
  dollBlue: () => dollBlue(0.78, { cast: false }),
});
// 會面向鏡頭的小字：打呼、咚
const word = (text, color, size = 0.2) => { const w = 60 + [...text].reduce((n, c) => n + (c < '~' ? 56 : 92), 0), m = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(w, 130, (g) => { g.font = '900 92px "PingFang TC","Noto Sans TC","Noto Sans CJK TC",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = '#fffaf0'; g.strokeText(text, w / 2, 68); g.fillStyle = color; g.fillText(text, w / 2, 68); }), transparent: true, depthWrite: false })); m.raycast = () => {}; m.userData.w = (size * w) / 130; m.userData.h = size; m.scale.set(m.userData.w, size, 1); return m; };
export const HEART = 'M64 108 C20 76 12 52 20 36 C30 16 54 18 64 38 C74 18 98 16 108 36 C116 52 108 76 64 108 Z'; // 愛心的形狀，畫在 128×128 裡
// 說話的框：句子長，框就跟著變寬
const balloon = (icon) => { const wide = icon.length > 2 ? Math.max(420, icon.length * 72 + 84) : 200, m = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(wide, 170, (g, w) => {
  g.lineWidth = 9; g.strokeStyle = INK; g.fillStyle = '#fffaf0'; g.lineJoin = 'round'; g.beginPath(); g.roundRect(10, 10, w - 20, 110, 50); g.fill(); g.stroke(); g.beginPath(); g.moveTo(44, 116); g.lineTo(34, 156); g.lineTo(84, 118); g.closePath(); g.fill(); g.beginPath(); g.moveTo(44, 119); g.lineTo(34, 156); g.lineTo(84, 121); g.stroke();
  g.fillStyle = icon === '♪' ? '#e8776a' : icon === '！' ? '#e08a2c' : icon === '？' ? '#4d86cf' : INK;
  if (icon === '♥') { g.fillStyle = '#e8594c'; g.translate(w / 2 - 44, 24); g.scale(0.69, 0.69); g.fill(new Path2D(HEART)); } else if (icon === '…') for (const x of [-42, 0, 42]) { g.beginPath(); g.arc(w / 2 + x, 66, 12, 0, 7); g.fill(); } else { g.font = `900 ${icon.length > 2 ? 72 : 84}px "PingFang TC","Noto Sans TC","Noto Sans CJK TC",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(icon, w / 2, 70); }
}), transparent: true, depthWrite: false })); m.raycast = () => {}; m.userData.h = 0.2; m.userData.w = (wide * 0.2) / 170; return m; };
const grow = (m, k) => m.scale.set(m.userData.w * k + 0.001, m.userData.h * k + 0.001, 1);
Object.assign(PROPS, {
  snore: () => { const g = new THREE.Group(); g.add(word('呼', '#5a6bb0', 0.2), word('～', '#5a6bb0', 0.2), word('呼', '#7a8acb', 0.15)); const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), new THREE.MeshBasicMaterial({ color: '#cfeaf7', transparent: true, opacity: 0.72, depthWrite: false })); g.add(m); return g; },
  thump: () => word('咚！', '#d9443f', 0.26),
  pain: () => { const g = new THREE.Group(); for (const [x, r] of [[-0.07, 0.5], [0, 0], [0.07, -0.5]]) { const b = B(); b.box(0.014, 0.05, 0.012, '#e8453c', 0, 0.03, 0, { r: 0, rz: 0.5 }).box(0.014, 0.05, 0.012, '#e8453c', 0.004, 0.066, 0, { r: 0, rz: -0.5 }).box(0.014, 0.05, 0.012, '#e8453c', 0, 0.1, 0, { r: 0, rz: 0.5 }); const m = b.build({ outline: false, cast: false }); m.position.x = x; m.rotation.z = r; g.add(m); } return g; },
  journal: () => book('#8a5a3f', '#8a5a3f', null, 0.28, 0.2),
  dryer: mk((b) => b.cyl(0.034, 0.03, 0.15, '#f3a8b5', 0, -0.075, 0, { rz: -PI / 2, seg: 16 }).cyl(0.027, 0.034, 0.03, '#fffaf0', 0.09, -0.015, 0, { rz: -PI / 2, seg: 16 }).box(0.03, 0.12, 0.034, '#f3a8b5', -0.03, -0.14, 0, { r: 0.012, rz: 0.12 }).box(0.012, 0.03, 0.01, '#fffaf0', -0.018, -0.06, 0.018, { r: 0.003 })),
  wind: () => { const g = new THREE.Group(); for (let i = 0; i < 4; i++) g.add(new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 5).scale(2.6, 0.5, 0.5), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false }))); return g; },
  towel: mk((b) => { b.add(new THREE.TorusGeometry(0.115, 0.032, 8, 18, PI * 1.25), '#fffaf0', 0, 0.37, -0.005, { rx: PI / 2, rz: 0, scale: [1.1, 0.95, 1] }); for (const x of [-1, 1]) b.box(0.07, 0.2, 0.03, '#fffaf0', x * 0.1, 0.17, 0.112, { r: 0.012, rx: -0.08 }).box(0.071, 0.018, 0.031, '#f3a8b5', x * 0.1, 0.19, 0.113, { r: 0.004, rx: -0.08 }); }),
  poof: () => { const g = new THREE.Group(); for (let i = 0; i < 11; i++) g.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 9), glowMat(i % 3 ? '#fffdf6' : '#f3ead6'))); return g; },
  seed: mk((b) => b.ball(0.016, '#3b3b46', 0, 0, 0, { scale: [0.6, 1.2, 0.5], seg: 8 }).box(0.003, 0.028, 0.01, '#f4f1e8', 0, -0.014, 0.004, { r: 0 })),
  grocery: mk((b) => { b.box(0.27, 0.27, 0.13, '#efe2c2', 0, -0.33, 0, { r: 0.03 }).box(0.12, 0.08, 0.006, '#8cc79a', 0, -0.24, 0.066, { r: 0 }).ring(0.05, 0.007, '#c9a878', 0, -0.05, 0, { arc: PI }).box(0.05, 0.22, 0.05, '#e0b070', 0.07, -0.16, 0, { r: 0.02, rz: -0.15 }).ball(0.05, '#8cc760', -0.07, -0.05, 0.01, { scale: [1, 0.8, 0.9], seg: 9 }); for (let i = 0; i < 4; i++) b.box(0.012, 0.2, 0.012, i % 2 ? '#6fb35a' : '#8cc760', -0.01 + i * 0.012, -0.14, -0.03, { r: 0.004, rz: 0.1 - i * 0.08 }); b.ball(0.034, '#e8685a', 0.02, -0.065, 0.03, { seg: 8 }); }),
});
const WITH = { journal: ['pencil'],  bread: ['bite'], rice: ['sticks'], workbook: ['pencil'], dripper: ['stream'], tea: ['stream'], whisk: ['bowl'], plate: ['sponge'] };
const set = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); };
const sin = Math.sin, cos = Math.cos, up = (x) => Math.max(0, x);

// ---- 動作：r 角色、t 秒、c = { y 躺臥面高, top 檯面高, waterY } ----
const SIDE = new Set(['trash', 'shop', 'grocery']); // 單手提著走的東西
const POSES = {
  stand(r, t) { r.body(HIP * r.s + sin(t * 1.8) * 0.003); r.bothLegs(0, 0.02, 0.03); r.rest(); r.look3(0.02, sin(t * 0.5) * 0.25); },
  walk(r, t, c) { const g = c.carry && r.prop(c.carry), side = SIDE.has(c.carry); const a = c.stride; r.body((HIP - 0.012 + Math.abs(sin(a)) * 0.022) * r.s, 0, 0, 0.05, sin(a) * 0.09); r.leg('L', -sin(a) * 0.55 - 0.05, 0.12 + up(cos(a)) * 0.75); r.leg('R', sin(a) * 0.55 - 0.05, 0.12 + up(-cos(a)) * 0.75); r.rest(sin(a) * 0.17); r.look3(0); if (g) { const q = r.s, y = 0.84 * q + Math.abs(sin(a)) * 0.015; g.scale.setScalar(1); if (side) { r.hand('R', -0.21 * q, 0.76 * q, 0.03 + sin(a) * 0.05); set(g, -0.225 * q, 0.74 * q, 0.04 + sin(a) * 0.05); } else if (c.carry === 'dollBlue') { r.hand('L', 0.07, y + 0.13, 0.17, 0.9); r.hand('R', -0.07, y + 0.08, 0.18, 0.9); set(g, 0, y + 0.08, 0.1, PI / 2, 0, PI); g.scale.setScalar(0.85); r.look3(0.22); } else { r.hand('L', 0.15, y + 0.06, 0.24); r.hand('R', -0.15, y + 0.06, 0.24); set(g, 0, y, 0.28); } } },
  sleep(r, t, c) { const y = c.y; r.body(y + 0.1, 0.02, -PI / 2); r.bothLegs(0.02, 0.05, 0.06); r.hand('L', 0.24, y + 0.06, -0.02); r.hand('R', -0.24, y + 0.06, -0.02); r.look3(0.12, 0.25); const b = r.prop('blanket'); set(b, 0, y + 0.015, 0.25 * r.s); b.scale.x = c.slim ?? 1; b.scale.y = 1 + sin(t * 1.3 + r.phase) * (c.snore ? 0.16 : 0.06); if (c.snore) { r.body(y + 0.1 + sin(t * 1.3 + r.phase) * 0.008, 0.02, -PI / 2); r.look3(-0.06, 0.12); const g = r.prop('snore'), hz = -(NECK + 0.2) * r.s, br = (sin(t * 1.3 + r.phase) + 1) / 2; g.position.set(0, y + 0.3, hz); g.children.forEach((m, i) => { if (i === 3) { m.position.set(0.045, -0.0 + br * 0.04, 0.05); m.scale.setScalar(0.25 + br * 1.05); return; } const k = (t * 0.207 + r.phase + i * 0.14) % 1; m.position.set(0.1 + i * 0.13 + sin(k * 9) * 0.03, 0.12 + k * 0.62, 0); grow(m, Math.min(1, k * 4) * Math.min(1, (1 - k) * 3)); }); } const p = r.prop('dollBlue'); if (p !== NONE) { p.scale.setScalar(1); const q = sin(t * 1.3 + r.phase) * 0.006; set(p, 0.05, y + 0.2 + q, -0.1 * r.s, 0, 0.12, -0.12); r.hand('L', 0.15, y + 0.29, -0.06, 1.1); r.hand('R', -0.08, y + 0.31, -0.02, 1.1); r.look3(0.12, 0.35); } },
  brush(r, t) { const s = r.s, w = sin(t * 13) * 0.014; r.body(HIP * s); r.bothLegs(0, 0.02, 0.03); r.hand('L', 0.1, 0.98 * s, 0.24); r.hand('R', -0.125 + w, 1.33 * s, 0.235 * s + 0.03); r.look3(0.06, 0.08); set(r.prop('brush'), -0.05 + w, 1.36 * s, 0.2 * s + 0.045); },
  chop(r, t, c) { const k = Math.abs(sin(t * 6)), y = c.top; r.body(HIP * r.s, 0, 0, 0.12); r.bothLegs(0, 0.02, 0.04); set(r.prop('toast'), 0.02, y, 0.38); set(r.prop('veg'), -0.06, y, 0.38); r.hand('L', 0.13, y + 0.09, 0.3); r.hand('R', -0.09, y + 0.1 + k * 0.05, 0.27); set(r.prop('knife'), -0.075, y + 0.085 + k * 0.05, 0.31, 0.1); r.look3(0.42); },
  stir(r, t, c) { const y = c.top, a = t * 4.2, x = 0.15; r.body(HIP * r.s, 0, 0, 0.1); r.bothLegs(0, 0.02, 0.05); const w = r.prop('wok'); set(w, x, y, 0.44, 0, 0, 0); w.userData.steam?.children.forEach((m, i) => { const k = (t * 0.35 + i / 5) % 1; m.position.set(sin(i * 3 + t) * 0.05, 0.12 + k * 0.42, cos(i * 2) * 0.04); m.scale.setScalar(0.6 + k * 1.3); m.material.opacity = 0.55 * (1 - k); }); r.hand('L', x + 0.21, y + 0.12, 0.34); const hx = x - 0.13 + cos(a) * 0.045, hz = 0.33 + sin(a) * 0.04; r.hand('R', hx, y + 0.24, hz); set(r.prop('spatula'), hx + 0.02, y + 0.26, hz + 0.02, -0.35, 0, 0.35); r.look3(0.4, 0.2); },
  pour(r, t, c) { const y = c.top, a = t * 1.9, k = r.prop('kettle') !== NONE; r.body(HIP * r.s, 0, 0, 0.08); r.bothLegs(0, 0.02, 0.04); set(r.prop('dripper'), 0.06, y, 0.4); set(r.prop('tea'), 0.06, y, 0.4); r.hand('L', 0.19, y + 0.04, 0.3); const x = -0.13 + cos(a) * 0.02, z = 0.4 + sin(a) * 0.02, hy = y + (k ? 0.33 : 0.21); r.hand('R', x - 0.12, hy - 0.0, z - 0.04); set(r.prop('kettle'), x - 0.02, hy, z, 0, 0, -0.42); set(r.prop('teapot'), x + 0.0, hy, z, 0, 0, -0.55); const top = hy + (k ? -0.02 : -0.045), bot = y + (k ? 0.18 : 0.06), s = r.prop('stream'); set(s, x + (k ? 0.17 : 0.135), (top + bot) / 2, z); s.scale.y = Math.max(0.02, top - bot); r.look3(0.4, 0.05); },
  whisk(r, t, c) { const y = c.top, a = t * 8; r.body(HIP * r.s, 0, 0, 0.1); r.bothLegs(0, 0.02, 0.04); set(r.prop('bowl'), -0.02, y, 0.34); set(r.prop('cookies'), 0.34, y, 0.42, 0, 0.15); r.hand('L', 0.12, y + 0.12, 0.3); const x = -0.06 + cos(a) * 0.035, z = 0.32 + sin(a) * 0.035; r.hand('R', x - 0.03, y + 0.24, z - 0.04); set(r.prop('whisk'), x, y + 0.15, z, 0.15, 0, 0.18); r.look3(0.42); },
  eat(r, t, c) { const k = (sin(t * 1.9 + r.phase) + 1) / 2, m = 0.57 + (NECK + 0.1) * r.s, bread = r.prop('bread') !== NONE, gz = c?.gaze ?? 0; r.sit(0.57, 0.1, -1.42, 0.06, gz * 0.3); set(r.prop('coffee'), -0.17, 0.745, 0.44); if (bread) { set(r.prop('bread'), 0.02, 0.75, 0.42); const y = 0.86 + (m - 0.9) * k, z = 0.36 - k * 0.07; r.hand('R', -0.06, y, z - 0.03); r.hand('L', 0.14, 0.78, 0.33); set(r.prop('bite'), -0.02, y + 0.035, z + 0.01, -0.3); } else { r.hand('L', 0.09, m - 0.13, 0.27); set(r.prop('rice'), 0.045, m - 0.09, 0.3); const y = m - 0.05 + k * 0.03, z = 0.27 - k * 0.03; r.hand('R', -0.12, y, z); set(r.prop('sticks'), -0.075, y + 0.03, z + 0.01, 0, 0.9 - k * 0.5); } r.look3(gz ? 0.02 : 0.18 - k * 0.08, gz * 0.62); },
  read(r, t) { r.sit(0.57, 0.16); set(r.prop('bible'), 0, 0.752, 0.38); set(r.prop('novel'), 0, 0.752, 0.38); r.hand('L', 0.16, 0.785, 0.32); r.hand('R', -0.16 + up(sin(t * 0.7)) * 0.1, 0.785, 0.34); r.look3(0.5, sin(t * 0.9) * 0.08); },
  type(r, t) { r.body(HIP * r.s, 0, 0, 0.06); r.bothLegs(0, 0.02, 0.05); r.hand('L', 0.09, 1.025 + up(sin(t * 15)) * 0.014, 0.39); r.hand('R', -0.09, 1.025 + up(sin(t * 13 + 2)) * 0.014, 0.39); r.look3(0.04, sin(t * 0.55) > 0.3 ? 0.42 : -0.12); },
  watch(r, t) { const s = r.s; r.body(HIP * s + sin(t * 1.4) * 0.003, 0, 0, 0.0, 0.05); r.leg('L', 0, 0.02, 0.05); r.leg('R', -0.12, 0.2, 0.08); r.hand('L', -0.03, 1.03 * s, 0.17); r.hand('R', -0.05, 1.17 * s + 0.01, 0.17); r.look3(0.05, 0.05 + sin(t * 0.8) * 0.06); },
  draw(r, t, c) { const s = r.s, q = Math.min(1, Math.max(0, c.draw)), e = q * q * (3 - 2 * q), x = 0.05 + 0.3 * (c.opens ? e : 1 - e), y = 1.3 * s; r.body(HIP * s, 0, 0, 0.05); r.bothLegs(0, 0.02, 0.06); r.hand('L', x, y, 0.24); r.hand('R', -x, y, 0.24); r.look3(-0.05); },
  water(r, t, c) { const s = r.s, k = 0.5 + 0.5 * sin(t * 0.9), y = c.canY + 0.02, zz = 0.24 + c.reach; r.body(HIP * s, 0, 0, 0.07 + c.reach); r.bothLegs(0, 0.02, 0.04); r.hand('L', 0.17, 0.86 * s, 0.12); const x = sin(t * 0.45) * 0.09; r.hand('R', x - 0.02, y + 0.03, zz - 0.01); const tilt = 0.4 + k * 0.12; set(r.prop('can'), x, y - 0.02, zz, tilt); const tipY = y - 0.02 - sin(tilt) * 0.305, tipZ = zz + cos(tilt) * 0.305; r.prop('drops').children.forEach((d, i) => { const q = (t * 1.7 + i / 9) % 1; d.position.set(x + ((i % 3) - 1) * 0.014, tipY - q * q * Math.max(0.05, tipY - c.waterY - 0.06), tipZ + q * 0.05); }); r.look3(0.35, x); },
  laptop(r, t) { r.sit(0.56, 0.12); set(r.prop('laptop'), 0, 0.742, 0.4, 0, PI, 0); r.hand('L', 0.08, 0.79 + up(sin(t * 14)) * 0.012, 0.33); r.hand('R', -0.08, 0.79 + up(sin(t * 12 + 1)) * 0.012, 0.33); r.look3(0.28, sin(t * 0.5) * 0.06); },
  pray(r, t) { r.sit(0.57, 0.16 + sin(t * 0.8) * 0.012); set(r.prop('bible'), 0, 0.752, 0.42); r.hand('L', 0.012, 0.9, 0.24, 0.9); r.hand('R', -0.012, 0.9, 0.24, 0.9); r.look3(0.52); },
  craft(r, t) { const k = up(sin(t * 5)), x = -0.05 + sin(t * 0.8) * 0.04; r.sit(0.56, 0.2); set(r.prop('craft'), 0, 0.742, 0.38); r.hand('L', 0.09, 0.79, 0.34); r.hand('R', x - 0.02, 0.8 + k * 0.012, 0.31); const c = r.prop('scissors'); set(c, x, 0.782 + k * 0.012, 0.34, 0.05, 0.2); c.scale.set(1 + k * 0.7, 1, 1); r.look3(0.46, 0.04 + sin(t * 0.7) * 0.05); },
  tablet(r, t) { r.sit(0.56, 0.1); set(r.prop('tablet'), 0, 0.745, 0.42, -0.32, PI, 0); r.hand('L', 0.17, 0.775, 0.28); const k = up(sin(t * 2.1)); r.hand('R', -0.05 + sin(t * 0.6) * 0.05, 0.83, 0.3 + k * 0.035); r.look3(0.3); },
  piano(r, t) { r.sit(0.56, 0.06 + sin(t * 1.1) * 0.03, -1.42, 0.04); r.hand('L', 0.2 + sin(t * 0.9) * 0.09, 0.765 + up(sin(t * 7)) * 0.022, 0.31); r.hand('R', -0.18 + sin(t * 1.3 + 1) * 0.12, 0.765 + up(sin(t * 9 + 1)) * 0.022, 0.31); r.look3(0.2 + sin(t * 1.1) * 0.05, sin(t * 0.9) * 0.12); r.prop('notes').children.forEach((n, i) => { const k = (t * 0.28 + i / 4) % 1; n.position.set((i % 2 ? 0.28 : -0.3) + sin(t * 1.4 + i * 2) * 0.07, 1.15 + k * 0.62, 0.36 + (i % 3) * 0.06); n.rotation.y = PI; n.scale.setScalar(Math.min(1, k * 5, (1 - k) * 4) * 1.05 + 0.001); }); },
  fetch(r, t) { const k = (1 + sin(t * 1.15)) / 2, e = k * k * (3 - 2 * k), y = 1.2 - e * 0.52, s = r.s; r.body((HIP - e * 0.1) * s, -e * 0.08, 0, 0.12 + e * 0.5); r.bothLegs(-e * 0.42, e * 0.72, 0.05); r.hand('R', -0.08, y, 0.4 + (1 - Math.abs(2 * k - 1)) * -0.12); r.hand('L', 0.17, 0.88 - e * 0.18, 0.24); set(r.prop('basket'), 0.17, 0.83 - e * 0.18, 0.27); r.prop('basket').scale.setScalar(0.85); r.look3(0.1 + e * 0.25, -0.1); set(r.prop('grocery'), 0.36, 0.44, 0.1, 0, 0.3); r.prop('grocery').scale.setScalar(1); },
  thaw(r, t, c) { const k = Math.min(1, c.here / 2.2), e = k * k * (3 - 2 * k), m = r.prop('meat'), y = 1.0; r.body(HIP * r.s, 0, 0, 0.1 * (1 - Math.min(1, up(c.here - 2.4))) + 0.04); r.bothLegs(0, 0.02, 0.04); if (c.here < 2.5) { const z = 0.25 + e * 0.17; set(m, 0, y + 0.08 * (1 - e), z); m.scale.setScalar(1); r.hand('L', 0.1, y + 0.07 * (1 - e), z - 0.03); r.hand('R', -0.1, y + 0.07 * (1 - e), z - 0.03); } else { m.scale.setScalar(0.001); r.hand('L', 0.05, 0.98 * r.s, 0.18); r.hand('R', -0.05, 0.95 * r.s, 0.2); } r.look3(0.3, sin(t * 0.6) * 0.12); },
  dishes(r, t, c) { const a = t * 5, y = 0.97; r.body(HIP * r.s, 0, 0, 0.17); r.bothLegs(0, 0.02, 0.05); set(r.prop('suds'), 0, 0.855, 0.42); r.hand('L', 0.1, y, 0.35); set(r.prop('plate'), 0.02, y + 0.02, 0.38, -0.75, 0, 0.1); const x = 0.0 + cos(a) * 0.035, q = y + 0.055 + sin(a) * 0.03; r.hand('R', x - 0.04, q + 0.01, 0.32); set(r.prop('sponge'), x, q, 0.355, -0.75); r.look3(0.42, 0.05); },
  bagging(r, t) { const k = (1 + sin(t * 2.2)) / 2, s = r.s; r.body(0.11, 0, 0, 0.18 + k * 0.12); r.leg('L', -1.45, 2.25, 0.8); r.leg('R', -1.45, 2.25, 0.8); set(r.prop('hamper'), 0, 0.0, 0.47); r.prop('hamper').scale.setScalar(1); set(r.prop('netbag'), 0.12, 0.13, 0.22, 0, 0.3); r.prop('netbag').scale.setScalar(0.85); r.hand('L', 0.2, 0.33, 0.22); const x = -0.12 + (1 - k) * 0.18, y = 0.32 + sin(k * PI) * 0.12, z = 0.24 + k * 0.17; r.hand('R', x, y + 0.03, z); set(r.prop('sock'), x + 0.01, y, z + 0.02, 0, 0, 0.2); r.prop('sock').scale.setScalar(cos(t * 2.2) < 0 ? 1 : 0.001); r.look3(0.4, 0.05 - k * 0.1); },
  washer(r, t, c) { const k = Math.min(1, c.here / 2.4), e = k * k * (3 - 2 * k), b = r.prop('netbag'), s = r.s; r.body(HIP * s, 0, 0, 0.1 + e * 0.12); r.bothLegs(0, 0.02, 0.05); if (c.here < 2.6) { const y = 1.12 - e * 0.16, z = 0.26 + e * 0.17; set(b, 0, y - 0.12, z); b.scale.setScalar(1 - e * 0.25); r.hand('L', 0.13, y, z - 0.02); r.hand('R', -0.13, y, z - 0.02); } else { b.scale.setScalar(0.001); r.hand('L', 0.17, 0.95, 0.3); r.hand('R', -0.2 + sin(t * 0.8) * 0.03, 0.95 + up(sin(t * 3)) * 0.025, 0.36); } r.look3(0.4, -0.1); },
  hang(r, t, c) { const k = (1 + sin(t * 1.25)) / 2, e = k * k * (3 - 2 * k), s = r.s, y = (1.12 + e * 0.5) * s, z = 0.24 + e * 0.05, w = r.prop('wet'); r.body((HIP + e * 0.012) * s, 0, 0, 0.1 - e * 0.12); r.bothLegs(0, 0.02, 0.05); r.hand('L', 0.09, y, z, 0.8); r.hand('R', -0.09, y, z, 0.8); set(w, 0, y + 0.03, z + 0.04); w.scale.setScalar(0.92); r.look3(0.12 - e * 0.5); },
  fold(r, t) { const q = (t * 0.45) % 1, k = q < 0.5 ? q * 2 : (1 - q) * 2, e = k * k * (3 - 2 * k), c = r.prop('cloth'); r.sit(0.57, 0.18, -1.3, 0.08); set(r.prop('hamper'), -0.4, 0.475, -0.16); r.prop('hamper').scale.setScalar(0.95); set(r.prop('folded'), 0.38, 0.475, -0.1, 0, 0.15); const y = 0.72 + sin(k * PI) * 0.03; set(c, 0, y, 0.27, 0.15); c.scale.set(1 - e * 0.45, 1 + e * 1.2, 1 - e * 0.3); r.hand('L', 0.15 - e * 0.09, y + 0.045, 0.24); r.hand('R', -0.15 + e * 0.09, y + 0.045, 0.24); r.look3(0.46, sin(t * 0.5) * 0.15); },
  stow(r, t) { const k = (1 + sin(t * 1.3)) / 2, z = 0.26 + k * 0.14, f = r.prop('folded'); r.body(HIP * r.s, 0, 0, 0.06 + k * 0.08); r.bothLegs(0, 0.02, 0.04); set(f, 0, 0.92, z + 0.06); f.scale.setScalar(0.85); r.hand('L', 0.11, 0.93, z + 0.02); r.hand('R', -0.11, 0.93, z + 0.02); r.look3(0.35); },
  write(r, t) { r.sit(0.56, 0.22); set(r.prop('workbook'), 0, 0.742, 0.4); set(r.prop('journal'), 0, 0.752, 0.37); r.hand('L', 0.14, 0.775, 0.33); const x = -0.08 + sin(t * 1.1) * 0.05, z = 0.34 + sin(t * 9) * 0.006; r.hand('R', x, 0.785, z); set(r.prop('pencil'), x + 0.03, 0.765, z + 0.035, -0.45, 0, 0.3); r.look3(0.42, -0.08); },
  phone(r, t, c) { const s = r.s, q = c.seat ?? 0.56, y = q + 0.01 + 0.3 * s; r.sit(q, 0.1); set(r.prop('phone'), 0, y + 0.05, 0.25, -0.5, PI, 0); r.prop('phone').rotation.order = 'YXZ'; r.hand('L', 0.045, y, 0.22); r.hand('R', -0.05, y + 0.01 + up(sin(t * 3)) * 0.012, 0.22); r.look3(0.52, 0.02); },
  sitType(r, t) { r.sit(0.56, 0.16); r.hand('L', 0.05, 0.765 + up(sin(t * 12)) * 0.013, 0.35); r.hand('R', -0.13 + sin(t * 1.3) * 0.02, 0.76, 0.35); r.look3(0.02, sin(t * 0.6) > 0 ? 0.25 : -0.28); },
  prone(r, t, c) { const y = c.y, s = r.s; r.body(y + 0.1, -0.2, PI / 2, -0.42); r.leg('L', 0.03, 1.2 + 0.55 * sin(t * 1.7), 0.05); r.leg('R', 0.03, 1.2 - 0.55 * sin(t * 1.7), 0.05); set(r.prop('magazine'), 0, y + 0.012, 0.6 * s, 0); r.hand('L', 0.17, y + 0.05, 0.42 * s); r.hand('R', -0.15 + up(sin(t * 0.8)) * 0.08, y + 0.05, 0.46 * s); r.look3(-0.55, sin(t * 0.7) * 0.1); },
  stretch(r, t) { const k = (1 - cos(t * 0.9)) / 2, s = r.s; r.body(0.12, -0.32, 0, 0.15 + k * 0.85); r.bothLegs(-PI / 2 + 0.03, 0.02, 0.05); const z = 0.02 + k * 0.32; r.hand('L', 0.1, 0.24 + (1 - k) * 0.12, z * s); r.hand('R', -0.1, 0.24 + (1 - k) * 0.12, z * s); r.look3(0.15); },
  jog(r, t) { const a = t * PI * 3, s = r.s; r.body((HIP - 0.03 + Math.abs(cos(a)) * 0.035) * s, 0, 0, 0.09, sin(a) * 0.1); r.leg('L', -0.2 - up(sin(a)) * 0.42, 0.4 + up(sin(a)) * 0.75); r.leg('R', -0.2 - up(-sin(a)) * 0.42, 0.4 + up(-sin(a)) * 0.75); r.hand('L', 0.19, 1.0 * s, 0.2 - sin(a) * 0.12, 1); r.hand('R', -0.19, 1.0 * s, 0.2 + sin(a) * 0.12, 1); r.look3(-0.04); },
  pushup(r, t) { const s = r.s, k = (1 - cos(t * 2.6)) / 2, L = (SHO + HIP - 0.02) * s, sh = (0.17 + 0.25 * k) * s + 0.03, f = Math.asin((sh - 0.05) / L), toe = -0.62; r.body(0.05 + sin(f) * (HIP - 0.02) * s, toe + cos(f) * (HIP - 0.02) * s, PI / 2 - f); r.bothLegs(0, 0.03, 0.02); const z = toe + cos(0.3) * L; r.hand('L', 0.2, 0.055, z, 1.2); r.hand('R', -0.2, 0.055, z, 1.2); r.look3(-0.35); },
  // 小海的各種睡相。c.v：star 大字型、curl 縮成一團、butt 屁股翹高、edge 半個人掛在床邊、flop 趴著攤開
  messy(r, t, c) {
    const y = c.y, s = r.s, q = sin(t * 1.3 + r.phase) * 0.006; r.prop('blanket') !== NONE && set(r.prop('blanket'), 0, y + 0.015, 0.25 * s); const th = r.prop('thump'); if (th !== NONE) { th.position.set(0, y + 0.5 + Math.min(1, c.here) * 0.25, 0); grow(th, Math.min(1, c.here * 7) * up(Math.min(1, (1.5 - c.here) * 3))); }
    const p = r.prop('dollBlue');
    if (c.v === 'star') { r.body(y + 0.1 + q, 0, -PI / 2); r.leg('L', 0.02, 0.05, 0.42); r.leg('R', -0.5, 0.95, 0.5); r.hand('L', 0.5, y + 0.06, -0.5); r.hand('R', -0.36, y + 0.07, -0.82); r.look3(-0.05, -0.5, 0.25); }
    if (c.v === 'curl') { r.body(y + 0.15 + q, 0.05, -PI / 2, 0.45, 0, PI / 2); r.leg('L', -1.5, 1.9, 0.02); r.leg('R', -1.25, 1.75, 0.02); r.hand('L', 0.24, y + 0.13, -0.42 * s); r.hand('R', 0.24, y + 0.07, -0.36 * s); r.look3(0.35); if (p !== NONE) { p.scale.setScalar(0.9); set(p, 0.2, y + 0.1, -0.3 * s, 0, 0, -PI / 2); } }
    if (c.v === 'butt') { r.body(y + 0.35 + q * 1.5, 0.05, 1.92, 0.06); r.bothLegs(-2.05, 1.72, 0.12); r.hand('L', 0.34, y + 0.05, 0.62 * s); r.hand('R', -0.2, y + 0.05, 0.85 * s); r.look3(-0.1, 1.0); }
    if (c.v === 'edge') { r.body(y + 0.1 + q, 0, -PI / 2, 0, 0, 0.22, 0.25); r.leg('L', 0.28, 1.25, 0.72); r.leg('R', 0.02, 0.1, 0.12); r.hand('L', 0.66, y - 0.14, -0.42 * s, 0.2); r.hand('R', -0.02, y + 0.23, -0.18); r.look3(-0.12, 0.6, -0.2); }
    if (c.v === 'flop') { r.body(y + 0.1 + q, 0, PI / 2); r.leg('L', 0.02, 0.06, 0.4); r.leg('R', -0.35, 1.0, 0.55); r.hand('L', 0.45, y + 0.05, 0.62 * s); r.hand('R', -0.3, y + 0.05, 0.86 * s); r.look3(-0.12, 1.1); }
  },
  tumble(r, t, c) { r.body(c.y + 0.14, 0, -PI / 2, 0.25, 0, c.roll); r.bothLegs(-0.7, 1.1, 0.03); r.hand('L', 0.12, c.y + 0.2, -0.3); r.hand('R', -0.12, c.y + 0.2, -0.3); r.look3(0.2); },
  // 抽筋：弓箭步拉小腿、踮腳活動腳趾
  calf(r, t) { const s = r.s, k = (1 + sin(t * 1.7)) / 2; r.body((HIP - 0.125 - k * 0.012) * s, 0, 0, 0.26 + k * 0.08); r.leg('L', -0.78 - k * 0.05, 0.98 + k * 0.06, 0.05); r.leg('R', 0.47, 0.06, 0.05); r.hand('L', 0.13, 0.5 * s, 0.25 * s); r.hand('R', 0.03, 0.5 * s, 0.24 * s); r.look3(0.32, sin(t * 0.9) * 0.1); const p = r.prop('pain'); set(p, -0.08, 0.27 * s, -0.36 * s, 0, PI); p.scale.setScalar(0.8 + up(sin(t * 6)) * 0.45); },
  toes(r, t) { const s = r.s, k = up(sin(t * 1.5)), w = sin(t * 5); r.body((HIP + 0.02 * k) * s, 0, 0, 0.1); r.leg('L', 0, 0.02, 0.05); r.leg('R', -0.62 + w * 0.06, 0.62 + w * 0.12, 0.08); r.hand('L', 0.2, 0.84 * s, 0.03, 0.9); r.hand('R', -0.2, 0.84 * s, 0.03, 0.9); r.look3(0.42, -0.12); const p = r.prop('pain'); set(p, -0.09, 0.32 * s, 0.3 * s); p.scale.setScalar(0.8 + up(sin(t * 6)) * 0.45); },
  toilet(r, t) { const f = r.prop('phone'), y = 0.86; r.sit(0.57, 0.34, -1.45, 0.14); if (f !== NONE) { f.rotation.order = 'YXZ'; set(f, 0, y + 0.03, 0.37, -0.6, PI, 0); r.hand('L', 0.05, y - 0.02, 0.33); r.hand('R', -0.05, y - 0.01 + up(sin(t * 3)) * 0.01, 0.33); } else { r.hand('L', 0.03, 0.72, 0.36); r.hand('R', -0.03, 0.72, 0.36); } r.look3(0.3, sin(t * 0.5) * 0.08); },
  // 吹頭髮：c.seat 有值就是坐在床邊；有手機就邊吹邊滑
  dry(r, t, c) {
    const s = r.s, f = r.prop('phone'), top = (c.seat ?? HIP * s) + (NECK + 0.2) * s, dy = top + 0.03 + sin(t * 1.9) * 0.06, dz = 0.0 + sin(t * 1.2) * 0.08, dx = -0.34 * s; c.seat ? r.sit(c.seat, 0.06) : (r.body(HIP * s, 0, 0, 0.03), r.bothLegs(0, 0.02, 0.04));
    r.hand('R', dx - 0.0, dy - 0.09, dz + 0.02, 0.9); set(r.prop('dryer'), dx + 0.03, dy, dz); r.prop('wind').children.forEach((m, i) => { const k = (t * 1.9 + i / 4) % 1; m.position.set(dx + 0.14 + k * 0.12, dy + (i - 1.5) * 0.022 * (1 + k), dz + sin(i * 2.3) * 0.02); m.material.opacity = 0.85 * (1 - k); });
    if (f !== NONE) { f.rotation.order = 'YXZ'; const py = top - 0.33 * s; set(f, 0.07, py + 0.05, 0.26, -0.5, PI, 0); r.hand('L', 0.09, py, 0.24); r.look3(0.45, 0.1); } else { r.hand('L', 0.19 * s + sin(t * 9) * 0.015, top + 0.06 + cos(t * 7) * 0.02, 0.02, 0.9); r.look3(0.1, sin(t * 0.8) * 0.18, -0.12); }
  },
  // 躺著滑手機、躺著休息
  bedPhone(r, t, c) { const y = c.y, s = r.s; r.body(y + 0.1, 0.02, -PI / 2); r.leg('L', -0.72, 1.3, 0.08); r.leg('R', 0.02, 0.06, 0.08); const f = r.prop('phone'); set(f, 0, y + 0.49, -0.5 * s, 1.95); r.hand('L', 0.05, y + 0.46, -0.5 * s); r.hand('R', -0.05, y + 0.46 + up(sin(t * 3)) * 0.012, -0.5 * s); r.look3(0.3); },
  doze(r, t, c) { const y = c.y, s = r.s, q = sin(t * 1.3 + r.phase) * 0.006; r.body(y + 0.1 + q, 0.02, -PI / 2); r.leg('L', -0.35, 0.72, 0.16); r.leg('R', 0.02, 0.05, 0.1); r.hand('R', -0.12, y + 0.27, -0.74 * s, 0.9); r.hand('L', 0.1, y + 0.24, -0.16 * s, 1); r.look3(0.02, 0.35); },
  pet(r, t) { const s = r.s, k = (1 + sin(t * 1.1)) / 2, y = 1.0 + k * 0.32, x = sin(t * 0.7) * 0.13; r.body(HIP * s, 0, 0, 0.24 - k * 0.12); r.bothLegs(0, 0.02, 0.05); r.hand('R', x - 0.02, y, 0.37); set(r.prop('seed'), x - 0.02, y + 0.02, 0.41); r.hand('L', 0.14, 0.86 * s, 0.2); r.look3(0.32 - k * 0.22, -x); },
  // 換衣服：小雲朵遮住全身時換裝
  change(r, t, c) { const s = r.s, k = sin(t * 3.2) * 0.03, p = c.poof ?? 0; r.body(HIP * s, 0, 0, 0.1); r.bothLegs(0, 0.02, 0.05); r.hand('L', 0.11 + k, 0.98 * s, 0.2); r.hand('R', -0.11 + k, 1.03 * s, 0.2); r.look3(0.35); r.prop('poof').children.forEach((m, i) => { const a = i * 2.4 + t * 0.8, h = ((i + 0.5) / 11) * 1.55 * s; m.position.set(cos(a) * 0.19, h, sin(a) * 0.19); m.scale.setScalar(p * (0.95 + 0.2 * sin(t * 5 + i)) + 0.001); }); },
  pullup(r, t) { const s = r.s, k = Math.pow((1 - cos(t * 2.1)) / 2, 1.3), y = 2.1 - (SHO + UA + FA - 0.015) * s + k * 0.29 * s; r.body(y, -0.06 * k, 0, -0.06); r.bothLegs(-0.35, 1.25, 0.03); r.hand('L', 0.21, 2.095, 0, 0.9); r.hand('R', -0.21, 2.095, 0, 0.9); r.look3(-0.25 + k * 0.2); },
};

export function makePerson(id, h) {
  const r = new Rig(id, h); let act = null;
  return {
    root: r.root, head: r.head, h, setAct(a) { act = a; },
    // pose：姿勢名稱；ctx：高度與步伐；k：平滑係數（1 為立即到位）
    update(pose, t, ctx, k) {
      r.dress(!!ctx.work);
      const list = ctx.props ? [...ctx.props] : pose === 'walk' ? [ctx.pack && 'pack', ctx.carry, ctx.brella && (ctx.brella === 'open' ? 'brella' : 'brellaShut')].filter(Boolean) : pose === 'draw' ? [] : (act?.props ?? []).flatMap((p) => [p, ...(WITH[p] ?? [])]);
      if (id === 'dad' && list[0] === 'bread') list.push('coffee'); if (ctx.snore) list.push('snore');
      r.show(list); POSES[pose](r, t + r.phase, ctx); if (ctx.talk) r.chat(ctx.talk, t + r.phase, pose); r.settle(k); r.lace(...(ctx.shod ?? [])); r.speak(ctx.talk?.say || ctx.call, t, ctx.call ?? ctx.talk?.icon); r.setEyes(!ctx.shut && pose !== 'pray' && (t + r.phase * 3) % 4.3 > 0.13); r.blob.visible = ctx.floor;
    },
  };
}
export { POSES, PROPS, WITH, NECK, mk, book, word, grow, set, up };
