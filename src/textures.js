// 手繪感貼圖，全部用 canvas 畫
import { canvasTex, rnd, pick } from './kit.js';

const TAU = Math.PI * 2;
const blob = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const rr = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const line = (g, pts, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };

const planks = (base, tones, ink) => canvasTex(1024, 1024, (g, W, H) => {
  const n = 12, ph = H / n;
  for (let i = 0; i < n; i++) {
    let x = -rnd(0, 420);
    while (x < W) {
      const w = rnd(360, 560);
      g.fillStyle = pick(tones); g.fillRect(x, i * ph, w, ph);
      for (let k = 0; k < 4; k++) {
        const y = i * ph + rnd(12, ph - 12), a = x + rnd(10, w * 0.5);
        g.globalAlpha = 0.28; line(g, [[a, y], [a + w * 0.2, y + rnd(-4, 4)], [a + rnd(0.3, 0.45) * w, y]], ink, 3); g.globalAlpha = 1;
      }
      line(g, [[x, i * ph + 2], [x, (i + 1) * ph - 2]], ink, 4);
      x += w;
    }
    line(g, [[0, i * ph], [W, i * ph]], ink, 4);
  }
}, { repeat: [1, 1] });

export const woodFloor = planks('#d9a56c', ['#dba970', '#d5a067', '#e0b07a', '#d8a56b'], '#a9713f');
export const deck = planks('#cbb79a', ['#cfbea3', '#c7b394'], '#94806a');

export const tileFloor = canvasTex(512, 512, (g, W) => {
  g.fillStyle = '#eef3f1'; g.fillRect(0, 0, W, W);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) rr(g, i * 128 + 4, j * 128 + 4, 120, 120, 10, pick(['#f8faf7', '#f1f6f4', '#fbfbf6']));
}, { repeat: [1, 1] });
export const wallTile = canvasTex(512, 512, (g, W) => {
  g.fillStyle = '#c9d3d3'; g.fillRect(0, 0, W, W);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) rr(g, i * 256 + 3, j * 128 + 3, 250, 122, 8, pick(['#f7f7f3', '#f2f5f3', '#fafaf6']));
}, { repeat: [1, 1] });

export const woodPanel = canvasTex(512, 1024, (g, W, H) => {
  g.fillStyle = '#e2a964'; g.fillRect(0, 0, W, H);
  g.globalAlpha = 0.35;
  for (let i = 0; i < 26; i++) { const y = rnd(0, H), x = rnd(-60, W); line(g, [[x, y], [x + 80, y + rnd(-5, 5)], [x + rnd(120, 260), y]], '#bd7f3f', 3); }
  g.globalAlpha = 1;
}, { repeat: [1, 1] });

