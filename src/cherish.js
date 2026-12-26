// 「我們重視的事」面板，和正在發生時跳出來的愛心按鈕
import { DAYS, FAMILY, toText } from './schedule.js';
import { VALUES, MOMENTS, momentAt, nowText, whoText, totals } from './values.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const TONE = { couple: '#ffb9a3', child: '#bfe3d2', game: '#ffdf8a' };

export function makeCherish(root, pill, clock, onPick) {
  const list = root.querySelector('.list'), cells = [];
  for (const v of VALUES) {
    const sum = totals(v.id), art = el('article'), say = el('div', 'say'), week = el('div', 'week'); art.style.setProperty('--k', TONE[v.id]);
    say.append(el('h3', '', v.name), el('p', '', v.text), el('small', '', sum.text)); art.append(say, week);
    DAYS.forEach((d, i) => {
      const day = el('div', 'day'); day.append(el('b', '', d));
      for (const m of sum.list.filter((o) => o.day === i)) {
        const b = el('button'), who = el('span', 'faces'); b.setAttribute('aria-label', `週${d} ${toText(m.from)}–${toText(m.to)} ${whoText(m)}，點了去看`); b.title = `${toText(m.from)}–${toText(m.to)} ${whoText(m)}`;
        if (m.value === 'game') who.textContent = '全家'; else for (const id of m.who) { const f = FAMILY.find((o) => o.id === id), s = el('i', '', FACE(f)); s.style.setProperty('--c', f.color); who.append(s); }
        b.append(who, el('em', '', toText(m.from))); b.onclick = () => onPick(m); day.append(b); cells.push([m, b]);
      }
      week.append(day);
    });
    list.append(art);
  }
  let shown = null; const word = pill.querySelector('span'); pill.onclick = () => shown && onPick(shown, true);
  return {
    // 名字牌上的時間到了就亮起來
    update() {
      const now = momentAt(clock.day, clock.min)[0] ?? null; if (now === shown) return; shown = now; pill.hidden = !now; if (now) { word.textContent = nowText(now); pill.setAttribute('aria-label', `${nowText(now)}，點了去看`); }
      for (const [m, b] of cells) b.toggleAttribute('data-now', m === now);
    },
    get now() { return shown; }, get isOpen() { return !root.hidden; }, open() { root.hidden = false; }, close() { root.hidden = true; }, moments: MOMENTS,
  };
}
export const FACE = (f) => (f.name.at(-1));
