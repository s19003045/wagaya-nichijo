import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import './style.css';
import { H, CUT, ROOMS, WALLS, X, Z } from './plan.js';
import { cut, bake, weld } from './kit.js';
import { buildShell } from './shell.js';
import { buildRooms } from './rooms.js';
import { makeLife } from './life.js';
import { makeDaylight } from './daylight.js';
import { makePlanner } from './planner.js';
import { DAYS, FAMILY, actAt, blocksOf, toText } from './schedule.js';
import { ACTS } from './activities.js';
import { makeAudio } from './audio.js';
import { SKY } from './weather.js';
import { thisWeek } from './forecast.js';
import { THINGS, EDGE, CORE, STREET, COURT, TREES, BRIDGE, POND, gap, ground, inPond, indoors, brink, coast, shore, onBridge } from './grounds.js';

const $ = (q) => document.querySelector(q), $$ = (q) => document.querySelectorAll(q);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = $('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.localClippingEnabled = true;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
let ratio = Math.min(devicePixelRatio, 2);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 120);
const reg = { moved: false, solids: [], clicks: [], doors: [], spins: [], twinkles: [], lamps: [], over: [], free: [], duvets: {} };
buildShell(scene, reg);
buildRooms(scene, reg);
bake(scene, [...reg.clicks, ...reg.free, ...Object.values(reg.duvets), ...reg.spins.map((s) => s.obj), ...reg.over, reg.cap, reg.clouds]);
const life = makeLife(scene, reg), daylight = makeDaylight(scene, reg), { clock } = life;
weld(scene); // 人和家具都蓋好了才做，之後不會再有新的零件
let dirty = true, snapLight = true;

