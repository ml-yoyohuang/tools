# 層間 Interspace

> **開發狀態：暫停開發（2026-12-07）。** 保留目前 B 版設計標本、原版對照與驗證紀錄，供後續評估；待明確決定恢復後再繼續開發此樣式。

本輪已完成接合構造修訂 B。先看 `preview.html`；修改前後畫面與24格動態紀錄位於 `review/index.html`，逐項改變與驗證見 `REFINEMENT.md`。原版保存在 `review/before.html`。

Spatial UI 設計語言實驗：12 組可操作標本、分時自動展示，以及共用元件的工作室預約情境。這個階段停止在設計審核，不擴張完整元件庫。

## 預覽

- 直接雙擊 `preview.html`：單檔、自帶 CSS 與 JS，不需安裝依賴或連線。
- 開發預覽：在本目錄執行 `npm run dev`，開啟 `http://127.0.0.1:4186/ui-library/spatial/`。
- 原基底比較：同一個伺服器上的 `/ui-library/1/showcase/`。

`index.html` 使用原生 ES module，需要 HTTP 伺服器；直接從檔案開啟請使用 `preview.html`。瀏覽器測試工具只允許 HTTP(S)，已驗證單檔透過 HTTP 載入、不依賴外部腳本或樣式；未用工具直接驗證 file:// 開啟。剪貼簿若未獲瀏覽器允許，複製按鈕會在原位顯示可手動複製的名稱。

## 操作與展示

- 上方按鈕暫停／恢復自動展示；標本錯開至少 900ms，同時最多兩組。
- 滑鼠停留或鍵盤焦點進入會暫停該組；實際操作後，按該組「恢復這組展示」才交還自動播放。
- 灰階檢視用於檢查輪廓與狀態；減少動態檢視會停播並停用所有循環動畫與轉場。系統 `prefers-reduced-motion` 會自動套用此模式。
- 選單支援方向鍵、Home、End、Enter、Escape、文字搜尋；頁籤改為側向構造，支援上下方向鍵、Home、End，並保留左右方向鍵相容；滑桿使用原生 range 鍵盤操作。
- 完整對話框使用原生 `<dialog>`，背景 inert、Escape 關閉、關閉後回到來源。牆內展示使用同一個工作層構造，不自動搶焦點。
- 預約表單驗證必填與信箱，根據工作空間、時數、設備與使用方式即時更新摘要；確認結果只留在本頁。

## 檔案與共用關係

| 檔案 | 責任 |
| --- | --- |
| `DESIGN.md` | 研究來源、美術方向、七組語法、空間角色與生成規則 |
| `tokens.css` | 獨立的色彩、幾何、間距、運動、空間層級 tokens |
| `components.css` | 12 組元件的表面、構造、狀態與動態 |
| `components.js` | `upgrade(root)`／`get(el)`，實際操作、APG 鍵盤、原生控制件同步 |
| `markup.js` | 展示牆與產品情境共用的元件標記產生器 |
| `index.html`、`specimen.css`、`specimen.js` | 展示頁、產品表單與回饋流程 |
| `autoplay.js` | AbortController 可取消場景、可視區排程與人工接管 |
| `dev-server.mjs` | 僅監聽 loopback 的本機 HTTP 預覽與基底比較入口 |
| `export-preview.mjs`、`preview.html` | 可重現的單檔輸出腳本與產物 |
| `VALIDATION.md` | 實測結果、修正項目與限制 |

沒有修改或載入 Inkdot 的視覺檔案。沿用其原生技術架構、API 慣例、checkbox 父子同步及鍵盤／播放機制的工程模式；新系統內的程式獨立實作。展示牆與產品表單實際共用 `markup.js`、`components.js`、`components.css`、`tokens.css`。

## 與 Inkdot 的差異

Inkdot 以葉形圓角、墨點、粗底線和彈性回饋構成；Interspace 以實體接觸面、凹槽、滑閂、接環、連續邊界和單軸阻尼運動構成。元件 DOM、選取結構、狀態與動態都獨立設計。

## 檢查與輸出

```powershell
npm run check
npm run export
```

修改來源後需重新 export。沒有打包器、CDN、字型下載或外部依賴。建議現代 Chromium；Safari／Firefox 的 popover 與 dialog 行為尚待另行驗證。

## 尚未完整化

本版沒有後端、跨次儲存、多主題、完整尺寸矩陣、完整讀屏測試或套件發布。預約是本機情境驗證。後續可依現有槽內／接面／離面規則推導 combobox、巢狀選單、表格與側面工作區；這些都沒有提前實作。
