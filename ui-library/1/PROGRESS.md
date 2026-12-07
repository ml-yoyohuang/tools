# PROGRESS.md

墨點 Inkdot（`dt-`）。勾選 = CSS／JS 完成、出現在展示牆與文件頁、通過該批驗收。

| 批次 | 狀態 |
|---|---|
| 階段 0｜設計語言 | ✅ 選定 C 墨點（2026-11-11） |
| 階段 1｜地基 + 12 個核心元件 | ✅ 完成，等待品質確認 |
| 階段 2｜批次 1：動作（11） | ✅ 完成（2026-12-04） |
| 階段 2｜批次 2：表單與選取（10） | ✅ 完成（2026-12-04） |
| 階段 2｜批次 3：表單與選取（8） | ✅ 完成（2026-12-04） |
| 階段 2｜批次 4：導覽（13） | 未開始：頂部導覽列、底部導覽列、導覽軌、側邊導覽抽屜、麵包屑、分頁器、步驟條、選單（含子選單）、右鍵選單、Mega menu、指令面板、目錄錨點、回到頂部 |

**地基（階段 1）**
- [x] `tokens/tokens.css`（primitive → semantic → component）
- [x] `tokens/motion.css`（snappy／smooth／bouncy，linear() + cubic-bezier 後備，reduced-motion）
- [x] `showcase/index.html`、`showcase.css`、`autoplay.js`
- [x] `docs/index.html`

## 動作（12）
- [x] 按鈕（filled／tonal／outline／ghost／link，含圖示、載入→成功）— 階段 1，另含 danger
- [x] 圖示按鈕 — 批次 1
- [x] 切換按鈕 — 批次 1
- [x] 按鈕群組 — 批次 1
- [x] 分割按鈕 — 批次 1
- [x] 分段控制 — 批次 1
- [x] FAB — 批次 1（components/fab）
- [x] 延伸 FAB — 批次 1（與 FAB 共用 components/fab，data-extended）
- [x] FAB 選單 — 批次 1
- [x] 複製按鈕 — 批次 1
- [x] 連結 — 批次 1
- [x] 工具列 — 批次 1

## 表單與選取（23）
- [x] 文字欄位（前後綴、清除、字數）— 階段 1
- [x] 多行文字（自動增高）— 批次 2
- [x] 密碼欄位（顯示切換、強度）— 批次 2
- [x] 數字加減 — 批次 2
- [x] 搜尋框（含建議）— 批次 2
- [x] 下拉選單 — 階段 1
- [x] 自動完成 Combobox — 批次 2（含共用的 .dt-listbox 建議清單）
- [x] 標籤多選 — 批次 2
- [x] 核取方塊（含半選）— 階段 1
- [x] 單選清單 — 階段 1
- [x] 開關 — 階段 1
- [x] 滑桿 — 批次 2
- [x] 範圍滑桿 — 批次 2
- [x] 星星評分 — 批次 2
- [x] 驗證碼輸入 — 批次 3
- [x] 日曆 — 批次 3
- [x] 日期選擇器 — 批次 3（含共用的 PickerPopover，窄於 30rem 變底部面板）
- [x] 日期區間選擇器 — 批次 3
- [x] 時間選擇器 — 批次 3
- [x] 顏色選擇器 — 批次 3（components/color-picker，class .dt-color）
- [x] 檔案上傳（拖放區＋上傳進度）— 批次 3
- [x] Chip（篩選／輸入／建議）— 批次 2（因標籤多選依賴而提前）
- [x] 表單欄位組（標籤、說明、錯誤、必填）— 批次 3（components/form）

## 導覽（14）
- [ ] 頂部導覽列
- [ ] 底部導覽列
- [ ] 導覽軌
- [ ] 側邊導覽抽屜
- [x] 分頁切換 — 階段 1
- [ ] 麵包屑
- [ ] 分頁器
- [ ] 步驟條／步驟清單
- [ ] 選單（含子選單）
- [ ] 右鍵選單
- [ ] Mega menu
- [ ] 指令面板
- [ ] 目錄錨點
- [ ] 回到頂部