export const tapestry = canvasTex(1440, 1156, (g, W, H) => { // 餐桌牆上的聖誕小鎮佈簾
  const sky = g.createLinearGradient(0, 0, 0, H * 0.62), TOP = 44; sky.addColorStop(0, '#1f2c55'); sky.addColorStop(1, '#44598f'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const poly = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
  for (let i = 0; i < 170; i++) blob(g, rnd(0, W), rnd(TOP, H * 0.55), rnd(1.5, 5.5), '#ffffff');
  blob(g, 270, 215, 88, '#fdf6df'); for (const [x, y, r] of [[245, 190, 16], [300, 240, 20], [262, 262, 10], [312, 176, 9]]) blob(g, x, y, r, '#ebdfbd');
  // 雪橇與麋鹿
  line(g, [[640, 262], [760, 240], [905, 246]], '#f3d27a', 4); for (let i = 0; i < 4; i++) { const x = 600 + i * 62, y = 270 - i * 9; blob(g, x, y, 17, '#b9784a'); blob(g, x - 20, y - 15, 10, '#b9784a'); line(g, [[x - 24, y - 23], [x - 32, y - 42], [x - 20, y - 38]], '#8a5a3f', 4); for (const k of [-8, 8]) line(g, [[x + k, y + 10], [x + k - 6, y + 32]], '#8a5a3f', 5); }
  rr(g, 890, 216, 100, 44, 18, '#d9443f'); line(g, [[884, 268], [1000, 268], [1014, 252]], '#f3d27a', 6); blob(g, 940, 196, 22, '#ffe3cc'); blob(g, 940, 208, 17, '#ffffff'); poly([[918, 188], [962, 188], [954, 150]], '#d9443f'); blob(g, 956, 150, 7, '#ffffff'); blob(g, 976, 206, 22, '#a9764a');
  // 雪坡與小樹
  g.fillStyle = '#f6f9ff'; g.beginPath(); g.moveTo(0, 640); g.quadraticCurveTo(420, 600, 760, 560); g.quadraticCurveTo(1100, 500, W, 372); g.lineTo(W, H); g.lineTo(0, H); g.fill();
  const pine = (x, y, h, c = '#4f7d6a') => { g.fillStyle = '#7d5a4a'; g.fillRect(x - h * 0.03, y - h * 0.08, h * 0.06, h * 0.1); for (let i = 0; i < 4; i++) { const a = y - h * 0.06 - i * h * 0.2, w = h * (0.3 - i * 0.06); poly([[x - w, a], [x + w, a], [x, a - h * 0.36]], i % 2 ? c : '#5b8b74'); line(g, [[x - w * 0.9, a - 2], [x - w * 0.2, a - h * 0.05]], '#ffffff', h * 0.022); } };
  for (const [x, y, h] of [[1050, 520, 80], [1120, 500, 104], [1200, 480, 84], [1270, 470, 120], [1350, 450, 96], [1410, 440, 126], [980, 540, 66]]) pine(x, y, h);
  // 五棟房子：藍、粉紅、灰綠、紫、深藍黃
  const house = [['#8ec9e2', '#b5503f'], ['#f08db0', '#7c3f63'], ['#b7ccb4', '#5d6f7a'], ['#b79ad6', '#5c4486'], ['#46608f', '#d99a3a']];
  house.forEach(([wall, roof], i) => {
    const w = 196, x = 330 + i * 212, h = 268 + (i % 2) * 26, y = 860 - h, cx = x + w / 2; rr(g, x, y, w, h, 5, wall); for (let k = 1; k < 9; k++) line(g, [[x + 6, y + k * 32], [x + w - 6, y + k * 32]], '#ffffff44', 3);
    poly([[x - 16, y + 6], [cx, y - 104 - (i % 3) * 14], [x + w + 16, y + 6]], roof); line(g, [[x - 16, y + 4], [cx, y - 106 - (i % 3) * 14], [x + w + 16, y + 4]], '#ffffff', 13); rr(g, x + w - 52, y - 100, 24, 56, 3, '#a85048'); rr(g, x + w - 57, y - 108, 34, 14, 5, '#ffffff'); blob(g, cx, y - 36, 19, '#fff0a8'); line(g, [[cx - 19, y - 36], [cx + 19, y - 36]], '#ffffff', 4);
    for (const [a, b] of [[20, 26], [w - 66, 26], [20, 134], [w - 66, 134]]) { if (b > 100 && a < 40 && i % 2) continue; rr(g, x + a - 4, y + b - 4, 54, 70, 5, '#ffffff'); rr(g, x + a, y + b, 46, 62, 4, '#ffe89a'); line(g, [[x + a + 23, y + b], [x + a + 23, y + b + 62]], '#ffffff', 5); line(g, [[x + a, y + b + 30], [x + a + 46, y + b + 30]], '#ffffff', 5); rr(g, x + a - 6, y + b + 62, 58, 9, 4, '#5c9566'); for (let q = 0; q < 3; q++) blob(g, x + a + 6 + q * 17, y + b + 65, 5, '#d9443f'); }
    rr(g, cx - 27, y + h - 108, 54, 108, 12, roof); blob(g, cx, y + h - 72, 17, '#5c9566'); blob(g, cx, y + h - 72, 9, roof); blob(g, cx + 15, y + h - 42, 4, '#f6cf6b'); if (i === 4) rr(g, x + 6, y + h - 118, w - 12, 13, 5, '#f3c64a');
  });
  // 左側掛滿吊飾的大聖誕樹
  g.fillStyle = '#6d4e40'; g.fillRect(150, 856, 38, 52); for (let i = 0; i < 6; i++) { const a = 866 - i * 82, w = 142 - i * 20; poly([[169 - w, a], [169 + w, a], [169, a - 168]], i % 2 ? '#5b8b74' : '#4a7564'); line(g, [[169 - w * 0.86, a - 8], [169 - w * 0.1, a + 4 - 12], [169 + w * 0.86, a - 26]], '#f6dc8a', 5); }
  for (let i = 0; i < 46; i++) { const y = rnd(420, 850), k = (y - 330) / 4.3; blob(g, 169 + rnd(-k, k), y, rnd(6, 11), pick(['#ffd86b', '#f08bab', '#ffffff', '#e0554f', '#8fcbe8'])); }
  g.fillStyle = '#ffd34d'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 18 : 44; g.lineTo(169 + Math.cos(a) * r, 306 + Math.sin(a) * r); } g.fill();
  // 路燈（紅蝴蝶結）、藍色郵筒
  for (const x of [318, 744, 1178]) { line(g, [[x, 920], [x, 712]], '#3b4256', 9); rr(g, x - 17, 668, 34, 46, 8, '#ffeaa0'); poly([[x - 23, 670], [x + 23, 670], [x, 646]], '#3b4256'); poly([[x, 752], [x - 24, 738], [x - 24, 768]], '#d9443f'); poly([[x, 752], [x + 24, 738], [x + 24, 768]], '#d9443f'); }
  rr(g, 384, 850, 44, 70, 16, '#3f74c9'); rr(g, 392, 872, 28, 8, 3, '#ffffff');
  // 鵝卵石街道
  g.fillStyle = '#d9a295'; g.fillRect(0, 930, W, 96); for (let j = 0; j < 5; j++) for (let i = 0; i < 46; i++) rr(g, i * 33 - (j % 2) * 16, 934 + j * 19, 29, 15, 7, pick(['#e6b5a6', '#cf9486', '#dfa898', '#c98a7f']));
  // 載著聖誕樹的藍色貨車與紅色小車
  const car = (x, y, c, truck) => { rr(g, x, y, truck ? 214 : 168, 54, 18, c); rr(g, x + (truck ? 116 : 38), y - 42, 84, 52, 18, c); rr(g, x + (truck ? 126 : 48), y - 34, 64, 30, 8, '#d9f0f5'); for (const k of [38, truck ? 172 : 130]) { blob(g, x + k, y + 54, 23, '#3b3b46'); blob(g, x + k, y + 54, 10, '#d9d4c6'); } blob(g, x + (truck ? 206 : 160), y + 22, 8, '#fff0a8'); const tx = x + (truck ? 8 : 34), ty = y + (truck ? -14 : -54); for (let i = 0; i < 4; i++) poly([[tx + i * 26, ty - 24 + i * 5], [tx + i * 26, ty + 26 - i * 5], [tx + i * 26 + 40, ty]], i % 2 ? '#5b8b74' : '#4a7564'); };
  car(470, 936, '#4f9fd0', true); car(900, 942, '#d9443f', false);
  // 街上的人
  g.fillStyle = '#ffffff'; g.fillRect(0, 1026, W, H); for (let i = 0; i < 15; i++) { const x = 60 + i * 92 + rnd(-14, 14), y = 1040 + (i % 3) * 14, c = pick(['#e0554f', '#6fb1a0', '#f2b56b', '#8a7bc0', '#5f9fd6', '#f08bab']); rr(g, x, y, 28, 42, 11, c); blob(g, x + 14, y - 11, 13, '#ffe3cc'); poly([[x + 1, y - 15], [x + 27, y - 15], [x + 14, y - 38]], pick(['#d9443f', '#5c9566', '#4d86cf'])); if (i % 4 === 0) { blob(g, x + 48, y + 26, 16, '#ffffff'); g.strokeStyle = '#c9d6e4'; g.lineWidth = 3; g.stroke(); blob(g, x + 48, y + 4, 11, '#eef3f8'); } }
  // 倒數日期 1–24
  g.fillStyle = '#ffffffcc'; g.font = '800 25px sans-serif'; g.textAlign = 'center'; [[90, 470], [240, 560], [330, 540], [452, 590], [560, 640], [676, 470], [770, 610], [860, 420], [980, 460], [1090, 420], [1210, 390], [1330, 350], [430, 480], [520, 400], [420, 360], [1100, 280], [1240, 230], [1360, 190], [720, 380], [480, 180], [1180, 130], [120, 130], [600, 120], [1330, 90]].forEach(([x, y], i) => g.fillText(i + 1, x, y));
  g.fillStyle = '#fdfaf2'; g.fillRect(0, 0, W, TOP); g.fillStyle = '#e4dcc9'; g.fillRect(0, TOP - 5, W, 5);
});
export const giraffe = canvasTex(400, 1320, (g, W, H) => {
  const ink = '#7a4c3a', y = (cm) => H - 20 - cm * 7.6;
  line(g, [[190, y(28)], [190, y(152)]], ink, 7);
  for (let cm = 50; cm <= 150; cm += 2) line(g, [[190, y(cm)], [cm % 10 ? 172 : 152, y(cm)]], ink, 4);
  g.fillStyle = ink; g.font = 'bold 30px sans-serif'; g.textAlign = 'right';
  for (let cm = 50; cm <= 150; cm += 10) g.fillText(cm, 146, y(cm) + 10);
  for (let cm = 34; cm < 150; cm += 7) blob(g, 194, y(cm), 11, '#c98a55');
  g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.moveTo(190, y(151)); g.bezierCurveTo(200, y(168), 330, y(168), 322, y(152)); g.bezierCurveTo(318, y(142), 250, y(141), 246, y(150)); g.stroke();
  blob(g, 244, y(156), 8, ink); blob(g, 296, y(149), 13, '#f2a59d');
  [[205, 168], [226, 170]].forEach(([x, cm]) => { line(g, [[x, y(161)], [x, y(cm)]], ink, 6); blob(g, x, y(cm), 8, ink); });
  g.fillStyle = '#f6d9a8'; g.beginPath(); g.ellipse(226, y(24), 74, 44, 0, 0, TAU); g.fill(); g.stroke();
  for (let i = 0; i < 7; i++) blob(g, rnd(175, 280), y(rnd(20, 28)), 9, '#c98a55');
  [178, 200, 256, 276].forEach((x) => line(g, [[x, y(19)], [x, y(2)]], ink, 6));
});

