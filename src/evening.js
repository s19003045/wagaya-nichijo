// 晚上的小事：爸爸睡前小酌、煮宵夜配啤酒；單槓上的爸爸和擠過來說借過的孩子、像猴子一樣盪來盪去的小海。
// 這裡只放動作與小道具；什麼時候做寫在 schedule.js，在哪裡做寫在 activities.js
import * as THREE from 'three';
import { glowMat } from './kit.js';
import { B } from './props.js';
import { POSES, PROPS, WITH, NECK, mk, set, up } from './people.js';
import { eating, soft, food } from './habits.js';

const PI = Math.PI, HIP = 0.78, THIGH = 0.37, TABLE = 0.742, BAR = 2.095, GRIP = 0.775, SEAT = 0.57, sin = Math.sin, cos = Math.cos, lerp = (a, b, k) => a + (b - a) * k, ease = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
const eu = new THREE.Euler(), ONE = new THREE.Vector3(1, 1, 1), glass = (o = 0.4) => new THREE.MeshBasicMaterial({ color: '#eaf8fd', transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false }), turned = (pts, m, seg = 24) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg), m);
// 做到第幾段：q 從 0 到 1，[a, b] 之間是 1，前後各用 f 淡入淡出
const span = (q, a, b, f = 0.05) => ease((q - a) / f) * ease((b - q) / f);

// ---- 道具：原點在杯底 ----
Object.assign(PROPS, {
  goblet: () => { const g = new THREE.Group(); g.add(B().cyl(0.03, 0.032, 0.004, '#dfeef4', 0, 0, 0, { seg: 18 }).cyl(0.0035, 0.0045, 0.075, '#dfeef4', 0, 0.004, 0, { seg: 8 }).build({ outline: false, cast: false })); const wine = turned([[0.001, 0], [0.018, 0.004], [0.03, 0.022], [0.034, 0.042], [0.001, 0.042]], glowMat('#9c2440')); wine.name = 'wine'; wine.position.y = 0.08; g.add(wine, turned([[0.004, 0], [0.021, 0.004], [0.034, 0.024], [0.038, 0.048], [0.034, 0.078], [0.03, 0.096]], glass(0.42))); g.children[2].position.y = 0.077; return g; },
  bottle: mk((b) => b.cyl(0.036, 0.036, 0.165, '#2f5a45', 0, 0, 0, { seg: 18 }).cyl(0.013, 0.036, 0.045, '#2f5a45', 0, 0.165, 0, { seg: 18 }).cyl(0.0125, 0.0125, 0.07, '#2f5a45', 0, 0.205, 0, { seg: 12 }).cyl(0.0145, 0.0145, 0.034, '#8a2f3f', 0, 0.245, 0, { seg: 12 }).cyl(0.0367, 0.0367, 0.07, '#f7ead0', 0, 0.045, 0, { seg: 18 }).box(0.03, 0.02, 0.004, '#9c2440', 0, 0.075, 0.0362, { r: 0 })),
  nuts: mk((b) => { b.cyl(0.055, 0.036, 0.018, '#8fcbb0', 0, 0, 0, { seg: 18 }); for (let i = 0; i < 14; i++) b.ball(0.0095, ['#d9a05a', '#c98f58', '#e6b878'][i % 3], cos(i * 2.4) * 0.011 * Math.sqrt(i), 0.02, sin(i * 2.4) * 0.011 * Math.sqrt(i), { seg: 6, scale: [1.4, 0.9, 0.9], ry: i }); }),
  beer: () => { const g = new THREE.Group(), gold = turned([[0.001, 0], [0.034, 0], [0.036, 0.085], [0.001, 0.085]], glowMat('#f3b43c')); gold.name = 'gold'; gold.position.y = 0.008; const foam = B().cyl(0.037, 0.036, 0.018, '#fffdf4', 0, 0, 0, { seg: 18 }).ball(0.016, '#fffdf4', 0.012, 0.02, 0.01, { seg: 8 }).ball(0.014, '#fffdf4', -0.014, 0.019, -0.006, { seg: 8 }).build({ outline: false, cast: false }); foam.name = 'foam'; g.add(gold, foam, turned([[0.001, 0.002], [0.04, 0.002], [0.042, 0.118]], glass(0.36)), B().ring(0.027, 0.006, '#dfeef4', 0.052, 0.056, 0, { seg: 16 }).build({ cast: false })); return g; },
  can: mk((b) => b.cyl(0.031, 0.031, 0.105, '#3f8a63', 0, 0.004, 0, { seg: 18 }).cyl(0.026, 0.031, 0.008, '#c9ced2', 0, 0.109, 0, { seg: 18 }).cyl(0.031, 0.027, 0.006, '#c9ced2', 0, 0, 0, { seg: 18 }).cyl(0.0315, 0.0315, 0.036, '#fff4df', 0, 0.04, 0, { seg: 18 }).cyl(0.0008, 0.0008, 0.001, '#4a4b55', 0, 0.117, 0.012, { seg: 6 })),
  snack: () => food('snack'),
  pouring: () => new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 1, 6), glowMat('#9c2440')),
  sweat: () => { const g = new THREE.Group(); for (let i = 0; i < 5; i++) g.add(new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6).scale(0.75, 1.25, 0.75), glowMat('#7cc8ee'))); return g; },
});
Object.assign(WITH, { goblet: ['bottle', 'nuts', 'pouring'], beer: ['can', 'sticks'] });