## 容器與浮層（15）
- [x] 卡片 — 階段 1
- [ ] 清單
- [ ] 分隔線
- [ ] 收合（常見問題）
- [x] 對話框 — 階段 1
- [ ] 底部面板
- [ ] 側邊面板
- [ ] 彈出層
- [x] 工具提示 — 階段 1
- [ ] 懸停卡
- [ ] 輪播
- [ ] 資料表格（排序、勾選、分頁）
- [ ] 樹狀清單
- [ ] 時間軸
- [ ] 燈箱

## 回饋與狀態（12）
- [x] Snackbar／Toast — 階段 1
- [ ] 提示橫幅
- [ ] 徽章
- [x] 線性進度條 — 階段 1
- [ ] 進度圈
- [ ] 載入指示
- [ ] 骨架屏
- [ ] 空狀態
- [ ] 倒數計時
- [ ] 狀態點
- [ ] 通知清單
- [ ] Cookie 同意橫幅

## 資料展示（10）
- [ ] 頭像／頭像群組
- [ ] 標籤
- [ ] 數據卡（數字滾動）
- [ ] 長條圖
- [ ] 迷你折線圖
- [ ] 環形圖
- [ ] 鍵值清單
- [ ] 程式碼區塊（含複製）
- [ ] 鍵盤按鍵
- [ ] 圖片（長寬比容器＋載入佔位）

## 媒體與溝通（5）
- [ ] 語音波形播放
- [ ] 影片播放控制列
- [ ] 聊天泡泡（含輸入中）
- [ ] 訊息輸入列（打字效果）
- [ ] 留言串

## 網站區塊（8）
- [ ] Hero
- [ ] 特色格
- [ ] 定價卡
- [ ] 評價卡
- [ ] 電子報訂閱
- [ ] 登入／註冊表單
- [ ] CTA 橫幅
- [ ] 頁尾

---

## 階段 1 驗收紀錄（2026-11-11，Chromium 內建瀏覽器，http://127.0.0.1:8765）

| 項目 | 結果 |
|---|---|
| 12 個元件在 PROGRESS 勾選、出現在展示牆與文件頁 | ✅ 展示牆 12 格、文件頁 12 節 |
| grep：components/ 無色碼字面值、無 `transition: all`、無 width/height/top/left 動畫 | ✅ 皆 none；transition 只有 transform／opacity／clip-path／visibility；keyframes 只有 transform／opacity |
| 320／375／768／1024／1440／1920 無水平捲動 | ✅ 展示牆與文件頁皆 scrollWidth = clientWidth |
| 只用鍵盤操作 | ✅ 實測按鈕、欄位＋清除、核取（父子半選）、單選、開關、下拉（↓／Enter／字母／Esc）、分頁（→／End）、卡片 Space、對話框（Enter 開、Tab 循環、Esc 關、焦點歸還）、工具提示（聚焦顯示、Esc）、Snackbar（Tab 到動作、Enter、焦點歸還） |
| console 零錯誤 | ✅ 重新載入後無錯誤 |
| dark + 改 `--accent` 無殘留寫死色 | ✅ 8 種強調色 × 2 主題：強調色上文字 ≥ 4.82、強調色文字 ≥ 5.37、元件 ≥ 3.14 |
| WCAG 2.2 AA 對比（2026-11-11 補測） | ✅ token：339 種強調色 × 2 主題 × 15 組（含 hover／按下）0 失敗；渲染文字：展示牆 114 元素 × 16 組、文件頁 1,233 元素 × 10 組，0 失敗 |
| WCAG 結構 | ✅ 兩頁：1 個 h1、標題不跳級、無重複 ID、無斷掉的 aria 參照、無未命名控制項 |
| 置中幾何 | ✅ radio／checkbox／switch／progress 三種尺寸在無 reset 頁面量測誤差 0 |
| prefers-reduced-motion 下自動播放停止 | ⚠️ 未實測（內建瀏覽器無法模擬此媒體查詢；程式碼路徑：`autoplay.js` tick() 首行判斷） |
| 展示牆節奏 | ✅ 同時播放 ≤ ⅓（實測最大 0.33）、起始間隔 ≥ 400ms、hover 暫停、離開 3.1 秒恢復、離開可視範圍即停 |

## 批次 3 驗收紀錄（2026-12-04，Chromium 內建瀏覽器）

