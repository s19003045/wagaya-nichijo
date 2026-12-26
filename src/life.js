// 讓家人照作息過日子：時鐘、走路、坐下、開門、螢幕與棉被
import * as THREE from 'three';
import { FAMILY, actAt, blocks, blocksOf, planOf } from './schedule.js';
import { ACTS, FEAST, ROOM_OF, TOUR } from './activities.js';
import { DETOUR, BIKES, RIDE, GATE, ground, indoors } from './grounds.js';
import { makeWeather } from './weather.js';
import { badminton } from './sports.js';
import { HOP } from './hobbies.js';
import './evening.js';
import { makePerson } from './people.js';
import { food } from './habits.js';
import { playground } from './hamster.js';
import { talks } from './talk.js';
import { gameTable, aura } from './together.js';
import { bonds, GAME } from './bond.js';
import { makeNav } from './nav.js';
import { makeRobot } from './robot.js';
import { kidNight, pillowAt, quiltAt, snoring, sideOf } from './night.js';
import * as tx from './textures.js';

const DRAW = 1.6; // 拉一次窗簾要幾秒

const SCREEN = { code: [tx.claudeCode, tx.codex], video: [tx.video, tx.videoList], scratch: [tx.scratchBlocks, tx.scratchStage], game: [tx.scratchBlocks, GAME.game], won: [tx.scratchBlocks, GAME.won], web: [tx.recipe, tx.report], chat: [tx.chat, tx.chatPic] };
const ROOM_BY = { 浴室門: 'bath', 小孩們的臥室門: 'bedroom' }; // 關著門做事時，只有要進這間房間的人會開門
const DOOR_AT = { 書房門: [-0.62, 0], 小孩們的臥室門: [0.62, 0], 主臥室門: [0.7, 3.75], 大門: [-0.9, 3.75], 浴室門: [-4.15, 2.27], 後陽台門: [-3.58, -1.9] };
// 出門時沿著踏石走出院子、走下石階；TRAIL 是門外開始的路線，SIDE 是一起出門時各走各的邊、REAR 是回家時誰走在後面
const OUT = [-0.8, 5.3], IN = [-0.8, 3.2], TRAIL = [[-0.9, 7.2], [GATE, 10.4], [GATE, 17.2], [GATE, 20.4]], SIDE = { dad: 0.3, mom: -0.3, haru: 0.02, natsu: 0.34, umi: -0.34 }, REAR = { dad: 0, mom: 0.35, umi: 1.25, natsu: 1.5, haru: 2.3 }, HOMING = 8;
const trailOf = (id) => TRAIL.map(([x, z]) => [x + SIDE[id], z]), HOP_DOORS = ['書房門', '小孩們的臥室門', '主臥室門'];
const CLEAN_DOORS = ['書房門', '小孩們的臥室門', '主臥室門']; // 掃地時會打開的門
const turn = (a, b, k) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * k; };