// ---- 三種檢視 ----
const orbit = new OrbitControls(camera, canvas);
orbit.enableDamping = !calm; orbit.dampingFactor = 0.09; orbit.minDistance = 2.4; orbit.maxPolarAngle = 1.32; orbit.zoomToCursor = true;
let mode = 'model', wallH = CUT, wallTo = CUT, tween = null, yaw = 0, pitch = 0, room = null, follow = null;
const eye = new THREE.Vector3(), HOME = new THREE.Vector3(-0.75, 0, 1.75), lastAt = new THREE.Vector3();
const portrait = () => innerWidth / innerHeight < 0.8;
const fit = () => { const a = innerWidth / innerHeight; return a < 1.35 ? 1.35 / a : 1; };
function pose(m, r) {
  const k = fit();
  if (r?.outdoor) return m === 'plan' ? { p: [CORE[0], Math.min(108, 58 * k), CORE[1] + 0.01], t: [CORE[0], 0, CORE[1]], fov: 36 } : { p: [CORE[0] + 9 * k ** 0.5, 23 * k ** 0.6, CORE[1] + 35 * k ** 0.6], t: [CORE[0] - 0.4, 0, CORE[1] + 3.4], fov: 36 };
  if (m === 'plan') return r ? { p: [r.at[0], 19 * Math.sqrt(k), r.at[1] + 0.31], t: [r.at[0], 0, r.at[1] + 0.3], fov: 20 } : { p: [HOME.x - 0.55 / k, 44 * k, HOME.z + 1.01], t: [HOME.x - 0.55 / k, 0, HOME.z + 1.0], fov: 20 };
  return r ? { p: [r.at[0] + 1.5, 5.6 * Math.sqrt(k), r.at[1] + 4.4 * Math.sqrt(k)], t: [r.at[0], 0.3, r.at[1] + 0.35], fov: 36 } : { p: [HOME.x + 4.6 * k, 16.4 * k, HOME.z + 1.2 + 13.8 * k], t: [HOME.x - 0.2 / k, 0, HOME.z + 1.3], fov: 36 };
}
const personPose = (w) => (w.id === 'robot' && mode === 'model' ? { p: [w.x + 0.5, 5.2 * Math.sqrt(fit()), w.z + 1.7 * Math.sqrt(fit())], t: [w.x, 0, w.z], fov: 36 } : mode === 'plan' ? { p: [w.x, 17, w.z + 0.01], t: [w.x, 0, w.z], fov: 20 } : company(w).length > 1 ? groupPose(company(w)) : { p: [w.x + 1.3, 4.1 * Math.sqrt(fit()), w.z + 3.5 * Math.sqrt(fit())], t: [w.x, 0.85, w.z], fov: 36 });
function fly(to, ms = 850) { tween = { t0: performance.now(), ms: calm ? 1 : ms, a: { p: camera.position.clone(), t: orbit.target.clone(), f: camera.fov }, b: { p: new THREE.Vector3(...to.p), t: new THREE.Vector3(...to.t), f: to.fov } }; }
function setFollow(w) { follow = w; if (w) lastAt.set(w.x, 0, w.z); $$('#family button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.who === w?.id)); }
function setMode(m, r = null, instant = false, spot = null) {
  const was = mode; mode = m; document.body.dataset.mode = m; room = r; setFollow(null);
  $$('.modes button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === m));
  $$('#rooms button').forEach((b) => b.setAttribute('aria-current', !!r && b.dataset.room === r.id));
  if (m === 'walk') { closeSheet(); cutFade(() => { orbit.enabled = false; tween = null; wallH = wallTo = H + 0.01; spot ? aim(...spot) : stand(r ?? ROOMS[0]); }, instant); if (!spot) say(matchMedia('(pointer: fine)').matches ? '拖曳轉頭，WASD 走動，空白鍵跳，C 蹲下，走出大門就是庭園' : '拖曳轉頭，搖桿走動，走出大門就是庭園'); return; }
  const go = () => { orbit.enabled = true; orbit.enableRotate = m === 'model'; orbit.maxDistance = m === 'plan' ? 110 : 48; orbit.screenSpacePanning = m === 'plan'; wallTo = CUT; };
  if (was === 'walk') { $('#hint').classList.remove('on'); cutFade(() => { go(); wallH = CUT; const q = pose(m, r); camera.position.set(...q.p); orbit.target.set(...q.t); camera.fov = q.fov; camera.updateProjectionMatrix(); orbit.update(); }, instant); }
  else { go(); fly(pose(m, r)); }
}
function cutFade(fn, instant) { if (instant || calm) { fn(); dirty = true; return; } $('#fade').classList.add('on'); setTimeout(() => { fn(); dirty = true; setTimeout(() => $('#fade').classList.remove('on'), 60); }, 230); }
function aim(x, z, lx, lz, p = -0.14, low = false) { me.y = me.show = ground(x, z); me.vy = 0; me.air = false; squat(low); me.low = low ? 1 : 0; eye.set(x, me.y + TALL - me.low * DOWN, z); yaw = Math.atan2(-(lx - x), -(lz - z)); pitch = p; camera.fov = portrait() ? 82 : 66; camera.updateProjectionMatrix(); }
function stand(r) { aim(...r.eye); }
let hintT; function say(t) { const h = $('#hint'); h.textContent = t; h.classList.add('on'); clearTimeout(hintT); hintT = setTimeout(() => h.classList.remove('on'), 4600); }

const gone = (w) => w.away && !w.back; // 真的不在家；走在庭園裡、正要進門的人看得到，不算
// 正在一起說話、玩遊戲、聽故事的人：去找其中一個時，鏡頭要看得到大家的臉
const company = (w) => (w.def?.value && !w.def.yard ? life.people.filter((q) => !q.away && q.def.value === w.def.value) : []);
const middle = (ws) => [0, 1].map((i) => ws.reduce((s, w) => s + w.spot[i], 0) / ws.length);
// 走進去看時站在哪裡：看得到最多張臉、又不會貼在誰的背後
function groupSpot(ws, cx, cz) { let best = null, top = -9; const here = roomAt(cx, cz); for (let i = 0; i < 36; i++) for (const d of [1, 1.25, 1.5, 1.8, 2.1]) { const a = (i / 36) * 6.283, x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d; if (hit(x, z) || roomAt(x, z) !== here || !sees(x, z, cx, cz)) continue; let s = d * 0.15; for (const w of ws) { const px = x - w.spot[0], pz = z - w.spot[1], q = Math.hypot(px, pz); s += (Math.sin(w.spot[4]) * px + Math.cos(w.spot[4]) * pz) / q / ws.length; if (q < 0.75) s -= 1.2; const t = Math.max(0, Math.min(1, ((w.spot[0] - x) * (cx - x) + (w.spot[1] - z) * (cz - z)) / (d * d))), off = Math.hypot(x + (cx - x) * t - w.spot[0], z + (cz - z) * t - w.spot[1]); if (ws.length > 2 && t < 0.8) s -= Math.max(0, 0.45 - off) * 3; } if (s > top) { top = s; best = [x, z]; } } return best; }
function groupPose(ws) { const n = ws.length, [x, z] = middle(ws), fx = ws.reduce((s, w) => s + Math.sin(w.spot[4]), 0), fz = ws.reduce((s, w) => s + Math.cos(w.spot[4]), 0), a = Math.hypot(fx, fz) < 0.5 ? 0 : Math.atan2(fx, fz), k = Math.sqrt(fit()), b = n > 2 ? 2.7 : Math.max(-0.95, Math.min(0.95, a + 0.35)), play = ws[0].def.value === 'play' ? 1 : 0, d = (n > 2 ? 2.7 : 2.5) + play * 0.75, cx = x - play * 0.3; return { p: [cx + Math.sin(b) * d * k, (n > 2 ? 3.4 : 2.9 + play * 0.8) * k, z + Math.cos(b) * d * k], t: [cx, 0.8 + play * 0.1, z], fov: 36 }; } // 推來推去會左右移動，站遠一點看

// 去找某個人：模型與平面圖會跟著他，走進去時站到他旁邊
function visit(w, toggle) {
  if (toggle && follow === w) { setMode(mode); return; }
  if (gone(w)) { say(`${w.name}${life.outText(w)}，${toText(blocksOf(w.id, clock.day).find((b) => b.from > clock.min && ACTS[b.act].kind !== 'out')?.from ?? 0)} 回到家`); return; }
  if (mode === 'walk') { const ws = company(w), [cx, cz] = ws.length > 1 ? middle(ws) : [], near = ws.length > 1 && groupSpot(ws, cx, cz); if (near) { cutFade(() => aim(near[0], near[1], cx, cz, ws.length > 2 ? -0.3 : -0.24)); return; } const [x, z] = viewSpot(w); cutFade(() => aim(x, z, w.x, w.z, -0.2)); return; }
  room = null; $$('#rooms button').forEach((b) => b.setAttribute('aria-current', false)); setFollow(w); fly(personPose(w));
}
const walls = reg.solids.filter((s) => s.wall), sees = (ax, az, bx, bz) => { for (let i = 1; i < 16; i++) { const x = ax + ((bx - ax) * i) / 16, z = az + ((bz - az) * i) / 16; if (walls.some((s) => x > s.x0 - 0.05 && x < s.x1 + 0.05 && z > s.z0 - 0.05 && z < s.z1 + 0.05)) return false; } return true; };
function viewSpot(w) { let best = [w.x, w.z], bs = -9; const ry = w.p.root.rotation.y, here = life.roomOf(w); for (let i = 0; i < 24; i++) for (const d of [0.85, 1.1, 1.5, 1.9]) { const a = (i / 24) * 6.283, x = w.x + Math.sin(a) * d, z = w.z + Math.cos(a) * d; if (hit(x, z) || roomAt(x, z) !== here || !sees(x, z, w.x, w.z)) continue; const s = Math.cos(a - ry - 0.6) + d * 0.35; if (s > bs) { bs = s; best = [x, z]; } } return best; }

// ---- 房間按鈕與標籤 ----
const named = ROOMS.filter((r) => r.name), roomAt = (x, z) => life.roomOf({ x, z }), roomName = Object.fromEntries(named.map((r) => [r.id, r.name]));
for (const r of named) {
  const b = document.createElement('button'); b.textContent = r.name; b.dataset.room = r.id; b.style.setProperty('--c', r.color);
  b.onclick = () => setMode(mode, room === r && mode !== 'walk' ? null : r); $('#rooms').append(b);
  r.tag = document.createElement('span'); r.tag.textContent = r.name; const [x0, z0, x1, z1] = r.rects.at(-1); const s = document.createElement('small'); s.textContent = r.outdoor ? `街道一圈約 ${Math.round(STREET.long / 5) * 5} m` : `約 ${(x1 - x0).toFixed(1)} × ${(z1 - z0).toFixed(1)} m`; r.tag.append(s); $('#labels').append(r.tag);
}
$$('.modes button').forEach((b) => (b.onclick = () => setMode(b.dataset.mode, b.dataset.mode === 'walk' ? room : null)));
for (const w of life.people) {
  const ch = w.name.at(-1), b = document.createElement('button'); b.dataset.who = w.id; b.style.setProperty('--c', w.color); b.setAttribute('aria-pressed', false);
  const i = document.createElement('i'), n = document.createElement('b'), s = document.createElement('small'); i.textContent = ch; n.textContent = w.name; b.append(i, n, s); b.onclick = () => visit(w, true); $('#family').append(b); w.card = b; w.note = s;
  w.tag = document.createElement('span'); w.tag.className = 'p'; w.tag.dataset.i = ch; w.tag.style.setProperty('--c', w.color); w.tag.append((w.word = document.createElement('em'))); $('#labels').append(w.tag);
}

// 倉鼠和掃地機器人也各有一張卡片：倉鼠點了就走到籠子前面看，機器人點了會跟著它
const extra = (who, letter, name, color, fn) => { const b = document.createElement('button'), i = document.createElement('i'), n = document.createElement('b'), s = document.createElement('small'); i.textContent = letter; n.textContent = name; b.dataset.who = who; b.style.setProperty('--c', color); b.setAttribute('aria-pressed', false); b.append(i, n, s); b.onclick = fn; $('#family').append(b); return { b, s }; };
const petCard = extra('hamster', '鼠', `倉鼠 ${reg.pets.length} 隻`, '#efb673', () => setMode('walk', ROOMS.find((r) => r.id === 'bedroom'), false, portrait() ? [1.95, -1.62, 1.95, -0.3, -0.5] : [1.9, -1.72, 1.95, -0.3, -0.5]));
const botCard = extra('robot', '掃', '掃地機器人', '#cfd8d6', () => { const w = life.robot; if (mode !== 'walk') return visit(w, true); const [x, z] = viewSpot(w); cutFade(() => aim(x, z, w.x, w.z, -0.75)); });
const botTag = document.createElement('span'); botTag.className = 'p'; botTag.dataset.i = '掃'; botTag.style.setProperty('--c', '#cfd8d6'); botTag.append(Object.assign(document.createElement('em'), { textContent: '掃地中' })); $('#labels').append(botTag);
for (const p of reg.pets) { p.tag = document.createElement('span'); p.tag.className = 'pet'; const n = document.createElement('b'); n.textContent = p.name; p.tag.append(n, (p.word = document.createElement('em'))); $('#labels').append(p.tag); }

// ---- 時間 ----
const RATES = [[1, '1 倍'], [4, '4 倍'], [15, '15 倍']]; let ri = 0;
const planner = makePlanner($('#sheet'), clock, (id, day, min) => { jump(day, min); const w = life.by[id]; if (mode === 'walk') setMode('model'); setTimeout(() => (gone(w) ? say(`${w.name}${life.outText(w)}`) : visit(w)), mode === 'walk' ? 320 : 30); });
function jump(day, min) { life.seek(day, min); snapLight = true; dirty = true; hud(true); }
function setPlay(on) { clock.playing = on; $('#play').classList.toggle('on', on); $('#play').setAttribute('aria-label', on ? '暫停' : '播放'); }
function setRate(i) { ri = i % RATES.length; clock.rate = RATES[ri][0]; $('#rate').textContent = RATES[ri][1]; }
DAYS.forEach((d, i) => { const b = document.createElement('button'); b.textContent = d; b.setAttribute('aria-label', `週${d}`); b.onclick = () => jump(i, clock.min); $('#days').append(b); });
$('#play').onclick = () => setPlay(!clock.playing); $('#rate').onclick = () => setRate(ri + 1); $('#slider').oninput = (e) => jump(clock.day, +e.target.value);
function closeSheet() { planner.close(); document.body.classList.remove('sheet'); $('#plan-btn').setAttribute('aria-expanded', false); }
$('#plan-btn').onclick = () => { if (planner.isOpen) return closeSheet(); if (mode === 'walk') setMode('model'); planner.open(); document.body.classList.add('sheet'); $('#plan-btn').setAttribute('aria-expanded', true); }; $('#sheet .close').onclick = closeSheet;
// 聲音按鈕輪流切換：音樂和音效 → 只有音效 → 靜音
const SOUND = { all: '音樂和音效', fx: '只有音效', off: '靜音' };
const audio = makeAudio({ life, reg }, (s) => { const b = $('#sound'); b.dataset.sound = s; b.setAttribute('aria-label', `聲音：${SOUND[s]}`); b.title = `聲音：${SOUND[s]}（按 M 切換）`; });
async function nextSound() { await audio.next(); say(`聲音：${SOUND[audio.state]}`); } $('#sound').onclick = nextSound; addEventListener('click', (e) => { if (e.target.closest?.('button')) audio.tap(); });
life.beat = () => audio.beat;
// 天氣按鈕輪流切換：自然變化 → 晴天 → 陰天 → 下雨 → 颱風假
$('#sky').onclick = () => { if (life.nextSky()) { snapLight = true; dirty = true; hud(true); } say(`天氣：${SKY[life.sky.forced]}`); };
function skyIcon() { const b = $('#sky'), { forced, kind } = life.sky, key = `${forced}-${kind}`; if (b.dataset.key === key) return; Object.assign(b.dataset, { key, pick: forced, sky: kind }); const t = `天氣：${SKY[forced]}${forced === 'auto' ? `（現在${SKY[kind]}）` : ''}`; b.title = t; b.setAttribute('aria-label', t); }
const today = () => { const d = new Date(); return [(d.getDay() + 6) % 7, d.getHours() * 60 + d.getMinutes()]; };
$('#now').onclick = () => { clock.week = thisWeek(); jump(...today()); };
let hudMin = -1;
function hud(force) {
  const m = Math.floor(clock.min); if (m === hudMin && !force) return; hudMin = m;
  $('#clock').textContent = `週${DAYS[clock.day]} ${toText(m)}`; if (document.activeElement !== $('#slider') || !force) $('#slider').value = m; $('#slider').setAttribute('aria-valuetext', `週${DAYS[clock.day]} ${toText(m)}`);
  [...$('#days').children].forEach((b, i) => b.setAttribute('aria-pressed', i === clock.day)); if (planner.isOpen) planner.draw();
}
const note = ({ b, s }, name, t) => { if (s.textContent !== t) { s.textContent = t; b.setAttribute('aria-label', `${name}：${t}`); } };
let petTurn = 0; // 卡片上輪流顯示四隻倉鼠在做什麼
function cards() { const pet = reg.pets[Math.floor((petTurn += 1 / 60) / 4) % reg.pets.length]; note(petCard, '倉鼠', `${pet.name}：${pet.text}`); note(botCard, '掃地機器人', `${life.robot.text}・${roomName[life.robot.room]}`); for (const p of reg.pets) if (p.word.textContent !== p.text) p.word.textContent = p.text; for (const w of life.people) { const going = w.walking && w.def.kind === 'out', where = w.away || going ? '' : roomName[w.act === '盥洗' ? 'bath' : roomAt(w.spot[0], w.spot[1])], text = gone(w) ? life.outText(w) : going ? (/^[去上外倒]/.test(w.act) ? w.act  : `出門${w.act}`) : life.textOf(w), full = where && !text.includes('（') ? `${text}・${where}` : text; if (w.note.textContent !== full) { w.note.textContent = full; w.word.textContent = text; w.tw = w.tag.offsetWidth; w.card.setAttribute('aria-label', `${w.name}：${full}`); w.card.classList.toggle('away', gone(w)); } } }

// ---- 走動 ----
const keys = new Set(), KEY = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr', KeyQ: 'tl', KeyE: 'tr' };
addEventListener('keydown', (e) => { if (e.target === $('#slider') && e.code.startsWith('Arrow')) return; if (mode === 'walk' && !e.ctrlKey && !e.metaKey && !e.altKey) { if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) jumpUp(); return; } if (e.code === 'KeyC' && !e.repeat) squat(!me.squat); } if (mode === 'walk' && KEY[e.code] && !e.ctrlKey && !e.metaKey) { keys.add(KEY[e.code]); e.preventDefault(); } if (e.code === 'KeyM' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) nextSound(); if (e.code === 'Escape') planner.isOpen ? closeSheet() : mode === 'walk' && setMode('model'); if (e.code === 'Space' && !['BUTTON', 'INPUT'].includes(e.target.tagName)) setPlay(!clock.playing); });
addEventListener('keyup', (e) => { keys.delete(KEY[e.code]); if (mode === 'walk' && e.code === 'Space') e.preventDefault(); }); addEventListener('blur', () => keys.clear());
const stick = { x: 0, y: 0, id: null };
$('#stick').addEventListener('pointerdown', (e) => { stick.id = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); moveStick(e); });
$('#stick').addEventListener('pointermove', (e) => e.pointerId === stick.id && moveStick(e));
for (const ev of ['pointerup', 'pointercancel']) $('#stick').addEventListener(ev, () => { stick.x = stick.y = 0; stick.id = null; $('#stick i').style.transform = ''; });
function moveStick(e) { const b = $('#stick').getBoundingClientRect(); let x = (e.clientX - b.x - b.width / 2) / 40, y = (e.clientY - b.y - b.height / 2) / 40; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = x; stick.y = y; $('#stick i').style.transform = `translate(${x * 34}px,${y * 34}px)`; }
// 屋裡的家具和庭園裡的東西都有高度：比腳高出一步以上的會擋路，其他的可以踩上去、跳上去
const R = 0.15, STEP = 0.3, TALL = 1.48, DOWN = 0.84, blocks = [...reg.solids, ...THINGS], topOf = (s) => s.top ?? 9;
const me = { y: 0, show: 0, vy: 0, low: 0, squat: false, air: false, land: 0, splash: 0, dip: 0 }; // 腳的高度、畫面上的高度、往上的速度、蹲了多少
function hit(x, z, y = ground(x, z)) { if (brink(x, z) < EDGE.stop || ground(x, z) > y + STEP) return true; for (const s of blocks) if (topOf(s) > y + STEP && gap(s, x, z) < R) return true; return false; }
function floorAt(x, z, y) { let top = ground(x, z), soft = false; for (const s of blocks) { const h = topOf(s); if (h <= y + STEP && h > top && gap(s, x, z) < 0.07) { top = h; soft = !!s.soft; } } return [top, soft]; }
const roofAt = (x, z) => (!indoors(x, z) || (x < X.KIT && z < Z.KITN) ? 99 : ['bar', 'kitchen', 'bath'].includes(roomAt(x, z)) ? 2.42 : H);
function squat(on) { me.squat = on; $('#duck').setAttribute('aria-pressed', on); }
function jumpUp() { if (me.squat) return squat(false); if (!me.air) { me.vy = 4.1; me.air = true; } }
$('#jump').onpointerdown = (e) => { e.preventDefault(); jumpUp(); }; $('#jump').onclick = (e) => { if (!e.detail) jumpUp(); }; $('#duck').onclick = () => squat(!me.squat);
let bob = 0;
function walk(dt) {
  if (keys.has('tl')) yaw += dt * 1.9; if (keys.has('tr')) yaw -= dt * 1.9;
  let f = (keys.has('f') ? 1 : 0) - (keys.has('b') ? 1 : 0) - stick.y, s = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0) + stick.x; const l = Math.hypot(f, s); if (l > 1) { f /= l; s /= l; }
  const yard = !indoors(eye.x, eye.z), q = (yard ? 2.9 : 1.9) * (1 - me.low * 0.5) * dt, dx = (-Math.sin(yaw) * f + Math.cos(yaw) * s) * q, dz = (-Math.cos(yaw) * f - Math.sin(yaw) * s) * q, stuck = hit(eye.x, eye.z, me.y) && hit(eye.x + dx, eye.z + dz, me.y), can = (x, z) => brink(x, z) > EDGE.stop && (stuck || !hit(x, z, me.y));
  if (can(eye.x + dx, eye.z)) eye.x += dx; if (can(eye.x, eye.z + dz)) eye.z += dz;
  // 上下：跳起來、落地、踩上或走下台階；落在床上會彈一下
  const [top, soft] = floorAt(eye.x, eye.z, me.y);
  if (me.air || me.y > top + STEP) {
    me.air = true; me.vy -= 10.5 * dt; me.y += me.vy * dt; const lid = roofAt(eye.x, eye.z) - TALL - 0.1; if (me.y > lid && me.vy > 0) { me.y = Math.max(top, lid); me.vy = 0; }
    if (me.y <= top && me.vy <= 0) { const v = -me.vy; me.y = top; if (soft && v > 1.6) me.vy = v * 0.5; else { me.vy = 0; me.air = false; } me.dip = Math.min(0.13, v * 0.03); me.land++; me.soft = soft; }
  } else me.y = top;
  if (l > 0.1 && !me.air && inPond(eye.x, eye.z) && !onBridge(eye.x, eye.z)) me.splash += dt * l;
  me.low += ((me.squat ? 1 : 0) - me.low) * Math.min(1, dt * 11); me.dip += (0 - me.dip) * Math.min(1, dt * 9); me.show = me.air ? me.y : me.show + (me.y - me.show) * Math.min(1, dt * 14);
  eye.y = me.show + TALL - me.low * DOWN - me.dip; bob += (me.air ? 0 : l) * dt * (yard ? 11 : 9) * (1 - me.low * 0.35); camera.position.set(eye.x, eye.y + (calm ? 0 : Math.sin(bob) * 0.012), eye.z); camera.rotation.set(pitch, yaw, 0, 'YXZ');
}