| 項目 | 結果 |
|---|---|
| 8 個元件勾選、出現在展示牆（41 格）與文件頁（41 節） | ✅ |
| grep：無色碼字面值、無 `transition: all`、無 width/height/top/left 動畫、無 px/ms/cubic-bezier/steps 字面值（僅註解） | ✅ 色彩只在 `rgb(from …)` 計算中；transition 只有 transform／opacity／clip-path／visibility；keyframes 只有 transform／opacity |
| 320／375／768／1024／1440／1920 無水平捲動 | ✅ 兩頁皆 scrollWidth = clientWidth |
| 只用鍵盤操作 | ✅ 驗證碼（過濾非數字、錯碼抖動＋訊息、正確碼成功）、日曆（單一 Tab 停留、方向鍵、PageDown、Enter 選取）、日期（Enter 開啟並聚焦已選日、選取後關閉並回焦點、Tab 在面板內循環、Esc、輸入 12/25 → 2026/12/25、錯誤日期提示）、區間（預設 Chip、隱藏欄位 from/to、天數摘要、Esc 回焦點）、時間（輸入 16 篩選、↓↓ Enter → 16:30、已預約時段提示）、顏色（方向鍵、輸入色碼選中自訂色）、上傳（拖放區焦點框、重試保留焦點、移除後焦點移到下一個）、表單（送出聚焦錯誤摘要、摘要連結跳到欄位、修正後即時清除） |
| console 零錯誤 | ✅ |
| dark + 改 `--accent`：對比 | ✅ 展示牆 428 文字 × 16 組＋色票勾號、今日外框；文件頁 3,752 文字 × 6 組；0 失敗 |
| WCAG 結構 | ✅ 兩頁：1 個 h1、標題不跳級、無重複 ID、無斷掉的 aria 參照、無未命名控制項 |
| 置中幾何（無 reset 頁面） | ✅ 日期圖示、色票勾號、色票在標籤中 Δ = 0；驗證碼數字依設計 −1.5px（置於 3px 底線上方的填色區中央）；日曆數字 −0.72px 來自字型度量 |
| 展示牆自動播放 | ✅ 8 個新場景皆啟動並完成；自動播放不搶焦點（表單場景在格內有焦點時正確暫停，離開後完成） |
| prefers-reduced-motion 下自動播放停止 | ⚠️ 未實測 |

## 批次 2 驗收紀錄（2026-12-04，Chromium 內建瀏覽器）

| 項目 | 結果 |
|---|---|
| 10 個元件勾選、出現在展示牆（33 格）與文件頁（33 節） | ✅ |
| grep：無色碼字面值、無 `transition: all`、無 width/height/top/left 動畫、無 px/ms/cubic-bezier 字面值（僅註解） | ✅ |
| 320／375／768／1024／1440／1920 無水平捲動 | ✅ 兩頁皆 scrollWidth = clientWidth |
| 只用鍵盤操作 | ✅ 多行（Enter 換行、字數）、密碼（Tab 到顯示鈕、Enter 切換、強度朗讀）、數字（↑↓，加減鈕不在 Tab 順序）、搜尋（/ 聚焦、↓↓ Enter、Esc 清空、最近搜尋）、Combobox（↓↓ Enter → 隱藏欄位送值、strict 還原、無結果訊息）、標籤（建議 Enter、新增、Backspace 刪最後、Shift+Tab 到 ×、Delete 移除並移焦點）、Chip（Space）、滑桿（→ End、aria-valuetext）、範圍（End 不越過另一端）、評分（Space ←→，4 / 5・很好） |
| console 零錯誤 | ✅ |
| dark + 改 `--accent`：對比 | ✅ 展示牆 257 文字 × 16 組（含建議清單開啟）＋星星外框、滑桿、Chip 邊框圖形；文件頁 2,941 文字 × 6 組；0 失敗 |
| WCAG 結構 | ✅ 兩頁：1 個 h1、標題不跳級、無重複 ID、無斷掉的 aria／list 參照、無未命名控制項 |
| 置中幾何（無 reset 頁面） | ✅ Chip 移除鈕與圖示、Chip 墨點、評分星星、顯示密碼與加減圖示 Δ = 0；滑桿滑塊依 token 計算偏移 −6／−10／−11px（整數） |
| 展示牆自動播放 | ✅ 10 個新場景皆啟動並完成 |
| prefers-reduced-motion 下自動播放停止 | ⚠️ 未實測 |

