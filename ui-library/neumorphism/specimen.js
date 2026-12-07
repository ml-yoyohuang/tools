import { icon, button, iconButton, checkbox, radio, switchControl, slider, field, selectControl, segments, progress, card, dial, escapeHTML, upgrade, get, setFieldError } from './components.js';
import { createAutoplay } from './autoplay.js';

const e = escapeHTML;
const cell = (kind, title, english, body, caption = '') => `<article class="sp-cell sp-cell-${kind}" data-scene="${kind}" aria-labelledby="heading-${kind}"><header class="sp-cell-head"><h2 id="heading-${kind}">${e(title)}</h2><span>${e(english)}</span></header><div class="sp-demo">${body}</div>${caption ? `<p class="sp-cell-caption">${e(caption)}</p>` : ''}</article>`;
const outputs = [
  { value: 'studio', label: '工作室音響' },
  { value: 'headphone', label: '有線耳機' },
  { value: 'desktop', label: '桌面揚聲器' },
  { value: 'wireless', label: '無線裝置（未連接）', disabled: true },
];
const tabBody = (glyph, title, description) => `<div class="sp-tab-content">${icon(glyph)}<div><strong>${title}</strong><p>${description}</p></div></div>`;

document.querySelector('#specimens').innerHTML = [
  cell('button', '按鈕', 'Button', `<div class="sp-button-line">${button('儲存變更', { variant: 'accent', glyph: 'save', attrs: 'data-save-specimen' })}${button('建立副本', { glyph: 'plus', attrs: 'data-notice="已建立設定副本"' })}${button('取消', { variant: 'flush', attrs: 'data-notice="已取消這次操作"' })}</div><div class="sp-button-states"><div class="sp-state-item">${button('輕觸', { attrs: 'data-notice="已觸發按鈕"' })}<small>浮起</small></div><div class="sp-state-item">${button('按下', { attrs: 'data-demo-state="pressed" data-notice="短行程按壓"' })}<small>下沉</small></div><div class="sp-state-item">${button('無法使用', { disabled: true })}<small>停用</small></div></div>`, '短行程下沉，接觸陰影隨高度收攏。'),
  cell('dial', '精密旋鈕', 'Signature · Rotary', `${dial('specimen-dial', '輸出音量')}<div class="sp-dial-foot"><span>行程 <strong>270°</strong></span><span>精度 <strong>1%</strong></span></div>`, '凹座、環形刻度與獨立轉動的嵌件。'),
  cell('icon', '圖示按鈕', 'Icon button', `<div class="sp-icon-line"><div class="sp-state-item">${iconButton('啟用電源', 'power', { pressed: false })}<small>電源</small></div><div class="sp-state-item">${iconButton('收藏', 'heart', { pressed: true })}<small>已選取</small></div><div class="sp-state-item">${iconButton('停用的調整控制', 'tune', { disabled: true })}<small>停用</small></div></div><div class="sp-icon-group" role="group" aria-label="播放控制">${iconButton('播放', 'play', { pressed: false, attrs: 'data-play-control' })}${iconButton('循環播放', 'repeat', { pressed: false })}${iconButton('開啟音量', 'volume', { pressed: true })}</div>`, '圓形鍵帽與凹式聯排，保留細小刻記。'),
  cell('checkbox', '核取方塊', 'Checkbox', `<div class="sp-choices" role="group" aria-label="同步項目">${checkbox('check-all', '同步全部項目', { attrs: 'data-check-parent' })}<div class="sp-checkbox-indent">${checkbox('check-presets', '聲音預設', { checked: true, name: 'sync-items' })}${checkbox('check-devices', '裝置設定', { name: 'sync-items' })}</div>${checkbox('check-disabled', '裝置管理員設定', { disabled: true, checked: true })}</div>`, '勾選、部分選取與空槽，三種清楚的深度。'),
  cell('radio', '單選按鈕', 'Radio button', `<fieldset class="sp-radio-group" aria-label="音質偏好">${radio('radio-balanced', '均衡音質', { name: 'specimen-quality', value: 'balanced', checked: true })}${radio('radio-detail', '細節優先', { name: 'specimen-quality', value: 'detail' })}${radio('radio-economy', '省電模式', { name: 'specimen-quality', value: 'economy' })}</fieldset>`, '環形凹槽中，嵌入一枚小型定位件。'),
  cell('switch', '開關', 'Switch', `${switchControl('switch-spatial', '空間音訊', { checked: true, sub: '展開聲音的距離' })}${switchControl('switch-normal', '音量正規化', { sub: '保持不同曲目的響度' })}${switchControl('switch-disabled', '自適應環境', { disabled: true, sub: '此裝置不支援' })}`, '控制件沿著內嵌軌道，滑入兩端定位。'),
  cell('slider', '滑桿', 'Slider', `${slider('slider-volume', '輸出音量', { value: 64 })}${slider('slider-balance', '左右平衡', { value: 0, min: -50, max: 50, unit: '' })}`, '細窄銑槽，搭配有止滑刻線的推桿。'),
  cell('field', '文字欄位', 'Text field', `${field('field-name', '設定名稱', { value: '午後工作室', help: '為這組聲音設定命名' })}${field('field-focus', '聚焦狀態', { placeholder: '試著輸入內容', help: '深色外環與側邊刻線共同定位' }).replace('class="ml-field"', 'class="ml-field" data-preview-focus')}${field('field-email', '通知信箱', { value: 'hello@', type: 'email', error: '請輸入完整的電子郵件地址', attrs: 'data-validate-email' })}`, '資訊被容納在淺凹結構裡，輪廓清楚可辨。'),
  cell('select', '選單', 'Select / Dropdown', `${selectControl('select-output', '輸出裝置', outputs, { value: 'studio' })}<div class="sp-select-note">${icon('headphone')}<span>方向鍵瀏覽，Enter 選取，Esc 關閉。</span></div>`, '同材質浮層，從凹槽上方升起。'),
  cell('tabs', '分段導覽', 'Tabs / Segmented', segments('specimen-tabs', '聲音模式', [
    { label: '專注', content: tabBody('headphone', '留給思考的空間', '減少干擾，讓聲音退到背景。') },
    { label: '放鬆', content: tabBody('sun', '讓節奏慢下來', '溫和的中頻，保留舒服的距離。') },
    { label: '原聲', content: tabBody('volume', '保留聲音的本來面貌', '自然的動態與完整的聲音細節。') },
  ]), '一片共用底座，一枚平移的選取載台。'),
  cell('progress', '進度與載入', 'Progress / Loading', `${progress('specimen-progress', '正在校準音場')}<div class="sp-loading-row"><span class="ml-spinner" aria-hidden="true"></span><span data-progress-status>校準中</span>${button('重新校準', { variant: 'quiet', glyph: 'reset', attrs: 'data-progress-start' })}</div>`, '進度嵌入表面，細薄前緣顯示推進的位置。'),
  cell('dialog', '對話框', 'Dialog', `<div class="sp-dialog-section"><div class="sp-dialog-plane" aria-hidden="true"></div></div>${button('開啟對話框', { glyph: 'layers', attrs: 'data-open-specimen-dialog' })}`, '浮層沿表面法線抬起；背景保留材料關係。'),
  cell('card', '卡片', 'Card', `<div class="sp-card-pair">${card('specimen-card')}${card('specimen-card-selected', { title: '慢慢放鬆', description: '保留細節，也保留呼吸的空間。', selected: true })}</div>`, '相同材料的淺層疊合；內容與控制件各有自己的高度。'),
].join('');

