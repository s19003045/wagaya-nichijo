// 在瀏覽器裡把一整週真的走一遍，找出走不到、來不及做、站在同一點的情況。
// 用法：npm run dev 後，在瀏覽器主控台輸入
//   (await import('/scripts/simulate-week.js')).week()      ← 1 倍速；week(4)、week(15) 是快轉；storm() 是颱風假、rainy() 是整週都下雨
import { FAMILY, DAYS, actAt, blocksOf, toText } from '/src/schedule.js';

export function day(d, rate = 1, sky = 'sun') {
  const { life, reg } = window.home, c = life.clock, dt = rate > 1 ? 0.02 : 0.1, got = {}, was = {}, stuck = new Set(), late = [], near = {}, curtains = [], wash = [];
  let t = 0, n0 = -1, longest = 0; c.playing = true; c.rate = rate; life.sky.forced = sky; life.seek(d, 0.05); const drift = [];
  while (c.day === d && c.min < 1439.6) {
    life.update(dt, (t += dt));
    for (const w of life.people) {
      const b = actAt(w.id, d, c.min), key = `${w.name} ${toText(b.from)} ${b.act}`, took = c.min - b.from;
      if (w.act === b.act && !w.walking && !got[key]) { got[key] = true; if (b.from) { longest = Math.max(longest, took); if (took / (b.to - b.from) > 0.8) late.push(`${key}（走了 ${took.toFixed(1)}／${b.to - b.from} 分）`); } }
      if (w.walking && w.stuck) stuck.add(key);
      const p = w.p.root.position; if (!w.away && (Number.isNaN(p.x + p.y + p.z) || Math.hypot(p.x - 0.2, p.z - 1.2) > 19.5)) drift.push(`${key} ${p.x.toFixed(1)},${p.z.toFixed(1)}`);
    }
    const here = life.people.filter((w) => !w.away && !w.walking);
    here.forEach((a, i) => here.slice(i + 1).forEach((b) => { const m = Math.hypot(a.x - b.x, a.z - b.z); if (m < 0.42) near[`${a.name}「${a.act}」與${b.name}「${b.act}」相距 ${m.toFixed(2)} m`] ??= toText(c.min); }));
    for (const r of ['bedroom', 'piano']) { const on = life.curtainOpen(r); if (r in was && was[r] !== on) curtains.push(`${r === 'piano' ? '主臥室' : '孩子房'}${on ? '拉開' : '收合'} ${toText(c.min)}`); was[r] = on; }
    const n = reg.wash.filter((o) => o.visible).length; if (n !== n0) { if (n0 >= 0) wash.push(`${n}件 ${toText(c.min)}`); n0 = n; }
  }
  const missed = FAMILY.flatMap((f) => blocksOf(f.id, d).map((b) => `${f.name} ${toText(b.from)} ${b.act}`)).filter((k) => !got[k]);
  return { day: `週${DAYS[d]}`, stuck: [...stuck], missed, late, near, curtains, wash, drift: drift.slice(0, 5), longest: +longest.toFixed(1) };
}
export const week = (rate = 1, sky = 'sun') => DAYS.map((_, d) => day(d, rate, sky));
export const storm = (rate = 1) => day(2, rate, 'typhoon'), rainy = (rate = 1) => week(rate, 'rain').map(({ day, stuck, near, drift }) => ({ day, stuck, near, drift }));
