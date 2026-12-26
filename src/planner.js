// 一週作息表：全家看一天，或一個人看七天
import { DAYS, FAMILY, STORM_DAY, blocksOf, planOf, toText } from './schedule.js';
import { ACTS, KINDS } from './activities.js';

const FROM = 300, SPAN = 1440 - FROM; // 時間軸從早上 5 點畫起；更早的抽筋、上廁所、滾下床列在左邊的「半夜」欄
// 放不下全名時用的簡稱；連簡稱也放不下就只留顏色
const SHORT = { 在餐桌旁聊天: '聊天', 躺在床上聊天: '聊天', 陪小海開發遊戲: '做遊戲', 和爸爸一起開發遊戲: '做遊戲', '跟小夏推來推去': '推推', 跟爸爸推來推去: '推推', 和孩子們聊天聽故事: '故事', 和媽媽聊天聽故事: '故事', '陪小春單獨聊天': '聊天', '陪小夏單獨聊天': '聊天', 陪小海單獨聊天: '聊天', 和爸爸單獨聊天: '聊天', 和媽媽單獨聊天: '聊天', 全家玩桌遊: '桌遊', 吃早餐: '早餐', 吃中餐: '中餐', 吃晚餐: '晚餐', 邊看影片邊吃晚餐: '影片晚餐', 準備早餐: '備餐', 準備中餐: '備餐', 準備晚餐: '備餐', 幫忙煮飯: '幫忙', 超慢跑: '慢跑', 引體向上: '單槓', 盪單槓: '盪單槓', 跟爸爸說借過: '借過', 小酌紅酒: '小酌', 煮宵夜: '宵夜', 吃宵夜配啤酒: '宵夜＋啤酒', 滑手機: '手機', 靠在床頭滑手機: '手機', 靠牆玩平板: '平板', 端菜上桌: '端菜', 幫忙端菜: '端菜', 邊吃晚餐邊寫作業: '晚餐＋作業', 邊用電腦邊吃晚餐: '晚餐', 邊用電腦邊吃中餐: '中餐', 公司開會: '開會', 跟倉鼠玩: '倉鼠', 躺在床上滑手機: '手機', 用平板: '平板', 用筆電: '筆電', 做烘焙: '烘焙', 做手工藝: '手工藝', '看 YouTube': 'YouTube', 看雜誌: '雜誌', '寫 Scratch 遊戲': 'Scratch', '看 chat': 'chat', 用客廳電腦: '電腦', '彈鋼琴（主臥室）': '鋼琴', '彈鋼琴（小孩們的臥室）': '鋼琴', 衣服裝洗衣袋: '裝洗袋', 摺衣服: '摺衣', 晾衣服: '晾衣', 收衣服: '收衣', '去文具店買文具': '文具店', 約會吃中餐: '約會', 庭園散步聊天: '散步', 沿著街道慢跑: '跑步', 騎腳踏車: '單車', 打羽球: '羽球', 庭園攝影: '攝影', 拉筋劈腿: '劈腿', 跳高碰門框: '跳高', 玩積木: '積木', 發明小東西: '發明', 做實驗: '實驗', 一起做手工藝: '手工藝', 吃剛烤好的點心: '點心', 去跳舞運動: '跳舞', 外出採買: '採買', 冰箱放食材: '放食材', 睡在媽媽旁邊: '媽媽旁', '吹頭髮（主臥室）': '吹頭髮', '吹頭髮（小春床邊）': '吹頭髮', 邊吹頭髮邊滑手機: '吹頭髮', };
const NIGHT = { 躺在床上滑手機: '滑手機', 小腿抽筋: '抽筋', 腳趾抽筋: '抽筋', 上廁所: '廁所', 睡到床下: '滾下床', 跟倉鼠玩: '倉鼠' };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

