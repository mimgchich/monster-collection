# 怪獸收集・衛星街道版

在手機瀏覽器裡，沿 **Esri 衛星街道** 走走捕捉 12 種原創怪獸的靜態網頁小遊戲。無需建置，適合部署到 **GitHub Pages**。

## 線上遊玩（GitHub Pages）

1. 將此資料夾推送到 GitHub 儲存庫。
2. 到儲存庫 **Settings → Pages**，Source 選 **Deploy from a branch**，分支選 `main`（或 `master`），資料夾選 **`/ (root)`**。
3. 等待數分鐘後，公開網址會是：`https://<你的帳號>.github.io/<儲存庫名稱>/`

直接用瀏覽器開啟根目錄的 `index.html` 即可（本機可用簡易 HTTP 伺服器，例如 `npx serve .`）。

## 玩法簡介

- **地圖**：預設 Esri World Imagery 衛星圖 + 街道地名標籤；可切換 OpenStreetMap 街道圖、全螢幕。
- **移動**：右下角方向鍵或鍵盤 **方向鍵 / WASD**（可斜走、按住連續走）。地圖頁可選 **移動速度 1／10／100 倍**（點按一步約 6／60／600 公尺，按住約 12／120／1200 公尺／秒）；選擇存在本機 `localStorage` 鍵 **`monster-move-speed-multiplier`**。按 **「用我的位置」** 以 GPS 跟著真實步行（不受倍率影響）；再按方向鍵會改回手動並套用倍率。
- **捕捉範圍**：腳下白色 **虛線圓** 為 **60 公尺**；列表顯示附近 7 隻怪獸的距離與方位。
- **✈ 前往**：用 Nominatim 搜尋地址／地標，選結果後超人飛行到該處，落地後附近怪獸會刷新。
- **🛣 路線**：在地圖工具區開啟路線面板，輸入起點（可勾選「起點用目前位置」或留空）與終點，選 **步行**、**開車**、**✈ 飛機（跨國）** 或 **🥾 步道（自動行走＋街景）**，按 **規劃路線**（步道模式為 **🥾 開始步道行走**）。**道路**路線由免費公開 [OSRM](https://router.project-osrm.org/) 計算；**飛行**路線以球面大圓航線連接起訖（可跨日界線），1 倍約 **900 km/h**、100 倍約 **90,000 km/h**，地圖上為橙色航線並以飛機標記沿航向飛行。規劃成功後可按 **▶ 自動前進** 或 **⏩ 前進／⏪ 後退**（支援按住）沿路線移動，速度受 **1／10／100 倍**影響；方向鍵在路線模式中改為沿路徑前進／後退。進度會顯示已走／剩餘／總長距離與飛行階段（起飛／巡航／降落）。按 **結束路線** 恢復自由移動。OSRM 公開 demo 伺服器有使用頻率與區域限制，規劃失敗時狀態列會顯示原因（例如 NoRoute）。
- **🥾 步道模式**：輸入步道名稱或起訖點（起點可留空／用目前位置），以 OSRM **步行**路網規劃（失敗時自動改試 **開車** 備援）。規劃成功後 **自動開始行走**；**街景照片全螢幕**（淡入淡出約 1.5 秒），**照片沿路線進度單向前進**（優先 30 公尺內橫向、不再輪播整圈合格照；暫停時停在目前張），**路線地圖縮在右下角** inset 跟隨角色。步道專用速度 **5／15／45 km/h**（`localStorage` 鍵 **`monster-trail-speed-kmh`**，預設 5），與地圖頁 **1／10／100 倍** 分開；沿路預取前方街景、約每 **200 公尺** 再查。畫面上永遠顯示街景狀態（無 token、查詢中、張數、無照片／API 錯誤）。Token 需在 **🚶 街景逛街** 貼在**同一台裝置**。按 **結束路線** 或退出全螢幕（步道版面仍保留）離開。
- **🚶 街景逛街**（Mapillary）：地圖工具列開啟後，面板顯示你附近最近的 [Mapillary](https://www.mapillary.com/) 街景縮圖（與衛星地圖、抓怪互不影響）。關閉街景時不會呼叫 Mapillary API。
- **捕捉**：進入捕捉畫面，等時機圈縮小後按 **「丟球！」**；可切換普通球／高級球，球用完可按 **補給**（有冷卻）。
- **圖鑑**：12 種怪獸、進化進度條；每種兩段進化（例如芽芽獸→青葉獸→森之守護獸）。
- **進度**：存在瀏覽器 `localStorage`，鍵名 **`monster-satellite-v1`**（與其他版本分開）。公開連結誰都能開，但進度只在本機。

頂部 **「檢查更新」** 會抓取最新 `index.html` 比對版本；有新版會自動重新整理。

## 地圖版權與 Esri 標示

- 衛星圖磚：[Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer)
- 地名標籤：Esri Reference / World Boundaries and Places

依 Esri 授權，**非商業使用** 時須在畫面上保留來源標示（頁面底部與 Leaflet attribution 已註明）。商業用途請自行確認 Esri 授權條款。

## Mapillary 街景與 Client Token

街景資料來自 **Mapillary API v4**（影像為 **CC BY-SA**，街景面板已標示「街景照片 © Mapillary 貢獻者（CC BY-SA）」）。

1. 到 [Mapillary 開發者後台](https://www.mapillary.com/dashboard/developers) 登入（免費帳號即可，不需信用卡）。
2. **Register application** 後，點 **Access Token** 欄的 View，複製 **Client Token**（格式 `MLY|數字 app id|…`）。不要複製 **Client secret** 欄：它也以 `MLY|` 開頭，Graph API 會接受但回傳空資料。
3. 在遊戲「🚶 街景逛街」面板貼上並按 **儲存**。Token 只存在本機瀏覽器 `localStorage` 鍵名 **`monster-mapillary-token`**，不會寫進程式碼或上傳到遊戲伺服器。
4. 可按 **清除** 刪除本機 Token。台灣鄉下路況覆蓋較少；若附近無照片，請換地點或 **✈ 前往** 市區再試。
5. 街景面板有 **🧪 測試台北101街景**（`btnStreetTestTaipei101`）：用輸入框目前 Token（未儲存亦可用）對台北 101 座標做最小 A/B 探測（`fields=id` vs 完整 fields），結果顯示在 `aria-live` 專區並給白話結論；**不會改變玩家位置**。
6. 街景面板底部有 **診斷列**（小字）：顯示查詢座標、Token 結構與長度（含 app 段／尾段長度）、兩種授權嘗試（網址／標頭的 HTTP 與張數）、各半徑回傳張數與 API 錯誤（含 code/subcode），方便截圖回報問題（不會顯示 Token 內容）。

## 開發者檢查

```bash
node test-game.mjs
node --check app.js game.js
```

- `game.js`：純邏輯（怪獸資料、進化門檻、距離、捕捉率、生成偏移等），可被 Node 與瀏覽器 import。
- `app.js`：地圖與 UI（Leaflet 1.9.4 自 unpkg CDN）。

## 檔案

| 檔案 | 說明 |
|------|------|
| `index.html` | 進入點 |
| `style.css` | 樣式（手機優先、safe-area） |
| `app.js` | 地圖與介面 |
| `game.js` | 遊戲邏輯 |
| `test-game.mjs` | Node 單元測試 |

版本標記：**步道照片跟隨版（1/2）** · 靜態資源 `?v=20270102-11`

3D 地圖可進入沉浸式全螢幕（`Fullscreen API` 鎖定 `#viewMap`，不支援時以 `body.fs-map` CSS 填滿 `100dvh`）。全螢幕時保留方向鍵、速度與附近怪獸疊層，右上角 **退出全螢幕**。3D 底圖缺磚時以海洋色背景與漸層填補，進入全螢幕會多次觸發 `resize` 減少黑邊。

地圖上方 **移動 HUD**（`#moveHud`）顯示 **速率（km/h）** 與 **位置標籤**：台灣顯示 **縣市・區**（不含次分區）；國外顯示 **國家・城市**；飛行中無地名時顯示 **上空／海上**。手動行走依移動倍率換算；GPS 模式優先使用定位回報速度（m/s），否則以連續座標估算。縣市由 [Nominatim reverse](https://nominatim.openstreetmap.org/)（`zoom=14`、`accept-language=zh-TW`）查詢，並依距離與時間節流，遵守使用政策。

移動：點按走一步、按住以約 **12 m/s**（可乘倍率）連續移動、地圖視角跟隨玩家。街景：移動超過約 **25 公尺** 或停下 **1 秒** 後查詢附近 Mapillary 照片。