# 新定義的 Token

下列 34 個名稱相較凍結原版為**本次新定義**。根層值取自 tokens.css；局部 shade 會依材料覆寫，表中列出一個代表值。既有 --cl-purple、--cl-lilac、--cl-orange、--cl-green 不改色值；既有 --cl-muted 只為文字對比微調。

| 新名稱 | 目前值／代表值 | 用途 |
| --- | --- | --- |
| `--cl-action-fill` | `var(--cl-purple)` | 主要行動色與前景 |
| `--cl-action-ink` | `#ffffff` | 主要行動色與前景 |
| `--cl-shade-purple` | `#493361` | 材料色相的暗部來源 |
| `--cl-shade-orange` | `#98592f` | 材料色相的暗部來源 |
| `--cl-shade-green` | `#4e6545` | 材料色相的暗部來源 |
| `--cl-shade-neutral` | `#796952` | 材料色相的暗部來源 |
| `--cl-seat-small-edge` | `#817363` | Checkbox／Radio／Switch 的小凹座 |
| `--cl-seat-small-shadow` | `inset 0 1px 2px color-mix(in srgb, var(--cl-shade-neutral) 25%, transparent), inset 0 -1px 1px #fffaf2b3` | Checkbox／Radio／Switch 的小凹座 |
| `--cl-seat-input-edge` | `#857562` | Field／Select 輸入凹座 |
| `--cl-seat-input-shadow` | `inset 1px 2px 4px color-mix(in srgb, var(--cl-shade-neutral) 14%, transparent), inset 0 -1px 2px #fffaf2a6` | Field／Select 輸入凹座 |
| `--cl-core-light` | `inset 1px 2px 3px #ffffff80, inset -1px -2px 3px var(--cl-core-shade, color-mix(in srgb, var(--cl-shade-purple) 19%, transparent))` | 陶芯表面；局部 shade 依顏料覆寫 |
| `--cl-core-small-light` | `inset 1px 1px 2px #ffffff7a, inset 0 -1px 2px var(--cl-core-shade, color-mix(in srgb, var(--cl-shade-purple) 22%, transparent))` | 陶芯表面；局部 shade 依顏料覆寫 |
| `--cl-contact-small` | `0 1px 2px var(--cl-contact-shade, color-mix(in srgb, var(--cl-shade-neutral) 31%, transparent))` | 座與芯的短接觸陰影；局部 shade 依顏料覆寫 |
| `--cl-contact-button` | `0 2px 2px var(--cl-contact-shade, color-mix(in srgb, var(--cl-shade-purple) 25%, transparent)), 0 5px 7px -5px var(--cl-contact-shade, color-mix(in srgb, var(--cl-shade-purple) 25%, transparent))` | 座與芯的短接觸陰影；局部 shade 依顏料覆寫 |
| `--cl-contact-secondary` | `0 1px 2px color-mix(in srgb, var(--cl-shade-neutral) 14%, transparent)` | 座與芯的短接觸陰影；局部 shade 依顏料覆寫 |
| `--cl-contact-tab` | `0 2px 3px color-mix(in srgb, var(--cl-shade-purple) 19%, transparent)` | 座與芯的短接觸陰影；局部 shade 依顏料覆寫 |
| `--cl-tray-edge` | `#c4b8a7` | 薄托盤邊界與層次 |
| `--cl-tray-shadow` | `inset 0 1px 1px #fffdf9, 0 2px 3px color-mix(in srgb, var(--cl-shade-neutral) 9%, transparent), 0 10px 16px -14px color-mix(in srgb, var(--cl-shade-neutral) 50%, transparent)` | 薄托盤邊界與層次 |
| `--cl-radio-core` | `#ac6034` | 實心選取陶橘 |
| `--cl-progress-core` | `#637e50` | 具辨識對比的綠色進度 |
| `--cl-control-height` | `50px` | Field／Select 固定外殼尺寸 |
| `--cl-press-x` | `1.055` | Button 手動／展示共用壓縮 |
| `--cl-press-y` | `.9` | Button 手動／展示共用壓縮 |
| `--cl-press-drop` | `3px` | Button 手動／展示共用壓縮 |
| `--cl-icon-press-x` | `1.12` | Icon 手動／展示共用壓縮 |
| `--cl-icon-press-y` | `.86` | Icon 手動／展示共用壓縮 |
| `--cl-thumb-press-x` | `1.22` | Slider 手動／展示共用形變 |
| `--cl-thumb-press-y` | `.8` | Slider 手動／展示共用形變 |
| `--cl-thumb-tilt` | `8deg` | Slider 手動／展示共用形變 |
| `--cl-puck-size` | `27px` | Switch 接觸展寬與位移 |
| `--cl-puck-travel` | `29px` | Switch 接觸展寬與位移 |
| `--cl-puck-spread` | `6px` | Switch 接觸展寬與位移 |
| `--cl-core-shade` | `color-mix(in srgb, var(--cl-shade-purple) 22%, transparent)` | 陶芯表面；局部 shade 依顏料覆寫 |
| `--cl-contact-shade` | `color-mix(in srgb, var(--cl-shade-purple) 40%, transparent)` | 座與芯的短接觸陰影；局部 shade 依顏料覆寫 |

展示新增 data-force="contact"／"drag"；這兩個是新展示受力標記，沒有改成既有公開 Input API。正式操作與展示分別以 :active／data-force 觸發同一批形變參數。
