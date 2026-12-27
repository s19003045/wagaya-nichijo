// 卡通材質與積木工具：把很多圓角小零件併成一個 mesh，再套上描邊
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { H } from './plan.js';

export const INK = '#4b342b';
export const cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), H + 0.01);

let s = 20261225;
export const rnd = (a = 1, b) => {
  s = (s * 1664525 + 1013904223) % 4294967296;
  const r = s / 4294967296;
  return b === undefined ? r * a : a + r * (b - a);
};
export const pick = (arr) => arr[Math.floor(rnd(arr.length))];

// 屋裡有十盞燈，three 會替畫面上每一點把十盞都算完，照不到的再乘以 0。改成照不到就直接跳過，畫面看不出差別。
// 要在做出任何材質之前改。three 升級後若找不到這段文字，會照原本的方式算，只是比較慢，主控台會提醒
{
  const C = THREE.ShaderChunk, swap = (name, from, to) => { const at = C[name].search(from); if (at < 0) return console.warn(`kit.js：three 的 ${name} 改過了，夜燈沒有加速`); C[name] = C[name].slice(0, at) + C[name].slice(at).replace(from, to); };
  swap('lights_pars_begin', /vec3 lVector = pointLight\.position - geometryPosition;/, `vec3 lVector = pointLight.position - geometryPosition;
    light.direction = vec3( 0.0, 1.0, 0.0 ); light.color = vec3( 0.0 ); light.visible = false;
    if ( pointLight.color == vec3( 0.0 ) || ( pointLight.distance > 0.0 && dot( lVector, lVector ) >= pointLight.distance * pointLight.distance ) ) return;`);
  swap('lights_fragment_begin', /RE_Direct\( directLight,/, 'if ( directLight.visible ) RE_Direct( directLight,'); // 第一個出現的是點光源那一段
}

const ramp = new THREE.DataTexture(new Uint8Array([120, 120, 205, 255]), 4, 1, THREE.RedFormat);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
ramp.needsUpdate = true;

const clipOpts = { clippingPlanes: [cut], clipShadows: true };
const toon = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
const toonCut = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp, ...clipOpts });

const outlineMat = (extra) => new THREE.ShaderMaterial({
  side: THREE.BackSide,
  uniforms: { ink: { value: new THREE.Color(INK) }, k: { value: 0.0021 }, maxT: { value: 0.0095 } },
  vertexShader: `
    uniform float k; uniform float maxT;
    #include <clipping_planes_pars_vertex>
    void main() {
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vec3 n = normalize(normalMatrix * normal);
      mvPosition.xyz += n * min(-mvPosition.z * k, maxT);
      gl_Position = projectionMatrix * mvPosition;
      #include <clipping_planes_vertex>
    }`,
  fragmentShader: `
    uniform vec3 ink;
    #include <clipping_planes_pars_fragment>
    void main() {
      #include <clipping_planes_fragment>
      gl_FragColor = vec4(ink, 1.0);
      #include <colorspace_fragment>
    }`,
  ...extra,
});
const ink = outlineMat({});
const inkCut = outlineMat({ clipping: true, clippingPlanes: [cut] });
export const outlineMats = [ink, inkCut];

export const texMat = (map, { cut: c = false, side = THREE.FrontSide, transparent = false } = {}) =>
  new THREE.MeshToonMaterial({ map, gradientMap: ramp, side, transparent, alphaTest: transparent ? 0.35 : 0, ...(c ? clipOpts : {}) });
export const glowMat = (color, { cut: c = false, map = null } = {}) =>
  new THREE.MeshBasicMaterial({ color, map, ...(c ? { clippingPlanes: [cut] } : {}) });
export const glassMat = (color, opacity, c = true) =>
  new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, ...(c ? { clippingPlanes: [cut] } : {}) });

const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
const col = new THREE.Color();

