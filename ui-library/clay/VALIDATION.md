# 精修版驗證

日期：2026-12-04。此紀錄適用本次材料精修及基底式排版；具體證據在 `review/evidence/`。

## 排版與響應式

- 採參考基底的緊湊控制列、分類、標題同行、1680px 上限及 300px 最小欄寬自動排欄。未引入基底的 dt- 樣式。
- 真正的單檔預覽瀏覽器：390×844、320×844；document.scrollWidth 分別為 375、305（含原生捲軸），均無頁面水平溢出。表單為單欄，兩類輸入各維持 50px。
- 同條件桌面表單比較（iframe 寬 800px）：原版 Field 高 51px、Select 高 64.25px，頂端差 15.25px；新版兩者高 50px，頂端差 0。
- 四種 Field 狀態（Default／Focus／Error／Error＋Focus）寬高一致；真正輸入錯誤後再修正，外殼都為 50px，Focus 外環與 Error 邊同時保留。
- 十二組彩色／灰階、三個小控制的原尺寸及 3× 放大、選單展開與選項、桌面／手機產品表單皆有並排實際截圖。原版凍結於 review/before，不受匯出覆寫。

## 原生操作與層次

- Checkbox、Mixed、父子同步、Radio 單選、Switch Off 記號／勾號與左右位置保留。
- Slider 方向鍵可將數值更新為 63，output 同步為 63%。展示以相同參數呈現方向形變及反向。
- Select：End＋Enter 實際選到黑陶土，收合後 aria-expanded=false；Popover 仍由原定位器計算可視範圍。
- 真實預約：空白提交會聚焦姓名、顯示關聯錯誤；改填姓名及 3 人後，摘要價格為 NT$ 3,840。
- 原生 Dialog 的 :modal、首尾焦點循環、Esc 與焦點返回通過抽查。測試提交停在本機確認流程，沒有真實預約或通知。

## 動態、暫停與接管

- 相同流程的 DOM 逐時量測：舊 Switch 展示 Puck 最大 27px；新版最大 33px，釋放後 27px。最後 Button transform=none、殘餘受力標記=0。
- 保存 48 張實際瀏覽器 JPEG 及原始時間戳，包成 review/motion-recording.html。它播放擷取像素，不重跑 CSS 冒充錄影；同時提供逐格拖曳。
- 真正自動播放中，Switch／Slider 均觀察到 contact／drag；之後以真實瀏覽器操作接管與快速反向，再全域暫停，沒有殘餘 data-force。
- 可見密度上限、700ms 起始間隔、3.5–5.3 秒休息及離開後 3 秒恢復沒有改動。隱藏分類、離屏及背景頁仍停播。
- 頁內「減少動態」啟用後：有效減少模式=true，paused=true，playingScenes=0，remainingForce=0，loadingAnimation=none，transition=0.001s；原生輸入仍能操作。
- 系統 prefers-reduced-motion 當下為 false。頁內覆寫與系統偏好合併後共用停播／清理及 data-reduced 路徑；未實際切換作業系統設定，亦未宣稱完成該系統設定的端對端驗證。

## 對比與隔離

- `contrast.json` 記錄檢查色對。主要行動白字 5.81:1，次要文字 4.67:1，錯誤文字 6.66:1；抽驗的小凹座、輸入邊界、Radio、Slider、Tabs、Progress 與 Focus 功能線索均 ≥3:1。
- 這是必要功能邊界與前景色對檢查，不是所有裝飾高光像素的全面 WCAG 認證；Disabled 豁免沒有用來替一般狀態過關。
- ui-library/1 與 ui-library/2 共 85 個既有檔案逐檔 SHA-256 不變。所有新增／修改僅在 clay/。
- npm run check、比較工具 JavaScript 與單檔匯出內嵌 JavaScript 的語法檢查通過。來源與單檔都由相同程式匯出，沒有手改 preview.html。

## 限制

只驗證 Chromium，未完成 Safari／Firefox／讀屏器／RTL／暗色的完整矩陣。工具瀏覽器只允許 HTTP／HTTPS，因此 file 模式未由工具驗證；產物已透過本機 HTTP 載入。首次比較工具載入曾出現一筆 MutationObserver 訊息（本專案沒有使用 MutationObserver），後續元件比較、量測與錄製皆可完成；不把此紀錄表述為所有環境完全無錯誤。
