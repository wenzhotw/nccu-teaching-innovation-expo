# 走進課堂｜政大教學精進實驗計畫成果線上展（114-2）

國立政治大學 114-2「教學精進實驗計畫」九門課的 **three.js 3D 線上展**。每門課一個展間，重現那堂課的現場，讓觀眾「走進課堂」。

- 3D 展場：<https://wenzhotw.github.io/nccu-teaching-innovation-expo/>
- 文字版（手機／SEO／無 3D 備用）：<https://wenzhotw.github.io/nccu-teaching-innovation-expo/courses.html>

> **雛形階段**：目前開放「大廳」與「誰來審判？國民法官就是你」（陳柏良）模擬法庭展間，其餘 8 間顯示「即將開放」。

## 特色

- 純靜態網站，無建置步驟；three.js 以 ES module 從 jsDelivr CDN 載入（importmap），可直接部署到 GitHub Pages。
- 大廳分三區：**AI 怎麼進課堂／學生怎麼走出教室／教與學方法怎麼被重寫**，九扇門標示課名與授課老師。
- 模擬法庭：法官席（3 位職業法官＋6 位國民法官）、檢察官席、辯護人席、證人席、書記官席、旁聽席；可點擊的 `i` 熱點顯示成果報告中的教學亮點；「換你當國民法官」投票互動（範例案件為虛構，其餘票數為隨機示意）。
- 操作：WASD／方向鍵、拖曳轉視角、點地板移動；手機單指拖曳＋點擊移動；**流暢模式**（關陰影、解析度 1x）；Esc 關閉面板。
- 深連結：`#/lobby`、`#/room/<課程 id>`；除錯參數 `?x=&z=&yaw=&pitch=&nopanel=1`，例如 `#/room/chen-boliang?nopanel=1&z=0.5`。

## 隱私與素材

**本 repo 不放任何學生照片。** 成果資料夾中的照片含學生影像，授權尚未確認，展間一律以插畫、幾何模型與文字呈現，照片位置標示「待授權照片」。取得授課教師與當事人同意前，請勿加入照片、學生姓名或成績等資料。

## 結構

```
index.html              3D 展場入口（HUD、面板、importmap）
courses.html            文字版課程列表（由 tools/build-courses.mjs 產生，含 JSON-LD）
css/style.css           介面樣式（沿用 nccu100 的墨色／紙色／金色／青綠色票）
js/main.js              引擎：渲染、路由、移動與碰撞、點擊／觸控、面板、流暢模式
js/data/courses.js      展覽與九門課的資料（展區、狀態、摘要、關鍵字）← 主要編輯處
js/rooms/index.js       展間註冊表（room key → 動態載入的模組）
js/rooms/lobby.js       大廳：依 courses.js 自動排出九扇門
js/rooms/courtroom.js   展間：模擬國民法官法庭
js/lib/kit.js           共用：低多邊形方塊、畫布文字面板、i 熱點、待授權照片框
tools/build-courses.mjs 由資料產生 courses.html
```

## 新增一個展間

1. 在 `js/rooms/` 新增模組（可複製 `courtroom.js`），匯出：

   ```js
   export async function build(ctx) {
     // ctx: { scene, lite, course, params, openPanel(title, html, {onMount, wide}), toast, goTo }
     // 在 ctx.scene 加入模型與燈光（lite 為 true 時關陰影、少用點光源）
     return {
       spawn: { pos: [x, 1.6, z], yaw: 0 },              // 入場位置與朝向
       bounds: { minX, maxX, minZ, maxZ },               // 可走範圍
       colliders: [{ minX, maxX, minZ, maxZ }],          // 家具碰撞（XZ 平面矩形）
       interactives: [{ object, hint, onClick }],        // 可點擊物件（門、i 熱點、道具）
       floors: [floorMesh],                              // 點地板移動用
       update(t) {},                                     // 選用：每幀動畫
     };
   }
   ```

2. 在 `js/rooms/index.js` 註冊：`gallery: () => import('./gallery.js'),`
3. 在 `js/data/courses.js` 把該課程設為 `status: 'open', room: 'gallery'`。大廳的門會自動變成可進入。
4. 記得放一扇「返回大廳」的門：`onClick: () => ctx.goTo('lobby')`。
5. 執行 `node tools/build-courses.mjs` 更新文字版，然後 push 到 `main`。

展間內容請以該課程的「期末成果報告」與「教學成果海報內文」為準，並在面板末尾註明來源。

## 本機預覽

```bash
python3 -m http.server 8000   # 打開 http://localhost:8000/
```

## 來源

內容整理自教發中心「教學精進實驗計畫」114-2 各課程期末成果報告與教學成果海報內文。由政大金融科技創新實驗室（FTL）協助製作的工作版雛形。
