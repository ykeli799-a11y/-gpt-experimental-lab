# GPT Experimental Lab

此儲存庫用於測試遊戲工具、素材產生器與不同 GPT 的協作流程。

## 第一項工具：Universal LPC Character Generator

原始專案以 Git submodule 方式掛載於 `tools/lpc-character-generator/`：

- 官方線上版：https://liberatedpixelcup.github.io/Universal-LPC-Spritesheet-Character-Generator/
- 上游原始碼：https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator
- 授權：程式 GPL-3.0；個別 spritesheet 素材授權依各素材 metadata / `CREDITS.csv` 為準。

### 取得完整原始碼

```bash
git clone --recurse-submodules https://github.com/ykeli799-a11y/-gpt-experimental-lab.git
```

若已經 clone：

```bash
git submodule update --init --recursive
```

注意：GitHub 網頁瀏覽器不會展開 submodule 內容；需使用上述 clone 指令取得完整工具原始碼。此方式保留上游來源與更新歷史，不把龐大的原始素材複製成另一份。