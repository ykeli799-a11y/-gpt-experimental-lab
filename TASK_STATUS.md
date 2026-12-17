# LPC 自動角色生成進度

最後更新：2026-12-18

## 目標
使用官方 Liberated Pixel Cup Universal LPC Spritesheet Character Generator，自動產生可重複組合的角色 PNG。只抓取必要程式與選定素材，不搬運完整素材庫。

## 已完成並驗證
- 官方生成器 Git submodule：`tools/lpc-character-generator/`。
- GitHub Actions：`.github/workflows/generate-lpc.yml`。
- Playwright 匯出腳本：`tools/lpc-auto/generate.mjs`。
- 固定官方上游版本：`5062450da9533a28e24c80fb5da959af3c225b82`。
- Sparse checkout 僅抓必要程式、定義檔、CSS、public assets 與選定素材。
- Workflow run #11（`50145430051`）全步驟成功：官方來源驗證、Vite build、Chromium、頁面載入、Canvas 繪製、PNG 匯出、Artifact 上傳及提交。
- 第一張官方生成角色 PNG 已在 GitHub main 確認存在：
  - `generated/lpc/lpc-male-adventurer.png`（556,560 bytes）
  - 尺寸 1536 x 5760，85 renderer draw calls。
- 同時保存 `generated/lpc/CREDITS.csv` 與 `generated/lpc/generation.txt`。
- Artifact：`official-lpc-character`，ID `17158049289`。

## 第二階段：多變體生成（測試中）
- 更新 `tools/lpc-auto/generate.mjs`，改為依序生成三個髮色版本：
  1. `lpc-male-adventurer.png`（紫髮）
  2. `lpc-male-adventurer-brown.png`（棕髮）
  3. `lpc-male-adventurer-blonde.png`（金髮）
- 三種變體共用身體、頭部、衣服、褲子、鞋子及長劍，只改官方 hair palette selection。
- 更新 workflow push paths：修改 `tools/lpc-auto/**` 也會觸發生成。
- 新 workflow run #13：`50146269469`，commit `4e293c2644c29052429c17b753edf9da41bf1262`，目前已觸發，等待執行結果。
- Run #12（`50146260117`）是 workflow path 更新時觸發的前一個排程；真正包含三變體腳本的是 run #13。

## 下一步
1. 確認 run #13 三張 PNG 都實際產生且非空白。
2. 若成功，確認三張圖片與 credits 均提交到 main。
3. 擴充更多髮型、服裝、武器時，先核對官方定義與素材依賴，再只下載需要的目錄。
4. 最終目標是少量可重複互相組合的角色零件，不搬運整個 10,000 多檔案素材庫。

## 注意
已驗證一個完整角色可由官方生成器自動產生。三種髮色批次生成仍在測試，不能提前視為完成。