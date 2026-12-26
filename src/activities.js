// 每個活動：在哪裡做、什麼姿勢、拿什麼。
// spot = [站位x, 站位z, 走到這裡再就位的 x, z, 朝向]；朝向 S=0 E=90 N=180 W=-90 度
const S = 0, E = Math.PI / 2, N = Math.PI, W = -Math.PI / 2;

// 餐桌座位、床位、書桌固定給各人。孩子房面向窗戶時左床是小春、右床是小夏；書房面向書桌時左邊（靠門）是小夏、右邊是小春
const SEAT = { dad: [1.2, 0.5, 0.92, 0.98, E], mom: [1.42, 1.2, 1.42, 1.62, N], haru: [1.92, 1.2, 1.92, 1.62, N], natsu: [2.42, 1.2, 2.42, 1.64, N], umi: [3.02, 1.06, 2.96, 1.56, W] };
export const BED = { y: 0.37, dad: [1.8, 4.72, 1.2, 4.75, S], mom: [2.82, 4.72, 3.4, 5.0, S], haru: [0.6, -2.5, 1.27, -2.25, N], natsu: [3.08, -1.9, 2.42, -1.12, N], umi: [2.16, -3.02, 2.2, -2.4, W] };
const DESK = { mom: [3.69, 4.64, 3.52, 5.08, N], haru: [-2.2, -0.78, -2.1, -1.4, W], natsu: [-1.66, -0.9, -1.2, -1.2, S] };
const PC = [3.16, 0.94, 3.0, 1.56, N]; // 客廳雙螢幕電腦前的綠色椅子
const DOOR = [[-0.8, 5.3, -0.8, 3.2, S]];
// 大門裡面的穿鞋椅（坐兩個人），第三個人坐旁邊掛外套的椅子
export const SHOE_SEAT = [[-1.3, 2.86, -0.95, 2.86, E], [-1.3, 3.34, -0.95, 3.3, E], [-0.14, 2.9, -0.55, 2.9, W]];
// 端菜：PICK 在廚房拿、PUT 站在餐桌邊放、FEAST 是餐桌上擺的位置
const PICK = { mom: [-4.5, -1.0, -4.5, -0.9, N], dad: [-4.5, -1.0, -4.5, -0.9, N], haru: [-4.98, -0.78, -4.75, -0.6, W], natsu: [-5.03, -0.3, -4.8, -0.3, W], umi: [-5.03, 0.14, -4.8, 0.14, W] }, CALL = [-4.05, -0.45, -4.05, -0.4, 1.2];
const PUT = { mom: [1.3, 1.13, 1.3, 1.5, N], dad: [1.3, 1.13, 1.3, 1.5, N], haru: [1.73, 1.13, 1.73, 1.5, N], natsu: [2.16, 1.13, 2.16, 1.5, N], umi: [2.88, 1.2, 2.88, 1.6, N] };
export const FEAST = { dish: [1.58, 0.745, 0.52], soup: [1.84, 0.745, 0.47], greens: [2.34, 0.745, 0.48], rice: [2.09, 0.745, 0.7], bowls: [2.6, 0.745, 0.76] };
const SAY = { dish: '端菜到桌上', greens: '端菜到桌上', soup: '端湯到桌上', rice: '端飯到桌上', bowls: '拿碗筷到桌上', tray: '端飯和湯到桌上' };
// 坐在小春的床邊；主臥室則是坐在床尾（鋼琴與床之間），爸爸站著很快吹完
const BEDSIDE = [0.9, -2.12, 1.32, -2.0, E], FOOT = [2.5, 5.62, 2.2, 5.98, S];

