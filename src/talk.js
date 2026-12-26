// 家人之間的小互動：待在附近的兩個人每隔一陣子轉頭聊幾句（只用動作和小對話框，沒有聲音），有人出門或回家時揮揮手
const CHAT = { // 做這些事的時候有多常聊天；沒列到的（睡覺、上廁所、禱告……）不聊
  eat: 0.85, seated: 0.9, standEat: 0.5, eatWrite: 0.45, bagging: 0.7, hang: 0.65, craft: 0.45, write: 0.3, read: 0.2, phone: 0.3, lean: 0.25, whisk: 0.6, chop: 0.55, stir: 0.5, pour: 0.4, petPlay: 0.7, feedPet: 0.5, type: 0.2, watch: 0.35, sitType: 0.25, tablet: 0.25, fold: 0.3, stretch: 0.3, laptop: 0.2, stand: 0.4, dry: 0.3, prone: 0.2, lace: 0.35, dishes: 0.4, heart: 1, stroll: 1, paint: 0.25, blocks: 0.3, invent: 0.4, lab: 0.4, sip: 0.5, supper: 0.5, pillow: 1,
};
const ICON = ['…', '♪', '！', '？', '…', '♪', '哈哈'], CLOSE = ['♥', '…', '嗯嗯', '♪', '…', '♥', '哈哈'], SPAN = 6.4; // 一輪聊幾秒
const rand = (a) => { const x = Math.sin(a * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const angle = (a, b) => { let d = (Math.atan2(b.x - a.x, b.z - a.z) - a.ry) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return Math.max(-1.2, Math.min(1.2, d)); };

// 並肩或躺著聊天的兩個人（heart、pillow）一直聊、只跟對方聊；own 是玩桌遊、講故事、推來推去的人這時候要說的話
const dear = (w) => w.def.pose === 'heart' || w.def.pose === 'pillow';
export function talks(all, t, room, asleep, own) {
  const free = all.filter((w) => { w.talk = null; return !w.away && !w.walking && !w.hidden && w.fall >= 1 && !w.zz && w.def.pose in CHAT && !asleep(w) && w.here > 0.8; });
  // 有人在玄關喊「我出門了」「我回來了」：客廳與吧台的人轉頭揮揮手
  const caller = all.find((w) => !w.away && w.callT > 0 && w.call);
  if (caller) for (const w of free) if (w !== caller && Math.hypot(w.x - caller.x, w.z - caller.z) < 6.5 && (caller.call === '開飯囉' ? ['bar', 'kitchen', 'living'] : ['living', 'bar']).includes(room(w))) w.talk = { wave: caller.call !== '開飯囉', yaw: angle(w, caller) };
  for (const w of all) if (!w.away && !w.walking && !(w.def.pose in CHAT)) w.talk = own(w) ?? w.talk;
  const pairs = []; free.forEach((a, i) => free.slice(i + 1).forEach((b) => {
    const d = Math.hypot(a.x - b.x, a.z - b.z); if (d > (a.def.table || b.def.table ? 2.7 : 2.3) || room(a) !== room(b)) return;
    const close = dear(a); if (close !== dear(b) || (close && a.def.value !== b.def.value)) return;
    const key = all.indexOf(a) * 5 + all.indexOf(b), n = Math.floor(t / SPAN + key * 0.37), film = a.def.watch && b.def.watch ? 0.45 : 1, p = Math.sqrt(CHAT[a.def.pose] * CHAT[b.def.pose]) * film; if (rand(n * 7 + key) < p) pairs.push([rand(n * 3 + key * 2), a, b, n, key]);
  }));
  // 一個人同一時間只跟一個人聊；前半段一個說、後半段換另一個說
  for (const [, a, b, n, key] of pairs.sort((p, q) => p[0] - q[0])) {
    if (a.talk || b.talk) continue; const q = (t / SPAN + key * 0.37) % 1, first = rand(n + key) < 0.5; if (q < 0.04 || q > 0.94) continue; const say = q < 0.5 === first ? a : b, list = dear(a) ? CLOSE : ICON, icon = list[Math.floor(rand(n * 5 + (q < 0.5)) * list.length)];
    for (const [w, o] of [[a, b], [b, a]]) w.talk = { yaw: angle(w, o), say: w === say && q % 0.5 < 0.42, icon };
  }
}
