# 我が家の日常 in Tainan

日式卡通風的 3D 小房子：一家五口照一週七天的作息過日子，四隻倉鼠各住一個籠子，掃地機器人在孩子上學後出來掃地，屋外有一座小庭園。

**線上看：https://s19003045.github.io/wagaya-nichijo/**

人物的名字與作息都是虛構的。

## 可以做什麼

- 三種看法：模型、平面圖、走進去。
- 點家人的卡片會跟著那個人；點房間按鈕會飛到那個房間。
- 拖時間軸、換星期幾，或調整播放速度（1、4、15 倍）。
- 打開「作息表」看全家一天，或一個人的一週。
- 夏日配樂與生活音效：點一下畫面就開始，用操作列的按鈕或 M 鍵切換「音樂和音效、只有音效、靜音」。配樂跟著時刻變化，音效跟著每個人正在做的事。全部由程式合成，沒有音檔。
- 走進去時，拖曳轉頭、WASD 或方向鍵走動，門和窗簾可以點。

## 開發

- `npm install`
- `npm run dev`：http://localhost:5188
- `npm run check`：檢查作息資料
- `npm run build`：產生 `dist/index.html`，單一檔案，直接打開就能看

推送到 `main` 會自動檢查、打包並更新線上版本。

## 要改東西時

| 想改的 | 檔案 |
|---|---|
| 作息時間 | `src/schedule.js` |
| 談心、單獨聊天、玩桌遊的動作與棋盤 | `src/together.js` |
| 每個活動在哪裡做、用什麼姿勢與道具 | `src/activities.js` |
| 人物的髮型、膚色、衣服 | `src/people.js` 的 `LOOK`、`WORK` |
| 夜裡的睡姿 | `src/night.js` |
| 掃地機器人的時間與路線 | `src/robot.js` |
| 倉鼠 | `src/hamster.js` |
| 牆、門、窗的位置與尺寸 | `src/plan.js` |
| 家具擺放 | `src/rooms.js` |
| 庭園 | `src/garden.js` |
| 配樂 | `src/music.js` |
| 音效 | `src/sfx.js` |

使用 [Three.js](https://threejs.org/) 與 [Vite](https://vite.dev/)。
