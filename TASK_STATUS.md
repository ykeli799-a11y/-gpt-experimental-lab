# LPC 自動角色生成與行走展示進度

最後更新：2026-12-18

## 已完成並驗證
- 官方 Universal LPC Generator 固定上游 commit：`5062450da9533a28e24c80fb5da959af3c225b82`。
- 官方生成器已透過 GitHub Actions 完成 build、Chromium 啟動、角色頁面繪製、PNG 匯出、artifact 上傳與提交。
- 第一次十人批次因使用了不存在的色票選項，雖然輸出十張圖但部分角色缺件；該批次已由後續修正版覆蓋，不作為成品。
- Run #15（`50147737440`）成功：修正為官方定義內有效的 ULPC 膚色、髮色與布料色票。
- 目前十張正式角色圖全部為 1536x5760，全部通過完整度檢查（每張 85 renderer draw calls），SHA-256 十張全不同。
- 已下載 artifact 並以影格接觸表逐一檢查，十名角色均有完整頭部、身體、衣服、褲子、鞋子與武器。
- `generated/lpc/characters.json` 記錄十人的選項、尺寸、draw calls 與 SHA-256。
- 官方 credits 保存在 `generated/lpc/CREDITS.csv`。
- 官方 walk 動畫列已確認：north=7、west=8、south=9、east=10；每格 64x64。
- `lpc-walk-demo.html` 已建立：十名角色在像素城鎮中各自移動，可暫停/繼續。
- `tools/lpc-mini/` 已有精簡版繁中角色組合器，可調整身形、髮型、服裝、膚色、動作並匯出 PNG。

## 本次新增
- 根目錄 `index.html`：手機優先入口，連接十人行走展示與 LPC Mini 組合器。
- `.github/workflows/deploy-pages.yml`：GitHub Pages 部署流程。
- 行走展示頁包含完整素材署名清單連結。

## 部署狀態
- Pages workflow run #2（`50147562745`）在 Configure GitHub Pages 步驟失敗，原因是此 repository 尚未啟用 GitHub Pages（API 回傳 Pages site Not Found）。
- `actions/configure-pages@v5` 的 `enablement: true` 需要 PAT 或具備管理權限的 GitHub App token；一般 GITHUB_TOKEN 無法建立 Pages site。
- 只需一次性設定：Repository Settings → Pages → Build and deployment → Source 選 GitHub Actions。設定後重新觸發 deploy workflow 即可。
- 尚未宣稱網站已公開部署；生成素材與行走頁原始碼已保存至 main。

## 下一步
1. 啟用 GitHub Pages 後重跑 deploy workflow，取得手機可直接開啟的公開網址。
2. 在手機瀏覽器確認十人走動、暫停、素材載入及 Mini PNG 匯出。
3. 之後再增加不同髮型、服裝款式與武器；擴充前先確認官方素材與授權依賴。

## 授權
LPC 個別圖片授權不同。發佈或散布生成角色時，必須依實際使用圖層的授權保留署名與其他條款；完整清單見 `generated/lpc/CREDITS.csv`。