export const balconyTile = canvasTex(512, 512, (g, W, H) => {
  g.fillStyle = '#bfb6a0'; g.fillRect(0, 0, W, H);
  for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) rr(g, c * 128 + 3, r * 64 + 3, 122, 58, 4, ['#fdf9ee', '#fffdf5', '#f8f3e4'][(r * 5 + c * 3) % 3]);
}, { repeat: [1, 1] });
export const dots = canvasTex(512, 512, (g, W) => {
  g.fillStyle = '#5a4a94'; g.fillRect(0, 0, W, W);
  const c = ['#f4ecd8', '#5cc0dd', '#e58bc0', '#cfeae0', '#b79ae0'];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) blob(g, i * 128 + 64 + (j % 2 ? 30 : -30), j * 128 + 64, 34, c[(i * 3 + j) % 5]);
}, { repeat: [1.6, 1.6] });

const patterned = (bg, draw, repeat) => canvasTex(512, 512, (g, W) => { g.fillStyle = bg; g.fillRect(0, 0, W, W); draw(g); }, { repeat });
export const curtainBlue = patterned('#8fa3c4', (g) => { g.globalAlpha = 0.25; for (let i = 0; i < 16; i++) line(g, [[i * 32 + 8, 0], [i * 32 + 8, 512]], '#70849f', 5); }, [1, 1]);
export const curtainGrey = patterned('#8f9cb8', (g) => { g.globalAlpha = 0.28; for (let i = 0; i < 16; i++) line(g, [[i * 32 + 8, 0], [i * 32 + 8, 512]], '#717f9d', 5); }, [1, 1]);
export const curtainLeaf = patterned('#e8f0e4', (g) => {
  for (let i = 0; i < 26; i++) { const x = rnd(20, 490), y = rnd(20, 490), a = rnd(0, TAU), c = pick(['#7fae8d', '#5f8f78', '#a6c8a4']); for (const k of [-0.6, 0.6]) { g.fillStyle = c; g.beginPath(); g.ellipse(x + Math.cos(a + k) * 13, y + Math.sin(a + k) * 13, 14, 7, a + k, 0, TAU); g.fill(); } }
}, [2, 1.6]);
export const curtainDot = patterned('#fbf6ea', (g) => {
  for (let i = 0; i < 26; i++) { const x = rnd(20, 490), y = rnd(20, 490); blob(g, x, y, 11, pick(['#ef8d92', '#7fc0c9', '#f3b45f'])); line(g, [[x, y + 11], [x + 5, y + 28]], '#b7a68d', 3); }
}, [1.6, 1.8]);
export const drape = patterned('#ddd2b4', (g) => { for (let i = 0; i < 60; i++) { g.fillStyle = pick(['#c8bb97', '#ebe3cb', '#b8ab86']); g.beginPath(); g.ellipse(rnd(0, 512), rnd(0, 512), 18, 8, rnd(0, 3), 0, TAU); g.fill(); } }, [1, 1]);
export const lace = canvasTex(512, 128, (g, W, H) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, 56);
  for (let i = 0; i < 4; i++) blob(g, 64 + i * 128, 52, 62, '#ffffff');
  for (let i = 0; i < 40; i++) blob(g, rnd(8, W - 8), rnd(8, 92), 5, '#cfc6d8');
});