// 座標慣例：x、z 為中心，y 為底部；物件正面朝 +z
export class Builder {
  constructor() { this.parts = []; }
  add(geo, color, x, y, z, { rx = 0, ry = 0, rz = 0, scale } = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal') g.deleteAttribute(name);
    m4.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), scale ? new THREE.Vector3(...scale) : one);
    g.applyMatrix4(m4);
    col.set(color);
    const n = g.attributes.position.count, c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    this.parts.push(g);
    return this;
  }
  box(w, h, d, color, x = 0, y = 0, z = 0, o = {}) {
    const r = o.r === undefined && Math.max(w, h, d) < 0.07 ? 0 : Math.min(o.r ?? 0.018, Math.min(w, h, d) * 0.49);
    const g = r < 0.004 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, o.seg ?? (r > 0.03 ? 3 : 1), r);
    return this.add(g, color, x, y + h / 2, z, o);
  }
  cyl(rt, rb, h, color, x = 0, y = 0, z = 0, o = {}) {
    return this.add(new THREE.CylinderGeometry(rt, rb, h, o.seg ?? 14, 1, o.open ?? false), color, x, y + h / 2, z, o);
  }
  ball(r, color, x = 0, y = 0, z = 0, o = {}) {
    return this.add(new THREE.SphereGeometry(r, o.seg ?? 14, Math.ceil((o.seg ?? 14) * 0.7)), color, x, y, z, o);
  }
  ring(R, r, color, x = 0, y = 0, z = 0, o = {}) {
    return this.add(new THREE.TorusGeometry(R, r, 7, o.seg ?? 22, o.arc ?? Math.PI * 2), color, x, y, z, o);
  }
  tube(points, r, color, o = {}) {
    const c = new THREE.CatmullRomCurve3(points.map((a) => new THREE.Vector3(...a)));
    return this.add(new THREE.TubeGeometry(c, o.seg ?? 20, r, 6), color, 0, 0, 0);
  }
  extrude(shape, depth, color, x = 0, y = 0, z = 0, o = {}) {
    return this.add(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 18 }), color, x, y, z, o);
  }
  // 沿 x 方向排一列書，正面朝 +z
  books(x0, x1, y, z, maxH, depth = 0.17, palette = BOOKS) {
    let x = x0;
    while (x < x1 - 0.015) {
      const w = Math.min(rnd(0.018, 0.042), x1 - x), h = maxH * rnd(0.68, 0.97), lean = rnd() < 0.07 ? rnd(0.05, 0.14) : 0;
      this.box(w * 0.93, h, depth * rnd(0.85, 1), pick(palette), x + w / 2, y, z, { r: 0, rz: lean });
      x += w + lean * 0.12;
    }
    return this;
  }
  build({ cut: c = false, outline = true, cast = true, receive = true } = {}) {
    const g = mergeGeometries(this.parts, false);
    this.parts.forEach((x) => x.dispose());
    const mesh = new THREE.Mesh(g, c ? toonCut : toon);
    mesh.userData.bake = `${c ? 1 : 0}${outline ? 1 : 0}${cast ? 1 : 0}${receive ? 1 : 0}`;
    mesh.castShadow = cast; mesh.receiveShadow = receive;
    if (outline) {
      const o = new THREE.Mesh(g, c ? inkCut : ink);
      o.raycast = () => {};
      mesh.add(o);
    }
    return mesh;
  }
}

export const BOOKS = ['#e8776a', '#f0a35e', '#f6cf6b', '#8fbf7f', '#5fa8a6', '#6f9fd1', '#9a86c4', '#e59ab0', '#f7efe0', '#d9c7a8', '#b9705a', '#4f7a8c'];

export function canvasTex(w, h, draw, { repeat, mirror } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = mirror ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

// 貼圖平面（正面朝 +z，y 為底部）
export function panel(w, h, map, x, y, z, o = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.glow ? glowMat('#ffffff', { map, cut: o.cut }) : texMat(map, { cut: o.cut, transparent: o.transparent, side: o.side }));
  m.position.set(x, y + h / 2, z);
  if (o.rx) m.rotation.x = o.rx;
  if (o.ry) m.rotation.y = o.ry;
  m.receiveShadow = !o.glow;
  return m;
}

// 有波浪摺的窗簾
export function curtain(w, h, map, { folds = 7, depth = 0.035, cut: c = true } = {}) {
  const g = new THREE.PlaneGeometry(w, h, folds * 8, 1), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const u = a.getX(i) / w + 0.5, flare = a.getY(i) < 0 ? 1.25 : 0.8;
    a.setZ(i, Math.sin(u * folds * Math.PI * 2) * depth * flare);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, texMat(map, { cut: c, side: THREE.DoubleSide }));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// 把不會動的零件依位置與材質併成大塊，減少繪製次數；keep 內的物件（門、鋼琴、風扇…）保持獨立
