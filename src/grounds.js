// 庭園的地面：哪裡能走、多高、哪些東西擋路；外圍的街道、羽球場、停單車的位置也在這裡。
// 只有數字、不含畫面，檢查腳本也會用到。造景的樣子畫在 garden.js，兩邊的位置要一致
import { X, Z } from './plan.js';

const PI = Math.PI;
export const G = -0.2, CORE = [0.2, 1.2]; // 草地的高度、小島的中心
// 一圈路線：把幾個點連成平滑的曲線。at(d, side) 是沿著中線走 d 公尺後的 [x, z, 朝向]，side 是往左手邊偏幾公尺
const route = (way) => {
  const line = way.flatMap((_, i) => { const p = [-1, 0, 1, 2].map((k) => way[(i + k + way.length) % way.length]); return Array.from({ length: 10 }, (_, j) => { const t = j / 10; return [0, 1].map((a) => 0.5 * (2 * p[1][a] + (p[2][a] - p[0][a]) * t + (2 * p[0][a] - 5 * p[1][a] + 4 * p[2][a] - p[3][a]) * t * t + (3 * p[1][a] - p[0][a] - 3 * p[2][a] + p[3][a]) * t ** 3)); }); });
  const n = line.length, run = line.reduce((l, [x, z], i) => { const [a, b] = line[(i + 1) % n]; l.push(l[i] + Math.hypot(a - x, b - z)); return l; }, [0]), long = run.at(-1);
  const at = (d, side = 0) => { d = ((d % long) + long) % long; const i = Math.max(0, run.findIndex((q) => q > d) - 1), [x, z] = line[i], [a, b] = line[(i + 1) % n], [c, e] = line[(i + 2) % n], k = (d - run[i]) / (run[i + 1] - run[i]), r0 = Math.atan2(a - x, b - z), r1 = Math.atan2(c - a, e - b), ry = r0 + Math.atan2(Math.sin(r1 - r0), Math.cos(r1 - r0)) * k; return [x + (a - x) * k + Math.cos(ry) * side, z + (b - z) * k - Math.sin(ry) * side, ry]; };
  return { line, long, at };
};
// 庭園外面的街道：蜿蜒的一圈，每個點是 [從正南方逆時針轉幾度, 離中心幾公尺]，第一個點在院子門口。逆時針走時右手邊是外側
const BEND = [[-5, 14.0], [14, 14.2], [31, 15.4], [46, 16.3], [60, 15.9], [75, 14.2], [90, 12.9], [105, 13.3], [119, 14.9], [133, 16.0], [148, 14.9], [166, 12.8], [186, 12.2], [204, 13.5], [219, 15.4], [234, 16.2], [249, 15.0], [265, 13.5], [281, 14.0], [296, 15.6], [312, 16.4], [332, 15.1]];
export const STREET = { ...route(BEND.map(([a, r]) => [CORE[0] + Math.sin((a * PI) / 180) * r, CORE[1] + Math.cos((a * PI) / 180) * r])), half: 1.35, walk: 0.66 }; // half：馬路半寬；walk：靠庭園這側人行道的寬度
// 小島的邊緣跟著街道彎。coast 是某個方向上小島有多大，brink 是離邊緣還有幾公尺；籬笆在 EDGE.fence、最遠走到 EDGE.stop
const MID = STREET.line.map(([x, z]) => [(Math.atan2(x - CORE[0], z - CORE[1]) + PI * 2) % (PI * 2), Math.hypot(x - CORE[0], z - CORE[1])]).sort((a, b) => a[0] - b[0]);
const SPAN = Array.from({ length: 720 }, (_, i) => { const a = (i / 720) * PI * 2, j = MID.findIndex((q) => q[0] > a), [a1, r1] = MID[j < 0 ? 0 : j], [a0, r0] = MID.at(j < 0 ? -1 : j - 1), turn = PI * 2, w = (a1 - a0 + turn) % turn || 1; return r0 + ((r1 - r0) * ((a - a0 + turn) % turn)) / w; });
const middle = (a) => { const q = (((a / (PI * 2)) % 1) + 1) % 1 * 720, i = Math.floor(q); return SPAN[i % 720] + (SPAN[(i + 1) % 720] - SPAN[i % 720]) * (q - i); };
export const VERGE = 3.7, EDGE = { fence: 1.1, stop: 1.35 }, coast = (a) => middle(a) + VERGE; // a：從正南方逆時針轉幾弧度
export const brink = (x, z) => coast(Math.atan2(x - CORE[0], z - CORE[1])) - far(x, z), offStreet = (x, z) => Math.abs(far(x, z) - middle(Math.atan2(x - CORE[0], z - CORE[1])));
export const COURT = { x: 3.5, z: 10.4, L: 5.6, W: 2.9, net: 0.98 }; // 羽球場，長邊沿 x
export const GATE = -1.0; // 院子門口的 x；從這裡走下石階離開小島
export const POND = [-4.75, 6.45], shore = (a) => 1.62 + 0.5 * Math.cos(2 * a) + 0.1 * Math.sin(3 * a + 0.6);
export const BRIDGE = { x: POND[0], z: POND[1] + 0.06, half: 1.46, wide: 0.34, y: (k) => G + 0.1 + 0.42 * (1 - k * k) };
export const BIKES = [[-3.0, 11.75, 0.35], [-3.65, 11.55, 0.35], [-4.3, 11.35, 0.35]]; // 停單車的地方 [x, z, 朝向]

