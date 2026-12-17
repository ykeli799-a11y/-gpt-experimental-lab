# LPC 自動角色生成進度

最後更新：2026-12-18

## 目標
使用官方 Liberated Pixel Cup Universal LPC Spritesheet Character Generator，自動產生可重複組合的角色 PNG。只抓取必要程式與選定素材，不搬運完整素材庫。

## 已完成
- 官方生成器已作為 Git submodule 保存在 `tools/lpc-character-generator/`。
- 建立 GitHub Actions 工作流程：`.github/workflows/generate-lpc.yml`。
- 建立自動匯出腳本：`tools/lpc-auto/generate.mjs`。
- GitHub Actions 已成功取得官方上游指定版本（commit `5062450da9533a28e24c80fb5da959af3c225b82`）。
- Node.js 依賴安裝成功。
- 已設定只下載選定的角色素材資料夾。

## 最近一次失敗
- Workflow run：`50140009245`
- Job：`154611157623`
- 失敗步驟：Build official generator metadata and app
- 原因：該次 run 已通過 `validate-site-sources`，但 Vite build 找不到 `styles/bulma-overrides.css` 與 `styles/bulma-variables-root.css`。
- 已明列 `palette_definitions`、`sheet_definitions` 目錄及其內容；這次 metadata/credits 驗證已成功。
- 新發現 Vite build 依賴 `styles/`；已加入 `/styles` 與 `/styles/**` 稀疏下載規則。
- 最新修正提交：`2e9a284e4562a48d82778f3e2e3fffb4ed14cfb6`。

## 尚未完成
- 確認官方生成器 build 成功。
- 確認 Chromium 能啟動官方生成器頁面。
- 確認角色選項能載入並成功匯出非透明 PNG。
- 將 PNG、CREDITS.csv 與 generation.txt 保存至 `generated/lpc/`。
- 驗證可更換素材選項並重複生成不同角色。

## 下一步
確認最新提交的 GitHub Actions；確認 Vite build 通過後，再檢查 Chromium 與 PNG 匯出。若仍失敗，依最新 log 修正缺少的上游資料，不擴大下載完整素材庫。