document.querySelector('#product-content').innerHTML = `<div class="sp-workbench"><aside class="sp-device" aria-label="情境預覽"><div class="sp-device-header"><span>聆聽設定預覽</span>${icon('headphone')}</div><div class="sp-device-art" aria-hidden="true">${icon('headphone')}</div><h3 id="device-title">午後工作室</h3><p id="device-output">工作室音響</p><dl><dt>輸出音量</dt><dd id="device-volume">64%</dd><dt>音質偏好</dt><dd id="device-quality">均衡音質</dd><dt>空間音訊</dt><dd id="device-spatial">開啟</dd></dl></aside><form class="sp-settings" id="listening-form" novalidate><div class="sp-settings-heading"><h3>聆聽偏好</h3><span class="sp-local-note">設定儲存在此瀏覽器</span></div><div class="sp-settings-grid">${field('product-name', '設定名稱', { value: '午後工作室', name: 'presetName', required: true, help: '最多 24 個字元', attrs: 'maxlength="24" autocomplete="off"' })}${selectControl('product-output', '輸出裝置', outputs, { name: 'output', value: 'studio' })}${slider('product-volume', '輸出音量', { value: 64, name: 'volume' })}<div>${switchControl('product-spatial', '空間音訊', { name: 'spatial', checked: true, sub: '為聲音增加自然的距離' })}${switchControl('product-normalize', '音量正規化', { name: 'normalize', sub: '讓不同曲目的響度更一致' })}</div><fieldset><legend>音質偏好</legend><div class="sp-settings-radio">${radio('product-balanced', '均衡', { name: 'quality', value: 'balanced', checked: true })}${radio('product-detail', '細節', { name: 'quality', value: 'detail' })}</div></fieldset><div><p class="sp-settings-label">啟用方式</p>${checkbox('product-auto', '開啟時自動套用', { checked: true, name: 'autoApply' })}</div><div class="sp-settings-options">${checkbox('product-sync', '同步到其他裝置', { name: 'sync', disabled: true })}<span class="sp-local-note">此標本只儲存本機設定</span></div></div><div class="sp-save-row"><p class="sp-save-status" id="save-status" role="status">調整控制項，左側即時預覽。</p><div class="sp-save-actions">${button('還原預設', { variant: 'flush', glyph: 'reset', attrs: 'data-reset-product' })}${button('儲存設定', { variant: 'accent', glyph: 'save', attrs: 'data-save-product' })}</div></div></form></div>`;