export const RIDE = { umi: 0, dad: 1, mom: 1, natsu: 2, haru: 2 }; // 誰騎哪一台
export const indoors = (x, z) => x > X.W && x < X.E && ((z < Z.S && z > (x < X.KIT ? Z.BALC : Z.N)) || (x > X.MID && z >= Z.S && z < Z.PIANO));
export const far = (x, z) => Math.hypot(x - CORE[0], z - CORE[1]);
export const inPond = (x, z) => { const dx = x - POND[0], dz = z - POND[1]; return Math.hypot(dx, dz) < shore(Math.atan2(-dz, dx)); };
export const onBridge = (x, z) => Math.abs(x - BRIDGE.x) < BRIDGE.wide && Math.abs(z - BRIDGE.z) < BRIDGE.half * 1.05;
// 腳下的地面高度：屋裡 0、門口石板、紅橋、水池底，其他都是草地；走出院子後是往下的石階
export function ground(x, z) {
  if (indoors(x, z)) return 0; if (z < 4.02 && z >= Z.S && x > -1.55 && x < -0.25) return -0.03;
  if (onBridge(x, z)) return BRIDGE.y((z - BRIDGE.z) / BRIDGE.half); if (inPond(x, z)) return G - 0.14;
  return z > 17.6 && Math.abs(x - GATE) < 1.2 ? G - (z - 17.6) * 0.72 : G;
}