export const advent = canvasTex(600, 400, (g, W, H) => {
  g.fillStyle = '#2d3f57'; g.fillRect(0, 0, W, H);
  g.font = 'bold 38px sans-serif'; g.textAlign = 'center';
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) {
    const [c, t] = [['#c14450', '#fff'], ['#fdf5e4', '#c14450'], ['#7b6353', '#fff']][(i + j * 2) % 3];
    rr(g, 18 + i * 95, 18 + j * 92, 88, 85, 8, c); g.fillStyle = t; g.fillText(j * 6 + i + 1, 62 + i * 95, 74 + j * 92);
  }
});
export const starmap = canvasTex(400, 300, (g, W, H) => {
  const k = g.createLinearGradient(0, 0, 0, H); k.addColorStop(0, '#26365f'); k.addColorStop(1, '#3f8f9d'); g.fillStyle = k; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 16; i++) { const x = rnd(20, 380), y = rnd(20, 210); for (let a = 0; a < 3; a++) line(g, [[x - Math.cos(a * 1.05) * 12, y - Math.sin(a * 1.05) * 12], [x + Math.cos(a * 1.05) * 12, y + Math.sin(a * 1.05) * 12]], '#ffe9a0', 3); }
});

export const code = canvasTex(512, 300, (g, W, H) => {
  g.fillStyle = '#f7fbff'; g.fillRect(0, 0, W, H); rr(g, 0, 0, W, 30, 0, '#cfe0ee');
  for (let i = 0; i < 11; i++) { let x = 24 + (i % 4) * 18; for (let k = 0; k < 3; k++) { const w = rnd(30, 110); rr(g, x, 48 + i * 22, w, 10, 5, pick(['#7fb0d8', '#f0a58b', '#9ccaa0', '#c3b3e0', '#c9d4dc'])); x += w + 12; } }
});
export const codeDark = canvasTex(512, 300, (g, W, H) => {
  g.fillStyle = '#2c3444'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) { let x = 24 + (i % 4) * 18; for (let k = 0; k < 3; k++) { const w = rnd(30, 110); rr(g, x, 22 + i * 22, w, 9, 4, pick(['#7fd0c0', '#f0a58b', '#f3d27a', '#8fb0ea', '#6b7890'])); x += w + 12; } }
});
export const pianoLid = canvasTex(512, 96, (g, W, H) => { g.fillStyle = '#34323a'; g.fillRect(0, 0, W, H); g.fillStyle = '#e9c766'; g.font = '800 62px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...' PIANO'].slice(1).forEach((c, i) => g.fillText(c, 104 + i * 76, 52)); });
export const score = canvasTex(400, 280, (g, W, H) => {
  g.fillStyle = '#fffdf4'; g.fillRect(0, 0, W, H); line(g, [[200, 0], [200, H]], '#d9cfb8', 5);
  for (const ox of [18, 216]) for (let s = 0; s < 4; s++) { for (let l = 0; l < 5; l++) line(g, [[ox, 26 + s * 64 + l * 8], [ox + 166, 26 + s * 64 + l * 8]], '#a59a8c', 2); for (let n = 0; n < 7; n++) { const x = ox + 14 + n * 23, y = 26 + s * 64 + rnd(0, 32); blob(g, x, y, 5, '#4b342b'); line(g, [[x + 5, y], [x + 5, y - 22]], '#4b342b', 2.5); } }
});
export const doodle = (i) => canvasTex(200, 260, (g, W, H) => {
  g.fillStyle = ['#fffdf6', '#f4eefc', '#fff6e4', '#eef8f4'][i % 4]; g.fillRect(0, 0, W, H);
  if (i % 4 === 0) for (let k = 0; k < 7; k++) blob(g, 100 + Math.cos(k * 0.9) * 42, 110 + Math.sin(k * 0.9) * 42, 26, ['#ef8d92', '#f3b45f', '#9a86c4', '#8fbf7f'][k % 4]);
  if (i % 4 === 1) { g.fillStyle = '#8d76c9'; g.beginPath(); g.moveTo(100, 190); g.bezierCurveTo(10, 120, 50, 50, 100, 95); g.bezierCurveTo(150, 50, 190, 120, 100, 190); g.fill(); }
  if (i % 4 === 2) { rr(g, 50, 130, 100, 80, 4, '#f2a59d'); g.fillStyle = '#a85048'; g.beginPath(); g.moveTo(36, 134); g.lineTo(100, 74); g.lineTo(164, 134); g.fill(); blob(g, 160, 46, 20, '#f6cf6b'); }
  if (i % 4 === 3) for (let k = 0; k < 8; k++) line(g, [[26, 40 + k * 26], [26 + rnd(90, 148), 40 + k * 26]], '#a9b9b4', 5);
});
export const heartMat = canvasTex(400, 260, (g, W, H) => {
  g.fillStyle = '#fffaf0'; g.fillRect(0, 0, W, H); line(g, [[14, 14], [386, 14], [386, 246], [14, 246], [14, 14]], '#e6d8c0', 8);
  for (const x of [150, 250]) { g.fillStyle = '#dd5a62'; g.beginPath(); g.moveTo(x, 190); g.bezierCurveTo(x - 84, 120, x - 40, 60, x, 100); g.bezierCurveTo(x + 40, 60, x + 84, 120, x, 190); g.fill(); }
});
export const couplet = (ch) => canvasTex(256, 256, (g) => {
  g.translate(128, 128); g.rotate(Math.PI / 4); rr(g, -84, -84, 168, 168, 8, '#d8433f'); g.strokeStyle = '#f6cf6b'; g.lineWidth = 7; g.strokeRect(-72, -72, 144, 144); g.rotate(-Math.PI / 4);
  g.fillStyle = '#ffe08a'; g.font = 'bold 92px "Noto Serif TC","Noto Serif CJK TC","PMingLiU",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 0, 6);
});
export const notes = canvasTex(300, 420, (g, W, H) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, W, H); rr(g, 70, 30, 160, 16, 8, '#b9a893'); for (let i = 0; i < 12; i++) rr(g, 40, 78 + i * 26, rnd(130, 220), 8, 4, '#d3c7b6'); });
export const swan = canvasTex(256, 256, (g) => {
  g.fillStyle = '#6b7a86'; g.beginPath(); g.ellipse(128, 176, 62, 40, 0, 0, TAU); g.fill();
  line(g, [[92, 170], [78, 120], [98, 82]], '#6b7a86', 24); blob(g, 100, 74, 20, '#6b7a86'); blob(g, 96, 70, 5, '#ffffff');
  g.fillStyle = '#f3b45f'; g.beginPath(); g.moveTo(82, 70); g.lineTo(54, 80); g.lineTo(84, 84); g.fill();
  g.fillStyle = '#56a7dd'; g.beginPath(); g.ellipse(152, 146, 50, 26, -0.7, 0, TAU); g.fill(); g.beginPath(); g.ellipse(168, 172, 42, 20, -0.3, 0, TAU); g.fill();
  g.fillStyle = '#ef8d62'; g.beginPath(); g.moveTo(90, 56); g.lineTo(98, 32); g.lineTo(112, 56); g.fill();
});
export const sky = (stops, stars) => canvasTex(64, 1024, (g, W, H) => {
  const k = g.createLinearGradient(0, 0, 0, H); stops.forEach(([o, c]) => k.addColorStop(o, c)); g.fillStyle = k; g.fillRect(0, 0, W, H);
});

