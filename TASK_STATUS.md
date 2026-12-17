# LPC 自動角色生成與行走展示進度

最後更新：2026-12-18

## 已完成並驗證
- 官方 Universal LPC Generator 固定上游 commit：`5062450da9533a28e24c80fb5da959af3c225b82`。
- GitHub Actions 已成功完成官方生成器 build、Chromium 啟動、角色頁面繪製、PNG 匯出與提交。
- 第一張官方角色 spritesheet 已驗證：1536x5760、85 renderer draw calls。
- 已從官方 generator 定義確認 walk 動畫列：north=7、west=8、south=9、east=10；每格 64x64。
- 已檢查第一張輸出 PNG，確認有實際角色像素及行走影格。
- 官方 credits 來源保存在 `generated/lpc/CREDITS.csv`。

## 本次工作：10 名角色行走展示
- `tools/lpc-auto/generate.mjs` 已改為生成 10 組官方選項組合，變化包含膚色、髮色、外套與褲子配色。
- 每位角色會輸出獨立完整 spritesheet，另產生 `characters.json`、`generation.txt` 和官方 credits。
- 腳本會檢查是否產生 10 張圖片，並檢查 SHA-256 至少 8 張不同，避免重複圖冒充不同角色。
- 新增根目錄 `lpc-walk-demo.html`：像素城鎮展示場，讀取 `generated/lpc/character-01.png` 至 `character-10.png`，使用官方 walk west/east 影格讓角色各自來回走動；可暫停/繼續。
- Demo 已移至根目錄，避免生成腳本清理 `generated/lpc/` 時刪除展示頁。
- 10 角色生成腳本提交：`24aa66c0b0586666a08f084064a9cee2cd8ca4d1`。
- Demo 移動完成：`lpc-walk-demo.html`。
- GitHub Actions run #14：`50147014981`，已通過 sparse checkout、npm ci、官方素材驗證、Vite build 與 Chromium 安裝，正在執行 10 組角色的瀏覽器生成；尚未確認 10 張 PNG 是否生成。

## 下一步驗收
1. 確認 run #14 完成十張角色 PNG 匯出。
2. 檢查 10 張 PNG 是否有效、不同，並確認生成檔案提交至 main。
3. 檢查 `lpc-walk-demo.html` 的素材路徑和 walk row 是否正確。
4. 若官方 catalog 不接受某些顏色選項，依 log 修正選項，不提前宣稱成功。

## 注意
目前已驗證一張官方角色 spritesheet 與 walk 影格；十人批次生成及同屏行走頁仍在測試中，尚未驗收完成。