## 批次 1 驗收紀錄（2026-12-04，Chromium 內建瀏覽器）

| 項目 | 結果 |
|---|---|
| 11 個元件勾選、出現在展示牆（23 格）與文件頁（23 節） | ✅ |
| grep：無色碼字面值、無 `transition: all`、無 width/height/top/left 動畫、無 px/ms/cubic-bezier 字面值 | ✅ 皆 none；transition 只有 transform／opacity／clip-path／visibility；keyframes 只有 transform／opacity |
| 320／375／768／1024／1440／1920 無水平捲動 | ✅ 兩頁皆 scrollWidth = clientWidth（修正：連結的隱藏文字逸出捲動容器） |
| 只用鍵盤操作 | ✅ 圖示按鈕、切換、群組、分割按鈕選單（↓ 開啟、↑↓、Enter、Esc 回焦點）、分段（→）、FAB、FAB 選單（Enter 開、↑、Enter、Esc 回焦點）、複製、連結、工具列（單一 Tab 停留、← → Home End 循環、radiogroup 互斥） |
| console 零錯誤 | ✅ |
| dark + 改 `--accent`：對比 | ✅ 展示牆 192 文字＋20 個圖示控制項 × 16 組、文件頁 2,041 文字 × 6 組，0 失敗（延伸 FAB 文字對實際底色最低 4.57） |
| WCAG 結構 | ✅ 兩頁：1 個 h1、標題不跳級、無重複 ID、無斷掉的 aria 參照、無未命名控制項 |
| 置中幾何（無 reset 頁面） | ✅ 圖示按鈕、圖示切換、FAB、FAB 選單圖示、切換墨點，三種尺寸 Δ = 0 |
| 展示牆自動播放 | ✅ 11 個新場景皆啟動並完成；複製場景不寫入真實剪貼簿（頁面取消 dt-copy） |
| prefers-reduced-motion 下自動播放停止 | ⚠️ 未實測（同階段 1） |

## 已知問題／備註
- 批次 2 實測修正：淡出中的 Chip 仍可被 Tab 聚焦，消失後焦點遺失 → 淡出時立即設為 inert。
- 搜尋框、Combobox、標籤多選共用 components/combobox 內的 ListboxPopup 與 .dt-listbox 樣式；使用前三者需同時載入 combobox.css／js。
- 內建瀏覽器面板隱藏時不會產生畫面影格，捲動事件不會派發；延伸 FAB 的捲動收合以直接派發 scroll 事件驗證邏輯，真實捲動未在可見面板中實測。
- 分割按鈕的選單目前是元件內建（.dt-split-menu）；之後做「選單（含子選單）」時會評估共用。
- light 主題的強調色會被壓暗到 Y ≤ 0.18 以通過 AA（例如琥珀 #F0A500 顯示為較深的赭黃）；dark 主題保留原色亮度。
- `@container` / `@media` 條件值不能用 `var()`，斷點以 rem 字面值寫在元件 CSS（dialog 30rem、card 36rem、radio 20rem）。
- 展示牆可見格子少於 3 個時，仍允許 1 格播放（「⅓」規則的下限）。
- 批次 3 實測修正：驗證碼格子寬度為 0（控制項改為 100% 寬、上限依格數計算）；日期面板用鍵盤選日後焦點遺失（日曆重繪前記住焦點）；上傳重試後焦點遺失（移到該檔案的移除鈕）；`steps(1)` 字面值改為 `--dt-ease-step`；顏色預覽改為色碼欄位內的小色塊。
- 日曆日期鈕固定 44px 高，寬度上限 44px；容器窄於 308px（7 × 44）時寬度會變窄（320px 視窗約 37px 寬），仍高於 AA 的 24px 下限。
- 依賴：日期區間需載入 date-picker、calendar、chip、icon-button；日期選擇器需 calendar、icon-button；時間選擇器需 combobox（ListboxPopup）；表單需 text-field；上傳需 progress、icon-button。