export function makePlanner(root, clock, onPick) {
  let who = 'all', shownKey = '';
  const tabs = root.querySelector('.who'), body = root.querySelector('.grid'), legend = root.querySelector('.legend'), title = root.querySelector('h2');
  for (const [id, name] of [['all', '全家'], ...FAMILY.map((f) => [f.id, f.name])]) { const b = el('button', '', name); b.dataset.id = id; b.onclick = () => { who = id; draw(true); }; tabs.append(b); }
  for (const k of Object.values(KINDS)) { const s = el('span', '', k[0]); s.style.setProperty('--k', k[1]); legend.append(s); }

  function draw(force) {
    const storm = (d) => planOf(d) === STORM_DAY, key = who + (who === 'all' ? clock.day : '') + DAYS.map((_, d) => +storm(d)).join(''); if (!force && key === shownKey) return mark(); shownKey = key;
    tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === who));
    const person = FAMILY.find((f) => f.id === who); title.textContent = person ? `${person.name}的一週` : `週${DAYS[clock.day]}・全家${storm(clock.day) ? '・颱風假' : ''}`;
    body.replaceChildren(); const axis = el('div', 'axis'); for (let h = 5; h < 24; h++) { const t = el('i', h % 3 ? 'minor' : '', h); t.style.left = `${((h * 60 - FROM) / SPAN) * 100}%`; axis.append(t); } const ar = el('div', 'row head'); ar.append(el('b', '', ''), el('em', '', '半夜'), axis); body.append(ar);
    const rows = person ? DAYS.map((d, i) => [`週${d}`, person.id, i, person.color]) : FAMILY.map((f) => [f.name, f.id, clock.day, f.color]);
    for (const [label, id, day, color] of rows) {
      const row = el('div', 'row'), name = el('b', '', label), bar = el('div', 'bar'); name.style.setProperty('--c', color); row.dataset.day = day; const eve = el('div', 'eve'); row.append(name, eve, bar); if (person && storm(day)) eve.append(el('span', '', '颱風假'));
      for (const s of blocksOf(id, day)) if (s.from < FROM && NIGHT[s.act]) { const b = el('button', '', `${toText(s.from).slice(1)} ${NIGHT[s.act]}`); b.style.setProperty('--k', KINDS[ACTS[s.act].kind][1]); b.title = `${toText(s.from)}–${toText(s.to)} ${s.act}`; b.setAttribute('aria-label', `${label} 半夜 ${b.title}`); b.onclick = () => onPick(id, day, s.act === '睡到床下' ? s.from - 1.5 : s.from + (s.to - s.from) / 2); eve.append(b); }
      for (const s of blocksOf(id, day)) {
        if (s.to <= FROM) continue; const a = Math.max(s.from, FROM), w = ((s.to - a) / SPAN) * 100, kind = ACTS[s.act].kind, b = el('button', '', s.act.startsWith('澆花') ? '澆花' : s.act.startsWith('收窗簾') ? '收窗簾' : s.act); b.dataset.short = SHORT[s.act] ?? ''; b.style.cssText = `left:${((a - FROM) / SPAN) * 100}%;width:${w}%;--k:${KINDS[kind][1]}`; b.title = `${toText(s.from)}–${s.to === 1440 ? '24:00' : toText(s.to)} ${s.act}`; b.setAttribute('aria-label', `${label} ${b.title}`); b.onclick = () => onPick(id, day, a + Math.min(4, (s.to - a) / 2)); bar.append(b);
      }
      body.append(row);
    }
    fit(); body.append(el('div', 'now')); mark();
  }
  // 依實際寬度決定放全名、簡稱或只留顏色
  function fit() {
    const all = [...body.querySelectorAll('.bar button')], over = (l) => l.map((b) => [b, b.scrollWidth > b.clientWidth]).filter(([, o]) => o).map(([b]) => b);
    const a = over(all); a.forEach((b) => { if (b.dataset.short) b.textContent = b.dataset.short; }); over(a).forEach((b) => b.classList.add('slim'));
  }
  addEventListener('resize', () => { if (!root.hidden) draw(true); });
  function mark() { const n = body.querySelector('.now'); if (!n) return; n.style.setProperty('--at', clock.min < FROM ? `calc(var(--name) + (var(--eve) - 10px) * ${clock.min / FROM})` : `calc(var(--name) + var(--eve) + (100% - var(--name) - var(--eve)) * ${(clock.min - FROM) / SPAN})`); body.querySelectorAll('.row[data-day]').forEach((r) => r.classList.toggle('today', who !== 'all' && +r.dataset.day === clock.day)); }
  return { draw, open(id) { if (id) who = id; root.hidden = false; draw(true); const g = body.parentElement; g.scrollLeft = ((clock.min - FROM) / SPAN) * g.scrollWidth - g.clientWidth / 2; }, close() { root.hidden = true; }, get isOpen() { return !root.hidden; }, get who() { return who; } };
}
