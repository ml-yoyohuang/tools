# 柔土 — Clay Design Specimen

狀態：**【美學審核通過，預計繼續開發此樣式】**（2026-12-07）

獨立、無依賴的原生 HTML／CSS／ES Modules 設計標本。十二組元件、錯落自動播放、單色審視與一個可操作的陶藝預約情境。

精修版採參考基底的分類展示牆排版。直接開啟 **`preview.html`** 審閱完成版；**`review/index.html`** 是獨立單檔的同條件前後比較；**`review/evidence/index.html`** 收錄實際瀏覽器截圖，**`review/motion-recording.html`** 播放真正擷取的逐格畫面。

## 預覽

在此目錄執行：

```powershell
cd E:\projects\tools\ui-library\clay
npm run dev
```

開啟 [柔土標本](http://127.0.0.1:4178/ui-library/clay/)。同一伺服器也提供 [原參考基底](http://127.0.0.1:4178/ui-library/1/showcase/)，便於比較。Ctrl+C 停止；可透過環境變數 `CLAY_PORT` 調整連接埠。

若 4178 已占用，可先執行 `$env:CLAY_PORT='4180'` 再啟動，本次驗證使用 4180。

不需要安裝套件或建置。以任何靜態 HTTP server 供應專案根目錄亦可；ES Modules 請透過 HTTP 開啟。

也可直接雙擊本目錄的 **`preview.html`**，這是由相同原始碼產生的單檔離線預覽，不需要啟動伺服器。修改原始碼後執行 `npm run export` 更新此檔。localStorage 的可用性由開啟它的瀏覽器決定。

## 操作

- 頂列可全域暫停／恢復；接觸或聚焦個別標本會接管該區，離開後延遲恢復。
- 單色檢視用來審查輪廓。系統減少動態時自動停播，CSS 同時停止進場與循環動畫。
- Checkbox 有父子與部分選取；Dropdown 與 Tabs 支援鍵盤；Dialog 使用原生模態及焦點返回。
- 產品表單包含必填驗證、人數價格連動、摘要確認與 localStorage 儲存／清除。這是本機示範，沒有真實訂位或通知服務。

## 檔案與工程關係

| 檔案 | 用途 |
| --- | --- |
| `index.html` | 預覽入口、導覽與版面結構 |
| `tokens.css` | 獨立 `--cl-` 色彩、形體、光影、動態 |
| `components.css` | 十二組 `cl-` 元件及形變規則 |
| `components.js` | 共用元件工廠、`upgrade(root)`／`get(el)`、控制器與 `cl-change`／`cl-close` 事件 |
| `specimen.css` | 標本牆與產品排版；300px 最小欄寬自動排欄 |
| `REFINEMENT.md` / `NEW-TOKENS.md` | 精修決策、影響範圍及逐項新 Token 定義 |
| `review/before/` | 本次修改前凍結的原始碼與預覽，不隨匯出更新 |
| `review/build-review.mjs` / `review/frame.js` / `review/fixture.css` / `review/shell.html` | 相同內容、視窗及狀態的比較工具來源 |
| `review/build-evidence.mjs` | 將實際 JPEG 逐格畫面與時間戳封裝為離線播放器／圖集 |
| `specimen.js` | 組裝、產品行為、可中止場景排程 |
| `dev-server.mjs` | 只綁定 127.0.0.1 的零依賴靜態預覽 |
| `export-preview.mjs` / `preview.html` | 由相同原始碼匯出的單檔離線預覽 |
| `DESIGN.md` | 研究來源、七種語法、材料與延伸決策 |
| `VALIDATION.md` | 實際驗證與限制 |

閱讀了參考系統的 `DESIGN.md`、Checkbox／Slider／Select／Dialog 控制器與 showcase 排程。繼承原生控制、WeakMap controller、upgrade/get、AbortController、IntersectionObserver、延遲恢復與減少動態的工程方式。為避免 `dt-` 視覺與 DOM 假設限制新造型，本階段沒有直接 import 或修改基底檔案；兩套 CSS／tokens／事件命名互相隔離。

與墨點基底的差異：移除葉角、墨點與粗底線主語法；改由有高度的薄壁、內凹承座、偏心陶芯與受力形變組成。不是換色主題。

## 檢查與範圍

`npm run check` 檢查四份 JavaScript 的語法。本階段無框架、打包器或外部字型資產。只完成代表性狀態與本機產品示例，未完成暗色、所有尺寸、全部瀏覽器驗證、正式預約後端或完整元件庫。後續擴展前先進行設計審核。

`npm run export` 同步重新產生 `preview.html` 與 `review/index.html`；截圖和動態紀錄由真實瀏覽器驗證另外擷取，不以匯出程式假造。重新擷取後執行 `node review/build-evidence.mjs` 更新紀錄播放器。舊圖與量測的日期、範圍見 `VALIDATION.md`。
