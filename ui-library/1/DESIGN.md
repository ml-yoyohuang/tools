# DESIGN.md — 墨點 Inkdot

> 狀態：**已選定方向 C（2026-11-11）**。class 前綴 `dt-`，預設強調色鈷藍 `#2B4BFF`。
> 本文件是設計語言的唯一依據；更動 token 命名或簽名特徵前需先確認。

**概念：** 一滴墨落在紙上——狀態以「點」出現、長大、彈開，所有東西都站在一條粗底線上。
**定位：** 實用工具介面。安靜、清楚、回饋充足；不放裝飾性文字或填充內容。

---

## 1. 三個簽名特徵

| # | 特徵 | 規則 | 實作 |
|---|---|---|---|
| 1 | **葉形圓角** | 只有「起始上角」與「結束下角」是大圓角，另兩角是 6px 小角 | `border-start-start-radius` / `border-end-end-radius`（邏輯屬性，RTL 自動鏡像） |
| 2 | **墨點** | 選取／啟用／聚焦／通知 = 一顆強調色圓點；點會從 0 長大、或移動到新位置 | `transform: scale()` / `translate()`，bouncy 彈簧 |
| 3 | **粗底線** | 輸入類與容器以 3px 墨色底線「落地」，取代四邊框線；聚焦時強調色底線由起點畫出 | `border-block-end` + `scaleX()` |

**留白規則（硬性）：** 簽名裝飾（點、底線、角）一律放在文件流內或元件邊界外側，不得疊在文字或可點擊元素上；若必須疊放，與文字至少保留 `--dt-space-2`（8px）。

---

## 2. Token 架構

三層，全部以 `--dt-` 開頭（唯一例外：強調色入口 `--accent`）。

| 層 | 命名 | 例 | 位置 |
|---|---|---|---|
| primitive | `--dt-<類別>-<階>` | `--dt-black` `--dt-space-4` `--dt-leaf-md` `--dt-text-sm` | `tokens/tokens.css` |
| semantic | `--dt-<角色>` | `--dt-bg` `--dt-ink-2` `--dt-accent-ui` `--dt-danger` `--dt-focus` | `tokens/tokens.css` |
| component | `--dt-<元件>-<屬性>[-<尺寸>]` | `--dt-button-height-md` `--dt-switch-track-w-lg` | `tokens/tokens.css` |
| motion | `--dt-ease-*` `--dt-dur-*` `--dt-move-*` | `--dt-ease-bouncy` `--dt-move-base` | `tokens/motion.css` |

元件 CSS 只能引用 token，不得出現色碼、px、ms、cubic-bezier 字面值。
**已知例外：** `@container` / `@media` 的條件值不能使用 `var()`，斷點以 rem 字面值寫在元件 CSS 中，並在該檔頂端註明。

### 2.1 顏色

只有三個 primitive：`--dt-black`、`--dt-white`、`--accent`。灰階以 `color-mix(in oklab)` 由黑白推導；主題以 `color-scheme` + `light-dark()` 切換（`data-theme="light|dark"`，未指定時跟隨系統）。

| semantic | light | dark | 用途 |
|---|---|---|---|
| `--dt-bg` | 白 | 黑 | 頁面底 |
| `--dt-surface` / `-2` / `-3` | 黑 4 / 8 / 12% | 白 8 / 13 / 18% | 元件底、按壓底 |
| `--dt-ink` | 黑 | 白 | 主要文字、底線 |
| `--dt-ink-2` | 黑 64%（10.9:1） | 白 68%（7.3:1） | 次要文字 |
| `--dt-ink-3` | 黑 40% | 白 40% | 停用文字（豁免對比） |
| `--dt-line` / `--dt-line-strong` | 黑 14% / 52% | 白 18% / 52% | 分隔 / 元件邊界（≥ 3:1） |
| `--dt-accent-ui` | `oklch(from accent min(l,.55) c h)` | `max(l,.62)` | 填色、指示點、焦點環（對 bg／surface／surface-3 皆 ≥ 3:1） |
| `--dt-accent-ink` | `min(l,.45)` | `max(l,.74)` | 強調色文字（含按下狀態 ≥ 4.5:1） |
| `--dt-accent-soft` | accent 12% 混白 | accent 22% 混黑 | tonal 底 |
| `--dt-on-accent` | 依 `--dt-accent-ui` 的相對亮度自動黑或白（門檻 0.179） | 同左 | 強調色上的文字 |
| `--dt-accent-layer` | `--dt-on-accent` 的反色 | 同左 | 強調色填色的 hover／按下疊層，只會拉高對比 |
| `--dt-danger` / `--dt-on-danger` | ink / bg | ink / bg | 危險動作（搭配警示圖示與動詞） |
| `--dt-success` | accent-ui | accent-ui | 成功（搭配勾號與文字） |
| `--dt-warning` | ink | ink | 警告（搭配驚嘆號與文字） |
| `--dt-info` | ink-2 | ink-2 | 資訊（搭配 i 圖示） |

### 2.2 形狀

| token | 值 | 用途 |
|---|---|---|
| `--dt-corner` | 6px | 葉形的兩個小角 |
| `--dt-leaf-sm` / `md` / `lg` | 10 / 18 / 28px | 小控制項 / 按鈕與欄位 / 容器 |
| `--dt-line-1` / `2` / `3` | 1 / 2 / 3px | 分隔 / 邊框 / 底線 |
| `--dt-dot-sm` / `md` / `lg` | 6 / 8 / 10px | 墨點 |

不使用陰影。層次靠底色（surface 階）與底線。

### 2.3 字體

