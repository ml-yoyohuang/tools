# 驗證記錄 — 2026-12-04

此文件為 A 原版的驗證記錄。本輪接合修訂 B 與最新驗證，請以 `REFINEMENT.md` 及 `review/index.html` 為準。

## 桌面與手機渲染

在實際 Chromium 瀏覽器渲染與操作。檢查 1280px 桌面、768px 平板、390px 手機、320px 窄螢幕。最終各尺寸均無水平溢出；桌面三欄、平板兩欄、手機一欄，產品表單在手機改為單欄。內嵌對話框在 390px 的內容高度未溢出。完整 modal 在手機可閱讀與關閉。

初版在 320px 的 intro grid 受到插圖固定寬度撐開，已改為 `minmax(0,1fr)` 與受限寬度；工具列在小尺寸改為兩行，複查 `scrollWidth <= innerWidth`。

## 元件操作

- Checkbox：全選後取消單一子項，父項回到部分選取。
- Radio／Switch：實際點選切換，開關的 ON/OFF 文字同步。
- Slider：鍵盤 End／ArrowLeft，數值與依附標籤同為 99%；產品時數可到 8 小時。
- Select：展開後方向鍵移到第二項、Enter 確認，原生表單值變為 `quiet`；完整選單包含 disabled 項；浮層定位與可讀性以截圖檢查。
- Tabs：ArrowRight 從概覽切到設備，選取、tabindex 與內容同步。
- Field：不完整信箱顯示錯誤；修正為有效地址後清除 `aria-invalid` 並恢復正常說明文字。
- Button：loading → success → idle；自動播放 loading 途中暫停，再人工點選可重新操作，不會鎖死。
- Card／Icon button：收藏狀態保存在原控制件，Card 接點跟隨狀態。
- Dialog：開啟完整 modal，背景從 AX tree 退場；Tab 保留在 modal 內；Escape 關閉後焦點回到來源。內嵌工作層可實際開關。
- Progress：進度展示由實際 progressbar 的值與視覺橫樑同步驅動，另有手動重播入口。

## 自動展示與動態

觀察實際自動播放，並在按鈕 loading 期間全域暫停：`[data-playing]` 數量歸零。人工操作後該組顯示「恢復這組展示」，不自行覆寫使用者狀態。

頁內「減少動態」實測：`data-reduced`、`data-paused` 生效，播放數為 0，loading 的 computed `animation-name` 為 `none`，按鈕與 dialog 的 `transition-duration` 為 `0s`。系統 media query 使用同一入口且 CSS 有原生減少動態規則；此輪沒有改動作業系統設定，未獨立模擬系統 media query 變化。

## 真實產品情境

空白送出：稱呼與信箱顯示各自錯誤，焦點到首個無效欄位。

填入測試資料，選擇協作討論室、8 小時、團隊協作與投影設備：摘要顯示相同選項，費用為 `NT$ 4,000`（500 × 8）。確認後在表單原位顯示使用者稱呼與確認內容。沒有網路送出或實際預約。

## 靜態美術與無障礙檢查

停播及灰階檢視中，checkbox 橫樑、radio 接環、switch 滑閂位置、tabs 連續邊界仍可辨識；沒有依賴動畫辨識元件。modal top layer 最初未被祖先灰階 filter 影響，已為 dialog 另套灰階，複查 computed filter 為 `grayscale(1)`。

對比以 sRGB 相對亮度計算：

| 組合 | 比例 |
| --- | --- |
| 主要文字 / 基面 | 11.91:1 |
| 次要文字 / 凹槽 | 4.74:1 |
| 控制邊界 / 凹槽 | 3.35:1 |
| 白字 / 主操作紅色 | 6.72:1 |
| 白字 / 成功表面 | 7.63:1 |
| 錯誤文字 / 基面 | 6.57:1 |

初版次要文字／凹槽為 4.40:1、控制邊界／凹槽為 2.81:1，已加深 tokens 並重新計算。DOM 檢查未發現重複 ID 或斷裂的 aria-controls／aria-labelledby／aria-describedby。這不是完整 WCAG 稽核，尚未做多讀屏軟體驗證。

## 基底與原創性複查

實際開啟 `/ui-library/1/showcase/`，原有 41 組展示與互動控制仍正常載入。對照截圖可見葉形與粗底線系統已被槽道、側壁與連續接面取代。所有新檔案只位於 `ui-library/spatial/`，沒有修改基底檔案。

## 工程與單檔產物

`npm run check` 通過；`npm run export` 成功，輸出後的合併腳本額外編譯檢查通過。以 HTTP 實際載入 `preview.html`：12 組標本、0 個外部 stylesheet、無 module import、無 console error。

瀏覽器工具因協定政策拒絕 `file://` URL，故未直接測試檔案協定；沒有繞過此限制。單檔的 JS、CSS 均已內嵌，直接檔案開啟供使用者驗收。剪貼簿權限、Safari／Firefox 相容性、真實觸控裝置與完整讀屏測試仍屬未驗證範圍。
