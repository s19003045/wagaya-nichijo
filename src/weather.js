// 天氣的樣子：天色、雨、風，還有現在是不是該撐傘、是不是放颱風假。預報本身在 forecast.js
import * as THREE from 'three';
import { thisWeek, typhoon, skyAt } from './forecast.js';
import { setPlan, STORM_DAY } from './schedule.js';
import { G, CORE, coast, brink, ground, indoors, inPond } from './grounds.js';
import { X, Z } from './plan.js';

export const SKY = { auto: '自然變化', sun: '晴天', cloud: '陰天', rain: '下雨', typhoon: '颱風假' };
const LOOK = { sun: [0, 0, 0], cloud: [0.72, 0, 0.12], rain: [0.95, 1, 0.2], typhoon: [1, 1.25, 1] }; // 陰沉、雨量、風

export function makeWeather(scene, reg, clock) {
  clock.week = thisWeek();
  const w = { forced: 'auto', kind: 'sun', grey: 0, rain: 0, wind: 0, get wet() { return w.kind === 'rain' || w.kind === 'typhoon'; }, storm: (day) => (w.forced === 'auto' ? typhoon(clock.week) === day : w.forced === 'typhoon'), next() { const l = Object.keys(SKY); w.forced = l[(l.indexOf(w.forced) + 1) % l.length]; return w.forced; } };
  setPlan((day) => (w.storm(day) ? STORM_DAY : day)); w.look = () => (w.kind = w.forced === 'auto' ? skyAt(clock.week, clock.day, clock.min) : w.forced);

  // 雨絲：固定落在小島上，屋子裡不下（從上面看房子時才不會下進屋裡）
  const spots = (n, high) => { const l = []; while (l.length < n) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * (coast(a) - 0.4), x = CORE[0] + Math.sin(a) * r, z = CORE[1] + Math.cos(a) * r; if (x > X.W - 0.35 && x < X.E + 0.35 && z > Z.N - 0.35 && z < (x > X.MID - 0.35 ? Z.PIANO : Z.S) + 0.35) continue; l.push([x, z, ground(x, z), Math.random() * high]); } return l; };
  const time = { value: 0 }, wind = { value: 0 }, much = { value: 0 }, N = 2600, TOP = 8.5, pos = [], tip = [], seed = [];
  for (const [i, [x, z, y, h]] of spots(N, TOP).entries()) for (const k of [0, 1]) { pos.push(x, y, z); tip.push(k); seed.push(h, i / N); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('tip', new THREE.Float32BufferAttribute(tip, 1)); geo.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 2));
  const rain = new THREE.LineSegments(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time, wind, much }, vertexShader: `attribute float tip; attribute vec2 seed; uniform float time, wind, much; varying float a; void main(){ float h = mod(seed.x - time * (9.0 + seed.y * 2.0), ${TOP.toFixed(1)}); vec3 p = position; p.y += h + tip * 0.42; p.x += (h + tip * 0.42) * wind * 0.55; a = (seed.y < much ? 1.0 : 0.0) * (1.0 - tip * 0.7); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`, fragmentShader: 'varying float a; void main(){ if (a < 0.02) discard; gl_FragColor = vec4(0.93, 0.97, 1.0, a * 0.78); }' })); rain.frustumCulled = false; rain.raycast = () => {}; scene.add(rain);
  // 落在地上的小水花，水池裡的大一點
  const drop = new THREE.InstancedMesh(new THREE.RingGeometry(0.78, 1, 16).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time, much }, vertexShader: 'attribute vec2 seed; uniform float time, much; varying float a; void main(){ float q = fract(time * 1.5 + seed.x); a = (1.0 - q) * step(seed.y, much); vec4 p = instanceMatrix * vec4(position * (0.15 + q), 1.0); gl_Position = projectionMatrix * modelViewMatrix * p; }', fragmentShader: 'varying float a; void main(){ if (a < 0.02) discard; gl_FragColor = vec4(1.0, 1.0, 1.0, a * 0.55); }' }), 420); { const m = new THREE.Matrix4(), s = []; spots(420, 1).forEach(([x, z, y, h], i) => { const pond = inPond(x, z), k = pond ? 0.17 : 0.075; m.makeScale(k, 1, k).setPosition(x, pond ? G + 0.02 : y + 0.03, z); drop.setMatrixAt(i, m); s.push(h, i / 420); }); drop.geometry.setAttribute('seed', new THREE.InstancedBufferAttribute(new Float32Array(s), 2)); } drop.frustumCulled = false; drop.raycast = () => {}; scene.add(drop);
  // 颱風天被吹著跑的葉子
  const leaf = new THREE.InstancedMesh(new THREE.CircleGeometry(0.075, 5), new THREE.MeshBasicMaterial({ color: '#7fae62', side: THREE.DoubleSide }), 70), o = new THREE.Object3D(), fly = Array.from({ length: 70 }, () => [Math.random() * 40, Math.random(), Math.random() * 30 - 14, 5 + Math.random() * 5]); leaf.frustumCulled = false; leaf.raycast = () => {}; scene.add(leaf);

  // 天色慢慢變；snap 是直接跳到某個時刻
  w.update = (dt, t, snap) => {
    w.look(); const to = LOOK[w.kind], k = snap ? 1 : 1 - Math.exp(-dt * 0.9 * Math.min(4, Math.max(1, clock.rate ** 0.6))); w.grey += (to[0] - w.grey) * k; w.rain += (to[1] - w.rain) * k; w.wind += (to[2] - w.wind) * k;
    time.value = t % 600; wind.value = w.wind * (1 + 0.25 * Math.sin(t * 0.9)); much.value = Math.max(0, w.rain * 1.15 - 0.1) * (w.kind === 'typhoon' ? 0.85 + 0.25 * Math.sin(t * 0.5) : 0.75); rain.visible = drop.visible = w.rain > 0.09;
    leaf.visible = w.wind > 0.4; if (leaf.visible) { fly.forEach(([x0, p, z, v], i) => { const x = 20 - ((x0 + t * v) % 40), y = 0.3 + p * 2.6 + Math.sin(t * 2 + i) * 0.5; o.position.set(x, y, z + Math.sin(t * 0.8 + i * 2) * 1.2); o.rotation.set(t * 5 + i, t * 3 + i * 2, 0); const hide = indoors(x, z) || brink(x, z) < 0 ? 0.001 : w.wind; o.scale.set(hide * 1.5, hide * 0.75, hide); o.updateMatrix(); leaf.setMatrixAt(i, o.matrix); }); leaf.instanceMatrix.needsUpdate = true; }
  };
  return (reg.sky = w);
}
