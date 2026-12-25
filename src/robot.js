// 掃地機器人：平日孩子都上學後開始掃家裡，掃完自己回到廚房的集塵座
import { ROOM_OF } from './activities.js';

export const ROBOT = { days: [0, 1, 2, 3, 4], from: 9 * 60 + 5, to: 11 * 60 + 5 }; // 星期一到五、開始與結束（分鐘）
// 依序掃的點：廚房 → 吧台 → 客廳 → 書房 → 小孩們的臥室 → 主臥室 → 回廚房
const ROUTE = [
  [-4.9, 0.7], [-4.2, 0.7], [-4.2, 0.2], [-4.9, 0.2], [-4.7, -0.5], [-4.0, -0.5], [-3.8, 0.5], [-2.7, 0.35], [-2.5, 1.35], [-2.45, 2.6],
  [-1.6, 0.6], [-0.4, 0.45], [-0.4, 0.95], [0.6, 0.75], [0.6, 1.5], [-0.5, 1.5], [-0.5, 2.0], [1.0, 2.1], [1.0, 2.6], [-0.3, 2.45], [0.4, 3.0], [2.6, 2.2], [2.7, 2.85], [2.2, 3.0],
  [-0.62, 0.5], [-0.75, -0.6], [-0.95, -1.2], [-1.35, -1.6], [-0.8, -2.3], [-2.0, -2.2], [-1.5, -2.6], [-0.62, -0.6], [-0.62, 0.45],
  [0.62, 0.45], [0.62, -0.5], [1.35, -0.9], [1.5, -2.2], [2.2, -2.3], [2.2, -1.3], [1.35, -1.5], [0.62, -0.5], [0.62, 0.45],
  [0.7, 3.2], [0.7, 4.3], [1.15, 4.6], [1.15, 5.9], [0.75, 6.0], [2.2, 5.98], [3.3, 5.95], [1.0, 5.95], [0.7, 4.4], [0.7, 3.2], [-0.4, 0.7], [-3.0, 0.6], [-4.4, 0.6],
];

export function makeRobot(reg, nav, clock) {
  const o = reg.robot, [hx, hz, hry] = o.userData.dock, pts = [[hx, hz], [hx, hz - 0.3]];
  for (const q of [...ROUTE, [hx, hz - 0.3]]) { const a = pts.at(-1), p = nav.path(a[0], a[1], q[0], q[1]); pts.push(...(p ? p.slice(1) : [q])); }
  pts.push([hx, hz]); const far = [0]; for (let i = 1; i < pts.length; i++) far.push(far[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const bot = {
    id: 'robot', name: '掃地機器人', p: { root: o }, x: hx, z: hz, ry: hry, away: false, cleaning: false, length: far.at(-1),
    get text() { return this.cleaning ? '掃地中' : '充電中'; }, get room() { return ROOM_OF(this.x, this.z); },
    update(dt) {
      this.cleaning = ROBOT.days.includes(clock.day) && clock.min >= ROBOT.from && clock.min < ROBOT.to; let goal = hry;
      if (this.cleaning) {
        const s = ((clock.min - ROBOT.from) / (ROBOT.to - ROBOT.from)) * far.at(-1); let i = far.findIndex((v) => v > s); if (i < 1) i = 1; const a = pts[i - 1], b = pts[i], k = (s - far[i - 1]) / (far[i] - far[i - 1] || 1);
        this.x = a[0] + (b[0] - a[0]) * k; this.z = a[1] + (b[1] - a[1]) * k; goal = i === pts.length - 1 ? hry : Math.atan2(b[0] - a[0], b[1] - a[1]);
      } else { this.x = hx; this.z = hz; }
      let d = (goal - this.ry) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; this.ry += d * Math.min(1, dt * 7 * Math.max(1, clock.rate ** 0.6)); o.position.set(this.x, 0, this.z); o.rotation.y = this.ry;
    },
  };
  return bot;
}