單一字族：`"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif`；程式碼另用系統等寬字族（共 2 個）。標題 800、按鈕與標籤 700、內文 400。數字 `tabular-nums`。字級與間距 `clamp()` 流體縮放，間距端點皆為 4 的倍數。輸入框字級 ≥ 16px，避免 iOS 自動放大。

### 2.4 圖示

自繪 inline SVG，24px 格線，線寬 `--dt-icon-stroke`（2），圓頭圓角，`stroke="currentColor"`、`fill="none"`。

---

## 3. 動態

| token | 參數 | 過衝 | 用途 |
|---|---|---|---|
| `--dt-ease-snappy` | k700 c46 ζ.87 | 0.4% | 按下、收合、離場 |
| `--dt-ease-smooth` | k280 c34 ζ1.02 | 0 | 淡入淡出、面板 |
| `--dt-ease-bouncy` | k420 c25 ζ.61 | 8.8% | 狀態改變、指示點移動、進場 |

- 時長：`--dt-dur-instant` 120 / `fast` 160 / `base` 240 / `slow` 320 / `slower` 400ms。
- 位移類 transition 一律用 `--dt-move-*`；`prefers-reduced-motion: reduce` 時 `--dt-move-*` 變成 1ms、位移與縮放 token 歸零，只剩透明度淡入淡出。
- 只動 `transform`、`opacity`、`clip-path`；顏色瞬間切換或以疊層 opacity 表達。
- 一律用 transition 表達狀態，反向時從當下位置折返，不跳格。
- **bouncy 只用在狀態改變**（點長大、指示移動、進場）；hover、淡出用 smooth，按下用 snappy。

---

## 4. 互動與觸控

- 觸控目標 ≥ 44×44px；`sm` 尺寸視覺較小時以透明延伸補足點擊範圍。
- 互動元件：`user-select: none`、`-webkit-tap-highlight-color: transparent`、`touch-action: manipulation`。輸入框與內文保留選取。
- hover 只寫在 `@media (hover: hover)`；按壓回饋由 `:active` 提供（滑鼠與觸控一致）。
- 每個互動都要有回饋：hover（疊層淡入）、按下（縮放 0.94，放開彈回）、焦點（3px 強調色焦點環）、狀態改變（墨點／底線動畫）、進出場（淡入＋位移）。
- 僅 hover 才出現的資訊（工具提示）一律提供鍵盤聚焦與觸控長按的對應做法。

## 4.1 幾何與置中（硬性）

- 置中的小元素（墨點、滑塊、勾號）**不得用百分比尺寸再交給 flex／grid 置中**：奇數像素會讓位移落在半像素，看起來偏一邊。
- 一律用整數像素：`(容器 − 2·邊框 − 元素) / 2` 必須是整數，並以 token 寫出（例：`--dt-radio-dot-inset-md: 4px` → 22 − 4 − 8 = 10px 點）。
- 每個元件自帶 `box-sizing: border-box`（`:where()` 零權重），幾何不依賴頁面的 reset。
- 新元件上線前用「無 reset 的空白頁」量測置中誤差，必須為 0。

## 4.2 無障礙：WCAG 2.2 AA（硬性）

- **對比**：文字 ≥ 4.5:1（大字 ≥ 3:1），元件邊界、指示、焦點環 ≥ 3:1；hover／按下狀態也要達標。
- **強調色**：所有衍生色由 `--accent` 的實際 sRGB 值計算相對亮度 Y，再在線性光中縮放到目標（保留色相），因此**任何** `--accent` 都達標：
  - `--dt-accent-ui`：light Y ≤ 0.18、dark Y ≥ 0.20（對 bg 到 surface-3 皆 ≥ 3:1）
  - `--dt-accent-ink`：light Y ≤ 0.10、dark Y ≥ 0.30（含按下中的連結 ≥ 4.5:1）
  - `--dt-on-accent`：Y < 0.179 用白，否則用黑
  - `--dt-accent-layer`：強調色填色的 hover／按下疊層方向與文字相反，只會拉高對比
- **時間**：有動作按鈕的 Snackbar 不自動消失（2.2.1）；展示牆提供全域「自動播放」開關（2.2.2），prefers-reduced-motion 時預設關閉。
- **焦點**：sticky 頂列以 `scroll-padding-top` 讓出空間，聚焦元素不被遮住（2.4.11）。
- **結構**：每頁一個 `h1`、標題不跳級、ID 不重複、`aria-*` 參照都存在、所有控制項都有可及名稱。
- 每批驗收以腳本實測：渲染文字逐一量對比（2 主題 × 多種強調色），加上 token 組合（339 種強調色 × 2 主題）。

## 5. 公開 API 慣例

- class：`dt-<元件>`、子元素 `dt-<元件>-<部位>`。
- 屬性：`data-variant`、`data-size="sm|md|lg"`、`data-state`、`data-contained`（浮層限制在容器內）。
- `data-force="hover focus pressed"`：僅供文件頁靜態呈現狀態，產品中不使用。
- JS：每個模組匯出 `upgrade(root)` 與 `get(el)`；漸進增強，未載入 JS 時以原生元素運作。
- 事件：`dt-change`、`dt-open`、`dt-close`、`dt-statechange`、`dt-clear`、`dt-action`、`dt-complete`，皆 `bubbles: true`。

---

## 未採用方案（備查）

- **A 刻度 Notch**（`nt-`）：直角＋髮絲線，簽名為四角裁切標記、刻度尺、方塊旗標；snappy。
- **B 摺痕 Crease**（`cr-`）：直角＋右上切角，簽名為摺角、書籤緞帶、裁切虛線；smooth。教訓：切角裝飾太接近內容（卡片動作按鈕的摺頁三角幾乎壓到文字），已納入第 1 節的留白規則。
