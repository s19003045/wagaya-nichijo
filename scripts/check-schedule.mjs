// 檢查作息資料：活動名稱、時間順序、站位不重疊、浴室一次一人，以及幾件互相接續的事有沒有排對
import { WEEK, STORM, STORM_DAY, SNORE, FAMILY, DAYS, blocks, toText, toMin } from '../src/schedule.js';
import { ACTS, SHOE_SEAT, ROOM_OF } from '../src/activities.js';
import { MOMENTS, NAMES, summary } from './moments.mjs';
import { X, Z, YARD } from '../src/plan.js';
import { sideOf } from '../src/night.js';
import { forecast, typhoon, skyAt } from '../src/forecast.js';
const bad = [], need = (ok, msg) => ok || bad.push(msg), ALL = [0, 1, 2, 3, 4, 5, 6], EVERY = [...ALL, STORM_DAY], KIDS = ['haru', 'natsu', 'umi'], NAME = Object.fromEntries(FAMILY.map((f) => [f.id, f.name]));
const has = (id, d, a) => blocks(id, d).some((b) => b.act === a), now = (d, m) => FAMILY.map(({ id }) => { const act = blocks(id, d).findLast((b) => b.from <= m).act; return { id, act, a: ACTS[act] }; });
const dayName = (d) => (d === STORM_DAY ? '颱風假' : `週${DAYS[d]}`), at = (d, m) => `${dayName(d)} ${toText(m)}`, find = (id, d, a) => blocks(id, d).filter((b) => b.act === a);

