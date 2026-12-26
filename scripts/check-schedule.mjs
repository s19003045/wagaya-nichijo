// 檢查作息資料：活動名稱、時間順序、站位不重疊、浴室一次一人，以及幾件互相接續的事有沒有排對
import { WEEK, SNORE, FAMILY, DAYS, blocks, toText, toMin } from '../src/schedule.js';
import { ACTS, SHOE_SEAT, ROOM_OF } from '../src/activities.js';
import { MOMENTS, VALUES, totals } from '../src/values.js';
import { X, Z, YARD } from '../src/plan.js';
import { sideOf } from '../src/night.js';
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
    const inside = home.filter((w) => w.a.shut === '浴室門'); need(inside.length < 2 && !(inside.length && home.some((w) => w.act === '盥洗')), `${at(d, m)}：浴室裡同時有兩件事`);
  }
  for (const { id, name } of FAMILY) {
    const l = blocks(id, d).map((b) => b.act).filter((a) => a !== '公司開會'), i = l.indexOf('上班'), k = l.indexOf('摺衣服'); if (i >= 0) need(l[i - 1] === '換衣服' && l[i + 1] === '換衣服', `週${DAYS[d]} ${name}上班前後沒有換衣服`);
    if (k >= 0) need(l.slice(0, k).includes('收衣服') && l[k + 1] === '收進衣櫃', `週${DAYS[d]} ${name}摺衣服前後沒有接上收衣服與收進衣櫃`);
  }
  for (const [room, who] of [['小孩們的臥室', KIDS], ['主臥室', ['dad', 'mom']]]) need(who.filter((id) => has(id, d, `收窗簾（${room}）`)).length === 1, `週${DAYS[d]} ${room}的窗簾沒有在睡前收合`);
  need(KIDS.filter((k) => has(k, d, '倒垃圾')).length === 1, `週${DAYS[d]} 應該有一個孩子倒垃圾`);
}
// 煮好了 → 掌廚的人叫大家並端菜 → 在家的孩子都來幫忙 → 開飯；出門前坐下來穿鞋；倉鼠只在小孩們的臥室跑；整晚會翻身
if (!bad.length) for (const d of ALL) {
  for (const a of ['準備中餐', '準備晚餐']) for (const { id, name } of FAMILY) { const l = blocks(id, d), i = l.findIndex((b) => b.act === a), s = l[i + 1]; if (i < 0) continue; if (s.act !== '端菜上桌' || ACTS[l[i + 2].act].kind !== 'meal') { bad.push(`週${DAYS[d]} ${a}後${name}沒有端菜上桌再開飯`); continue; }
    for (const k of KIDS) if (ACTS[blocks(k, d).findLast((b) => b.from <= s.from).act].kind !== 'out') need(blocks(k, d).some((b) => b.act === '幫忙端菜' && b.from > s.from && b.to === s.to), `週${DAYS[d]} ${a}後在家的${NAME[k]}沒有幫忙端菜`); }
  for (const m of new Set(FAMILY.flatMap((f) => blocks(f.id, d).map((b) => b.from)))) need(FAMILY.filter((f) => blocks(f.id, d).some((b, i, l) => b.from === m && ACTS[b.act].kind === 'out' && ACTS[l[i - 1]?.act]?.kind !== 'out')).length <= SHOE_SEAT.length, `${at(d, m)}：同時要坐下來穿鞋的人太多`);
  for (const { id, name } of FAMILY) { const seen = new Set(); for (let m = 0; m < 330; m++) seen.add(sideOf(id, d, m)); need(seen.size === 3, `週${DAYS[d]} ${name} 整晚沒有翻身`); }
  for (const { id, name } of FAMILY) need(blocks(id, d).filter((b) => b.from > 1000 && ACTS[b.act].kind === 'meal').length === 1, `週${DAYS[d]} ${name} 沒有剛好吃一次晚餐`);
}
for (const [n, a] of Object.entries(ACTS)) if (a.kind === 'out') need(a.legs?.()[0].pose === 'lace', `「${n}」出門前沒有坐下來穿鞋`);
need(YARD.every(([a, b, c, e]) => a > X.MID && c < X.E && b > Z.N && e < Z.HALL), '倉鼠放風的範圍超出小孩們的臥室');
for (const [id, list] of Object.entries({ dad: ['邊用電腦邊吃晚餐', '公司開會', '腳趾抽筋'], haru: ['靠在床頭滑手機', '躺在床上滑手機', '邊吹頭髮邊滑手機', '邊吃晚餐邊寫作業', '跟倉鼠玩'], natsu: ['邊吃晚餐邊寫作業', '跟倉鼠玩', '腳趾抽筋'], umi: ['睡在媽媽旁邊', '靠牆玩平板', '跟倉鼠玩'] })) for (const a of list) need(ALL.some((d) => has(id, d, a)), `${NAME[id]} 一週內沒有「${a}」`);
if (!bad.length) for (const id of ['dad', 'mom']) SNORE[id].forEach((l, d) => l.forEach(([a, b]) => { for (let m = toMin(a); m < toMin(b); m++) need(blocks(id, d).findLast((q) => q.from <= m).act === '睡覺', `${at(d, m)} ${NAME[id]} 打呼時人沒有在睡覺`); }));
// 這個家重視的事：爸媽每天都有時間談心；爸爸、媽媽都會和每個孩子單獨聊天，而且房間裡真的只有兩個人；假日晚上全家玩桌遊
if (!bad.length) {
for (const d of ALL) need(MOMENTS.some((m) => m.day === d && m.value === 'couple' && m.who.join() === 'dad,mom' && m.to - m.from >= 15), `週${DAYS[d]} 爸爸媽媽沒有坐下來談心`);
for (const m of MOMENTS) {
  const D = `${at(m.day, m.from)} ${VALUES.find((v) => v.id === m.value).name}`; if (m.value === 'couple') need(m.who.join() === 'dad,mom', `${D}：兩個人的時間沒有對上`); if (m.value === 'game') need(m.who.length === 5, `${D}：不是全家都在`); if (m.value !== 'child') continue;
  const big = m.who.filter((id) => !KIDS.includes(id)), kid = m.who.filter((id) => KIDS.includes(id)); if (big.length !== 1 || kid.length !== 1) { bad.push(`${D}：應該是一個大人陪一個孩子，現在是 ${m.who.map((id) => NAME[id]).join('、')}`); continue; }
  const act = (id) => blocks(id, m.day).find((b) => b.from === m.from).act; need(ACTS[act(big[0])].kid === kid[0] && act(kid[0]).includes(NAME[big[0]]), `${D}：${NAME[big[0]]}和${NAME[kid[0]]}說的不是同一件事`); need(m.to - m.from >= 15, `${D}：時間太短`);
  const [x, z] = ACTS[act(kid[0])].by[kid[0]], room = ROOM_OF(x, z);
  for (const { id, name } of FAMILY) if (!m.who.includes(id)) for (const b of blocks(id, m.day)) if (b.from < m.to && b.to > m.from) { const a = ACTS[b.act]; need(a.kind === 'out' || !(a.by ? [a.by[id]] : a.spots).some((p) => ROOM_OF(p[0], p[1]) === room), `${D}：${name}「${b.act}」也在同一個房間，不是單獨聊天`); }
}
for (const p of ['dad', 'mom']) for (const k of KIDS) need(MOMENTS.some((m) => m.value === 'child' && m.who.includes(p) && m.who.includes(k)), `${NAME[p]}一週內沒有和${NAME[k]}單獨聊天`);
for (const k of KIDS) need(MOMENTS.filter((m) => m.value === 'child' && m.who.includes(k)).length >= 2, `${NAME[k]}一週和爸媽單獨聊天不到兩次`);
for (const d of [5, 6]) need(MOMENTS.some((m) => m.day === d && m.value === 'game' && m.from >= 1080 && m.to - m.from >= 40), `週${DAYS[d]}晚上全家沒有一起玩桌遊`);
}
if (bad.length) { console.error([...new Set(bad)].slice(0, 60).join('\n')); process.exit(1); }
console.log(`作息資料檢查通過：5 人 × 7 天\n重視的事：${VALUES.map((v) => `${v.name} ${totals(v.id).text}`).join('；')}`);
