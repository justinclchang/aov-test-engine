# AOV Test Engine v0.2 — iPad Touch Edition

這是以 Three.js 建立的瀏覽器端 GLB 檢視與品質檢查工具，針對 iPad Safari 重新設計版面與觸控操作。

## 功能
- iPad 直向底部控制面板、橫向右側控制面板
- 單指旋轉、雙指縮放／平移（OrbitControls）
- 從 iPad「檔案」App 選取單一 `.glb`
- 正面、側面、背面、3/4 視角快捷鍵
- ACES Filmic、Three.js PBR、RoomEnvironment 反射
- 曝光、環境反射、主光、環境風格調整
- Mesh／Skinned Mesh／頂點數／動畫片段統計
- 骨架顯示、Wireframe、尺度網格、座標軸
- 動畫片段播放／暫停／速度控制
- 材質 Metalness／Roughness 預覽調整
- 行動裝置限制 DPR 與陰影貼圖尺寸，降低 GPU 負載

## 在 iPad 上使用（重要）
Safari 不保證允許從「檔案」App 直接開啟含 ES Module 的本機網頁；因此請將整個資料夾部署到 HTTPS 靜態網站，再用 Safari 開啟網址。部署時必須同時保留 `index.html` 與 `engine.js`，不能只上傳 HTML。

### 建議部署方式：GitHub Pages
1. 在 GitHub 建立一個空白 repository。
2. 將本資料夾內的 `index.html`、`engine.js` 上傳至 repository 根目錄。
3. 到 repository 的 **Settings → Pages**，選擇部署 `main` 分支的 `/ (root)`。
4. 等待 GitHub Pages 提供 HTTPS 網址，在 iPad Safari 開啟。
5. 點「從檔案選取 GLB 模型」，選取 `AOV_0_Full_Character_v02_185cm.glb`。
6. Safari 分享選單可選「加入主畫面」，方便下次開啟。

Three.js 使用 jsDelivr CDN，因此首次載入需要網路。此版尚非離線 PWA。

## 操作
- 單指拖曳：旋轉
- 雙指捏合：縮放
- 雙指拖曳：平移
- 正面／側面／背面／3/4：切換固定視角
- 材質調整只作用於目前瀏覽器中的預覽，不會修改原始 GLB

## 技術界線
此工具不是 Unreal Engine 5.8，也不實作 Nanite、Lumen、Chaos、Motion Matching 或 GASP。它提供的是輕量 PBR 檢視和資產 QA。只有含有真正 `SkinnedMesh` 與骨架資料的模型，才可使用骨架顯示與動畫檢查；單純分離硬殼 Mesh 不會因此變成可變形角色。

## 附帶模型
`AOV_0_Full_Character_v02_185cm.glb` 是目前 AOV 0 的硬殼組件模型，用來測試匯入、材質與視角；它不是已完成的 AAA 蒙皮角色。