for (const { id, name } of FAMILY) need(WEEK[id].length === 7 && STORM[id]?.length, `${name} 不是 7 天，或沒有颱風假的作息`);
for (const d of EVERY) {
  for (const { id, name } of FAMILY) for (const b of blocks(id, d)) {
    const a = ACTS[b.act]; if (!a) { bad.push(`${dayName(d)} ${name}：沒有「${b.act}」這個活動`); continue; }
    need(b.to > b.from, `${at(d, b.from)} ${name}：時間順序有誤`); need(!a.by || a.by[id], `${dayName(d)} ${name}：「${b.act}」沒有替${name}設定位置`);
  }
  if (bad.length) continue;
  for (let m = 0; m < 1440; m++) {
    const all = now(d, m), home = all.filter((w) => w.a.kind !== 'out'), spot = (w) => w.a.by?.[w.id] ?? (w.a.yard ? (w.a.tour ? null : w.a.stage(w.id).at(-1).to) : w.a.spots.length === 1 ? w.a.spots[0] : null);
    for (const w of home) if (w.a.spots) { const n = home.filter((o) => o.a.spots === w.a.spots).length; need(n <= w.a.spots.length, `${at(d, m)}：「${w.act}」有 ${n} 人，只有 ${w.a.spots.length} 個位置`); }
    for (let i = 0; i < home.length; i++) for (let j = i + 1; j < home.length; j++) { const p = spot(home[i]), q = spot(home[j]); if (p && q && !(home[i].a.spots && home[i].a.spots === home[j].a.spots)) need(Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.4, `${at(d, m)}：${NAME[home[i].id]}「${home[i].act}」和${NAME[home[j].id]}「${home[j].act}」擠在同一個位置`); }
    const inside = home.filter((w) => w.a.shut === '浴室門'); need(inside.length < 2 && !(inside.length && home.some((w) => w.act === '盥洗')), `${at(d, m)}：浴室裡同時有兩件事`);
  }
  if (d === STORM_DAY) continue; // 颱風假沒有人出門，也不收窗簾
  for (const { id, name } of FAMILY) {
    const l = blocks(id, d).map((b) => b.act).filter((a, i, l) => !['公司開會', '約會吃中餐'].includes(a) && !(a === '上班' && l[i - 1] === '約會吃中餐')), i = l.indexOf('上班'), k = l.indexOf('摺衣服'); if (i >= 0) need(l[i - 1] === '換衣服' && l[i + 1] === '換衣服', `週${DAYS[d]} ${name}上班前後沒有換衣服`);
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
  for (const { id, name } of FAMILY) { const seen = new Set(); for (let m = 0; m < 330; m++) seen.add(sideOf(id, d, m)); need(seen.size === 3, `週${DAYS[d]} ${name} 整晚沒有翻身`); need(has(id, d, '洗澡'), `週${DAYS[d]} ${name} 沒有洗澡`); }
  for (const { id, name } of FAMILY) need(blocks(id, d).filter((b) => b.from > 1000 && b.from < 1300 && ACTS[b.act].kind === 'meal').length === 1, `週${DAYS[d]} ${name} 沒有剛好吃一次晚餐`);
}
for (const [n, a] of Object.entries(ACTS)) if (a.kind === 'out') need(a.legs?.()[0].pose === 'lace', `「${n}」出門前沒有坐下來穿鞋`);
need(YARD.every(([a, b, c, e]) => a > X.MID && c < X.E && b > Z.N && e < Z.HALL), '倉鼠放風的範圍超出小孩們的臥室');
for (const [id, list] of Object.entries({ dad: ['邊用電腦邊吃晚餐', '公司開會', '腳趾抽筋'], haru: ['靠在床頭滑手機', '躺在床上滑手機', '邊吹頭髮邊滑手機', '邊吃晚餐邊寫作業', '跟倉鼠玩'], natsu: ['邊吃晚餐邊寫作業', '跟倉鼠玩', '腳趾抽筋'], umi: ['睡在媽媽旁邊', '靠牆玩平板', '跟倉鼠玩'] })) for (const a of list) need(ALL.some((d) => has(id, d, a)), `${NAME[id]} 一週內沒有「${a}」`);
if (!bad.length) for (const id of ['dad', 'mom']) SNORE[id].forEach((l, d) => l.forEach(([a, b]) => { for (let m = toMin(a); m < toMin(b); m++) need(blocks(id, d).findLast((q) => q.from <= m).act === '睡覺', `${at(d, m)} ${NAME[id]} 打呼時人沒有在睡覺`); }));
// 爸媽睡前聊天大約兩天一次；每個孩子每週剛好一次、和爸爸或媽媽其中一個人單獨聊天，而且房間裡真的只有兩個人；假日晚上全家玩桌遊
if (!bad.length) {
const TALK = ['在餐桌旁聊天', '躺在床上聊天'], late = (d, a) => ['dad', 'mom'].every((id) => find(id, d, a).some((b) => b.from >= 1230 && b.to - b.from >= 15)), bedtime = ALL.filter((d) => TALK.some((a) => late(d, a))); need(bedtime.length >= 3 && bedtime.length <= 5 && ALL.every((d) => bedtime.includes(d) || bedtime.includes((d + 1) % 7)), `爸媽睡前聊天應該大約兩天一次，現在是${bedtime.map((d) => `週${DAYS[d]}`).join('、')}`);
// 多半在餐桌旁，偶爾才是躺在床上：兩個人都洗好澡了，聊完就睡
{ const table = MOMENTS.filter((m) => has('dad', m.day, TALK[0]) && m.value === 'couple' && find('dad', m.day, TALK[0]).some((b) => b.from === m.from)).length, bed = ALL.filter((d) => late(d, TALK[1])); need(bed.length >= 1 && bed.length <= 2 && table >= bed.length + 2, `爸媽聊天應該多半在餐桌旁、偶爾在床上，現在是 ${table} 次和 ${bed.length} 次`);
  for (const d of ALL) for (const id of ['dad', 'mom']) for (const b of find(id, d, TALK[1])) { const l = blocks(id, d); need(l.find((q) => q.from === b.to)?.act === '睡覺' && l.some((q) => q.act === '洗澡' && q.to <= b.from), `週${DAYS[d]} ${NAME[id]}躺在床上聊天的前後不對，應該洗過澡、聊完就睡`); } }
// 每週一次在外面約會吃中餐、一次在庭園散步聊天，兩個人的時間要一樣
for (const a of ['約會吃中餐', '庭園散步聊天']) { const days = (id) => ALL.flatMap((d) => find(id, d, a).map((b) => `${d}-${b.from}-${b.to}`)); need(days('dad').length === 1 && days('dad').join() === days('mom').join(), `爸媽「${a}」應該每週一次，而且兩個人同時`); }
for (const m of MOMENTS) {
  const D = `${at(m.day, m.from)} ${NAMES[m.value]}`; if (m.value === 'couple') need(m.who.join() === 'dad,mom', `${D}：兩個人的時間沒有對上`); if (m.value === 'game') need(m.who.length === 5, `${D}：不是全家都在`); if (m.value !== 'child') continue;
  const big = m.who.filter((id) => !KIDS.includes(id)), kid = m.who.filter((id) => KIDS.includes(id)); if (big.length !== 1 || kid.length !== 1) { bad.push(`${D}：應該是一個大人陪一個孩子，現在是 ${m.who.map((id) => NAME[id]).join('、')}`); continue; }
  const act = (id) => blocks(id, m.day).find((b) => b.from === m.from).act; need(ACTS[act(big[0])].kid === kid[0] && act(kid[0]).includes(NAME[big[0]]), `${D}：${NAME[big[0]]}和${NAME[kid[0]]}說的不是同一件事`); need(m.to - m.from >= 15, `${D}：時間太短`);
  const [x, z] = ACTS[act(kid[0])].by[kid[0]], room = ROOM_OF(x, z);
  for (const { id, name } of FAMILY) if (!m.who.includes(id)) for (const b of blocks(id, m.day)) if (b.from < m.to && b.to > m.from) { const a = ACTS[b.act]; need(a.kind === 'out' || !(a.by ? [a.by[id]] : a.spots).some((p) => ROOM_OF(p[0], p[1]) === room), `${D}：${name}「${b.act}」也在同一個房間，不是單獨聊天`); }
}
for (const k of KIDS) { const n = MOMENTS.filter((m) => m.value === 'child' && m.who.includes(k)).length; need(n === 1, `${NAME[k]}一週應該剛好和爸爸或媽媽單獨聊天一次，現在是 ${n} 次`); } for (const p of ['dad', 'mom']) need(MOMENTS.some((m) => m.value === 'child' && m.who.includes(p)), `${NAME[p]}一週內沒有單獨陪哪個孩子聊天`);
for (const d of [5, 6]) need(MOMENTS.some((m) => m.day === d && m.value === 'game' && m.from >= 1080 && m.to - m.from >= 40), `週${DAYS[d]}晚上全家沒有一起玩桌遊`);
// 爸爸和孩子不是只有聊天：常常陪小海開發遊戲，跟小夏推來推去；媽媽常常在睡前坐在客廳小桌子前面，和孩子們聊天、聽故事
{ const list = (v) => MOMENTS.filter((m) => m.value === v), days = (v) => new Set(list(v).map((m) => m.day)).size, mins = (l) => l.reduce((s, m) => s + m.to - m.from, 0), WITH = { make: 'dad,umi', play: 'dad,natsu' };
  for (const [v, who] of Object.entries(WITH)) { need(days(v) >= 3, `一週只有 ${days(v)} 天${NAMES[v]}`); for (const m of list(v)) need(m.who.join() === who, `${at(m.day, m.from)} ${NAMES[v]}：兩個人的時間沒有對上`); }
  need(list('make').every((m) => m.to - m.from >= 20) && mins(list('make')) > 2 * mins(list('child').filter((m) => m.who.includes('umi'))), '小海和大人在一起時，應該多半是在開發遊戲，不是聊天');
  need(list('play').every((m) => m.to - m.from >= 9 && m.to - m.from <= 20) && list('play').length > list('child').filter((m) => m.who.includes('natsu')).length, '爸爸和小夏應該常常推來推去、偶爾才坐下來聊天');
  need(days('story') >= 3, `媽媽一週只有 ${days('story')} 天睡前和孩子聽故事`); for (const m of list('story')) need(m.who[0] === 'mom' && m.who.length > 1 && !m.who.includes('dad') && m.from >= 1200 && m.who.slice(1).every((k) => blocks(k, m.day).filter((b) => b.act === '睡覺' && b.from > 1080).every((b) => b.from >= m.to)), `${at(m.day, m.from)} ${NAMES.story}：應該是媽媽和孩子們，在睡前`);
  need(KIDS.every((k) => list('story').some((m) => m.who.includes(k))), '有孩子整個星期都沒有和媽媽聽故事'); }
}
if (!bad.length) {
// 假日在庭園運動，小春在旁邊拍大家，也有自己一個人拍的時候
const SPORT = ['沿著街道慢跑', '騎腳踏車', '打羽球'], PLAYERS = ['dad', 'mom', 'natsu', 'umi'], sporty = (id, d) => blocks(id, d).filter((b) => SPORT.includes(b.act));
need([5, 6].some((d) => PLAYERS.every((id) => sporty(id, d).length) && has('haru', d, '庭園攝影')), '假日沒有全家到庭園運動'); for (const a of SPORT) need([5, 6].some((d) => FAMILY.some((f) => has(f.id, d, a))), `假日沒有人${a}`);
for (const d of [5, 6]) for (const f of FAMILY) for (const b of find(f.id, d, '打羽球')) for (let m = b.from + 8; m < b.to - 5; m++) { const on = PLAYERS.filter((id) => now(d, m).find((w) => w.id === id).act === '打羽球'), left = on.filter((id) => ['dad', 'mom'].includes(id)).length; need(left > 0 && left < on.length, `${at(d, m)}：打羽球時球網有一邊沒有人`); }
{ let solo = 0, crowd = 0; for (const d of ALL) for (const b of find('haru', d, '庭園攝影')) for (let m = b.from; m < b.to; m++) { const n = PLAYERS.filter((id) => sporty(id, d).some((q) => q.from <= m && m < q.to)).length; if (!n) solo++; if (n >= 3) crowd++; } need(solo >= 20 && crowd >= 40, `小春應該有時自己拍庭園、有時拍大家運動，現在是 ${solo}、${crowd} 分鐘`); }
for (const d of ALL) for (const f of FAMILY) for (const b of blocks(f.id, d)) if (ACTS[b.act].yard) need(b.to - b.from >= 24 && b.from >= 360 && b.to <= 1200, `${at(d, b.from)} ${f.name}「${b.act}」太短，或時間太早太晚`);
// 孩子們喜歡做的事
for (const a of ['拉筋劈腿', '跳舞']) need([5, 6].some((d) => has('natsu', d, a)), `小夏假日沒有${a}`); need(ALL.filter((d) => has('umi', d, '跳高碰門框')).length >= 5, '小海應該常常跳高碰門框'); for (const a of ['玩積木', '發明小東西', '做實驗']) need(ALL.filter((d) => has('umi', d, a)).length >= 2, `小海一週內很少${a}`); need(ALL.filter((d) => has('haru', d, '畫畫')).length >= 3, '小春很少畫畫');
// 單槓：小海偶爾自己吊著盪；爸爸拉單槓時，一週有幾天小夏或小海來說借過，而且爸爸真的還吊在門口
{ const n = ALL.filter((d) => has('umi', d, '盪單槓')).length, visit = ALL.flatMap((d) => ['natsu', 'umi'].flatMap((id) => find(id, d, '跟爸爸說借過').map((b) => ({ ...b, id, d })))); need(n >= 1 && n <= 3, `小海一週盪單槓 ${n} 天，應該是偶爾`); need(visit.length >= 2 && visit.length <= 5 && ['natsu', 'umi'].every((id) => visit.some((v) => v.id === id)), '小夏和小海都應該偶爾來跟爸爸說借過'); need(new Set(visit.map((v) => v.d)).size === visit.length, '同一天有兩個孩子擠在單槓旁邊');
  for (const v of visit) need(find('dad', v.d, '引體向上').some((b) => b.from <= v.from && b.to >= v.to) && v.to - v.from >= 10, `${at(v.d, v.from)} ${NAME[v.id]}說借過時爸爸不在單槓上`); }
// 爸爸睡前小酌：大約三天一次，啤酒和紅酒都有；一週煮一次宵夜配酒，喝完就去睡
{ const DRINK = ['小酌紅酒', '吃宵夜配啤酒'], nights = ALL.filter((d) => DRINK.some((a) => has('dad', d, a))); need(nights.length >= 2 && nights.length <= 3 && nights.every((d, i) => { const g = (nights[(i + 1) % nights.length] - d + 7) % 7 || 7; return g >= 2 && g <= 4; }), `爸爸睡前小酌應該大約三天一次，現在是${nights.map((d) => `週${DAYS[d]}`).join('、')}`); need(DRINK.every((a) => ALL.some((d) => has('dad', d, a))), '爸爸小酌應該有時喝紅酒、有時喝啤酒'); need(ALL.filter((d) => has('dad', d, '煮宵夜')).length === 1, '爸爸應該一週煮一次宵夜');
  for (const d of nights) { const l = blocks('dad', d), i = l.findIndex((b) => DRINK.includes(b.act)); need(l[i + 1]?.act === '睡覺' && i + 2 === l.length && l[i].from >= 1260, `週${DAYS[d]} 爸爸小酌完沒有接著睡覺`); if (l[i].act === '吃宵夜配啤酒') need(l[i - 1].act === '煮宵夜' && l[i - 2].act === '拿食材', `週${DAYS[d]} 宵夜之前沒有拿食材、煮宵夜`); } }
// 颱風假：全家都在家，一起做手工藝、烤點心
for (const f of FAMILY) need(blocks(f.id, STORM_DAY).every((b) => ACTS[b.act].kind !== 'out' && !ACTS[b.act].yard) && has(f.id, STORM_DAY, '一起做手工藝') && has(f.id, STORM_DAY, '吃剛烤好的點心'), `颱風假 ${f.name} 應該待在家裡，一起做手工藝、吃點心`); need(FAMILY.some((f) => has(f.id, STORM_DAY, '做烘焙')), '颱風假沒有人烘焙');
// 天氣：出太陽最多、陰天其次、下雨最少而且一下子就停；有人在庭園時不下雨；颱風假只在平日
const n = { sun: 0, cloud: 0, rain: 0, typhoon: 0 }; for (let w = 2900; w < 3100; w++) { need(typhoon(w) < 5, '颱風假排到週末了'); for (const d of ALL) { for (let m = 0; m < 1440; m += 5) n[skyAt(w, d, m)]++; for (const r of forecast(w, d).filter((q) => q.kind === 'rain')) { need(r.to - r.from <= 45, '一場雨下太久'); for (const f of FAMILY) for (const b of blocks(f.id, d)) need(!ACTS[b.act].yard || b.to <= r.from || b.from >= r.to, `${at(d, r.from)} 自然變化的雨下在${f.name}「${b.act}」的時候`); } } } need(n.sun > 2 * n.cloud && n.cloud > n.typhoon + n.rain && n.rain > 0, `天氣比例不對：${JSON.stringify(n)}`);
}
if (bad.length) { console.error([...new Set(bad)].slice(0, 60).join('\n')); process.exit(1); }
console.log(`作息資料檢查通過：5 人 × 7 天，加上颱風假\n相處時刻：${summary()}`);
