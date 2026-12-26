// 天氣預報：依「第幾週、星期幾」決定，同一天不管看幾次都一樣。
// 台南出太陽的時候最多、陰天其次，很少下雨，下了也一下子就停；幾週會有一個平日遇到颱風，放颱風假
import { FAMILY, blocks } from './schedule.js';
import { ACTS } from './activities.js';

const rand = (...n) => { let a = 1; for (const k of n) a = Math.sin(a * 91.7 + k * 47.13 + 3.7) * 43758.5453; return a - Math.floor(a); };
export const thisWeek = () => Math.floor(((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5 + 3) / 7);
export const typhoon = (week) => (rand(week, 71) < 0.22 ? Math.floor(rand(week, 72) * 5) : -1);

// 有人在庭園活動的時段，自然變化的雨會避開
const yard = [0, 1, 2, 3, 4, 5, 6].map((d) => FAMILY.flatMap((f) => blocks(f.id, d).filter((b) => ACTS[b.act].yard).map((b) => [b.from - 8, b.to + 8])));
const memo = new Map();
// 某一天的天氣：[{ from, to, kind }]，沒列到的時候都是晴天；後面的蓋過前面的
export function forecast(week, day) {
  const key = week * 7 + day; if (memo.has(key)) return memo.get(key); const r = (n) => rand(week, day, n), R = (n, a, b) => Math.round(a + (b - a) * r(n)), out = [], add = (from, len, kind) => out.push({ from, to: from + len, kind }), storm = typhoon(week);
  if (storm === day) add(0, 1440, 'typhoon');
  else {
    if (storm === day + 1) add(R(1, 840, 960), 700, 'cloud'); else if (storm === day - 1) add(0, R(1, 600, 720), 'cloud'); // 颱風前後的陰天
    else if (r(2) < 0.5) { if (r(3) < 0.6) add(R(4, 480, 1140), R(5, 60, 130), 'cloud'); } else if (r(2) < 0.82) add(R(4, 420, 960), R(5, 170, 330), 'cloud'); else add(R(4, 330, 480), R(5, 480, 700), 'cloud');
    // 一陣雨：多半是午後，有時剛好在出門或回家的時候
    if (r(6) < 0.34) for (let i = 0; i < 6; i++) { const len = R(10 + i, 15, 38), at = r(20 + i) < 0.5 ? [444, 992, 1048][Math.floor(r(30 + i) * 3)] + R(40 + i, 0, 14) : R(50 + i, 780, 1090); if (yard[day].some(([a, b]) => at < b && at + len > a)) continue; add(at - R(60, 35, 60), len + R(61, 75, 110), 'cloud'); add(at, len, 'rain'); break; }
  }
  memo.set(key, out); return out;
}
export const skyAt = (week, day, min) => forecast(week, day).findLast((s) => s.from <= min && min < s.to)?.kind ?? 'sun';