export const reindeer = canvasTex(1000, 240, (g, W, H) => { // 電鋼琴琴罩
  g.fillStyle = '#f8eed9'; g.fillRect(0, 0, W, H); g.fillStyle = '#e9d9b8'; g.fillRect(0, H - 26, W, 26); for (let i = 0; i < 40; i++) { g.fillStyle = '#d9443f'; g.fillRect(i * 25 + 6, H - 17, 12, 8); }
  for (const [x, f] of [[250, 1], [750, -1]]) { const c = '#a9704a'; g.save(); g.translate(x, 118); g.scale(f, 1); g.fillStyle = c; g.beginPath(); g.ellipse(0, 10, 62, 34, 0, 0, TAU); g.fill(); line(g, [[44, 0], [70, -36]], c, 24); g.beginPath(); g.ellipse(84, -44, 28, 18, 0.25, 0, TAU); g.fill(); blob(g, 109, -38, 7, '#d9443f'); blob(g, 82, -49, 4, '#4b342b'); for (const k of [-46, -30, 30, 46]) line(g, [[k, 30], [k + (k > 0 ? 6 : -4), 84]], c, 9); line(g, [[72, -60], [62, -92], [44, -100]], '#7d5236', 6); line(g, [[64, -84], [74, -100]], '#7d5236', 6); line(g, [[82, -60], [90, -94], [110, -100]], '#7d5236', 6); line(g, [[42, -14], [62, 2]], '#d9443f', 9); g.restore(); }
  for (const [x, y] of [[60, 60], [130, 150], [430, 50], [500, 130], [570, 60], [880, 150], [950, 60], [390, 160], [620, 160]]) for (let a = 0; a < 3; a++) line(g, [[x - Math.cos(a * 1.05) * 13, y - Math.sin(a * 1.05) * 13], [x + Math.cos(a * 1.05) * 13, y + Math.sin(a * 1.05) * 13]], '#c9d9e6', 4);
});