const dialogMarkup = (id, title, body, actions) => `<dialog id="${id}" class="ml-dialog" aria-labelledby="${id}-title" aria-describedby="${id}-description"><div class="ml-dialog-heading">${icon('layers')}<h3 id="${id}-title">${title}</h3></div><p id="${id}-description">${body}</p>${id === 'product-dialog' ? '<dl class="ml-dialog-summary" id="product-summary"></dl>' : ''}<div class="ml-dialog-actions">${actions}</div></dialog>`;
document.querySelector('#dialog-host').innerHTML = dialogMarkup('specimen-dialog', '保留這個聲音？', '將目前的調整存為你的預設，下次聆聽時就能輕鬆找回。', `${button('繼續調整', { variant: 'flush', attrs: 'data-close-dialog autofocus' })}${button('保留預設', { variant: 'accent', glyph: 'check', attrs: 'data-confirm-specimen' })}`) + dialogMarkup('product-dialog', '儲存聆聽設定', '確認這組設定。儲存後，重新開啟這個頁面也會保留。', `${button('返回調整', { variant: 'flush', attrs: 'data-close-dialog autofocus' })}${button('確認儲存', { variant: 'accent', glyph: 'check', attrs: 'data-confirm-product' })}`);

// The static specimen and manual modal are the exact same dialog node.
const specimenDialog = document.querySelector('#specimen-dialog');
const previewSurface = document.querySelector('.sp-dialog-section');
previewSurface.append(specimenDialog);
function restoreDialogPreview() {
  specimenDialog.dataset.preview = '';
  specimenDialog.inert = true;
  specimenDialog.setAttribute('aria-hidden', 'true');
  specimenDialog.setAttribute('open', '');
}
restoreDialogPreview();

const transportGroup = document.querySelector('[aria-label="播放控制"]');
const transport = document.createElement('div');
transport.className = 'sp-transport';
transportGroup.replaceWith(transport);
transport.append(transportGroup);
transport.insertAdjacentHTML('beforeend', `<div class="sp-icon-wave" aria-hidden="true">${'<i></i>'.repeat(7)}</div>`);

upgrade();

let announceTimer;
export function announce(message) {
  const toast = document.querySelector('#announcement');
  toast.textContent = message;
  toast.dataset.visible = '';
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => delete toast.dataset.visible, 2800);
}

// Hierarchical checkbox: the parent always reflects its two actual children.
const parent = document.querySelector('[data-check-parent]');
const children = [...document.querySelectorAll('[name="sync-items"]')];
export function syncCheckbox() {
  parent.checked = children.every(input => input.checked);
  parent.indeterminate = children.some(input => input.checked) && !parent.checked;
}
parent.addEventListener('change', () => { children.forEach(input => { input.checked = parent.checked; }); });
children.forEach(input => input.addEventListener('change', syncCheckbox));
syncCheckbox();

