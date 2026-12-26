// 依時刻決定天空、陽光與室內燈
import * as THREE from 'three';
import * as tx from './textures.js';
import { ROOM_OF } from './activities.js';

const LOOKS = {
  day: { sky: tx.sky([[0, '#7cc6ec'], [0.45, '#bfe6f2'], [0.6, '#fdf3dc'], [1, '#f7e3c4']]), h1: '#fff7ea', h2: '#ecd2ac', hi: 2.15, s: '#fff0d2', si: 1.65, lamp: 0, cloud: '#ffffff', ceil: '#fdf6e8', spark: '#ffe9a8' },
  dusk: { sky: tx.sky([[0, '#7f8ed0'], [0.38, '#f2a9a0'], [0.52, '#ffcf8f'], [1, '#e8a58a']]), h1: '#ffdcc0', h2: '#c99a92', hi: 1.5, s: '#ffa868', si: 1.6, lamp: 0.5, cloud: '#ffd9c4', ceil: '#f3d3b4', spark: '#fff0b8' },
  night: { sky: tx.sky([[0, '#1d2450'], [0.5, '#3d4a86'], [1, '#5a5f9a']]), h1: '#9aa8ea', h2: '#6a5f92', hi: 1.05, s: '#a9baff', si: 0.6, lamp: 1, cloud: '#6d79b4', ceil: '#a08d8c', spark: '#fff3c4' },
};
const KEYS = [[0, 'night'], [290, 'night'], [345, 'dusk'], [405, 'day'], [1000, 'day'], [1070, 'dusk'], [1130, 'night'], [1440, 'night']];

export function makeDaylight(scene, reg) {
  const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(), a = new THREE.Color(), b = new THREE.Color();
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.025; sun.shadow.bias = -0.0004; sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 }); sun.target.position.set(-0.6, 0, 1.6); scene.add(hemi, sun, sun.target);
  const bulbs = new THREE.Group(), levels = reg.lamps.map(() => 0); for (const l of reg.lamps) { const p = new THREE.PointLight('#ffcf8f', 0, l.d, 1.6); p.position.set(l.x, l.y, l.z); l.room = ROOM_OF(l.x, l.z); bulbs.add(p); } scene.add(bulbs);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { A: { value: null }, B: { value: null }, k: { value: 0 }, g: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D A; uniform sampler2D B; uniform float k, g; varying vec2 u; void main(){ vec3 c = mix(texture2D(A, u).rgb, texture2D(B, u).rgb, k); float l = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(c, vec3(0.86, 0.95, 1.04) * l * 0.62, g * 0.86); gl_FragColor = vec4(c, 1.0);\n#include <colorspace_fragment>\n}' })); dome.renderOrder = -1; scene.add(dome);
  const mix = (c, p, q, k) => c.copy(a.set(p).lerp(b.set(q), k)), want = new THREE.Vector3(), GLOOM = new THREE.Color('#cdd8e2'); let shown = '';

  // occupied：有醒著的人在的房間與燈要多亮（半夜起來只開小燈）；回傳 true 代表影子要重算
  return function update(min, occupied, dt, snap) {
    let i = KEYS.findIndex(([t]) => t > min); if (i < 1) i = KEYS.length - 1; const [t0, n0] = KEYS[i - 1], [t1, n1] = KEYS[i], k = (min - t0) / (t1 - t0), p = LOOKS[n0], q = LOOKS[n1], L = (x, y) => x + (y - x) * k, grey = reg.sky?.grey ?? 0, key = `${min}/${grey.toFixed(3)}`;
    if (shown !== key) {
      const u = dome.material.uniforms; u.A.value = p.sky; u.B.value = q.sky; u.k.value = k; u.g.value = grey;
      mix(hemi.color, p.h1, q.h1, k); mix(hemi.groundColor, p.h2, q.h2, k); hemi.color.lerp(GLOOM, grey * 0.55); hemi.intensity = L(p.hi, q.hi) * (1 - grey * 0.24); mix(sun.color, p.s, q.s, k);
      const swap = (n0 === 'night') !== (n1 === 'night') ? Math.abs(2 * k - 1) : 1; sun.intensity = L(p.si, q.si) * swap * (1 - grey * 0.8);
      mix(reg.clouds.material.color, p.cloud, q.cloud, k).multiplyScalar(1 - grey * 0.42); reg.ceilMats.forEach((m) => mix(m.color, p.ceil, q.ceil, k)); reg.twinkles.forEach((g) => mix(g.material.color, p.spark, q.spark, k)); shown = key;
    }
    const base = L(p.lamp, q.lamp), lamp = base + (1 - base) * 0.5 * Math.min(1, Math.max(0, (grey - 0.72) / 0.24)); // 下雨天屋裡會開燈
    bulbs.visible = lamp > 0.02;
    bulbs.children.forEach((l, j) => { const on = occupied.get(reg.lamps[j].room) ?? 0; levels[j] += (on - levels[j]) * (snap ? 1 : Math.min(1, dt * 4)); l.intensity = reg.lamps[j].i * lamp * levels[j]; });
    // 太陽由東向西；夜裡換成固定的月光
    const isNight = min < 317 || min > 1100, th = ((min - 360) / 720) * Math.PI; isNight ? want.set(-6, 12, 7) : want.set(9 * Math.cos(th), 6.5 + 7 * Math.max(0, Math.sin(th)), 9); want.add(sun.target.position);
    if (sun.position.distanceTo(want) > 0.22) { sun.position.copy(want); return true; } return false;
  };
}