// 並肩坐著說話的位置：兩個人微微轉向對方。COUPLE 是主臥室床尾；ASIDE 是坐在各個孩子的床邊 [大人, 孩子]
const TOWARD = 0.42, COUPLE = { dad: [1.94, 5.62, 1.9, 5.98, S + TOWARD], mom: [2.5, 5.62, 2.2, 5.98, S - TOWARD] };
const ASIDE = { haru: [[0.9, -1.96, 1.32, -1.9, E + TOWARD], [0.9, -2.5, 1.3, -2.3, E - TOWARD]], natsu: [[2.8, -1.92, 2.3, -2.0, W - TOWARD], [2.8, -2.44, 2.3, -2.2, W + TOWARD]], umi: [[1.74, -2.78, 1.76, -2.4, S + TOWARD], [2.28, -2.78, 2.26, -2.4, S - TOWARD]] }, EDGE = { haru: 0.55, natsu: 0.53, umi: 0.47 };
export const ROOM_OF = (x, z) => (z > 3.75 && x > 0 ? 'piano' : z < 0 ? (x > 0 ? 'bedroom' : x > -3.1 ? 'study' : z < -1.9 ? 'balcony' : 'kitchen') : x < -4.15 && z > 1.35 ? 'bath' : x < -3.1 ? 'kitchen' : x < -1.5 ? 'bar' : 'living');