let savedSpecimenName = document.querySelector('#field-name').value;
try {
  const saved = JSON.parse(localStorage.getItem('milled-specimen-v1'));
  if (typeof saved?.name === 'string' && saved.name.trim()) {
    savedSpecimenName = saved.name;
    document.querySelector('#field-name').value = saved.name;
  }
} catch { /* The specimen remains editable without persistence. */ }
document.querySelectorAll('[data-notice]').forEach(control => control.addEventListener('click', event => {
  if (!event.isTrusted) return;
  if (control.dataset.notice === '已建立設定副本') document.querySelector('#field-name').value = `${document.querySelector('#field-name').value}（副本）`;
  if (control.dataset.notice === '已取消這次操作') document.querySelector('#field-name').value = savedSpecimenName;
  announce(control.dataset.notice);
}));

const saveSpecimen = document.querySelector('[data-save-specimen]');
let specimenSaveTimer;
saveSpecimen.addEventListener('click', () => {
  if (saveSpecimen.hasAttribute('data-busy')) return;
  clearTimeout(specimenSaveTimer);
  saveSpecimen.dataset.busy = '';
  saveSpecimen.setAttribute('aria-busy', 'true');
  saveSpecimen.innerHTML = `${icon('reset')}<span>儲存中</span>`;
  specimenSaveTimer = setTimeout(() => {
    delete saveSpecimen.dataset.busy;
    saveSpecimen.removeAttribute('aria-busy');
    try {
      savedSpecimenName = document.querySelector('#field-name').value;
      localStorage.setItem('milled-specimen-v1', JSON.stringify({ name: savedSpecimenName }));
      saveSpecimen.innerHTML = `${icon('check')}<span>已儲存變更</span>`;
      announce('文字欄位的設定名稱已儲存');
    } catch {
      saveSpecimen.innerHTML = `${icon('alert')}<span>未能儲存</span>`;
      announce('瀏覽器無法儲存設定；目前內容仍保留在頁面上');
    }
    specimenSaveTimer = setTimeout(() => { saveSpecimen.innerHTML = `${icon('save')}<span>儲存變更</span>`; }, 2200);
  }, 850);
});

const email = document.querySelector('[data-validate-email]');
const validateEmail = () => setFieldError(email.closest('.ml-field'), email.validity.typeMismatch ? '請輸入完整的電子郵件地址' : '');
email.addEventListener('blur', validateEmail);
email.addEventListener('change', validateEmail);

const progressAPI = get(document.querySelector('#specimen-progress'));
const progressStatus = document.querySelector('[data-progress-status]');
let progressTimer;
const setProgressStatus = text => {
  progressStatus.textContent = text;
  progressStatus.previousElementSibling.hidden = text === '校準完成';
};
document.querySelector('[data-progress-start]').addEventListener('click', () => {
  clearInterval(progressTimer);
  progressAPI.value = 0;
  setProgressStatus('校準中');
  progressTimer = setInterval(() => {
    progressAPI.value += 5;
    if (progressAPI.value >= 100) { clearInterval(progressTimer); setProgressStatus('校準完成'); announce('音場校準展示完成'); }
  }, 100);
});

const openDialog = (dialog, opener) => {
  dialog._opener = opener;
  if (dialog.hasAttribute('data-preview')) {
    dialog.removeAttribute('open');
    delete dialog.dataset.preview;
    dialog.removeAttribute('aria-hidden');
    dialog.inert = false;
  }
  dialog.showModal();
};
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('close', () => {
    if (dialog === specimenDialog) restoreDialogPreview();
    dialog._opener?.focus({ preventScroll: true });
  });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = [...dialog.querySelectorAll('button:not(:disabled), input:not(:disabled), [href], [tabindex="0"]')];
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  dialog.addEventListener('click', event => {
    if (event.target.closest('[data-close-dialog]')) dialog.close('cancel');
    if (event.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close('dismiss');
    }
  });
}
document.querySelector('[data-open-specimen-dialog]').addEventListener('click', event => openDialog(document.querySelector('#specimen-dialog'), event.currentTarget));
document.querySelector('[data-confirm-specimen]').addEventListener('click', () => {
  document.querySelector('#specimen-dialog').close('confirm');
  saveSpecimen.click();
});

document.querySelector('[data-play-control]').addEventListener('click', event => {
  const control = event.currentTarget;
  const playing = control.getAttribute('aria-pressed') === 'true';
  control.innerHTML = icon(playing ? 'pause' : 'play');
  control.setAttribute('aria-label', playing ? '暫停' : '播放');
  control.title = playing ? '暫停' : '播放';
  control.closest('.sp-transport').toggleAttribute('data-playing', playing);
});

