// 這個家重視的事：爸媽談心、親子單獨聊天、假日全家桌遊。
// 這裡只有文字和從作息表整理出來的時間；動作在 together.js，什麼時候做寫在 schedule.js
import { FAMILY, DAYS, blocks, toText } from './schedule.js';
import { ACTS } from './activities.js';

export const VALUES = [
  { id: 'couple', name: '爸媽談心', now: '爸媽正在談心', text: '父母的談心對話是重要的。一天結束前，兩個人坐下來好好說說話。' },
  { id: 'child', name: '親子單獨聊天', now: '', text: '一次只陪一個孩子。爸爸媽媽常花時間，和每個孩子單獨聊聊。' },
  { id: 'game', name: '假日桌遊夜', now: '全家正在玩桌遊', text: '假日晚上，家人放下手邊的事，圍在餐桌旁玩桌遊。' },
];
const nameOf = Object.fromEntries(FAMILY.map((f) => [f.id, f.name])), PARENT = ['dad', 'mom'];

// 一週裡所有這樣的時刻：同一天、同一時間、做同一件事的人算成一次
export const MOMENTS = DAYS.flatMap((_, day) => {
  const all = new Map();
  for (const f of FAMILY) for (const b of blocks(f.id, day)) { const v = ACTS[b.act]?.value; if (!v) continue; const key = `${v}-${b.from}-${b.to}`; if (!all.has(key)) all.set(key, { value: v, day, from: b.from, to: b.to, who: [] }); all.get(key).who.push(f.id); }
  return [...all.values()].sort((a, b) => a.from - b.from);
});
const pad = (s) => s.replace(/([\u4e00-\u9fff])(?=[A-Za-z])|([A-Za-z])(?=[\u4e00-\u9fff])/g, '$& '); // 中文和英文名字之間留一個空格
export const whoText = (m) => (m.value === 'game' ? '全家' : pad(m.who.map((id) => nameOf[id]).join('和')));
export const nowText = (m) => VALUES.find((v) => v.id === m.value).now || pad(`${whoText(m)}正在單獨聊天`);
export const momentAt = (day, min) => MOMENTS.filter((m) => m.day === day && m.from <= min && min < m.to);
// 一週加起來幾次、多久
export const totals = (id) => { const list = MOMENTS.filter((m) => m.value === id), mins = list.reduce((s, m) => s + m.to - m.from, 0), h = Math.floor(mins / 60); return { list, times: list.length, mins, text: `一週 ${list.length} 次，共 ${h ? `${h} 小時` : ''}${mins % 60 ? `${h ? ' ' : ''}${mins % 60} 分鐘` : ''}` }; };
// 要跟著誰看：談心看爸爸，單獨聊天看孩子，桌遊看年紀最小的
export const lead = (m) => (m.value === 'game' ? 'umi' : m.value === 'child' ? m.who.find((id) => !PARENT.includes(id)) : 'dad');
export const timeText = (m) => `週${DAYS[m.day]} ${toText(m.from)}`;