// 吊在單槓上：身體繞著單槓前後擺 rx、左右擺 rz，d 是單槓到腰的距離；flip 是翻過來多少（1 是倒掛）
function hang(r, rx, rz, d, flip = 0, lean = 0, ry = 0) {
  const s = r.s, [a, b] = r.goal; a.p.set(d * sin(rz) / s, (BAR - d * cos(rz) * cos(rx)) / s, (-d * cos(rz) * sin(rx)) / s); a.q.setFromEuler(eu.set(rx - flip * PI, ry, rz)); b.q.setFromEuler(eu.set(lean, 0, 0));
  r.m.compose(a.p, a.q, ONE).multiply(r.n.compose(b.p, b.q, ONE)).invert();
}

Object.assign(POSES, {
  // 引體向上。c.tease 是有人擠過來：near 靠得多近、pass 正從旁邊鑽過去、side 從哪一邊過。身體被擠歪、腳縮起來，抖著拉不太上去
  pullup(r, t, c) {
    const s = r.s, q = c.tease, [near, pass, shift] = soft(r, 'tease', q ? [q.near, q.pass, -q.side * q.pass] : [0, 0, 0], t, Math.min(1, (c.k ?? 1) * 0.6)), full = Math.pow((1 - cos(t * 2.1)) / 2, 1.3), k = Math.max(0, full * (1 - near * 0.62) + near * (0.05 + sin(t * 29) * 0.022 + sin(t * 17) * 0.018) - pass * 0.12), d = GRIP * s - k * 0.29 * s;
    hang(r, near * 0.05 + k * 0.05, shift * 0.21, d - Math.abs(shift) * 0.035, 0, -0.06 - near * 0.08); r.leg('L', -0.35 - pass * 1.05, 1.25 + pass * 0.45, 0.03 + shift * 0.12); r.leg('R', -0.35 - pass * 0.85 + near * sin(t * 6) * 0.2, 1.25 + pass * 0.4, 0.03 - shift * 0.12);
    r.hand('L', 0.21, BAR, 0, 0.9); r.hand('R', -0.21, BAR, 0, 0.9); r.look3(lerp(-0.25 + k * 0.2, 0.24, pass), -shift * 0.5, near * sin(t * 23) * 0.03); if (near > 0.45 && sin(t * 1.3) > -0.55) c.shut = true;
    r.prop('sweat').children.forEach((m, i) => { const z = (t * 0.9 + i / 5) % 1, w = i % 2 ? 1 : -1; m.position.set(w * (0.15 + z * 0.2) * s + shift * 0.12, (BAR - d + (NECK + 0.34) * s) + sin(z * PI) * 0.1 - z * 0.12, 0.08); m.scale.setScalar(near > 0.3 ? sin(z * PI) * near * 1.2 + 0.001 : 0.001); });
  },
  // 像猴子一樣：跳上去 → 越盪越高 → 單手吊著搔搔頭 → 膝蓋勾著倒掛 → 再盪
  swing(r, t, c) {
    const s = r.s, h = c.here ?? 9, L = GRIP * s, T = 17, q = ((h - 0.7) % T) / T; if (h < 0.7) { const j = ease((h - 0.28) / 0.34), dip = up(sin((h / 0.32) * PI)) * (h < 0.32); r.body(lerp((HIP - dip * 0.2) * s, BAR - L, j), 0, 0, 0.06 + dip * 0.3); r.bothLegs(-dip * 0.7, 0.02 + dip * 1.3 + j * 0.5, 0.05); r.hand('L', 0.2, lerp(1.25 * s, BAR, j), 0.02, 0.9); r.hand('R', -0.2, lerp(1.25 * s, BAR, j), 0.02, 0.9); r.look3(-0.4); return; }
    const one = span(q, 0.42, 0.66, 0.04), flip = span(q, 0.7, 0.96, 0.05), amp = 0.68 * ease(q / 0.22) * (1 - one * 0.8) * (1 - flip * 0.72) * (1 - ease((q - 0.96) / 0.04) * 0.6) + 0.1, w = h * 3.05, a = -sin(w) * amp, v = -cos(w) * amp, rz = one * (0.3 + sin(t * 1.9) * 0.12), d = lerp(L * (1 - one * 0.03), THIGH * s + 0.02, flip);
    hang(r, a, rz, d, flip, -0.05, one * 0.5);
    if (flip > 0.5) { r.leg('L', 0.05, 2.0, 0.06); r.leg('R', 0.05, 2.0, 0.06); const y = BAR - d - 0.86 * s, z = -sin(a) * 0.55 + sin(t * 2.6) * 0.05; r.hand('L', 0.26 * s, y, z, 0.6); r.hand('R', -0.26 * s, y + sin(t * 3) * 0.04, z, 0.6); r.look3(-0.3, sin(t * 1.4) * 0.35); if (c.call === undefined && q > 0.78 && q < 0.88) c.call = '哈哈'; return; }
    const kick = -a * 0.9 - 0.25; r.leg('L', kick - flip * 1.6 - one * 0.95, 0.5 + up(v) * 0.7 + one * 1.35, 0.05 + one * 0.42); r.leg('R', kick - flip * 1.6 - one * 0.7, 0.55 + up(v) * 0.6 + one * 1.2, 0.05 + one * 0.42);
    r.hand('L', lerp(0.2, 0.08, one), BAR, 0, 0.9); if (one > 0.5) { const p = r.goal[0].p, k = sin(t * 13) * 0.02; r.hand('R', p.x * s - 0.13 * s, p.y * s + (NECK + 0.3) * s + k, p.z * s + 0.06, 1.3); r.look3(0.05, sin(t * 1.7) * 0.5, 0.16); if (c.call === undefined && q > 0.48 && q < 0.6) c.call = '嗚嗚～'; } else { r.hand('R', -0.2, BAR, 0, 0.9); r.look3(-0.1 - a * 0.3, sin(t * 0.9) * 0.2); }
  },
  // 仰頭看著吊在門口的爸爸，手刀往前比「借過」
  squeeze(r, t) { const s = r.s, k = Math.abs(sin(t * 5.2)); r.body(HIP * s - 0.01, 0, 0, 0.1 + k * 0.05); r.feet(0.055, 0.03, 0.05, 0.03); r.hand('R', -0.03, (1.06 + k * 0.07) * s, 0.31 * s, 0.8); r.hand('L', 0.19 * s, 0.8 * s, 0.03, 0.8); r.look3(-0.34, sin(t * 2.1) * 0.08); },
  // 摀著嘴偷笑，肩膀一抖一抖的
  giggle(r, t) { const s = r.s, k = Math.abs(sin(t * 8.5)), y = (HIP + NECK + 0.09) * s; r.body(HIP * s - k * 0.012, 0, 0, 0.09 + k * 0.05); r.feet(0.055, 0.03, 0.06); r.hand('L', 0.055, y - k * 0.012, 0.18, 1.1); r.hand('R', -0.05, y - 0.02 - k * 0.012, 0.19, 1.1); r.look3(-0.12 + k * 0.05, sin(t * 1.1) * 0.1, sin(t * 1.7) * 0.06); },
  // 睡前一杯紅酒：先倒酒，晃一晃、看一看、喝一口，再放下來發呆
  sip(r, t, c) {
    const s = r.s, h = c.here ?? 9, T = 10.5, n = Math.floor(h / T), q = (h % T) / T, first = n % 4 === 0, my = SEAT + (NECK + 0.075) * s, pour = first ? span(q, 0.05, 0.34, 0.06) : 0, lift = first ? span(q, 0.42, 0.82, 0.09) : span(q, 0.12, 0.78, 0.09), sip = first ? span(q, 0.58, 0.74, 0.06) : span(q, 0.36, 0.56, 0.06), calm = q > 0.84 ? 1 : 0, swirl = (lift - sip) * 0.012, rest = [-0.13, TABLE, 0.4];
    r.sit(SEAT, 0.07 - sip * 0.04 - calm * 0.05); r.feet(0.05, 0.4 * s, 0.07, 0.04); const [x, y, z, tip] = soft(r, 'cup', [lerp(rest[0], lerp(-0.06, -0.012, sip), lift) + cos(t * 5) * swirl, lerp(rest[1], lerp(0.9, my - 0.115, sip), lift), lerp(rest[2], lerp(0.36, 0.235, sip), lift) + sin(t * 5) * swirl, -sip * 0.72], t, c.k ?? 1);
    const g = r.prop('goblet'), wine = g.getObjectByName?.('wine'), left = first ? (pour > 0.02 || q < 0.1 ? ease((q - 0.1) / 0.24) : 1) : 1 - (n % 4) * 0.24 - (q > 0.5 ? 0.2 : 0); set(g, x, y, z, tip, 0, 0); if (wine) wine.scale.set(0.86 + left * 0.14, Math.max(0.06, left), 0.86 + left * 0.14);
    const b = r.prop('bottle'), away = [0.27, TABLE, 0.36], over = [x + 0.17, TABLE + 0.215, z]; set(b, lerp(away[0], over[0], pour), lerp(away[1], over[1], pour), lerp(away[2], over[2], pour), 0, 0, pour * 1.78); const st = r.prop('pouring'), on = pour > 0.93; st.visible = on && st !== undefined; if (on) { st.scale.set(1, 0.13, 1); st.position.set(x + 0.005, TABLE + 0.17, z); }
    set(r.prop('nuts'), 0.1, TABLE, 0.47); const nib = !first && q > 0.8 ? span(q, 0.8, 0.99, 0.06) : 0;
    pour > 0.05 ? r.hand('L', b.position.x + 0.02, b.position.y + 0.08, b.position.z - 0.02, 0.7) : r.hand('L', lerp(0.14, 0.06, nib), lerp(0.79, lerp(0.79, my - 0.03, ease(sin(((q - 0.8) / 0.19) * PI))), nib), lerp(0.28, 0.27, nib), 0.6);
    r.hand('R', x - 0.025, y + 0.055, z - 0.02, 0.6); r.look3(0.2 - sip * 0.34 - calm * 0.2 + pour * 0.12, (lift - sip) * -0.12 + calm * sin(t * 0.6) * 0.2, 0); if (sip > 0.8 || (calm && q > 0.87)) c.shut = true; if (calm && !(n % 2) && c.call === undefined) c.call = '呼～';
  },
  // 熱騰騰的宵夜配啤酒：夾幾口，舉起杯子喝一大口
  supper(r, t, c) {
    const s = r.s, T = 12.4, ate = 7.8, h = c.here ?? 9, n = Math.floor(h / T), q = (h % T) / T, my = SEAT + (NECK + 0.11) * s, beer = span(q, 0.62, 0.92, 0.07), gulp = span(q, 0.7, 0.87, 0.045), te = n * ate + Math.min(q * T, ate) - r.phase; // 夾三口，筷子停在盤子上方，再換左手舉杯
    r.sit(SEAT, 0.1 - gulp * 0.12); r.feet(0.05, 0.38 * s, 0.07, 0.04); const e = eating(r, te, { ...c, talk: null }, { my, mz: 0.2 * s + 0.02, bowl: [-0.03, 0.775, 0.43], dish: null }); set(r.prop('snack'), 0, TABLE, 0.44); set(r.prop('can'), 0.3, TABLE, 0.42);
    const [x, y, z, tip] = soft(r, 'beer', [lerp(0.19, 0.045, beer), lerp(TABLE, lerp(0.92, my - 0.115, gulp), beer), lerp(0.4, lerp(0.34, 0.245, gulp), beer), -gulp * 0.95], t, c.k ?? 1), g = r.prop('beer'), left = 1 - ((n % 3) + (q > 0.78 ? 1 : 0)) * 0.3, gold = g.getObjectByName?.('gold'); set(g, x, y, z, tip, 0.4, 0); if (gold) { gold.scale.y = Math.max(0.1, left); g.getObjectByName('foam').position.y = 0.008 + 0.085 * Math.max(0.1, left); }
    r.hand('L', x + 0.05, y + 0.05, z - 0.02, 0.6); r.look3(0.24 - gulp * 0.42 + (e.chew ? sin(t * 15) * 0.035 : 0), beer * 0.12); if (gulp > 0.7) c.shut = true; if (q > 0.91 && c.call === undefined) c.call = n % 2 ? '好吃！' : '哈～';
  },
});