// The small product is a local settings editor, not an audio-device connection.
const form = document.querySelector('#listening-form');
const storageKey = 'milled-listening-v1';
const defaults = { presetName: '午後工作室', output: 'studio', volume: 64, quality: 'balanced', spatial: true, normalize: false, autoApply: true };
const qualityLabels = { balanced: '均衡音質', detail: '細節優先' };
let baseline = { ...defaults };
let pendingSave;
const data = () => ({
  presetName: form.elements.presetName.value.trim(), output: form.elements.output.value, volume: Number(form.elements.volume.value), quality: form.elements.quality.value,
  spatial: form.elements.spatial.checked, normalize: form.elements.normalize.checked, autoApply: form.elements.autoApply.checked,
});
const validStored = value => value && typeof value.presetName === 'string' && value.presetName.trim().length > 0 && value.presetName.length <= 24 && outputs.some(o => o.value === value.output && !o.disabled) && Number.isFinite(value.volume) && value.volume >= 0 && value.volume <= 100 && Object.hasOwn(qualityLabels, value.quality) && ['spatial', 'normalize', 'autoApply'].every(key => typeof value[key] === 'boolean');
function applySettings(settings) {
  form.elements.presetName.value = settings.presetName;
  get(document.querySelector('#product-output').closest('.ml-select')).value = settings.output;
  get(document.querySelector('#product-volume').closest('.ml-slider')).value = settings.volume;
  form.elements.quality.value = settings.quality;
  for (const key of ['spatial', 'normalize', 'autoApply']) form.elements[key].checked = settings[key];
  setFieldError(document.querySelector('#product-name').closest('.ml-field'));
  renderProduct();
}
function renderProduct() {
  const settings = data();
  document.querySelector('#device-title').textContent = settings.presetName || '未命名的設定';
  document.querySelector('#device-output').textContent = outputs.find(o => o.value === settings.output)?.label || '未選取裝置';
  document.querySelector('#device-volume').textContent = `${settings.volume}%`;
  document.querySelector('#device-quality').textContent = qualityLabels[settings.quality];
  document.querySelector('#device-spatial').textContent = settings.spatial ? '開啟' : '關閉';
  document.querySelector('#save-status').textContent = JSON.stringify(settings) === JSON.stringify(baseline) ? '目前設定已與儲存內容一致。' : '有尚未儲存的調整。';
}
try {
  const stored = JSON.parse(localStorage.getItem(storageKey));
  if (validStored(stored)) baseline = stored;
} catch { /* Settings remain usable when browser storage is unavailable. */ }
applySettings(baseline);
form.addEventListener('input', renderProduct);
form.addEventListener('change', renderProduct);
form.addEventListener('submit', event => { event.preventDefault(); requestSave(); });
function requestSave() {
  if (!form.elements.presetName.value.trim()) {
    setFieldError(form.elements.presetName.closest('.ml-field'), '請為這組設定取一個名稱');
    form.elements.presetName.focus();
    return;
  }
  pendingSave = data();
  document.querySelector('#product-summary').innerHTML = `<dt>設定名稱</dt><dd>${e(pendingSave.presetName)}</dd><dt>輸出裝置</dt><dd>${e(outputs.find(o => o.value === pendingSave.output).label)}</dd><dt>音量 / 音質</dt><dd>${pendingSave.volume}% · ${e(qualityLabels[pendingSave.quality])}</dd>`;
  openDialog(document.querySelector('#product-dialog'), document.querySelector('[data-save-product]'));
}
document.querySelector('[data-save-product]').addEventListener('click', requestSave);
document.querySelector('[data-confirm-product]').addEventListener('click', () => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(pendingSave));
    baseline = { ...pendingSave };
    renderProduct();
    document.querySelector('#product-dialog').close('saved');
    announce('聆聽設定已儲存在此瀏覽器');
  } catch {
    document.querySelector('#product-dialog').close('error');
    document.querySelector('#save-status').textContent = '瀏覽器無法儲存設定，請確認儲存空間權限。';
    announce('未能儲存；目前的調整仍保留在頁面上');
  }
});
document.querySelector('[data-reset-product]').addEventListener('click', () => { applySettings(defaults); announce('已還原預設，按儲存設定可保留'); });

document.querySelector('#grayscale').addEventListener('click', event => {
  const grayscale = !document.body.hasAttribute('data-grayscale');
  document.body.toggleAttribute('data-grayscale', grayscale);
  event.currentTarget.setAttribute('aria-pressed', String(grayscale));
});

createAutoplay({ syncCheckbox, setProgressStatus });