// ---- 點擊與轉頭 ----
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null;
const shownUp = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
const targetAt = (e) => { ptr.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ptr, camera); return ray.intersectObjects(reg.clicks, true).find((i) => (i.point.y <= wallH || !i.object.material.clippingPlanes) && shownUp(i.object))?.object.userData.click; };
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, mx: e.clientX, my: e.clientY, id: e.pointerId }; tween = null; if (mode === 'walk') canvas.setPointerCapture(e.pointerId); });
let hoverT = 0;
canvas.addEventListener('pointermove', (e) => {
  if (down && down.id === e.pointerId && mode === 'walk') { yaw += (e.clientX - down.mx) * 0.0042; pitch = Math.max(-1.2, Math.min(1.1, pitch + (e.clientY - down.my) * 0.0042)); down.mx = e.clientX; down.my = e.clientY; }
  else if (!down && e.pointerType === 'mouse' && e.timeStamp - hoverT > 60) { hoverT = e.timeStamp; canvas.classList.toggle('can', !!targetAt(e)); }
});
addEventListener('pointerup', (e) => {
  if (down && down.id === e.pointerId && e.target === canvas && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) {
    const u = targetAt(e)?.userData;
    if (u?.door) { const d = u.door; d.isOpen = !d.isOpen; d.auto = false; d.moving = true; } else if (u?.person) visit(life.by[u.person]); else if (u?.piano) melody(); else if (u?.curtain) { const c = u; c.auto = life.curtainOpen(c.curtain); c.byHand = c.k < 0.5; } else if (u?.hamster) { const p = u.hamster, nap = p.text.includes('睡覺'); p.poke(); say(nap ? `${p.name}醒了` : `${p.name}：${p.text}`); }
  }
  down = null;
});
addEventListener('pointercancel', () => (down = null));
let ac;
function melody() { ac ??= new AudioContext(); ac.resume(); const t0 = ac.currentTime + 0.03; [0, 4, 7, 9, 12, 9, 7, 4, 2, 0].forEach((n, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = t0 + i * 0.24; o.type = 'triangle'; o.frequency.value = 392 * 2 ** (n / 12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.9); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 1); }); }