// 擋路的東西：圓的 {x, z, r} 或方的 {x0, z0, x1, z1}，top 是頂端的高度（跳得上去就能站）
const round = (x, z, r, h = 9) => ({ x, z, r, top: G + h }), square = (x0, z0, x1, z1, h) => ({ x0, z0, x1, z1, top: G + h });
const bamboo = Array.from({ length: 24 }, (_, i) => { const a = i * 2.4, r = 0.3 + Math.sqrt(i) * 0.31; return round(-8.35 + Math.cos(a) * r, -1.45 + Math.sin(a) * r * 0.95, 0.045); });
export const TREES = [[7.4, -1.8, 1.15], [7.4, 8.9, 1.0], [2.1, -6.3, 1.15], [-1.6, -6.9, 1.3], [-7.6, -4.9, 1.1], [-9.9, 6.1, 1.0], [-5.6, 10.2, 1.05]];
export const SHRUBS = [[-0.42, 4.4, 0.2, 0], [-0.4, 5.0, 0.24, 1], [-0.42, 6.55, 0.23, 0], [-0.4, 7.2, 0.2, 1], [-2.1, 7.95, 0.34, 1], [-7.4, 6.2, 0.4, 0], [-6.1, 8.45, 0.36, 1], [-3.3, 8.35, 0.3, 0], [5.2, 7.5, 0.34, 0], [4.95, -3.6, 0.34, 1], [5.35, 3.55, 0.3, 0], [-6.75, 3.95, 0.3, 1], [-6.8, -3.3, 0.34, 0], [-0.4, -4.4, 0.32, 1], [1.3, -4.5, 0.3, 0]];
// 街道外側的東西：電線桿（離院子門口幾公尺）、反射鏡、自動販賣機、郵筒
export const POLES = [7.5, 17.5, 27.5, 38, 48.5, 58.5, 68.5, 78, 87.5].map((d) => STREET.at(d, -1.86)), MIRRORS = [21.8, 73.2].map((d) => STREET.at(d, -1.8)), VENDING = STREET.at(4.6, -1.98), POSTBOX = STREET.at(-3.6, -1.86);
export const THINGS = [
  ...POLES.map(([x, z]) => round(x, z, 0.13)), ...MIRRORS.map(([x, z]) => round(x, z, 0.06)), round(VENDING[0], VENDING[1], 0.44), round(POSTBOX[0], POSTBOX[1], 0.3, 1.2),
  ...TREES.map(([x, z, k]) => round(x, z, 0.82 * k)), ...bamboo, ...SHRUBS.map(([x, z, k]) => round(x, z, k * 0.75, k * 1.2)),
  round(8.7, 1.3, 0.15), round(-9.9, 0.75, 0.6), round(7.5, 5.35, 0.55), round(-3.6, -5.6, 0.25), round(-2.75, -5.95, 0.25), round(5.3, -5.2, 0.25), // 鳳凰木、阿勃勒、雞蛋花、香蕉樹
  round(-2.35, 4.95, 0.22, 1.3), round(-7.35, 7.35, 0.26, 1.5), round(-7.0, 1.95, 0.2, 1.1), // 石燈籠
  round(-8.95, 2.8, 0.3, 0.5), round(-8.62, 3.0, 0.18, 0.2), round(-7.92, 3.41, 0.28, 0.28), round(-6.95, 5.5, 0.4, 0.5), round(-6.6, 5.15, 0.25, 0.32), round(-2.75, 7.5, 0.3, 0.4), // 石頭
  square(-5.85, 4.16, -1.95, 4.72, 0.42), square(0.05, 7.3, 4.15, 7.95, 1.0), // 繡球花、向日葵
  square(5.4, 0.57, 7.3, 1.33, 0.22), square(5.4, 1.67, 7.3, 2.43, 0.62), round(5.2, 2.35, 0.13, 0.22), // 菜圃：高麗菜可以踩上木框，番茄比較高
  round(6.27, 6.02, 0.24, 0.44), round(6.43, 6.68, 0.24, 0.44), round(6.35, 6.35, 0.24, 0.44), round(5.65, 6.0, 0.26, 0.46), // 長椅、小圓桌
  round(-0.05, 5.6, 0.14, 1.0), round(-2.82, 6.79, 0.2, 0.7), round(-3.12, 6.36, 0.17, 0.2), round(-1.7, 10.4, 0.1), round(-0.34, 10.4, 0.1), // 信箱、添水、拱門的柱子
  round(COURT.x, COURT.z - COURT.W / 2 - 0.12, 0.07, 1.1), round(COURT.x, COURT.z + COURT.W / 2 + 0.12, 0.07, 1.1), square(COURT.x - 0.02, COURT.z - COURT.W / 2, COURT.x + 0.02, COURT.z + COURT.W / 2, COURT.net), // 球網
  ...BIKES.map(([x, z]) => round(x, z, 0.24, 0.9)),
];
export const gap = (s, x, z) => (s.r ? Math.max(0, Math.hypot(x - s.x, z - s.z) - s.r) : Math.hypot(x - Math.max(s.x0, Math.min(x, s.x1)), z - Math.max(s.z0, Math.min(z, s.z1))));
// 家人在庭園裡走路時要繞開的：上面那些、整棟房子，還有水池（要過橋的人會直接走上去）
export const DETOUR = [...THINGS, { x0: X.W, z0: Z.N, x1: X.E, z1: Z.S }, { x0: X.MID, z0: Z.S, x1: X.E, z1: Z.PIANO }, ...[[0, 1.2], [-0.85, 1.22], [0.85, 1.22]].map(([d, r]) => ({ x: POND[0] + d, z: POND[1], r }))];

// 散步的路線：從踏石旁出發，經過向日葵、菜圃、鳳凰木，沿著草地繞回水池邊，一圈約 37 公尺
const WAY = [[-1.0, 8.85], [0.6, 8.5], [2.4, 8.36], [4.5, 8.34], [5.75, 8.15], [7.2, 7.2], [8.6, 6.0], [8.7, 4.7], [9.3, 3.6], [10.3, 4.1], [10.7, 5.8], [9.9, 8.3], [8.3, 10.7], [6.2, 12.35], [3.4, 12.65], [0.4, 12.6], [-1.5, 12.45], [-2.2, 11.5], [-2.6, 10.3], [-2.4, 9.4]];
export const PATH = route(WAY), stroll = PATH.at;
