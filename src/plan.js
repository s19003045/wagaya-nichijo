// 全屋尺寸（公尺）。x 向東、z 向南。
export const H = 2.75;      // 天花板高
export const T = 0.12;      // 牆厚
export const CUT = 1.3;     // 模型／平面檢視時牆面切到的高度

export const X = { W: -5.9, BATH: -4.15, NOOK: -3.25, KIT: -3.1, BAR: -1.5, MID: 0, E: 4.2 };
export const Z = { N: -3.5, BALC: -3.2, KITN: -1.9, HALL: 0, KITS: 1.35, S: 3.75, PIANO: 7 };

// 倉鼠放風時能跑的範圍 [x0, z0, x1, z1]：只有小孩們的臥室地板，不會跑出房間
export const YARD = [[1.2, -2.5, 2.52, -0.6], [0.36, -1.0, 1.3, -0.62]];

const door = (from, to, y1 = 2.05) => ({ from, to, y0: 0, y1, kind: 'door' });
const win = (from, to, y0, y1, box) => ({ from, to, y0, y1, kind: 'window', box });
// 窗外鐵窗花架。plants：[盆栽, x, z, 轉向]，從屋裡往外看，x 正的在左手邊；open：拉開哪一側的窗扇
const KIDS_SILL = { D: 0.38, open: 1, rack: '#3d3f47', plants: [['bonsai', 0.54, 0.27], ['zebra', 0.36, 0.13], ['jade', 0.2, 0.28], ['small', 0.13, 0.1], ['bunny', 0.02, 0.21], ['woolly', -0.14, 0.28], ['bulb', -0.29, 0.2], ['zebra', -0.13, 0.09, 1], ['fluted', -0.45, 0.13], ['leggy', -0.55, 0.3, 2.6]] };
const LIVING_SILL = { D: 0.38, open: -1, arch: true, roof: true, plants: [['monstera', 0.34, 0.2], ['fern', -0.1, 0.2], ['empty', -0.43, 0.18]] };
const MASTER_SILL = { D: 0.36, open: -1, hang: [-0.3, 0.78], plants: [['caladium', 0.24, 0.26], ['small', 0.44, 0.12], ['small', 0.1, 0.1], ['nest', -0.26, 0.17], ['tipped', -0.52, 0.18]] };

// axis 'x'：沿 x 方向、位在 z = at；axis 'z'：沿 z 方向、位在 x = at
export const WALLS = [
  { axis: 'x', at: Z.HALL, from: X.KIT, to: X.E, open: [door(-1.05, -0.2), door(0.2, 1.05)] },
  { axis: 'x', at: Z.N, from: X.KIT, to: X.E, open: [win(-1.95, -0.75, 0.9, 2.2), win(0.95, 2.25, 1.1, 2.2, KIDS_SILL)] },
  { axis: 'x', at: Z.KITN, from: X.W, to: X.KIT, open: [door(-3.95, -3.22, 2.15)] },
  { axis: 'x', at: Z.KITS, from: X.W, to: X.BATH, open: [] },
  { axis: 'x', at: Z.S, from: X.W, to: X.E, open: [door(-1.35, -0.45), door(0.3, 1.1)] },
  { axis: 'x', at: Z.PIANO, from: X.MID, to: X.E, open: [] },
  { axis: 'z', at: X.E, from: Z.N, to: Z.PIANO, open: [win(-0.72, -0.4, 1.0, 2.2), win(0.8, 2.0, 1.05, 2.2, LIVING_SILL), win(4.45, 5.7, 0.95, 2.15, MASTER_SILL)] },
  { axis: 'z', at: X.MID, from: Z.N, to: Z.HALL, open: [] },
  { axis: 'z', at: X.KIT, from: Z.N, to: Z.HALL, open: [] },
  { axis: 'z', at: X.W, from: Z.KITN, to: Z.S, open: [] },
  { axis: 'z', at: X.BATH, from: Z.KITS, to: Z.S, open: [door(1.93, 2.62)] },
  { axis: 'z', at: X.NOOK, from: Z.KITS, to: Z.S, open: [] },
  { axis: 'z', at: X.MID, from: Z.S, to: Z.PIANO, open: [] },
  // 浴室馬桶與洗手台之間的隔牆
  { axis: 'z', at: -5.2, from: Z.KITS, to: 2.05, open: [] },
  { axis: 'x', at: 2.05, from: X.W, to: -5.2, open: [] },
  // 後陽台：北側是矮牆加鐵窗，西側（洗衣機後面）是整面牆
  { axis: 'x', at: Z.BALC, from: X.W, to: X.KIT, open: [], h: 1.05 },
  { axis: 'z', at: X.W, from: Z.BALC, to: Z.KITN, open: [] },
];

// rect: [x0, z0, x1, z1]；eye: 走進去時的站位 [x, z, 朝向 x, 朝向 z]
export const ROOMS = [
  { id: 'living', name: '客廳', rects: [[X.BAR, Z.HALL, X.E, Z.S]], at: [1.7, 1.9], eye: [-0.35, 1.9, 3.2, 1.2], floor: 'wood', color: '#f6d9a8' },
  { id: 'piano', name: '主臥室', rects: [[X.MID, Z.S, X.E, Z.PIANO]], at: [2.2, 5.4], eye: [0.85, 4.35, 3.0, 6.6], floor: 'wood', color: '#cdbfe8' },
  { id: 'bedroom', name: '小孩們的臥室', rects: [[X.MID, Z.N, X.E, Z.HALL]], at: [2.1, -1.75], eye: [0.85, -0.45, 2.6, -2.8], floor: 'wood', color: '#f3c1b0' },
  { id: 'study', name: '書房', rects: [[X.KIT, Z.N, X.MID, Z.HALL]], at: [-1.55, -1.75], eye: [-0.8, -0.62, -2.0, -3.3], floor: 'wood', color: '#bfe0c4' },
  { id: 'bar', name: '吧台', rects: [[X.KIT, Z.HALL, X.BAR, Z.KITS], [X.NOOK, Z.KITS, X.BAR, Z.S]], at: [-2.35, 2.3], eye: [-0.45, 0.8, -2.4, 2.4], floor: 'wood', color: '#eec48f' },
  { id: 'kitchen', name: '廚房', rects: [[X.W, Z.KITN, X.KIT, Z.KITS]], at: [-4.5, -0.2], eye: [-3.75, 0.75, -5.3, -1.2], floor: 'wood', color: '#f2a59d' },
  { id: 'bath', name: '浴室', rects: [[X.W, Z.KITS, X.BATH, Z.S]], at: [-5.0, 2.5], eye: [-4.4, 2.2, -5.5, 2.95], floor: 'tile', color: '#bfe3ea' },
  { id: 'vestibule', name: '', rects: [[X.BATH, Z.KITS, X.NOOK, Z.S]], at: [-3.7, 2.4], floor: 'wood', color: '#eec48f' },
  { id: 'balcony', name: '後陽台', rects: [[X.W, Z.BALC, X.KIT, Z.KITN]], at: [-4.5, -2.55], eye: [-3.6, -2.35, -5.6, -2.7], floor: 'tile', color: '#cfe8c9', open: true },
  { id: 'yard', name: '庭園', rects: [[-17.5, -16.5, 17.9, 18.9]], at: [-1.6, 9.2], eye: [-1.0, 5.6, -1.6, 9.5], color: '#cfe3a0', outdoor: true },
];
