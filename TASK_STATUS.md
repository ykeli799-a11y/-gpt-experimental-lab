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
- 原因：稀疏下載清單缺少上游必要資料夾 `palette_definitions/`，導致 `npm run validate-site-sources` 報 ENOENT。
- 檢查後發現工作流程雖有 `/palette_definitions/**` 規則，實際 sparse checkout 仍未提供該目錄。已改為同時明列目錄本身與其內容，並補入官方建置所需的 `/sheet_definitions` 與 `/sheet_definitions/**`。
- 修正提交：`172ca7bb1c0035e0b56717619c1c4f98a0768d81`。尚待新的 Actions 執行結果確認。

## 尚未完成
- 確認官方生成器 build 成功。
- 確認 Chromium 能啟動官方生成器頁面。
- 確認角色選項能載入並成功匯出非透明 PNG。
- 將 PNG、CREDITS.csv 與 generation.txt 保存至 `generated/lpc/`。
- 驗證可更換素材選項並重複生成不同角色。

## 下一步
確認修正提交觸發的 GitHub Actions；確認 metadata/build 通過後，再檢查 Chromium 與 PNG 匯出。若仍失敗，依最新 log 修正缺少的上游資料，不擴大下載完整素材庫。