export function bake(scene, keep, cell = 3.6) {
  scene.updateMatrixWorld(true);
  const skip = new Set(); keep.forEach((o) => o?.traverse((c) => skip.add(c)));
  const bins = new Map(), gone = [];
  scene.traverse((m) => {
    if (!m.userData.bake || skip.has(m)) return;
    const g = m.geometry.clone().applyMatrix4(m.matrixWorld); g.computeBoundingBox();
    const c = g.boundingBox.getCenter(new THREE.Vector3()), k = `${m.userData.bake}|${Math.floor(c.x / cell)}|${Math.floor(c.z / cell)}`;
    (bins.get(k) ?? bins.set(k, []).get(k)).push(g); gone.push(m);
  });
  gone.forEach((m) => { m.parent.remove(m); m.geometry.dispose(); });
  for (const [k, list] of bins) {
    const [c, o, cast, receive] = k; const g = mergeGeometries(list, false); list.forEach((x) => x.dispose());
    const mesh = new THREE.Mesh(g, c === '1' ? toonCut : toon); mesh.castShadow = cast === '1'; mesh.receiveShadow = receive === '1'; scene.add(mesh);
    if (o === '1') scene.add(new THREE.Mesh(g, c === '1' ? inkCut : ink));
  }
}

// 積木拼起來時，每個三角形各帶三個頂點，大部分是重複的。把一模一樣的併成一個，顯示晶片要算的頂點少八成，畫面一點都不變。
// 要等全部蓋好才能做：bake() 和倉鼠籠的鏡射都假設頂點沒有共用
export function weld(scene) {
  const seen = new Set();
  scene.traverse((m) => {
    const g = m.geometry; if (!m.isMesh || g.index || seen.has(g)) return; seen.add(g);
    const list = Object.entries(g.attributes), n = g.attributes.position.count; if (list.some(([, a]) => !(a.array instanceof Float32Array) || a.isInterleavedBufferAttribute) || Object.keys(g.morphAttributes).length) return;
    const parts = list.map(([, a]) => [new Uint32Array(a.array.buffer, a.array.byteOffset, a.array.length), a.itemSize]), index = new Uint32Array(n), first = new Uint32Array(n);
    let size = 16; while (size < n * 2) size *= 2; const table = new Int32Array(size).fill(-1); let count = 0;
    const same = (a, b) => { for (const [v, k] of parts) for (let j = 0; j < k; j++) if (v[a * k + j] !== v[b * k + j]) return false; return true; };
    for (let i = 0; i < n; i++) {
      let h = 0; for (const [v, k] of parts) for (let j = 0; j < k; j++) { h = Math.imul(h ^ v[i * k + j], 0x9e3779b1); h ^= h >>> 15; }
      let at = h & (size - 1); while (table[at] >= 0 && !same(first[table[at]], i)) at = (at + 1) & (size - 1);
      if (table[at] < 0) { first[count] = i; table[at] = count++; } index[i] = table[at];
    }
    for (const [name, a] of list) { const k = a.itemSize, out = new Float32Array(count * k); for (let i = 0; i < count; i++) for (let j = 0; j < k; j++) out[i * k + j] = a.array[first[i] * k + j]; g.setAttribute(name, new THREE.BufferAttribute(out, k, a.normalized)); }
    g.setIndex(new THREE.BufferAttribute(count < 65536 ? new Uint16Array(index) : index, 1));
  });
}

// 兩端吊起、中間垂墜的布
export function swagCloth(w, h, map) {
  const g = new THREE.PlaneGeometry(w, h, 28, 12), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const u = a.getX(i) / w + 0.5, v = 0.5 - a.getY(i) / h, belly = Math.sin(u * Math.PI);
    a.setY(i, h / 2 - v * h * (0.42 + 0.58 * belly) - belly * 0.1 * (1 - v) - u * 0.1);
    a.setZ(i, Math.sin(v * 13 + belly * 2.2) * 0.022 * (0.4 + belly) + belly * 0.07);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, texMat(map, { side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; return m;
}
