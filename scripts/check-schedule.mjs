// 檢查作息資料：活動名稱、時間順序、站位不重疊、浴室一次一人，以及幾件互相接續的事有沒有排對
import { WEEK, SNORE, FAMILY, DAYS, blocks, toText, toMin } from '../src/schedule.js';
import { ACTS } from '../src/activities.js';
const bad = [], need = (ok, msg) => ok || bad.push(msg), ALL = [0, 1, 2, 3, 4, 5, 6], KIDS = ['haru', 'natsu', 'umi'], NAME = Object.fromEntries(FAMILY.map((f) => [f.id, f.name]));
const has = (id, d, a) => blocks(id, d).some((b) => b.act === a), now = (d, m) => FAMILY.map(({ id }) => { const act = blocks(id, d).findLast((b) => b.from <= m).act; return { id, act, a: ACTS[act] }; });
const at = (d, m) => `週${DAYS[d]} ${toText(m)}`;

for (const { id, name } of FAMILY) need(WEEK[id].length === 7, `${name} 不是 7 天`);
for (const d of ALL) {
  for (const { id, name } of FAMILY) for (const b of blocks(id, d)) {
    const a = ACTS[b.act]; if (!a) { bad.push(`週${DAYS[d]} ${name}：沒有「${b.act}」這個活動`); continue; }
    need(b.to > b.from, `${at(d, b.from)} ${name}：時間順序有誤`); need(!a.by || a.by[id], `週${DAYS[d]} ${name}：「${b.act}」沒有替${name}設定位置`);
  }
  if (bad.length) continue;
  for (let m = 0; m < 1440; m++) {
    const all = now(d, m), home = all.filter((w) => w.a.kind !== 'out'), spot = (w) => w.a.by?.[w.id] ?? (w.a.spots.length === 1 ? w.a.spots[0] : null);
    for (const w of home) if (w.a.spots) { const n = home.filter((o) => o.a.spots === w.a.spots).length; need(n <= w.a.spots.length, `${at(d, m)}：「${w.act}」有 ${n} 人，只有 ${w.a.spots.length} 個位置`); }
    for (let i = 0; i < home.length; i++) for (let j = i + 1; j < home.length; j++) { const p = spot(home[i]), q = spot(home[j]); if (p && q && home[i].a.spots !== home[j].a.spots) need(Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.4, `${at(d, m)}：${NAME[home[i].id]}「${home[i].act}」和${NAME[home[j].id]}「${home[j].act}」擠在同一個位置`); }
    const inside = home.filter((w) => w.a.shut); need(inside.length < 2 && !(inside.length && home.some((w) => w.act === '盥洗')), `${at(d, m)}：浴室裡同時有兩件事`);
  }
  for (const { id, name } of FAMILY) {
    const l = blocks(id, d).map((b) => b.act), i = l.indexOf('上班'), k = l.indexOf('摺衣服'); if (i >= 0) need(l[i - 1] === '換衣服' && l[i + 1] === '換衣服', `週${DAYS[d]} ${name}上班前後沒有換衣服`);
    if (k >= 0) need(l.slice(0, k).includes('收衣服') && l[k + 1] === '收進衣櫃', `週${DAYS[d]} ${name}摺衣服前後沒有接上收衣服與收進衣櫃`);
  }
  for (const [room, who] of [['小孩們的臥室', KIDS], ['主臥室', ['dad', 'mom']]]) need(who.filter((id) => has(id, d, `收窗簾（${room}）`)).length === 1, `週${DAYS[d]} ${room}的窗簾沒有在睡前收合`);
  need(KIDS.filter((k) => has(k, d, '倒垃圾')).length === 1, `週${DAYS[d]} 應該有一個孩子倒垃圾`);
}
if (!bad.length) for (const id of ['dad', 'mom']) SNORE[id].forEach((l, d) => l.forEach(([a, b]) => { for (let m = toMin(a); m < toMin(b); m++) need(blocks(id, d).findLast((q) => q.from <= m).act === '睡覺', `${at(d, m)} ${NAME[id]} 打呼時人沒有在睡覺`); }));
if (bad.length) { console.error([...new Set(bad)].slice(0, 60).join('\n')); process.exit(1); }
console.log('作息資料檢查通過：5 人 × 7 天');
