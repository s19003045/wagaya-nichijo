// 夜裡的小事：小海滾來滾去的睡相、掉到地上的枕頭與棉被、誰在打呼
import { blocksOf, SNORE, toMin } from './schedule.js';
import { BED } from './activities.js';

const W = -Math.PI / 2, E = Math.PI / 2, START = 1260, STEP = 58; // 21:00 起，大約每小時換一個姿勢
// 枕頭、棉被的位置：[x, y, z, 轉向, 傾斜]；棉被 null 表示好好蓋在身上
const PILLOW = { home: [2.72, 0.335, -3.08, 0, 0], turned: [2.62, 0.345, -2.98, 1.15, 0], foot: [1.56, 0.345, -3.12, 1.4, 0], floor: [2.44, 0.03, -2.36, 0.7, 0], hang: [2.72, 0.2, -2.56, 0.3, 0.9] };
const QUILT = { made: [1.78, 0.35, -3.04, 0.12, 0], kicked: [1.62, 0.35, -3.1, 0.5, 0], half: [1.84, 0.22, -2.64, 0.1, 0.55], floor: [1.74, 0.02, -2.24, 0.35, 0], legs: [1.48, 0.03, -2.1, 0.2, 0] };
const V = {
  hug: { pose: 'sleep', ry: W, props: ['blanket', 'dollBlue'], pillow: 'home', quilt: null, text: '抱著藍藍睡' },
  star: { v: 'star', ry: W, pillow: 'turned', quilt: 'half', text: '睡成大字型' },
  curl: { v: 'curl', ry: W, props: ['dollBlue'], pillow: 'floor', quilt: 'kicked', text: '縮成一團睡' },
  butt: { v: 'butt', ry: W, pillow: 'turned', quilt: 'kicked', text: '屁股翹高高睡' },
  flip: { v: 'star', ry: E, pillow: 'home', quilt: 'floor', text: '頭腳倒過來睡' },
  flop: { v: 'flop', ry: W, pillow: 'hang', quilt: 'floor', text: '趴著睡' },
  edge: { v: 'edge', ry: W, pillow: 'floor', quilt: 'half', text: '快滾下床了' },
};
const ORDER = ['hug', 'star', 'curl', 'flip', 'butt', 'flop', 'hug', 'curl', 'star'], FLOOR = ['flop', 'curl', 'star'];

export function kidNight(day, min, act) {
  const night = min < 720 ? (day + 6) % 7 : day, t = min < 720 ? min + 1440 : min, i = Math.max(0, Math.floor((t - START) / STEP)), down = act === '睡到床下';
  if (down) { const k = FLOOR[(i + night) % 3]; return { ...V[k], text: '睡到床下', pillow: k === 'curl' ? 'hang' : 'floor', quilt: 'legs', y: 0.01 }; }
  const list = blocksOf('umi', day), next = list.find((b) => b.from > min && b.act === '睡到床下');
  if (next && next.from - min < 42) return { ...V.edge, y: BED.y };
  return { ...V[i ? ORDER[1 + ((i - 1 + night * 2) % (ORDER.length - 1))] : 'hug'], y: BED.y };
}
export const pillowAt = (n) => PILLOW[n?.pillow ?? 'home'], quiltAt = (n) => (n ? QUILT[n.quilt] ?? null : QUILT.made);
// 其他人的翻身：每人隔 35～50 分鐘換一次，0 平躺、1 左側躺、-1 右側躺
const SIDES = [0, 1, 0, -1, 1, -1], WHO = ['dad', 'mom', 'haru', 'natsu', 'umi'];
export const sideOf = (id, day, min) => { const i = WHO.indexOf(id), len = 34 + i * 4; return SIDES[Math.floor((day * 1440 + min + i * 17) / len + i * 2) % SIDES.length]; };
export const snoring = (id, day, min) => !!SNORE[id]?.[day]?.some(([a, b]) => min >= toMin(a) && min < toMin(b));
