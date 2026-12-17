# LPC 自動角色生成進度

最後更新：2026-12-18

## 目標
使用官方 Liberated Pixel Cup Universal LPC Spritesheet Character Generator，自動產生可重複組合的角色 PNG。只抓取必要程式與選定素材，不搬運完整素材庫。

## 已完成
- 官方生成器已作為 Git submodule 保存在 `tools/lpc-character-generator/`。
- 建立 GitHub Actions 工作流程：`.github/workflows/generate-lpc.yml`。
- 建立自動匯出腳本：`tools/lpc-auto/generate.mjs`。
- 固定使用官方上游版本：`5062450da9533a28e24c80fb5da959af3c225b82`。
- Git sparse checkout 只抓取必要程式、定義檔、CSS、public assets 與指定角色素材資料夾。
- GitHub Actions run #11（`50145430051`）全步驟成功：
  - 官方素材來源驗證成功。
  - Vite build 成功。
  - Chromium 安裝與啟動成功。
  - 官方生成器頁面載入、素材目錄完成載入。
  - Canvas 有實際 draw calls，且非全透明。
  - PNG 匯出成功：1536 x 5760，85 renderer draw calls。
  - Artifact 上傳成功（`official-lpc-character`，542,825 bytes）。
  - 生成檔案已提交至 main。
- 已在 GitHub main 確認以下實際檔案存在：
  - `generated/lpc/lpc-male-adventurer.png`（556,560 bytes）
  - `generated/lpc/CREDITS.csv`
  - `generated/lpc/generation.txt`
- `generation.txt` 記錄官方來源、選項 URL、PNG 尺寸與 draw calls；授權資料另存 `CREDITS.csv`。

## 最新成功紀錄
- Workflow run：`50145430051`
- Artifact ID：`17158049289`
- 生成 PNG：`generated/lpc/lpc-male-adventurer.png`
- 圖片尺寸：1536 x 5760
- 上游 generator：Liberated Pixel Cup Universal LPC Spritesheet Character Generator

## 下一步
1. 將角色選項從固定 URL 改成可設定的組合清單。
2. 僅加入已從官方定義檔確認存在、且素材已下載的選項，避免無效組合。
3. 先產生少量角色變體，逐一驗證 PNG 非空白與 credits。
4. 再擴充女性、髮型、服裝、武器等素材組合；不下載完整素材庫。

## 注意
目前已證實一組官方角色能自動產生並保存；尚未完成多角色批次組合與選項目錄化。