// ---- 螢幕畫面 ----
const win = (g, W, bg, bar, title, fg) => { g.fillStyle = bg; g.fillRect(0, 0, W, 2000); g.fillStyle = bar; g.fillRect(0, 0, W, 44); ['#ee6a5f', '#f5bd4f', '#61c454'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(24 + i * 24, 22, 8, 0, TAU); g.fill(); }); g.fillStyle = fg; g.font = '700 24px sans-serif'; g.textBaseline = 'middle'; g.fillText(title, 104, 24); };
export const off = canvasTex(64, 40, (g, W, H) => { g.fillStyle = '#39414f'; g.fillRect(0, 0, W, H); g.fillStyle = '#4a5464'; g.beginPath(); g.moveTo(10, 0); g.lineTo(26, 0); g.lineTo(8, H); g.lineTo(0, H); g.lineTo(0, 24); g.fill(); });
export const claudeCode = canvasTex(640, 384, (g, W, H) => {
  win(g, W, '#2b2a2e', '#3b393f', 'Claude Code', '#f7ead0');
  rr(g, 24, 62, W - 48, 58, 10, '#3a3436'); g.fillStyle = '#e8956d'; g.font = '700 26px sans-serif'; g.fillText('✻ 開發中…', 44, 92);
  for (let i = 0; i < 9; i++) { let x = 30 + (i % 3) * 26; rr(g, 26, 140 + i * 24, 6, 14, 3, i % 4 === 1 ? '#7fd08a' : '#5a565e'); for (let k = 0; k < 3; k++) { const w = rnd(40, 140); rr(g, x + 14, 142 + i * 24, w, 10, 5, pick(['#7fd0c0', '#f0a58b', '#f3d27a', '#8fb0ea', '#8a8590'])); x += w + 12; } }
});
export const codex = canvasTex(640, 384, (g, W, H) => {
  win(g, W, '#f4f6f8', '#dfe5ea', 'ChatGPT Codex', '#3b4450'); rr(g, 0, 44, 150, H, 0, '#e8edf1'); for (let i = 0; i < 7; i++) rr(g, 18, 66 + i * 40, rnd(60, 112), 11, 5, i === 1 ? '#8fcbb0' : '#b9c6d0');
  for (let i = 0; i < 2; i++) { const y = 62 + i * 158; rr(g, 390, y, 226, 34, 16, '#cfe6da'); rr(g, 176, y + 46, 380, 96, 12, '#ffffff'); for (let k = 0; k < 4; k++) rr(g, 194, y + 62 + k * 20, rnd(150, 330), 9, 4, pick(['#9fb3c4', '#8fcbb0', '#c3cdd6', '#f0a58b'])); }
});
export const video = canvasTex(640, 384, (g, W, H) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); rr(g, 20, 14, 44, 30, 9, '#e0453c'); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(37, 21); g.lineTo(37, 37); g.lineTo(50, 29); g.fill(); g.fillStyle = '#4b342b'; g.font = '800 26px sans-serif'; g.textBaseline = 'middle'; g.fillText('YouTube', 74, 31);
  rr(g, 20, 58, 420, 250, 8, '#8fd0ea'); g.save(); g.beginPath(); g.rect(20, 58, 420, 250); g.clip(); g.fillStyle = '#8cc77c'; g.beginPath(); g.ellipse(120, 320, 200, 90, 0, 0, TAU); g.ellipse(380, 330, 200, 110, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(330, 110, 24, 0, TAU); g.arc(360, 104, 32, 0, TAU); g.arc(392, 112, 22, 0, TAU); g.fill(); g.restore();
  rr(g, 20, 300, 420, 8, 2, '#d9d4cc'); rr(g, 20, 300, 170, 8, 2, '#e0453c'); rr(g, 20, 322, 300, 14, 7, '#c9b8a8'); for (let i = 0; i < 4; i++) { rr(g, 458, 58 + i * 78, 90, 60, 6, ['#f3b45f', '#c3b3e0', '#f7a8c6', '#9ccaa0'][i]); rr(g, 556, 64 + i * 78, 64, 9, 4, '#c9b8a8'); }
});
export const videoList = canvasTex(640, 384, (g, W, H) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); rr(g, 20, 14, 44, 30, 9, '#e0453c'); rr(g, 180, 16, 280, 26, 13, '#efe9e2'); for (let i = 0; i < 6; i++) { const x = 20 + (i % 3) * 204, y = 62 + Math.floor(i / 3) * 160; rr(g, x, y, 188, 106, 9, ['#f3b45f', '#c3b3e0', '#f7a8c6', '#9ccaa0', '#8fd0ea', '#f0a58b'][i]); rr(g, x, y + 116, 150, 10, 5, '#b9a898'); rr(g, x, y + 132, 96, 8, 4, '#d8cbbd'); } });
export const videoSide = canvasTex(360, 576, (g, W, H) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) { rr(g, 20, 20 + i * 110, 140, 90, 8, ['#f3b45f', '#c3b3e0', '#f7a8c6', '#9ccaa0', '#8fd0ea'][i]); for (let k = 0; k < 3; k++) rr(g, 176, 30 + i * 110 + k * 24, rnd(80, 160), 10, 5, '#c9b8a8'); } });
export const scratchBlocks = canvasTex(640, 420, (g, W, H) => {
  g.fillStyle = '#f9f9ff'; g.fillRect(0, 0, W, H); g.fillStyle = '#7d68c8'; g.fillRect(0, 0, W, 40); g.fillStyle = '#fff'; g.font = '800 24px sans-serif'; g.textBaseline = 'middle'; g.fillText('SCRATCH', 20, 22);
  ['#4c97ff', '#9966ff', '#cf63cf', '#ffbf00', '#ffab19', '#5cb1d6', '#59c059'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(26, 76 + i * 46, 13, 0, TAU); g.fill(); });
  const blk = (x, y, w, c) => { rr(g, x, y, w, 34, 7, c); rr(g, x + 16, y + 30, 26, 9, 4, c); rr(g, x + w - 62, y + 9, 40, 17, 8, '#ffffffcc'); };
  blk(80, 70, 210, '#ffbf00'); blk(80, 106, 180, '#4c97ff'); rr(g, 80, 142, 22, 190, 7, '#ffab19'); blk(80, 142, 200, '#ffab19'); blk(102, 178, 190, '#4c97ff'); blk(102, 214, 210, '#9966ff'); blk(102, 250, 170, '#59c059'); rr(g, 80, 296, 200, 32, 7, '#ffab19');
  blk(370, 90, 200, '#ffbf00'); blk(370, 126, 230, '#cf63cf'); blk(370, 162, 180, '#5cb1d6'); blk(370, 198, 210, '#4c97ff');
});
export const scratchStage = canvasTex(640, 420, (g, W, H) => {
  const k = g.createLinearGradient(0, 0, 0, H); k.addColorStop(0, '#8fd8f2'); k.addColorStop(1, '#e6f7ea'); g.fillStyle = k; g.fillRect(0, 0, W, H); g.fillStyle = '#8cc77c'; g.fillRect(0, 330, W, 90); g.fillStyle = '#a87850'; g.fillRect(0, 352, W, 70);
  for (const [x, y] of [[90, 250], [330, 200], [480, 260]]) { rr(g, x, y, 110, 24, 8, '#c98f58'); rr(g, x, y, 110, 9, 4, '#8cc77c'); } for (const [x, y] of [[145, 215], [385, 165], [535, 225], [560, 110]]) { g.fillStyle = '#ffcf4a'; g.beginPath(); g.arc(x, y, 14, 0, TAU); g.fill(); g.strokeStyle = '#c98a2a'; g.lineWidth = 4; g.stroke(); }
  g.fillStyle = '#f59a3c'; g.beginPath(); g.ellipse(240, 300, 26, 32, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(246, 258, 30, 0, TAU); g.fill(); g.beginPath(); g.moveTo(222, 244); g.lineTo(222, 214); g.lineTo(244, 232); g.moveTo(256, 232); g.lineTo(274, 214); g.lineTo(274, 246); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(254, 266, 18, 13, 0, 0, TAU); g.fill(); g.fillStyle = '#4b342b'; g.beginPath(); g.arc(240, 252, 5, 0, TAU); g.arc(260, 252, 5, 0, TAU); g.fill();
  rr(g, 20, 18, 150, 36, 10, '#ffffffcc'); g.fillStyle = '#e07a2a'; g.font = '800 24px sans-serif'; g.textBaseline = 'middle'; g.fillText('分數 120', 34, 37);
});
export const recipe = canvasTex(640, 420, (g, W, H) => { // 媽媽與女兒用客廳電腦時的網頁
  g.fillStyle = '#fffdf8'; g.fillRect(0, 0, W, H); g.fillStyle = '#e6eef2'; g.fillRect(0, 0, W, 46); rr(g, 92, 10, 420, 26, 13, '#ffffff'); ['#ee6a5f', '#f5bd4f', '#61c454'].forEach((c, i) => blob(g, 22 + i * 22, 23, 7, c)); rr(g, 30, 66, 260, 22, 8, '#e8956d'); rr(g, 30, 102, 280, 190, 14, '#f7d9a8'); blob(g, 170, 200, 72, '#ffffff'); blob(g, 170, 200, 56, '#e8776a'); for (let i = 0; i < 9; i++) blob(g, 170 + Math.cos(i * 0.7) * 36, 200 + Math.sin(i * 0.7) * 32, 10, ['#8cc760', '#f6cf6b', '#fff0cf'][i % 3]);
  for (let i = 0; i < 9; i++) { blob(g, 346, 116 + i * 30, 6, '#9ccaa0'); rr(g, 364, 110 + i * 30, 130 + ((i * 53) % 110), 11, 5, '#c9b8a8'); } for (let i = 0; i < 3; i++) rr(g, 30 + i * 96, 312, 86, 70, 9, ['#cfe6da', '#f7c6d0', '#cfe0f3'][i]);
});
export const report = canvasTex(640, 420, (g, W, H) => { // 文件與圖表
  g.fillStyle = '#eef1f5'; g.fillRect(0, 0, W, H); g.fillStyle = '#5b8fcb'; g.fillRect(0, 0, W, 42); rr(g, 18, 12, 150, 18, 6, '#ffffffaa'); rr(g, 96, 60, 448, 380, 4, '#ffffff'); rr(g, 130, 86, 230, 20, 6, '#5a6675'); for (let i = 0; i < 5; i++) rr(g, 130, 122 + i * 22, 250 + ((i * 71) % 120), 9, 4, '#c3cdd6'); [70, 110, 86, 140, 120].forEach((h, i) => rr(g, 150 + i * 68, 392 - h, 44, h, 5, ['#8fcbb0', '#f0a58b', '#8fb0ea', '#f3d27a', '#c3b3e0'][i])); line(g, [[134, 393], [506, 393]], '#9fb3c4', 4);
});
// 一般的聊天視窗：左邊對話列表，右邊一來一往的泡泡
export const chat = canvasTex(640, 420, (g, W, H) => {
  g.fillStyle = '#eaf3fb'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 176, H); g.fillStyle = '#5aa0dc'; g.fillRect(0, 0, W, 40); g.fillStyle = '#fff'; g.font = '800 24px sans-serif'; g.textBaseline = 'middle'; g.fillText('CHAT', 18, 22);
  ['#f0a58b', '#8fcbb0', '#f3d27a', '#c3b3e0', '#8fb0ea', '#f3a8c4'].forEach((c, i) => { if (!i) { g.fillStyle = '#dcebf8'; g.fillRect(0, 44, 176, 60); } blob(g, 34, 74 + i * 60, 19, c); rr(g, 64, 62 + i * 60, 74, 10, 5, '#5a6675'); rr(g, 64, 80 + i * 60, 96 - (i % 3) * 18, 8, 4, '#c3cdd6'); });
  [[200, 60, 190, 44, 0], [420, 118, 196, 40, 1], [200, 172, 250, 58, 0], [460, 246, 156, 40, 1], [200, 300, 150, 40, 0]].forEach(([x, y, w, h, me]) => { rr(g, x, y, w, h, 15, me ? '#9be08a' : '#ffffff'); for (let k = 0; k < Math.floor(h / 20); k++) rr(g, x + 16, y + 14 + k * 17, w - 36 - k * 40, 8, 4, me ? '#4f8f45' : '#9fb0bd'); });
  rr(g, 194, 366, 380, 36, 18, '#ffffff'); blob(g, 604, 384, 17, '#5aa0dc');
});
export const chatPic = canvasTex(640, 420, (g, W, H) => {
  g.fillStyle = '#f4f7fa'; g.fillRect(0, 0, W, H); g.fillStyle = '#5aa0dc'; g.fillRect(0, 0, W, 40); rr(g, 40, 66, 330, 230, 18, '#ffffff'); rr(g, 54, 80, 302, 170, 12, '#a9def0'); g.fillStyle = '#8cc77c'; g.fillRect(54, 208, 302, 42); blob(g, 200, 176, 44, '#f6cf6b'); blob(g, 186, 168, 6, '#4b342b'); blob(g, 214, 168, 6, '#4b342b'); rr(g, 186, 186, 28, 8, 4, '#4b342b'); rr(g, 60, 264, 200, 12, 6, '#9fb0bd');
  rr(g, 410, 90, 190, 46, 16, '#9be08a'); rr(g, 428, 108, 130, 10, 5, '#4f8f45'); rr(g, 450, 160, 150, 46, 16, '#9be08a'); rr(g, 468, 178, 90, 10, 5, '#4f8f45'); rr(g, 40, 326, 220, 46, 16, '#ffffff'); rr(g, 58, 344, 150, 10, 5, '#9fb0bd');
});
