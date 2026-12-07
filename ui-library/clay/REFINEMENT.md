# 柔土材料精修

狀態：**【美學審核通過，預計繼續開發此樣式】**（2026-12-07）

## 修改前影響清單

凍結原版於 `review/before/`；`review/protected-hashes.json` 記錄 `ui-library/1/`、`ui-library/2/` 的逐檔 SHA-256。

| 新定義 token 家族 | 影響元件 | 邊界分工 |
| --- | --- | --- |
| `--cl-seat-small-*` | Checkbox、Radio、Switch track | 1px 短凹影，外座只辨識未選取位置 |
| `--cl-seat-input-*` | Field、Select | 較寬柔影，固定外殼高度，不套用小控制的光影 |
| `--cl-core-*`、`--cl-contact-*` | Button、Icon、Switch puck、Slider thumb、Tabs 墊 | 表面柔光＋接合接觸影；芯不再自帶整圈硬殼 |
| `--cl-tray-*` | Card、Dialog | 薄壁高光與遠距離分離，避免與子元件搶邊界 |
| `--cl-action-*` | 主要 Button | 既有深紫 `#7056ac`，白字；淺紫值不變 |
| `--cl-shade-*` | 紫／橘／綠／中性材料 | 依顏料色相定義暗部，不固定共用紫灰 |
| `--cl-press-*`、`--cl-thumb-*`、`--cl-puck-*` | 手動與自動材料受力 | 同一組 CSS 參數；新增 `data-force="contact"`／`"drag"` 僅是展示狀態，不是既有元件 API |

## 排版目標

採用參考展示牆的緊湊 sticky 控制列、分類導覽、1680px 寬度上限、300px 最小欄寬自動排欄、密集分組與標題同行結構。移除原先介紹式大區塊與材料擺飾。只借用頁面排版，柔土控制元件維持自己的材料、命名與尺寸。

## 控制變因

邊界採 C 的分工方向，逐元件精修，不覆寫成統一陰影。色彩採 B：僅提升既有深紫的行動角色；保留陶橘 `#e6a37c`、淺紫、綠與米白。不採用選配橘色 C，也不將 Signature Switch／壓印式選取併入正式標本。

## 實際修正

- Checkbox 填滿時共享外座接縫，移除陶芯外圍的白色套圈；Mixed 橫印與勾號保留。Radio 改成達到辨識對比的實心陶橘芯，保留一個凹座邊界。
- Switch 的 Track 只負責凹座邊界，Puck 只保留表面與短接觸影；27→33→27px 的接觸展寬用相同變數驅動手動與展示。
- Slider 軌道縮為 10px、減少內部反光；Thumb 保留必要單層辨識邊與方向形變。展示改成連續取樣、左拖與反向，結束或中斷後清除受力標記與方向。
- 主要按鈕採深紫白字，次要按鈕降低接觸高度；橘色變體使用暖棕暗部，綠色完成狀態使用綠色暗部。未改動 `--cl-lilac`。卡片內嵌 Icon 也保留 48px 目標；卡片陶器與 Dialog 綠芯各用對應色相暗部。
- Tabs 底座減重，但補回薄墊的短接觸影與單一底緣；Progress 移除槽／填充的重複高光層，保留至少 3:1 的填充辨識。
- Field 固定 50px 外殼，Error 以內描邊加厚而不改外部尺寸；Focus 只保留一道獨立外環，因此 Error＋Focus 同時可讀。
- Select 與 Field 使用同一高度；產品 `.cl-booking-grid` 改為 `align-items:start`，取消 Select 為了填滿 Field 提示文字所佔空間而產生的拉伸。
- 次要文字略加深至 `#68655f`，在標本底色上由 4.46:1 提升至 4.67:1。細邊界只針對辨識所需部分加深，不增加等權重套圈。

## 新定義與新增檔案

完整新增 Token 名稱、值及用途見 [NEW-TOKENS.md](NEW-TOKENS.md)。`--cl-light`／`--cl-raised`／`--cl-well` 保留為相容別名；新控制的各部位使用具名材料 Token。這些別名不是新定義。

本次新增 `review/` 比較與證據工具、凍結原版、受保護檔案雜湊、截圖、實際畫面逐格播放器、JSON 量測與此精修文件。沒有新增元件組別。兩個正式入口仍為來源 `index.html` 與匯出 `preview.html`。

## 證據與實測結論

[圖集](review/evidence/index.html) 收錄十二組彩色／灰階、小控制 1×／3×、Field 四態、Select 展開與選項，以及桌面／390／320px 表單。同條件比較只正規化外部構圖，元件本身與表單內部排版直接使用凍結原版及精修版的 CSS／控制器。

[動態紀錄](review/motion-recording.html) 是 48 張真正的瀏覽器 JPEG，依實際時間戳播放，不是重新執行 CSS 的影片示意。[逐時量測](review/evidence/motion-trace.json) 顯示新版 Puck 最大 33px、釋放後 27px、殘餘受力標記 0。共同操作流程使用新展示機制補足受力，真實主展示牆另以瀏覽器實測手動接管與快速反向。

Field／Select 在 800px 比較視窗內的頂端差由 15.25px 變成 0；Field 四態均為 50px。真正 390px、320px 瀏覽器與相同寬度 iframe 都無水平溢出。`ui-library/1/`、`ui-library/2/` 共 85 個受保護檔案雜湊不變。

系統目前的 Reduced Motion 為 false。已實測頁內覆寫啟用相同有效模式後停止循環／播放、清除受力並維持原生操作；未宣稱完成作業系統設定切換或跨瀏覽器／讀屏器全面認證。對比檢查涵蓋必要文字與功能邊界的色彩對，不把裝飾高光的每個像素都當成獨立功能邊界。
