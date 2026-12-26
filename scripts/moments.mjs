// 從作息表整理出一家人的相處時刻，給檢查腳本用：爸媽聊天與散步、親子單獨聊天、爸爸陪小海做遊戲、和小夏推來推去、睡前聽故事、假日全家桌遊
import { FAMILY, DAYS, blocks } from '../src/schedule.js';
import { ACTS } from '../src/activities.js';

export const NAMES = { couple: '爸媽聊天、散步', child: '親子單獨聊天', make: '爸爸陪小海開發遊戲', play: '爸爸和小夏推來推去', story: '睡前聊天聽故事', game: '假日桌遊夜' };

// 一週裡所有這樣的時刻：同一天、同一時間、做同一件事的人算成一次
export const MOMENTS = DAYS.flatMap((_, day) => {
  const all = new Map();
  for (const f of FAMILY) for (const b of blocks(f.id, day)) { const v = ACTS[b.act]?.value; if (!v) continue; const key = `${v}-${b.from}-${b.to}`; if (!all.has(key)) all.set(key, { value: v, day, from: b.from, to: b.to, who: [] }); all.get(key).who.push(f.id); }
  return [...all.values()].sort((a, b) => a.from - b.from);
});
// 一週加起來幾次、多久
export const summary = () => Object.entries(NAMES).map(([id, name]) => { const list = MOMENTS.filter((m) => m.value === id), mins = list.reduce((s, m) => s + m.to - m.from, 0); return `${name} ${list.length} 次 ${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`; }).join('、');