export function makeLife(scene, reg) {
  const nav = makeNav(reg.solids), clock = { day: 0, min: 420, playing: true, rate: 1 }, people = {};
  for (const f of FAMILY) { const p = makePerson(f.id, f.h); scene.add(p.root); reg.clicks.push(p.root); people[f.id] = { ...f, p, x: 0, z: 0, ry: 0, act: '', def: null, spot: null, path: [], walking: false, away: false, stride: 0, y: 0, fall: 1 }; }
  const all = Object.values(people), sky = makeWeather(scene, reg, clock), birdie = badminton(scene);
  // 這個人現在該做什麼；下雨時，原本要在庭園做的事改成在家裡做別的
  const nowOf = (w) => { const b = actAt(w.id, clock.day, clock.min), a = ACTS[b.act]; return sky.wet && a.wet ? { ...b, act: a.wet[w.id] } : b; };
  // 屋裡和庭園各有一張路線圖，經過大門時接起來
  let lawn; const outer = (a, b) => (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.2 ? [a, b] : (lawn ??= makeNav(DETOUR, { r: 0.24, cell: 0.16, x0: -17, x1: 17.4, z0: -16, z1: 18.4 })).path(a[0], a[1], b[0], b[1])), inner = (a, b) => nav.path(a[0], a[1], b[0], b[1]);
  const go = (a, b) => { const p = indoors(a[0], a[1]), q = indoors(b[0], b[1]); if (p === q) return (p ? inner : outer)(a, b); const m = p ? inner(a, IN) : outer(a, OUT), n = p ? outer(OUT, b) : inner(IN, b); return m && n && [...m, ...n]; };

  const claim = (w, def) => { if (def.to) return def.to; if (def.among) { const taken = all.filter((o) => o !== w && !o.away).map((o) => o.spot); return def.among.find((s) => !taken.includes(s)) ?? def.among.at(-1); } if (def.by) return def.by[w.id]; const used = all.filter((o) => o !== w && o.def?.spots === def.spots).map((o) => o.spot); return def.spots.find((s) => !used.includes(s)) ?? def.spots[0]; };
  // 有些事分成幾段做（先端菜、再端湯；先穿鞋、再出門），見 activities.js 的 legs；直接跳到某個時刻時，依進度算出做到哪一段
  function begin(w, act, snap) {
    snap ||= !w.spot; if (w.act === act && !snap) return; const base = ACTS[act];
    if (w.away && base.kind === 'out' && !snap) { w.act = act; w.def = base; return; } // 人還在外面，只是換了一件事
    const b = nowOf(w), next = blocksOf(w.id, clock.day).find((q) => q.from >= b.to), nd = next && ACTS[next.act], helpers = FAMILY.filter((f) => blocksOf(f.id, clock.day).some((q) => q.act === '幫忙端菜' && q.from < b.to && q.to > b.from)).map((f) => f.id);
    w.act = act; w.legs = base.legs?.(w.id, { helpers, seat: !!nd?.table && !nd.watch }) ?? null; w.leg = 0; w.give = new Set(); w.block = b;
    if (snap && w.legs) { const q = (clock.min - b.from) / (b.to - b.from); w.leg = base.kind === 'out' || base.yard ? w.legs.length - 1 : Math.min(w.legs.length - 1, Math.floor(q * 1.15 * w.legs.length)); w.legs.slice(0, w.leg).forEach((l) => l.gives?.forEach((k) => w.give.add(k))); }
    if (!snap && (base.yard || base.kind === 'out') && (w.away || (w.def?.yard && !indoors(w.x, w.z)))) w.leg = 1; // 人已經在外面，鞋子穿好了
    enter(w, w.legs ? { ...base, ...w.legs[w.leg] } : base, snap);
  }
  function enter(w, def, snap) {
    const old = w.spot, wasAway = w.away, more = w.legs && w.leg > 0, held = more && def.kind === 'out' ? w.carry : null;
    const prev = w.def, prevY = prev?.y?.[w.id]; w.fall = 1; w.down = 0; const same = !snap && old && !w.walking; w.def = def; w.spot = claim(w, def); w.p.setAct(def); w.away = false; w.here = 0; w.carry = null; w.call = def.call; w.callT = def.call ? 2.4 : 0; if (wasAway && !snap) { w.call = '我回來了'; w.callT = 2.8; w.shoes = 2; } else if (def.yard ? def.pose !== 'lace' : prev?.yard && !snap && !indoors(w.x, w.z)) { w.shoes = 2; w.homing = !def.yard; } else if (def.kind !== 'out') w.shoes = 0; w.damp = wasAway && !snap && sky.wet; w.run = 0; w.mount = 0; w.hop = 0;
    const [x, z, ax, az, ry] = w.spot;
    if (snap) { w.homing = w.back = false; if (def.roam) w.run = (clock.min - w.block.from) * def.speed; Object.assign(w, { x, z, ry, walking: false, path: [], away: def.kind === 'out', fresh: true, here: w.legs && def.hold < 99 ? def.hold * 0.45 : 99 }); return; }
    if (same && old[0] === x && old[1] === z && !(def.via && !more)) { w.goalRy = ry; return; } // 原地換一件事做
    if (same && w.act === '睡到床下') { w.fall = 0; w.fell = [w.x, w.z, prevY]; w.goalRy = ry; return; } // 睡著睡著滾下床
    if (wasAway && !w.back) [w.x, w.z] = OUT; w.back = false; const from = w.walking || wasAway || prev?.yard ? [w.x, w.z] : [old[2], old[3]], leaving = def.kind === 'out' && def.pose !== 'lace', trail = leaving ? trailOf(w.id) : []; let start = from, mid;
    // 騎完車先騎回停車的地方，再用走的
    let ride = []; if (prev?.riding && !def.riding) { const [bx, bz] = BIKES[RIDE[w.id]], stop = [bx + 0.42, bz - 0.1]; ride = outer(from, stop) ?? [stop]; start = stop; }
    if (def.via && !more) { const a = go(start, def.via), b = go(def.via, [ax, az]); mid = a && b && [...a.slice(0, -1), def.via, ...b.slice(1)]; } else mid = go(start, [ax, az]);
    w.carry = def.bring ?? prev?.take ?? (prev?.carry && def.kind === 'cook' ? prev.carry : wasAway ? prev?.home : held) ?? null;
    w.path = leaving && !indoors(start[0], start[1]) ? [...ride, ...(outer(start, trail[1]) ?? []), ...trail.slice(1)] : [...ride, ...(mid ?? [from, [ax, az]]), [x, z], ...trail]; w.mount = ride.length ? w.path.length - ride.length : 0; w.walking = true; if (prevY && same) { w.down = w.path.length; w.downY = prevY; } w.far = w.path.reduce(([d, x0, z0], [x1, z1]) => [d + Math.hypot(x1 - x0, z1 - z0), x1, z1], [0, w.x, w.z])[0]; w.pack = !!def.pack || (wasAway && !!prev?.pack); w.stuck = !mid;
    // 分段做的事：把後面幾段要走的路也算進去，才知道要走多快、每一段能停多久
    if (w.legs) { const rest = w.legs.slice(w.leg); rest.slice(1).reduce((p, l) => { const s = l.to ?? l.among[0], q = go([p[2], p[3]], [s[2], s[3]]) ?? []; q.forEach(([a, c], i) => i && (w.far += Math.hypot(a - q[i - 1][0], c - q[i - 1][1]))); w.far += 0.6; return s; }, w.spot); w.rush = (rest.reduce((n, l) => n + (l.hold < 99 ? l.hold : 0), 0) * clock.rate) / (0.3 * Math.max(1, w.block.to - clock.min)); }
  }
  // 窗簾：零點是收合的；當天最近一次「澆花」拉開、「收窗簾」收合。人還在路上時先不動
  const draws = [0, 1, 2, 3, 4, 5, 6, 7].map((d) => FAMILY.flatMap((f) => blocks(f.id, d).filter((b) => ACTS[b.act].curtain).map((b) => ({ who: f.id, act: b.act, from: b.from, room: ACTS[b.act].curtain[0], open: ACTS[b.act].curtain[1] }))).sort((a, b) => a.from - b.from));
  const onWay = (e) => actAt(e.who, clock.day, clock.min).act === e.act && (people[e.who].act !== e.act || people[e.who].walking);
  const curtainOpen = (room) => { let on = false; for (const e of draws[planOf(clock.day)]) if (e.room === room && e.from <= clock.min && !onWay(e)) on = e.open; return on; };
  // 後陽台前排的衣服：最近一次「晾衣服」一件件掛上，下一次「收衣服」一件件收走
  const loads = [0, 1, 2, 3, 4, 5, 6].flatMap((d) => FAMILY.flatMap((f) => blocks(f.id, d).filter((b) => ACTS[b.act].hang).map((b) => ({ at: d * 1440 + b.from, len: b.to - b.from, dir: ACTS[b.act].hang })))).sort((a, b) => a.at - b.at);
  const hung = () => { if (sky.storm(clock.day)) { const e = FAMILY.flatMap((f) => blocksOf(f.id, clock.day)).find((b) => ACTS[b.act].hang < 0); return 1 - Math.min(1, Math.max(0, (clock.min - e.from) / (e.to - e.from) - 0.4) / 0.55); } const now = clock.day * 1440 + clock.min, last = loads.findLast((e) => e.at <= now) ?? loads.at(-1); if (!last) return 0; const k = last.at <= now ? Math.min(1, Math.max(0, (now - last.at) / last.len - 0.4) / 0.55) : 1; return last.dir > 0 ? k : 1 - k; };
  const shift = {}; // 門與琴椅目前開到多少
  const slide = (id, on, fn, dt, snap) => { const to = on ? 1 : 0, k = shift[id] ?? -1; if (k === to) return; shift[id] = snap || k < 0 ? to : k + Math.sign(to - k) * Math.min(Math.abs(to - k), dt * 2.2); const e = shift[id]; fn(e * e * (3 - 2 * e)); reg.moved = true; };
  // 時間快轉或事情很短時走快一點，才來得及做（快轉時最快每秒 8 公尺，1 倍速時 1.9 公尺）
  const hurry = (w) => { const b = nowOf(w); if (w.legs) return Math.min(clock.rate > 1 ? 8 : 1.9, (w.far * clock.rate) / (0.55 * Math.max(1, w.block.to - clock.min))); return Math.min(clock.rate > 1 ? 8 : 1.9, (w.far * clock.rate) / (0.5 * (b.to - b.from))); };
  function sync(snap) { for (const w of all) { if (snap) { w.def = null; w.spot = null; } } for (const w of all) begin(w, nowOf(w).act, snap); }
  function seek(day, min) { sky.fresh = true; const jump = day !== clock.day || Math.abs(min - clock.min) > 6; clock.day = day; clock.min = Math.max(0, Math.min(1439.9, min)); sky.look(); sync(jump); }

  // 換天氣：颱風假會換掉整天的作息，所以要重新就位；其他天氣大家自己反應。傳回有沒有換作息
  function nextSky() { const was = planOf(clock.day); sky.next(); sky.look(); const other = planOf(clock.day) !== was; sync(other); return other; }

  // 上班的短袖長褲：出門前換上、回家後換下；其他時候都是短袖短褲
  const blockNow = (w) => { const l = blocksOf(w.id, clock.day), i = l.findLastIndex((b) => b.from <= clock.min); return [l[i], l[i + 1]]; };
  const dressed = (w) => { if (w.def.work) return true; if (w.act !== '換衣服') return false; const done = !w.walking && w.here > 1.3; return ACTS[blockNow(w)[1]?.act]?.work ? done : !done; };
  const night = (w) => (w.id === 'umi' && !w.walking && (w.act === '睡覺' || w.act === '睡到床下') ? kidNight(clock.day, clock.min, w.act) : null);
  // 睡覺時翻身：慢慢轉到該躺的那一側；小海早上擠到媽媽旁邊時，兩個人面對面
  const cuddle = () => people.umi.act === '睡在媽媽旁邊' && !people.umi.walking;
  const roll = (w, step, snap) => { const to = w.walking || (w.def.pose !== 'sleep' && w.def.pose !== 'pillow') || snores(w) ? 0 : w.def.pose === 'pillow' ? (w.id === 'dad' ? 1 : -1) : w.act === '睡在媽媽旁邊' ? 1 : w.id === 'mom' && cuddle() ? -1 : sideOf(w.id, clock.day, clock.min); w.side = snap || w.side === undefined ? to : w.side + Math.sign(to - w.side) * Math.min(Math.abs(to - w.side), step); w.turning = Math.abs(to - w.side) > 0.12; };
  // 寫作業寫到一半分心：每 24 分鐘有 9 分鐘在滑手機
  const lapse = (w) => !w.walking && w.def.lapse?.includes(w.id) && w.here > 2 && (clock.min - nowOf(w).from) % 24 > 15;
  const snores = (w) => !w.walking && w.act === '睡覺' && snoring(w.id, clock.day, clock.min);

  const robot = makeRobot(reg, nav, clock);
  const screens = {}; const showOn = (who, key) => { if (screens[who] === key) return; screens[who] = key; reg.screens[who].forEach((g, i) => { const m = g.children.at(-1).material; m.map = key ? SCREEN[key][i] : tx.off; m.needsUpdate = true; }); };
  // 餐桌上的菜：端到了才出現，吃飽就收掉；開飯後碗都拿在手上。擺菜時先把桌上的杯盤雜物移開
  reg.feast = Object.fromEntries(Object.entries(FEAST).map(([k, [x, y, z]]) => { const o = food(k); o.position.set(x, y, z); o.visible = false; scene.add(o); return [k, o]; }));
  const board = gameTable(scene), warm = aura(scene), bond = bonds();
  const lay = () => { const eating = all.some((w) => !w.away && w.def.table), on = new Set(eating ? ['dish', 'soup', 'greens', 'rice'] : all.flatMap((w) => (w.away ? [] : [...(w.give ?? [])]))); let any = board.on || all.some((w) => !w.away && w.def.tidy); for (const k in reg.feast) { const v = on.has(k); any ||= v; if (reg.feast[k].visible !== v) { reg.feast[k].visible = v; reg.moved = true; } } if (reg.clutter.visible === any) { reg.clutter.visible = !any; reg.moved = true; } };
  const slotOf = (w, k) => { const [x, , z] = FEAST[k] ?? FEAST.soup, dx = x - w.x, dz = z - w.z, c = Math.cos(w.ry), s = Math.sin(w.ry); return [dx * c - dz * s, 0, dx * s + dz * c]; };
  // 某個地方在這個人自己的座標裡是哪裡 [左右, 高, 前後]
  const local = (w, x, y, z) => { const dx = x - w.x, dz = z - w.z, c = Math.cos(w.ry), s = Math.sin(w.ry); return [dx * c - dz * s, y, dx * s + dz * c]; };
  const settled = (w, pose) => !w.away && !w.walking && w.def.pose === pose, seatOf = (w) => (typeof w.def.seat === 'object' ? w.def.seat[w.id] : w.def.seat);
  // 並肩聊天：對方的肩膀在哪裡、兩人的手牽在哪裡
  const close = (w) => { const o = settled(w, 'heart') && all.find((q) => q !== w && settled(q, 'heart') && q.def.value === w.def.value && Math.hypot(q.x - w.x, q.z - w.z) < 1.1); return o ? { mate: local(w, o.x, seatOf(o) + 0.27 * o.h, o.z), hold: w.def.cups ? local(w, 1.52, 0.785, 0.78) : local(w, (w.x + o.x) / 2, seatOf(w) + 0.04, (w.z + o.z) / 2 + 0.1) } : {}; };
  const gaming = (w) => { const s = board.turn; return board.on && settled(w, 'game') ? { ...s, mine: s.who === w.id, seat: all.indexOf(w), pawn: local(w, ...board.pawn), die: local(w, board.die.x, board.die.y, board.die.z) } : null; };
  const play = playground(scene, reg, nav);
  // 正在聊天的兩個人、正在一起玩或聽故事的人：身邊有淡淡的暖光和小愛心
  const near = (w, q) => ['heart', 'pillow'].includes(w.def.pose) && settled(w, w.def.pose) && settled(q, w.def.pose);
  const cosy = () => { const out = [], seen = new Set(); for (const w of all) { if (seen.has(w) || !near(w, w) || w.here < 0.6) continue; const o = all.find((q) => q !== w && near(w, q) && q.def.value === w.def.value && Math.hypot(q.x - w.x, q.z - w.z) < 1.1); if (o) { seen.add(o); out.push({ x: (w.x + o.x) / 2, z: (w.z + o.z) / 2 }); } }
    { const [a, b] = all.filter((w) => settled(w, 'stroll') && w.here > 0.6); if (b) out.push({ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }); } if (board.on) out.push({ x: board.x, z: board.z, wide: true }); return [...out, ...bond.groups()]; };
  // 快到家的人：最後幾分鐘從石階走上來、穿過院子走到大門口。傳回現在走到哪裡
  const coming = (w) => { const b = nowOf(w), left = b.to - clock.min, next = blocksOf(w.id, clock.day).find((q) => q.from >= b.to); if (left > HOMING || !next || b.to - b.from < 18 || ACTS[next.act].kind === 'out') return null; const p = [OUT, ...trailOf(w.id)]; let d = (left / HOMING) * 15.6 + REAR[w.id]; for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], l = Math.hypot(bx - ax, bz - az); if (d <= l) return [ax + ((bx - ax) * d) / l, az + ((bz - az) * d) / l, Math.atan2(ax - bx, az - bz)]; d -= l; } return null; };
  // 正在庭園裡動的人：跑步、騎車沿著街道前進，打羽球的跟著球跑，拍照的換地方
  const subject = (w) => all.filter((o) => o !== w && !o.away && !o.walking && o.def.yard && o.def.kind === 'sport').sort((a, b) => Math.hypot(a.x - w.x, a.z - w.z) - Math.hypot(b.x - w.x, b.z - w.z))[0];
  // 有人吊在主臥室門口的單槓上：要從旁邊鑽過去的人往門框靠，吊著的人被擠歪。tease 是現在被擠得多厲害
  const GROAN = ['唔…！', '快拉不上去了…', '唔唔…！', '拉、拉不上去了…'], KIDS = ['haru', 'natsu', 'umi']; let bar = null;
  const dodge = (w) => (bar && w !== bar && w.walking && Math.abs(w.x - bar.x) < 0.5 ? (bar.x + 0.28 - w.x) * Math.min(1, Math.max(0, 1.15 - Math.abs(w.z - bar.z)) * 1.6) : 0);
  const tease = (w) => { let near = 0, pass = 0, side = 1; for (const o of all) { if (o === w || o.away || !(o.walking || ['squeeze', 'giggle'].includes(o.def.pose))) continue; const x = o.x + dodge(o), d = Math.hypot(x - w.x, o.z - w.z); if (d > 1.75) continue; near = Math.max(near, Math.min(1, (1.75 - d) / 0.7)); const p = o.walking ? Math.max(0, 1 - Math.abs(o.z - w.z) / 0.62) : 0; if (p > pass) { pass = p; side = local(w, x, 0, o.z)[0] > 0 ? 1 : -1; } } if (pass > 0.35 && !w.squashed) { w.squashed = true; w.groan = (w.groan ?? -1) + 1; w.call = GROAN[w.groan % GROAN.length]; w.callT = 2.2; } else if (!pass) w.squashed = false; return { near, pass, side }; };
  let tick = 0;
  function update(dt, t) {
    if (clock.playing) { clock.min += dt * clock.rate; if (clock.min >= 1440) { clock.min -= 1440; clock.day = (clock.day + 1) % 7; if (!clock.day) clock.week++; } }
    sky.update(dt, t, sky.fresh); sky.fresh = false;
    if ((tick += dt) > 0.12 || clock.rate > 4) { tick = 0; sync(false); }
    const pace = clock.playing ? Math.min(4.2, Math.max(1, clock.rate ** 0.62)) : 1, speed = 1.15 * pace, snap = all.some((w) => w.fresh && !w.away);
    bond.update(t, all, clock.day); board.update(t, all.filter((w) => settled(w, 'game') && w.here > 0.3)); birdie.update(t, all.filter((w) => settled(w, 'shuttle'))); bar = all.find((w) => settled(w, 'pullup')) ?? null;
    for (const w of all) {
      const r = w.p.root; let k = 1 - Math.exp(-dt * 11); r.visible = !w.away; w.onBike = false;
      if (w.away) {
        const at = coming(w), was = w.back; w.back = !!at; if (!at) continue; const move = was ? Math.hypot(at[0] - w.x, at[1] - w.z) : 0; [w.x, w.z] = at; w.ry = was ? turn(w.ry, at[2], k) : at[2]; w.stride += Math.min(move / (0.62 * w.h), dt * 5) * Math.PI; r.visible = true; r.position.set(w.x, ground(w.x, w.z), w.z); r.rotation.y = w.ry;
        w.p.update('walk', t, { k, stride: w.stride, pack: !!w.def.pack, carry: w.def.home, shod: [true, true], work: dressed(w), brella: sky.wet && 'open', floor: true }, was ? k : 1); continue;
      }
      if (w.walking) {
        const lift = w.def.riding || w.path.length > w.mount && w.mount; w.onBike = !!lift; let left = Math.max(speed * (lift ? 2.9 : indoors(w.x, w.z) ? 1 : 1.5), clock.playing ? hurry(w) : 0) * dt; if (lift) w.rolled = (w.rolled ?? 0) + left; w.stride += Math.min(left / (0.62 * w.h), dt * 5) * Math.PI;
        while (left > 0 && w.path.length) { const [gx, gz, take] = w.path[0], dx = gx - w.x, dz = gz - w.z, d = Math.hypot(dx, dz); if (d > 0.02) w.goalRy = Math.atan2(dx, dz); if (d <= left) { if (take) w.carry = take; w.x = gx; w.z = gz; left -= d; w.path.shift(); } else { w.x += (dx / d) * left; w.z += (dz / d) * left; left = 0; } }
        if (!w.path.length) { w.walking = false; w.goalRy = w.spot[4]; if (w.def.kind === 'out' && w.leg === w.legs.length - 1) { w.away = true; r.visible = false; continue; } }
      }
      if (w.fresh) { k = 1; w.ry = w.goalRy = w.spot[4]; w.fresh = false; }
      if (!w.walking && w.def.yard && w.def.pose !== 'lace') {
        const d = w.def, step = clock.playing ? dt * pace : dt; if (d.roam) { const go = d.speed * step; w.run += go; const [x, z, ry] = d.roam(w.run); w.x = x; w.z = z; w.goalRy = ry; if (d.riding) { w.onBike = true; w.rolled = (w.rolled ?? 0) + go; } else w.stride += Math.min(go / (0.98 * w.h), dt * 6) * Math.PI; }
        const p = birdie.of(w); if (d.pose === 'shuttle' && p) { w.x = p.x; w.z = p.z; } if (d.tour) { const o = subject(w); if (o) w.goalRy = Math.atan2(o.x - w.x, o.z - w.z); if (w.here > 10 && !snap) { const list = TOUR[o ? 'sport' : 'alone']; w.shot = ((w.shot ?? 0) + 1) % list.length; enter(w, { ...d, ...list[w.shot] }, false); continue; } }
      }
      { const y = indoors(w.x, w.z) ? 0 : ground(w.x, w.z); w.gy = k === 1 || w.gy === undefined ? y : w.gy + (y - w.gy) * Math.min(1, dt * 14 * pace); }
      if (w.homing && indoors(w.x, w.z)) { w.homing = false; w.call = '我回來了'; w.callT = 2.4; }
      // 小海走過門口時，常常順便跳起來碰一下門框
      if (w.id === 'umi' && w.walking && clock.rate <= 4 && clock.min > 390 && clock.min < 1230) { const door = HOP_DOORS.find((n) => Math.hypot(w.x - DOOR_AT[n][0], w.z - DOOR_AT[n][1]) < 0.36); if (door && w.hopped !== door && !w.carry) { w.hopped = door; if (Math.sin(clock.min * 12.9 + clock.day) > -0.5) w.hop = 0.001; } else if (!door && !w.hop) w.hopped = null; } if (w.hop) { w.hop += dt / HOP; if (w.hop >= 1 || !w.walking) w.hop = 0; }
      w.ry = turn(w.ry, w.goalRy ?? w.ry, w.fresh ? 1 : Math.min(1, k * 1.1)); r.position.set(w.x + dodge(w) + bond.slide(w, dt), w.gy, w.z); r.rotation.y = w.ry;
      // 孩子剛好要從吊著單槓的爸爸旁邊過，也會說一聲借過
      if (bar && w !== bar && w.walking && KIDS.includes(w.id)) { const d = Math.hypot(w.x - bar.x, w.z - bar.z); if (d < 1.2 && !w.excused) { w.excused = true; if (w.callT <= 0) { w.call = '借過～'; w.callT = 1.9; } } else if (d > 1.7) w.excused = false; }
      w.here = w.walking ? 0 : w.here + dt * Math.max(pace, w.legs ? w.rush ?? 1 : 1); w.callT -= dt * pace;
      if (w.legs && !w.walking && !snap) { if (w.def.gives && w.here > 0.55) w.def.gives.forEach((q) => w.give.add(q)); if (w.leg < w.legs.length - 1 && w.here >= w.def.hold) { w.leg++; enter(w, { ...ACTS[w.act], ...w.legs[w.leg] }, false); continue; } }
      // 鞋子：坐下來一隻一隻穿上；回到家踏進玄關就脫掉
      if (w.def.pose === 'lace') w.shoes = w.walking ? 0 : (w.here > w.def.hold * 0.24) + (w.here > w.def.hold * 0.68); else if (w.def.kind !== 'out' && !w.def.yard && w.shoes && w.z < 3.3 && indoors(w.x, w.z)) w.shoes = 0;
      // 滾下床：身體邊滾邊落到地上
      if (w.fall < 1) { w.fall = Math.min(1, w.fall + (dt * pace) / 1.1); w.here = 0; const q = w.fall, e = q * q * (3 - 2 * q); w.x = w.fell[0] + (w.spot[0] - w.fell[0]) * e; w.z = w.fell[1] + (w.spot[1] - w.fell[1]) * e; r.position.set(w.x, 0, w.z); }
      const zz = night(w), up = w.walking ? (w.down && w.path.length === w.down ? w.downY : w.path.length === 1 ? w.def.y?.[w.id] ?? 0 : 0) * 0.9 : 0; w.y += (up - w.y) * (w.down && w.path.length === w.down ? 1 : k); r.position.y = w.y + w.gy; w.zz = zz;
      if (zz) w.goalRy = zz.ry;
      const d = w.def, drawing = d.curtain && w.here < DRAW, i = d.spots?.indexOf(w.spot) ?? 0, lying = d.y?.[w.id];
      const hidden = d.opens?.includes('shower') && !w.walking && w.here > 0.75; r.visible = !hidden; w.hidden = hidden; // 洗澡時人在拉上的浴簾後面，不畫出來
      roll(w, dt * pace * 0.8, k === 1); const off = w.off = lapse(w), sit = d.pose === 'lace', snore = snores(w), seat = seatOf(w);
      const wetWalk = sky.wet && w.walking && d.pose !== 'lace' && (d.kind === 'out' || w.damp), brella = wetWalk && (!indoors(w.x, w.z) ? 'open' : w.damp && w.z < 3 ? null : 'shut');
      w.p.update(w.walking ? (w.onBike ? 'bike' : 'walk') : w.fall < 1 ? 'tumble' : drawing ? 'draw' : zz?.pose ?? (zz ? 'messy' : off ? 'phone' : d.pose), t, { k, here: w.here, wet: sky.wet, brella, hop: w.hop, dist: w.rolled, play: birdie.of(w), tease: w === bar ? tease(w) : null, bond: bond.of(w), low: d.low, pic: d.pic, beat: api.beat?.(), talk: w.talk, ...close(w), host: d.host, cups: d.cups, game: gaming(w), call: w.callT > 0 && w.call ? w.call : undefined, shod: [w.shoes > 0, w.shoes > 1], side: zz ? 0 : w.side, done: Math.min(1, w.here / (d.hold ?? 1)), item: d.item, slot: d.gives && slotOf(w, d.gives[0]), dish: d.table ? (d.watch ? null : w.id === 'umi' ? [-0.2, 0.8, 0.46] : undefined) : undefined, work: dressed(w), snore, seat, gaze: d.gaze?.[w.id], slim: d.slim, v: zz?.v, mate: d.pose === 'stroll' && !w.walking ? all.some((o) => o !== w && settled(o, 'stroll')) : false, props: d.pose === 'stroll' && !w.walking ? (sky.wet && w.id === 'dad' ? ['brella'] : []) : w.onBike ? ['bike'] : w.fall < 1 ? [] : zz ? [...(zz.props ?? []), ...(d.floor && w.here < 1.6 ? ['thump'] : [])] : off ? ['workbook', 'phone'] : sit && !w.walking ? [w.pack && 'pack', w.carry].filter(Boolean) : undefined, roll: w.fall * Math.PI * 2, poof: Math.max(0, 1 - Math.abs(w.here - 1.3) / 1.05) ** 0.6, shut: !w.walking && (d.kind === 'sleep' && d.pose !== 'doze' || w.fall < 1 || (d.pose === 'doze' && Math.sin(t * 0.35) > -0.2)), carry: w.carry, draw: w.here / DRAW, opens: d.curtain?.[1], canY: d.canY, reach: d.reach, y: w.fall < 1 ? w.fell[2] * (1 - w.fall ** 2) + Math.sin(w.fall * Math.PI) * 0.12 : zz?.y ?? lying ?? 0, top: d.tops?.[i] ?? (d.pose === 'stir' ? 0.89 : 1.047), waterY: d.waterY, stride: w.stride, pack: w.pack, floor: w.walking || lying === undefined }, w.fall < 1 ? 1 : k);
    }
    reg.bikes.forEach((o, i) => { o.visible = !all.some((w) => w.onBike && RIDE[w.id] === i); });
    // 附近的人聊幾句、有人進出門時揮揮手
    talks(all, t, (w) => ROOM_OF(w.x, w.z), snores, (w) => (w.def.pose === 'game' ? board.talk(w) : bond.talk(w)));
    warm.update(dt, t, cosy());
    lay(); play.update(dt * Math.min(2, pace), t, all.filter((w) => !w.away && !w.walking && w.def.pets && w.here > 0.5), all.filter((w) => !w.away), snap);
    for (const w of all) reg.shoes[w.id].forEach((o, i) => { const v = !w.away && !(w.shoes > i); if (o.visible !== v) { o.visible = v; reg.moved = true; } });
    // 冰箱、衣櫃、水波爐的門；琴椅拉出來、琴罩掀開
    const at = all.filter((w) => !w.away && !w.walking);
    for (const id in reg.movers) slide(id, at.some((w) => w.def.opens?.includes(id) && w.here > (w.def.wait ?? 0.15)), reg.movers[id], dt * pace, snap);
    for (const id in reg.benches) slide(`b-${id}`, all.some((w) => !w.away && w.def.bench === id && Math.hypot(w.x - w.spot[0], w.z - w.spot[1]) < 1.1), reg.benches[id].userData.slide, dt * pace, snap);
    const bare = (shift['b-kids'] ?? 0) > 0.4; reg.pianoCloth[0].visible = !bare; reg.pianoCloth[1].visible = bare;
    const n = Math.round(hung() * reg.wash.length); reg.wash.forEach((o, i) => { if (o.visible !== i < n) { o.visible = i < n; reg.moved = true; } });
    const mom = people.mom; reg.notebook.visible = !(mom.act === '用筆電' && !mom.walking); const kid = people.umi, bed = kid.zz, abed = kid.fall < 1 || (!kid.walking && !kid.away && ['睡覺', '睡到床下'].includes(kid.act)), nest = !kid.walking && !kid.away && kid.act === '靠牆玩平板'; reg.dollBlue.visible = !(bed?.props?.includes('dollBlue') || kid.act === '睡在媽媽旁邊' || (!kid.away && kid.def.take && !kid.walking) || (kid.walking && kid.carry === 'dollBlue')); reg.kidToys.visible = !abed && !nest; reg.leanPillow.userData.prop(!people.haru.walking && people.haru.act === '靠在床頭滑手機');
    { const put = (o, a) => { o.visible = !!a; if (!a) return; const key = a.join(); if (o.userData.at === key) return; o.userData.at = key; o.rotation.order = 'YXZ'; o.position.set(a[0], a[1], a[2]); o.rotation.set(a[4], a[3], 0); reg.moved = true; }; const n = kid.walking || kid.away || !abed ? null : bed; put(reg.kidPillow, pillowAt(n)); put(reg.kidQuilt, nest ? quiltAt({ quilt: 'kicked' }) : quiltAt(n)); }
    const wet = at.some((w) => w.hidden); reg.steam.visible = wet; if (wet) reg.steam.children.forEach((m, i) => { const q = (t * 0.16 + i / 9) % 1; m.position.set(Math.sin(i * 2.4 + t * 0.2) * 0.55, 0.75 + q * 1.15, Math.cos(i * 1.7) * 0.18 - q * 0.12); m.scale.setScalar(0.5 + q * 1.3); m.material.opacity = 0.5 * Math.sin(q * Math.PI); });
    robot.update(dt);
    // 椅子、棉被、螢幕
    for (const id in reg.stools) reg.stools[id].visible = !!people[id].def.chair?.includes(id) && !(people[id].legs && people[id].walking);
    for (const id in reg.duvets) reg.duvets[id].visible = !(people[id].spot && !people[id].walking && people[id].def.y?.[id] !== undefined && !people[id].def.sitUp);
    const tr = people.umi, meal = (tr.def.kind === 'meal' && !tr.def.watch) || ['game', 'craft'].includes(tr.def.pose); reg.swivel.position.set(meal ? 3.02 : 3.16, 0, meal ? 1.06 : 0.94); reg.swivel.rotation.y = turn(reg.swivel.rotation.y, meal ? tr.spot[4] : Math.PI, 0.2);
    showOn('dad', !people.dad.walking && !people.dad.def.watch && people.dad.def.screen); { const u = at.find((w) => w.def.pc || w.def.watch); showOn('umi', (u?.def.pose === 'build' && bond.screen()) || u?.def.screen); }
    // 有人走近時，關著的門會自己打開，走遠再關上
    for (const g of reg.doors) { const o = g.userData.door, c = DOOR_AT[o.name], busy = at.some((w) => w.def.shut === o.name && w.here > 0.3), keep = at.some((w) => w.def.keep === o.name); if (busy !== !!o.busy) { o.busy = busy; o.auto = false; o.isOpen = !busy; o.moving = true; } // 上廁所、洗澡時關門，好了再打開
      const near = keep || (robot.cleaning && CLEAN_DOORS.includes(o.name)) || (o.name === '大門' && api.guest && Math.hypot(api.guest.x - c[0], api.guest.z - c[1]) < (o.auto ? 1.5 : 1.2)) || all.some((w) => !w.away && w.walking && !(busy && ROOM_OF(w.spot[0], w.spot[1]) !== ROOM_BY[o.name] && ROOM_OF(w.x, w.z) !== ROOM_BY[o.name]) && Math.hypot(w.x - c[0], w.z - c[1]) < (o.auto ? 1.25 : 0.95)); if (near && !o.isOpen) { o.isOpen = o.auto = o.moving = true; } else if (!near && o.auto) { o.auto = o.isOpen = false; o.moving = true; } }
  }
  // 不在家時顯示的字，有些會隨時刻變
  const outText = (w) => (typeof w.def.out === 'function' ? w.def.out(clock.min, w.id) : w.def.out);
  // 名牌與卡片上的字：睡相、打呼會跟著變
  const textOf = (w) => (w.back ? '回家路上' : w.away || w.walking ? w.legs && !w.away && w.def.text && w.def.kind !== 'out' ? w.def.text : w.act : w.zz ? w.zz.text : snores(w) ? '打呼中' : w.def.pose === 'sleep' && w.turning ? '翻身' : w.act === '睡覺' && Math.abs(w.side ?? 0) > 0.6 ? '側躺著睡' : lapse(w) ? '寫到一半滑手機' : w.def.text ?? w.act);
  const roomOf = (w) => (w.away ? null : ROOM_OF(w.x, w.z));
  // guest：走進去時你自己站的地方，走近大門會自動打開
  const api = { board, bond, sky, birdie, curtainOpen, clock, people: all, by: people, seek, nextSky, update, roomOf, nav, robot, outText, textOf, hung, play, guest: null }; return api;
}
