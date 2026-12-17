# LPC 自動角色生成與行走展示進度

最後更新：2026-12-18

## 已完成並驗證
- 官方 Universal LPC Generator 固定上游 commit：`5062450da9533a28e24c80fb5da959af3c225b82`。
- GitHub Actions run #14（`50147014981`）成功完成官方生成器 build、Chromium 啟動、角色頁面繪製、PNG 匯出、artifact 上傳與提交。
- 已生成 10 張不同的完整官方 spritesheet：每張 1536x5760；10 張 SHA-256 全部不同。
- `generated/lpc/characters.json` 記錄每位角色的素材選項、尺寸、draw calls 與 SHA-256。
- 官方 credits 保存在 `generated/lpc/CREDITS.csv`。
- 官方 walk 動畫列已確認：north=7、west=8、south=9、east=10；每格 64x64。
- `lpc-walk-demo.html` 已建立：十名角色在像素城鎮中來回行走，可暫停/繼續。
- `tools/lpc-mini/` 已有精簡版繁中角色組合器，可調整身形、髮型、服裝、膚色、動作並匯出 PNG；素材清單採精選圖層而非整包素材。

## 本次新增
- 根目錄 `index.html`：手機優先入口，連接十人行走展示與 LPC Mini 組合器。
- `.github/workflows/deploy-pages.yml`：自動將展示頁與必要素材部署到 GitHub Pages。
- 行走展示頁增加完整素材署名清單連結。

## 待驗收
1. GitHub Pages 部署 workflow 是否成功。
2. 手機瀏覽器實際確認十人走動、暫停、素材載入及 Mini PNG 匯出。
3. 若 Pages 尚未啟用，需在 Repository Settings → Pages → Build and deployment → Source 選 GitHub Actions 後重新執行部署。

## 授權
LPC 個別圖片授權不同。發佈或散布生成角色時，必須依實際使用圖層的授權保留署名與其他條款；完整清單見 `generated/lpc/CREDITS.csv`。