// ---- 小地圖 ----
const mc = $('#map').getContext('2d'), base = document.createElement('canvas'); base.width = base.height = 300;
// 在屋裡時看房子，走到庭園就換成整座小島
let K = 26, ox = -0.85, oz = HOME.z; const mx = (x) => 150 + (x - ox) * K, mz = (z) => 150 + (z - oz) * K, wide = document.createElement('canvas'); wide.width = wide.height = 300; const scaleMap = (out) => { [K, ox, oz] = out ? [8.6, ...CORE] : [26, -0.85, HOME.z]; };
for (const [out, sheet] of [[true, wide], [false, base]]) { scaleMap(out); const g = sheet.getContext('2d'); if (out) { const disc = (x, z, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(mx(x), mz(z), r * K, 0, 7); g.fill(); }; g.fillStyle = '#b9dc98'; g.beginPath(); for (let i = 0; i < 120; i++) { const a = (i / 120) * Math.PI * 2, r = coast(a) - 0.4; g.lineTo(mx(CORE[0] + Math.sin(a) * r), mz(CORE[1] + Math.cos(a) * r)); } g.fill(); for (const [w, c, s] of [[STREET.half * 2 + STREET.walk, '#e3c79c', STREET.walk / 2], [STREET.half * 2, '#9b9ca6', 0]]) { g.strokeStyle = c; g.lineWidth = w * K; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 160; i++) { const [x, z] = STREET.at((i / 160) * STREET.long, s); g.lineTo(mx(x), mz(z)); } g.closePath(); g.stroke(); } for (const [x, z, k] of TREES) disc(x, z, k * 0.9, '#7fb873'); g.fillStyle = '#7accd2'; g.beginPath(); for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, r = shore(-a); g.lineTo(mx(POND[0] + Math.cos(a) * r), mz(POND[1] + Math.sin(a) * r)); } g.fill(); g.fillStyle = '#dc4a3c'; g.fillRect(mx(BRIDGE.x - 0.3), mz(BRIDGE.z - 1.5), 0.6 * K, 3 * K); g.fillStyle = '#4fa58a'; g.fillRect(mx(COURT.x - COURT.L / 2), mz(COURT.z - COURT.W / 2), COURT.L * K, COURT.W * K); }
  for (const r of ROOMS) if (!r.outdoor) for (const [a, b, c, d] of r.rects) { g.fillStyle = r.color; g.fillRect(mx(a), mz(b), (c - a) * K, (d - b) * K); }
  g.strokeStyle = '#4b342b'; g.lineWidth = out ? 3 : 5; g.lineCap = 'round';
  for (const w of WALLS) { let c = w.from; const ln = (a, b) => { if (b - a < 0.05) return; g.beginPath(); w.axis === 'x' ? (g.moveTo(mx(a), mz(w.at)), g.lineTo(mx(b), mz(w.at))) : (g.moveTo(mx(w.at), mz(a)), g.lineTo(mx(w.at), mz(b))); g.stroke(); }; for (const o of [...w.open].sort((p, q) => p.from - q.from)) if (o.kind === 'door') { ln(c, o.from); c = o.to; } ln(c, w.to); } }