// soil：盆土高；canY：澆水壺高（要高過窗台）；reach：手伸出窗外多遠；room：這裡的窗簾會先拉開
const water = (spot, soil, canY, reach, room) => ({ spots: [spot], pose: 'water', props: ['can', 'drops'], kind: 'home', waterY: soil, canY, reach, curtain: room && [room, true] });
const drawShut = (spot, room) => ({ spots: [spot], pose: 'stand', props: [], kind: 'home', curtain: [room, false] });
// 外出：out 是人不在時顯示的字（可以依時刻變化）；pack：背背包；via：先繞去拿東西；home：回家時手上拿著
// work：換上上班的短袖長褲；shut：做這件事時關上哪扇門；dim：半夜起來只開小燈，0 是不開燈
// 出門前先坐下來穿鞋子，穿好了才走出大門
const away = (out, o = {}) => ({ spots: DOOR, pose: 'stand', props: [], kind: 'out', out, legs: () => [{ among: SHOE_SEAT, pose: 'lace', hold: 3.8, text: '穿鞋子' }, { among: DOOR, call: '我出門了' }], ...o });
// legs：分成幾段做的事，傳回一段一段的清單：to 站位（among 是挑一個沒人用的）、pose、props、bring 走過去時端著的東西、hold 到了之後做幾秒、text 名牌上的字、gives 放到餐桌上的東西
const HELP = { haru: 'rice', natsu: 'greens', umi: 'bowls' };
const carry = (id, item, gives = [item]) => { const o = { props: [`on-${item}`], item: `on-${item}`, text: SAY[item] }; return [{ ...o, to: PICK[id], pose: 'pickup', hold: 0.8 }, { ...o, to: PUT[id], pose: 'putdown', bring: `on-${item}`, hold: 0.95, gives }]; };
const sitDown = (id, seat) => (seat ? [{ to: SEAT[id], pose: 'seated', props: [], hold: 1e9, text: '坐好等開飯', chair: [id] }] : []);
// 煮飯的人先叫大家，再端菜；沒有人幫忙時，飯、湯、碗筷放在托盤上一次端過去
const serve = (id, { helpers, seat }) => { const rest = ['soup', 'rice', 'greens', 'bowls'].filter((k) => !helpers.some((h) => HELP[h] === k)); return [...(helpers.length ? [{ to: CALL, pose: 'call', props: [], hold: 1.7, call: '開飯囉', text: '叫大家來端菜' }] : []), ...carry(id, 'dish'), ...(rest.length > 1 ? carry(id, 'tray', rest) : carry(id, 'soup')), ...sitDown(id, seat)]; };
const assist = (id, { seat }) => [...carry(id, HELP[id]), ...sitDown(id, seat)];
const church = (m) => (m < 855 ? '去教會' : m < 870 ? '在教會' : m < 960 ? '在教會主日崇拜' : '在教會');
const STAND_EAT = { spots: [[3.26, 2.25, 3.1, 2.25, E]], pose: 'standEat', props: ['rice', 'side'], kind: 'meal', screen: 'video', via: [1.98, 1.13, 'on-meal'] };
// 一家人相處的時刻：value 是哪一種（couple 談心、child 單獨聊天、game 桌遊）；host 是大人，會拍拍孩子的肩膀；cups 是杯子放在餐桌上
const sideBy = (kid) => ({ by: { dad: ASIDE[kid][0], mom: ASIDE[kid][0] }, pose: 'heart', props: [], kind: 'heart', seat: EDGE[kid], host: true, value: 'child', kid }), beside = { by: { haru: ASIDE.haru[1], natsu: ASIDE.natsu[1], umi: ASIDE.umi[1] }, pose: 'heart', props: [], kind: 'heart', seat: EDGE, value: 'child' };
const cook = { spots: [[-4.5, -1.0, -4.5, -0.9, N]], pose: 'stir', props: ['wok', 'spatula', 'apron'], kind: 'cook' };
// opens：做這件事時會打開（或關上）哪扇門；carry：接著去料理時手上端著；bring：走過來時手上拿著；bench：用到哪張琴椅
export const ACTS = {
  爸媽談心: { by: COUPLE, pose: 'heart', props: ['mug'], kind: 'heart', seat: 0.58, dim: 0.75, host: true, value: 'couple' },
  '爸媽談心（餐桌）': { by: { dad: SEAT.dad, mom: SEAT.mom }, pose: 'heart', props: ['mug'], kind: 'heart', seat: 0.57, host: true, value: 'couple', chair: ['mom'], cups: true },
  '陪小春單獨聊天': sideBy('haru'),
  '陪小夏單獨聊天': sideBy('natsu'),
  陪小海單獨聊天: sideBy('umi'),
  和爸爸單獨聊天: beside,
  和媽媽單獨聊天: beside,
  全家玩桌遊: { by: SEAT, pose: 'game', props: [], kind: 'heart', chair: ['mom', 'haru'], value: 'game' },
  睡覺: { by: BED, pose: 'sleep', props: ['blanket'], kind: 'sleep', dim: 0, y: { dad: 0.5, mom: 0.5, haru: 0.45, natsu: 0.44, umi: 0.37 } },
  睡到床下: { by: { umi: [1.88, -2.12, 1.95, -1.8, W] }, pose: 'messy', props: [], kind: 'sleep', dim: 0, y: { umi: 0.01 }, floor: true },
  睡在媽媽旁邊: { by: { umi: [2.31, 4.86, 2.31, 5.98, S] }, pose: 'sleep', props: ['blanket', 'dollBlue'], kind: 'sleep', dim: 0, y: { umi: 0.5 }, slim: 0.62, bring: 'dollBlue' },
  躺在床上滑手機: { by: { haru: BED.haru }, pose: 'bedPhone', props: ['phone'], kind: 'screen', dim: 0, y: { haru: 0.45 } },
  //小春最常待的角落：枕頭這頭，背靠著紅木紋衣櫃、旁邊是木板牆；小海則是洗完澡後靠著床邊的牆
  靠在床頭滑手機: { by: { haru: [0.42, -1.84, 1.27, -2.0, N] }, pose: 'lean', props: ['phone'], kind: 'screen', dim: 0.5, y: { haru: 0.43 }, sitUp: true },
  靠牆玩平板: { by: { umi: [2.32, -3.18, 2.2, -2.4, S] }, pose: 'lean', props: ['tablet'], kind: 'screen', dim: 0.6, y: { umi: 0.345 }, sitUp: true },
  小腿抽筋: { by: { dad: [0.98, 4.86, 1.15, 4.78, S], natsu: [1.72, -1.28, 2.0, -1.12, W] }, pose: 'calf', props: ['pain'], kind: 'night', dim: 0.45 },
  腳趾抽筋: { by: { dad: [0.98, 4.86, 1.15, 4.78, S], natsu: [1.72, -1.28, 2.0, -1.12, W] }, pose: 'toes', props: ['pain'], kind: 'night', dim: 0.45 },
  // 先蹲在籠子前裝飼料，再把倉鼠放出來跑；門會關著，倉鼠只在小孩們的臥室地板上活動
  跟倉鼠玩: { by: { natsu: [1.6, -2.12, 1.65, -1.9, S], haru: [1.36, -1.42, 1.5, -1.42, E], umi: [2.12, -2.2, 2.1, -1.95, S] }, pose: 'petPlay', props: ['petdish'], kind: 'hobby', dim: 0.6, pets: true, shut: '小孩們的臥室門', legs: (id) => [{ to: { natsu: [1.84, -0.92, 1.84, -1.05, S], haru: [1.62, -0.92, 1.62, -1.05, S], umi: [2.3, -0.92, 2.3, -1.05, S] }[id], pose: 'feedPet', props: ['jar'], hold: 4.2, text: '裝倉鼠飼料', pets: false }, { to: ACTS.跟倉鼠玩.by[id], hold: 1e9 }] },
  盥洗: { spots: [[-4.68, 2.13, -4.6, 2.24, N], [-3.72, 2.6, -3.7, 2.3, S]], pose: 'brush', props: ['brush'], kind: 'care' },
  上廁所: { spots: [[-5.42, 2.5, -4.75, 2.45, E]], pose: 'toilet', props: [], kind: 'care', shut: '浴室門' },
  洗澡: { spots: [[-4.95, 3.3, -4.75, 2.72, S]], pose: 'stand', props: [], kind: 'care', shut: '浴室門', opens: ['shower'] },
  '吹頭髮（小春床邊）': { spots: [BEDSIDE], pose: 'dry', props: ['dryer', 'wind', 'towel'], kind: 'care', seat: 0.55 },
  '吹頭髮（主臥室）': { by: { dad: [1.98, 6.0, 1.98, 5.98, E], mom: FOOT, haru: FOOT, natsu: FOOT }, pose: 'dry', props: ['dryer', 'wind', 'towel'], kind: 'care', seat: { mom: 0.58, haru: 0.58, natsu: 0.58 } },
  邊吹頭髮邊滑手機: { by: { haru: BEDSIDE }, pose: 'dry', props: ['dryer', 'wind', 'towel', 'phone'], kind: 'care', seat: 0.55 },
  換衣服: { spots: [[1.0, 5.18, 1.05, 5.12, W]], pose: 'change', props: ['poof'], kind: 'care', opens: ['closet'] },
  準備早餐: { spots: [[-2.32, 1.95, -2.42, 1.95, E], [-4.98, -0.82, -4.75, -0.75, W]], pose: 'chop', props: ['toast', 'knife'], kind: 'cook', tops: [1.05, 0.85] },
  吃早餐: { by: SEAT, pose: 'eat', props: ['bread'], kind: 'meal', chair: ['mom', 'haru'] },
  拿食材: { spots: [[-0.36, -2.4, -0.7, -2.2, N]], pose: 'fetch', props: ['basket'], kind: 'cook', opens: ['fridge', 'freezer'], carry: 'basket' },
  水波爐退冰: { spots: [[-2.6, 2.93, -2.45, 2.75, -0.62]], pose: 'thaw', props: ['meat'], kind: 'cook', opens: ['oven'], wait: 2.6, carry: 'basket' },
  準備中餐: cook,
  吃中餐: { by: SEAT, pose: 'eat', props: ['rice'], kind: 'meal', chair: ['mom', 'haru'], table: true },
  準備晚餐: { ...cook },
  端菜上桌: { by: { mom: PICK.mom, dad: PICK.dad }, pose: 'stand', props: [], kind: 'cook', legs: serve },
  幫忙端菜: { by: { haru: PICK.haru, natsu: PICK.natsu, umi: PICK.umi }, pose: 'stand', props: [], kind: 'cook', legs: assist },
  幫忙煮飯: { spots: [[-4.98, -0.78, -4.75, -0.6, W]], pose: 'chop', props: ['veg', 'knife', 'apron'], kind: 'cook', tops: [0.85] },
  吃晚餐: { by: SEAT, pose: 'eat', props: ['rice'], kind: 'meal', chair: ['mom', 'haru'], table: true },
  // 端著自己那份回書桌，寫幾行吃幾口；爸爸是端到電腦前站著吃
  邊吃晚餐邊寫作業: { by: { haru: DESK.haru, natsu: DESK.natsu }, pose: 'eatWrite', props: ['workbook', 'rice', 'side'], kind: 'meal', via: [1.98, 1.13, 'on-meal'] },
  邊用電腦邊吃中餐: { ...STAND_EAT },
  邊用電腦邊吃晚餐: { ...STAND_EAT },
  // 大家轉頭看客廳電腦播的影片，小海直接把椅子轉向螢幕
  邊看影片邊吃晚餐: { by: { ...SEAT, umi: [3.16, 0.98, 3.0, 1.56, N] }, pose: 'eat', props: ['rice'], kind: 'meal', chair: ['mom', 'haru'], table: true, watch: true, screen: 'video', gaze: { dad: 0.2, mom: -1.05, haru: -0.88, natsu: -0.62, umi: 0.02 } },
  洗碗: { spots: [[-5.03, -0.3, -4.8, -0.3, W]], pose: 'dishes', props: ['plate', 'suds', 'apron'], kind: 'chore' },
  上班: away('在公司', { pack: true, work: true }),
  公司開會: away('在公司開會', { pack: true, work: true }),
  上學: away('在學校', { pack: true }),
  上教會: away(church),
  '去文具店買文具': away('去文具店買文具', { home: 'shop' }),
  外出運動: away('外出運動'),
  去跳舞運動: away('去跳舞運動'),
  外出採買: away('外出採買', { home: 'grocery' }),
  冰箱放食材: { spots: [[-0.36, -2.4, -0.7, -2.2, N]], pose: 'fetch', props: ['grocery'], kind: 'chore', opens: ['fridge'], bring: 'grocery' },
  倒垃圾: away('去回收室倒垃圾', { via: [-5.16, 0.5, 'trash'], kind: 'out' }),
  手沖咖啡: { spots: [[-2.32, 2.5, -2.42, 2.5, E]], pose: 'pour', props: ['dripper', 'kettle'], kind: 'cook' },
  讀經: { by: { dad: SEAT.dad, mom: DESK.mom }, pose: 'read', props: ['bible'], kind: 'read' },
  禱告: { by: { dad: SEAT.dad, mom: DESK.mom }, pose: 'pray', props: ['bible'], kind: 'read' },
  拉筋: { spots: [[0.0, 1.12, -0.2, 1.75, E]], pose: 'stretch', props: [], kind: 'sport' },
  超慢跑: { spots: [[0.1, 1.12, 0.1, 1.7, E]], pose: 'jog', props: [], kind: 'sport' },
  伏地挺身: { spots: [[-0.1, 1.12, -0.2, 1.75, E]], pose: 'pushup', props: [], kind: 'sport' },
  引體向上: { spots: [[0.7, 3.44, 0.7, 3.05, N]], pose: 'pullup', props: [], kind: 'sport' },
  開發軟體: { spots: [[3.26, 2.25, 3.1, 2.25, E]], pose: 'type', props: [], kind: 'screen', screen: 'code' },
  '看 YouTube': { spots: [[3.26, 2.25, 3.1, 2.25, E]], pose: 'watch', props: [], kind: 'screen', screen: 'video' },
  '澆花（客廳）': water([3.74, 1.5, 3.5, 1.5, E], 1.12, 1.33, 0.12),
  '澆花（小孩們的臥室）': water([1.24, -3.05, 1.26, -2.3, N], 1.12, 1.37, 0.13, 'bedroom'),
  '澆花（主臥室）': water([3.74, 5.36, 3.4, 5.4, E], 1.0, 1.26, 0.12, 'piano'),
  '澆花（後陽台）': water([-3.86, -2.74, -3.65, -2.4, N], 1.18, 1.32, 0.08),
  '收窗簾（小孩們的臥室）': drawShut([1.24, -3.0, 1.26, -2.3, N], 'bedroom'),
  '收窗簾（主臥室）': drawShut([3.7, 5.2, 3.4, 5.4, E], 'piano'),
  寫日記: { by: { dad: SEAT.dad }, pose: 'write', props: ['journal'], kind: 'read' },
  寫日誌: { by: { dad: SEAT.dad }, pose: 'write', props: ['journal'], kind: 'read' },
  看書: { by: { ...DESK, dad: SEAT.dad }, pose: 'read', props: ['novel'], kind: 'read' },
  用筆電: { by: { mom: DESK.mom }, pose: 'laptop', props: ['laptop'], kind: 'screen' },
  讀書: { by: DESK, pose: 'write', props: ['workbook'], kind: 'read', lapse: ['haru'] }, // lapse：寫一寫就分心去滑手機的人
  做手工藝: { by: DESK, pose: 'craft', props: ['craft', 'scissors'], kind: 'hobby' },
  滑手機: { by: DESK, pose: 'phone', props: ['phone'], kind: 'screen' },
  用平板: { by: DESK, pose: 'tablet', props: ['tablet'], kind: 'screen' },
  '彈鋼琴（主臥室）': { spots: [[2.75, 6.07, 2.2, 6.02, S]], pose: 'piano', props: ['notes'], kind: 'hobby', bench: 'piano' },
  '彈鋼琴（小孩們的臥室）': { spots: [[3.0, -0.67, 2.46, -0.78, S]], pose: 'piano', props: ['notes'], kind: 'hobby', bench: 'kids' },
  衣服裝洗衣袋: { spots: [[-0.1, 2.35, -0.3, 2.0, E], [0.84, 2.35, 0.9, 2.0, W], [0.37, 2.82, 0.1, 2.85, N]], pose: 'bagging', props: ['hamper', 'netbag', 'sock'], kind: 'chore', together: true },
  開洗衣機: { spots: [[-4.92, -2.5, -4.6, -2.45, W]], pose: 'washer', props: ['netbag'], kind: 'chore', bring: 'netbag' },
  晾衣服: { spots: [[-4.9, -2.5, -4.75, -2.42, N], [-4.33, -2.5, -4.3, -2.42, N], [-3.78, -2.5, -3.75, -2.42, N]], pose: 'hang', props: ['wet'], kind: 'chore', hang: 1 },
  收衣服: { spots: [[-4.5, -2.5, -4.4, -2.45, N]], pose: 'hang', props: ['wet'], kind: 'chore', hang: -1 },
  摺衣服: { spots: [[2.5, 5.6, 2.2, 5.98, S]], pose: 'fold', props: ['hamper', 'folded', 'cloth'], kind: 'chore', bring: 'hamper' },
  收進衣櫃: { spots: [[1.0, 6.12, 1.02, 5.95, W]], pose: 'stow', props: ['folded'], kind: 'chore', opens: ['wardrobe'], bring: 'folded' },
  做烘焙: { spots: [[-2.32, 2.25, -2.42, 2.25, E], [-2.32, 1.75, -2.42, 1.75, E]], pose: 'whisk', props: ['cookies', 'whisk', 'apron'], kind: 'cook' },
  泡茶: { spots: [[-2.32, 2.5, -2.42, 2.5, E]], pose: 'pour', props: ['tea', 'teapot'], kind: 'cook' },
  '寫 Scratch 遊戲': { by: { umi: PC }, pose: 'sitType', props: [], kind: 'screen', screen: 'scratch', pc: true },
  '看 chat': { by: { umi: PC }, pose: 'sitType', props: [], kind: 'screen', screen: 'chat', pc: true },
  用客廳電腦: { by: { mom: PC, natsu: PC, haru: PC }, pose: 'sitType', props: [], kind: 'screen', screen: 'web', pc: true },
  看雜誌: { by: { umi: [2.02, -3.02, 2.2, -2.4, E] }, pose: 'prone', props: ['magazine'], kind: 'read', y: { umi: 0.37 } },
};
export const KINDS = { heart: ['談心・陪伴', '#ff9d7e'], sleep: ['休息', '#b9c3ea'], night: ['半夜抽筋', '#f3a0a8'], care: ['盥洗・更衣', '#a9dde6'], cook: ['料理', '#f7b98c'], meal: ['用餐', '#f9d774'], out: ['外出', '#d8cfc0'], read: ['閱讀・讀經', '#a8d8a0'], hobby: ['手工藝・鋼琴', '#f3add0'], screen: ['電腦・手機', '#c9b3ec'], sport: ['運動', '#f39c94'], chore: ['家事', '#cbd667'], home: ['澆花・窗簾', '#7fc99a'] };