function drawMap() {
  const out = !indoors(eye.x, eye.z); scaleMap(out); mc.clearRect(0, 0, 300, 300); mc.drawImage(out ? wide : base, 0, 0); mc.strokeStyle = '#4b342b'; mc.lineWidth = 4; mc.lineJoin = 'round';
  for (const w of life.people) if (!gone(w)) { mc.fillStyle = w.color; mc.beginPath(); mc.arc(mx(w.x), mz(w.z), 9, 0, 7); mc.fill(); mc.stroke(); }
  mc.save(); mc.translate(mx(eye.x), mz(eye.z)); mc.rotate(-yaw); mc.fillStyle = '#d9544d'; mc.beginPath(); mc.moveTo(0, -17); mc.lineTo(11, 11); mc.lineTo(0, 5); mc.lineTo(-11, 11); mc.closePath(); mc.fill(); mc.stroke(); mc.restore();
}

// ---- 迴圈 ----
function resize() { renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
function reframe() { const q = pose(mode, room); camera.position.set(...q.p); orbit.target.set(...q.t); camera.fov = q.fov; camera.updateProjectionMatrix(); tween = null; }
addEventListener('resize', () => { resize(); if (mode !== 'walk' && !follow) reframe(); });
const v = new THREE.Vector3(), d3 = new THREE.Vector3(), ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const put = (tag, on, x, y) => { const o = on ? '1' : '0'; if (tag.style.opacity !== o) tag.style.opacity = o; if (on) tag.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; };
let shift = 0, last = performance.now(), slow = 0, frames = 0;
function step(now) {
  const raw = now - last, dt = Math.min(raw / 1000, 0.05); last = now; const t = now / 1000;
  life.update(dt, t); hud(); cards(); skyIcon();
  const lit = new Map(), light = (r, k) => lit.set(r, Math.max(k, lit.get(r) ?? 0)); for (const w of life.people) { const k = w.walking ? (clock.min < 320 ? 0.45 : 1) : w.def.dim ?? 1; if (w.away || !k) continue; const r = life.roomOf(w); light(r, k); if (r === 'bar') light('living', k); if (r === 'living') light('bar', k); } if (mode === 'walk') light(roomAt(eye.x, eye.z), 1);
  if (daylight(clock.min, lit, dt, snapLight)) dirty = true; const snapped = snapLight; snapLight = false;
  if (mode === 'walk') walk(dt);
  else {
    if (tween) { const k = Math.min((now - tween.t0) / tween.ms, 1), q = ease(Math.max(k, 0)); camera.position.lerpVectors(tween.a.p, tween.b.p, q); orbit.target.lerpVectors(tween.a.t, tween.b.t, q); camera.fov = tween.a.f + (tween.b.f - tween.a.f) * q; camera.updateProjectionMatrix(); if (k >= 1) tween = null; }
    if (follow) { if (gone(follow)) { say(`${follow.name}${life.outText(follow)}`); setMode(mode); } else { d3.set(follow.x, 0, follow.z).sub(lastAt); lastAt.add(d3); if (tween) { tween.b.p.add(d3); tween.b.t.add(d3); } else { camera.position.add(d3); orbit.target.add(d3); } } }
    orbit.update();
  }
  const lift = follow && planner.isOpen ? $('#sheet').offsetHeight / 2 : 0; if (Math.abs(shift - lift) > 0.5) { shift += (lift - shift) * Math.min(1, dt * 8); if (Math.abs(shift - lift) <= 0.5) shift = lift; shift ? camera.setViewOffset(innerWidth, innerHeight, 0, shift, innerWidth, innerHeight) : camera.clearViewOffset(); }
  if (Math.abs(wallH - wallTo) > 0.002) { wallH += (wallTo - wallH) * Math.min(1, dt * 7); dirty = true; }
  cut.constant = wallH; reg.cap.position.y = wallH - 0.012; reg.cap.visible = mode !== 'walk'; reg.ceiling.visible = mode === 'walk'; reg.over.forEach((o) => (o.visible = mode === 'walk'));
  for (const g of reg.doors) { const d = g.userData.door; if (!d.moving) continue; const to = d.isOpen ? d.open : d.closed; g.rotation.y += (to - g.rotation.y) * Math.min(1, dt * 8); if (Math.abs(to - g.rotation.y) < 0.004) { g.rotation.y = to; d.moving = false; } dirty = true; }
  // 窗簾照作息開合；用手點過的，維持到作息裡下一次開合為止
  for (const id in reg.curtains) { const c = reg.curtains[id].userData, on = life.curtainOpen(id); if (c.byHand !== undefined && on !== c.auto) c.byHand = undefined; const to = (c.byHand ?? on) ? 1 : 0; if (c.k === to) continue; const d = to - c.k; c.k = snapped || calm ? to : c.k + Math.sign(d) * Math.min(Math.abs(d), (dt * (clock.playing ? Math.max(1, clock.rate ** 0.62) : 1)) / 1.3); c.slide(c.k * c.k * (3 - 2 * c.k)); dirty = true; }
  if (!calm) { for (const s of reg.spins) s.obj.rotation[s.axis] += s.speed * dt; reg.clouds.rotation.y = t * 0.006; for (const f of reg.garden) f(t, clock.min); for (const p of reg.pets) p.update(dt, t, clock.min); }
  audio.update({ camera, mode, stand: eye, bob, jumped: snapped, me }); life.guest = mode === 'walk' ? eye : null;
  if (reg.moved) { reg.moved = false; dirty = true; }
  if (dirty) { renderer.shadowMap.needsUpdate = true; dirty = false; }
  renderer.render(scene, camera);
  if (mode === 'walk') drawMap();
  for (const r of named) { const on = mode === 'plan' && !follow && (!room || room === r); if (on) v.set(r.at[0], 0, r.at[1]).project(camera); put(r.tag, on, ((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight); }
  for (const p of reg.pets) { const on = mode === 'walk' && Math.hypot(eye.x - p.tagAt.x, eye.z - p.tagAt.z) < 2 && v.copy(p.tagAt).setY(p.tagAt.y - (portrait() ? 0.17 : 0)).project(camera).z < 1; put(p.tag, on, ((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight); }
  { const b = life.robot, on = b.cleaning && (mode !== 'walk' || (Math.hypot(b.x - eye.x, b.z - eye.z) < 4 && roomAt(b.x, b.z) === roomAt(eye.x, eye.z))) && v.set(b.x, mode === 'plan' ? 0 : 0.42, b.z).project(camera).z < 1; put(botTag, on, ((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight); }
  const rows = [];
  for (const w of life.people) {
    let on = !gone(w); if (on) { w.p.head.getWorldPosition(v); v.y += mode === 'plan' ? 0 : 0.5; if (mode === 'walk') on = v.distanceTo(camera.position) < 4.6 && roomAt(w.x, w.z) === roomAt(eye.x, eye.z); v.project(camera); on &&= v.z < 1; }
    on ? rows.push({ w, x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight, h: (mode === 'plan' ? 28 : w.tw ?? 90) / 2 + 3 }) : put(w.tag, false);
  }
  rows.sort((a, b) => b.y - a.y).forEach((r, i) => { for (let n = 0; n < 5; n++) { const o = rows.slice(0, i).find((q) => Math.abs(q.x - r.x) < q.h + r.h && Math.abs(q.y - r.y) < 31); if (!o) break; r.y = o.y - 31.5; } put(r.w.tag, true, r.x, r.y); });
  // 跑不順時自動降低解析度
  if (raw < 250) { frames++; slow += raw; if (frames >= 50) { if (slow / frames > 30 && ratio > 0.8) { ratio = Math.max(0.8, ratio * 0.82); resize(); } frames = slow = 0; } }
}
// 開場：今天的現在；如果全家都睡了或出門了，就跳到下一個有人活動的時刻
{ let [d, m] = today(); const awake = () => FAMILY.some((f) => !['sleep', 'out'].includes(ACTS[actAt(f.id, d, m).act].kind)); for (let i = 0; i < 288 && !awake(); i++) { m += 5; if (m >= 1440) { m -= 1440; d = (d + 1) % 7; } } life.seek(d, m); }
resize(); setRate(0); setPlay(true); setMode('model', null, true); reframe(); hud(true); if (audio.asleep) say('點一下畫面，就會有聲音');
renderer.setAnimationLoop(step);
window.home = { light: (min, snap) => daylight(min, new Map(named.map((r) => [r.id, 1])), 1, snap), me, squat, jumpUp, walk, keys, setMode, ROOMS, eye, hit, renderer, camera, reg, life, audio, jump, setPlay, setRate, visit, aim, ACTS, look: (y, p = 0) => { yaw = y; pitch = p; } };
