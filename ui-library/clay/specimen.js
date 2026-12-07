import { icon,button,iconButton,checkbox,radio,toggle,range,field,select,tabs,upgrade,get,setError } from './components.js';

const clays=[{value:'white',label:'白陶土'},{value:'red',label:'赤陶土'},{value:'black',label:'黑陶土'}];
const tile=(kind,title,english,body,note)=>`<article class="cl-cell" data-scene="${kind}" aria-labelledby="title-${kind}"><header class="cl-cell-header"><h3 id="title-${kind}">${title}</h3><span lang="en">${english}</span></header><div class="cl-stage" data-kind="${kind}">${body}</div><p class="cl-cell-note"><span>${note}</span><span class="cl-cell-state" aria-hidden="true"></span></p></article>`;
const confirmContent=(id,{preview=false}={})=>`<dialog class="cl-dialog" id="${id}" aria-labelledby="${id}-title" aria-describedby="${id}-description">${!preview?`<div class="cl-dialog-seal" aria-hidden="true">${icon('check')}</div>`:''}<h2 id="${id}-title">${preview?'把這個時段留給自己？':'預約資訊已備妥'}</h2><p id="${id}-description">${preview?'確認後將保留週六午後的手捏體驗時段。':'請確認體驗內容，按下確認後即可儲存至此瀏覽器。'}</p><div class="cl-dialog-actions">${button('再想一下',{variant:'quiet',attrs:'data-close="cancel"'})}${button(preview?'確認保留':'確認預約',{attrs:'data-close="confirm"'})}</div></dialog>`;

document.getElementById('wall').innerHTML=[
  tile('button','按鈕','Button',`<div class="cl-row">${button('保存變更',{icon:'save',attrs:'id="save-demo"'})}${button('次要操作',{variant:'secondary',attrs:'id="secondary-demo"'})}</div><div class="cl-row">${button('已完成',{icon:'check',attrs:'data-state="success" id="success-demo"'})}${button('暫不可用',{attrs:'disabled'})}</div><p class="cl-demo-label" id="button-feedback" aria-live="polite">試著按下，感受體積向兩側讓位。</p>`,'壓縮短軸，向兩側延展，再回復'),
  tile('icon','圖示按鈕','Icon button',`<div class="cl-row cl-icon-row">${iconButton('heart','收藏標本',{pressed:false,attrs:'id="heart-demo"'})}${iconButton('sun','切換柔光',{tone:'lilac',pressed:false,attrs:'id="sun-demo"'})}${iconButton('bell','通知不可用',{disabled:true})}</div><div class="cl-separated"><span class="cl-demo-label">收藏 / 光線 / 停用</span><span id="icon-feedback" class="cl-demo-label">小尺寸，也有手感。</span></div>`,'偏心陶粒，保留清楚的操作中心'),
  tile('checkbox','核取方塊','Checkbox',`<div class="cl-stack" role="group" aria-label="燒製項目">${checkbox('check-all','全部燒製',{mixed:true})}<div class="cl-parent-group">${checkbox('check-cup','杯子',{checked:true,name:'pieces'})}${checkbox('check-plate','盤子',{name:'pieces'})}</div></div><span class="cl-demo-label">未選取 / 部分選取 / 已選取</span>`,'凹槽逐步填滿；部分選取保留橫印'),
  tile('radio','單選按鈕','Radio button',`<div class="cl-stack" role="radiogroup" aria-label="表面處理">${radio('radio-matte','霧面釉','glaze',{checked:true})}${radio('radio-satin','緞面釉','glaze')}${radio('radio-raw','保留素坯','glaze')}</div>`,'一顆陶芯落進圓形凹座'),
  tile('switch','開關','Switch',`<div class="cl-stack">${toggle('switch-demo','窯燒完成通知',{checked:true})}${toggle('switch-second','每週靈感筆記')}${toggle('switch-disabled','系統通知',{checked:true,disabled:true})}</div>`,'滑動、接觸、伸展，最後安穩落座'),
  tile('slider','滑桿','Slider',range('range-demo','柔軟程度',{value:62}),'拖曳時局部形變，數值即時回應'),
  tile('field','文字欄位','Text field',`${field('field-demo','作品名稱',{value:'日常的一只小杯',compact:true,hint:'替這件作品留下一個名字。'})}${field('email-demo','電子郵件',{value:'hello@',type:'email',compact:true,invalid:true,hint:'請填寫完整信箱，例如 hello@clay.tw'})}`,'內凹承接輸入，錯誤以收緊邊界標記'),
  tile('select','下拉選單','Select',`${select('select-demo','挑選一塊泥土',clays)}<p class="cl-demo-label">選單像一片薄泥板，從凹座中展開。</p><span id="select-feedback" class="cl-static-status">${icon('check')}目前選用白陶土</span>`,'薄片浮層、內嵌選取，支援鍵盤搜尋'),
  tile('tabs','分段頁籤','Tabs',tabs('material-tabs',['白陶','赤陶','黑陶'],['溫潤細緻，適合盛裝日常的小器皿。','帶著土地的暖紅，保留手捏的自然痕跡。','深色的沉靜質地，襯托簡單俐落的輪廓。']),'選中薄墊沿凹槽連續滑移'),
  tile('progress','進度與載入','Progress',`<div class="cl-progress" id="progress-demo"><div class="cl-progress-head"><span>正在整理作品</span><output>42%</output></div><div class="cl-progress-bed" role="progressbar" aria-label="作品整理進度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="42"><div class="cl-progress-fill"></div></div></div><div class="cl-separated"><span class="cl-loading" role="img" aria-label="載入中"><i></i><i></i><i></i></span>${button('重新整理',{variant:'quiet',attrs:'id="progress-start"'})}</div>`,'材料沿槽填入，陶粒依序壓縮'),
  tile('card','卡片','Card',`<div class="cl-product-card">${iconButton('bookmark','收藏手捏日常課程',{pressed:false,attrs:'id="card-save"'})}<div class="cl-card-art" aria-hidden="true"><span></span><span></span></div><h3>手捏日常</h3><p>從一塊土，開始一個安靜的下午。</p><div class="cl-card-bottom"><strong>NT$ 1,280</strong>${button('選擇課程',{variant:'secondary',attrs:'id="card-choose"'})}</div></div>`,'薄壁容器承接物件，層次保持克制'),
  tile('dialog','對話框','Dialog',`<p class="cl-dialog-preview-caption">重要的決定，值得一個<br>安靜、明確的停頓。</p>${button('開啟對話框',{attrs:'id="dialog-open"'})}${confirmContent('specimen-dialog',{preview:true})}`,'小幅展開；手動操作使用真正的模態視窗'),
].join('');

const groups=[['action','動作',['button','icon']],['form','表單與選取',['checkbox','radio','switch','slider','field','select']],['nav','導覽',['tabs']],['container','容器與浮層',['card','dialog']],['feedback','回饋與狀態',['progress']]];
const wall=$=>document.getElementById($);
for(const [category,title,scenes] of groups) {
  const section=document.createElement('section'); section.className='cl-category'; section.dataset.category=category;
  section.setAttribute('aria-labelledby',`category-${category}`);
  section.innerHTML=`<h2 id="category-${category}">${title}</h2><div class="cl-grid"></div>`;
  for(const scene of scenes) section.querySelector('.cl-grid').append(document.querySelector(`[data-scene="${scene}"]`));
  wall('wall').append(section);
}
for(const b of document.querySelectorAll('[data-filter]')) b.addEventListener('click',()=>{
  for(const other of document.querySelectorAll('[data-filter]')) other.setAttribute('aria-pressed',String(other===b));
  for(const section of document.querySelectorAll('[data-category]')) section.hidden=b.dataset.filter!=='all'&&b.dataset.filter!==section.dataset.category;
  document.getElementById('application').hidden=b.dataset.filter!=='all';
});

const slots=[{value:'sat-am',label:'週六 10:00'},{value:'sat-pm',label:'週六 14:00'},{value:'sun-pm',label:'週日 14:00'}];
document.getElementById('booking').innerHTML=`<h3>預約一堂手捏課</h3><p>小班體驗，包含材料、工具與一次窯燒。</p><div class="cl-booking-grid">${field('booking-name','你的名字',{placeholder:'怎麼稱呼你？',required:true,hint:'用你喜歡的名字就好。'})}${select('booking-time','體驗時段',slots,{selected:1})}</div>${tabs('booking-tabs',['日常杯器','小巧花器','自由創作'],['從掌心的大小開始，捏一只每天都想用的杯子。','從簡單的曲線出發，給花留一個小小的位置。','不急著決定形狀，讓雙手替你找到答案。'])}<fieldset class="cl-booking-options"><legend>選擇土色</legend><div class="cl-row">${radio('booking-white','白陶','booking-clay',{checked:true,value:'白陶'})}${radio('booking-red','赤陶','booking-clay',{value:'赤陶'})}${radio('booking-black','黑陶','booking-clay',{value:'黑陶'})}</div></fieldset>${range('booking-people','一起來的人',{value:2,min:1,max:4,step:1,unit:' 人'})}${toggle('booking-notice','寄給我課前提醒',{checked:true})}<div class="cl-booking-bottom"><div class="cl-booking-price"><span id="booking-price-label">2 人 · 含材料與窯燒</span><strong id="booking-price">NT$ 2,560</strong></div>${button('確認預約',{variant:'warm',type:'submit',attrs:'id="booking-submit"'})}</div><p class="cl-field-hint" id="booking-status" role="status" style="margin:12px 0 0">體驗示範：確認後儲存於此瀏覽器。</p>`;
document.getElementById('dialog-mount').innerHTML=confirmContent('booking-dialog');
upgrade();

const $=id=>document.getElementById(id);
$('email-demo').closest('.cl-field').dataset.defaultHint='將用於接收作品通知。';
const clearBooking=document.createElement('button');
clearBooking.type='button'; clearBooking.id='booking-clear'; clearBooking.className='cl-clear-booking'; clearBooking.textContent='清除已存預約'; clearBooking.hidden=true; $('booking-status').after(clearBooking);
clearBooking.addEventListener('click',()=>{ try { localStorage.removeItem('clay-booking'); $('booking-status').textContent='體驗示範：確認後儲存於此瀏覽器。'; clearBooking.hidden=true; } catch { $('booking-status').textContent='瀏覽器不允許修改儲存資料。'; } });
const toast=message=>{ $('toast').textContent=message; $('toast').dataset.visible=''; clearTimeout(toast.timer); toast.timer=setTimeout(()=>$('toast').removeAttribute('data-visible'),3500); };
const syncChecks=()=>{ const kids=[$('check-cup'),$('check-plate')]; const count=kids.filter(i=>i.checked).length; $('check-all').checked=count===kids.length; $('check-all').indeterminate=count>0&&count<kids.length; };
$('check-all').addEventListener('change',()=>{ for(const id of ['check-cup','check-plate']) $(id).checked=$('check-all').checked; syncChecks(); });
for(const id of ['check-cup','check-plate']) $(id).addEventListener('change',syncChecks);

for(const id of ['heart-demo','sun-demo','card-save']) $(id).addEventListener('click',()=>{ const el=$(id),pressed=el.getAttribute('aria-pressed')!=='true'; el.setAttribute('aria-pressed',String(pressed)); if(id==='heart-demo') $('icon-feedback').textContent=pressed?'已收藏這份標本。':'已取消收藏。'; if(id==='sun-demo') { el.dataset.tone=pressed?'green':'lilac'; $('icon-feedback').textContent=pressed?'已切換為暖柔光。':'已回到自然光。'; } });
const saves=new WeakMap();
function saveButton(b,notify=false) { clearTimeout(saves.get(b)); b.dataset.state='success'; b.innerHTML=`${icon('check')}<span>已保存</span>`; if(notify) $('button-feedback').textContent='變更已保存。'; saves.set(b,setTimeout(()=>{ delete b.dataset.state; b.innerHTML=`${icon('save')}<span>保存變更</span>`; if(notify) $('button-feedback').textContent='試著按下，感受體積向兩側讓位。'; },2000)); }
$('save-demo').addEventListener('click',e=>saveButton(e.currentTarget,e.isTrusted));
$('secondary-demo').addEventListener('click',()=>toast('次要操作已觸發。'));
$('success-demo').addEventListener('click',()=>toast('這個步驟已完成。'));
$('email-demo').addEventListener('input',()=>{ const input=$('email-demo'); setError(input.closest('.cl-field'),input.validity.valid?'':'請填寫完整信箱，例如 hello@clay.tw'); });
$('select-demo').addEventListener('change',()=>{ $('select-feedback').innerHTML=`${icon('check')}目前選用${$('select-demo').selectedOptions[0].label}`; });
$('card-choose').addEventListener('click',()=>{ $('application').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}); $('booking-name').focus({preventScroll:true}); });
$('dialog-open').addEventListener('click',e=>get($('specimen-dialog')).open({opener:e.currentTarget}));
$('specimen-dialog').addEventListener('cl-close',e=>{ if(!e.detail.preview&&e.detail.value==='confirm') toast('已保留示範時段，可在下方填寫預約。'); });

let progressTimer;
function startProgress() { clearInterval(progressTimer); const api=get($('progress-demo')); api.value=0; $('progress-start').textContent='停止整理'; progressTimer=setInterval(()=>{ api.value+=8; if(api.value>=100) { clearInterval(progressTimer); progressTimer=null; $('progress-start').textContent='重新整理'; toast('作品整理完成。'); } },180); }
$('progress-start').addEventListener('click',()=>{ if(progressTimer) { clearInterval(progressTimer); progressTimer=null; $('progress-start').textContent='重新整理'; } else startProgress(); });

const people=get($('booking-people').closest('.cl-range'));
const updatePrice=()=>{ $('booking-price').textContent=`NT$ ${(people.value*1280).toLocaleString('en-US')}`; $('booking-price-label').textContent=`${people.value} 人 · 含材料與窯燒`; };
$('booking-people').addEventListener('input',updatePrice);
let pendingBooking;
$('booking').addEventListener('submit',e=>{
  e.preventDefault(); const input=$('booking-name'); const name=input.value.trim();
  if(!name) { setError(input.closest('.cl-field'),'請留下名字，讓我們知道怎麼稱呼你。'); input.focus(); return; }
  setError(input.closest('.cl-field'),'');
  pendingBooking={name,slot:$('booking-time').selectedOptions[0].label,course:['日常杯器','小巧花器','自由創作'][get($('booking-tabs')).value],clay:document.querySelector('input[name="booking-clay"]:checked').value,people:people.value,reminder:$('booking-notice').checked};
  $('booking-dialog-description').textContent=`${name}，${pendingBooking.slot}・${pendingBooking.course}・${pendingBooking.clay}・${people.value} 人，合計 NT$ ${(people.value*1280).toLocaleString('en-US')}。確認後儲存於此瀏覽器。`;
  get($('booking-dialog')).open({opener:$('booking-submit')});
});
$('booking-name').addEventListener('input',()=>{ if($('booking-name').value.trim()) setError($('booking-name').closest('.cl-field'),''); });
$('booking-dialog').addEventListener('cl-close',e=>{ if(e.detail.value!=='confirm') return; try { localStorage.setItem('clay-booking',JSON.stringify(pendingBooking)); $('booking-status').textContent=`已儲存：${pendingBooking.name}・${pendingBooking.slot}・${pendingBooking.people} 人。重新預約可覆寫。`; clearBooking.hidden=false; toast('預約已儲存於此瀏覽器。'); } catch { $('booking-status').textContent='瀏覽器不允許儲存，請保持頁面開啟以保留本次資訊。'; } });
try { const saved=JSON.parse(localStorage.getItem('clay-booking')); if(saved?.name) { $('booking-status').textContent=`上次預約：${saved.name}・${saved.slot}・${saved.people} 人。`; clearBooking.hidden=false; } } catch { /* Storage may be unavailable in private contexts. */ }
$('monochrome').addEventListener('change',e=>document.body.toggleAttribute('data-monochrome',e.target.checked));

// Each scene owns reversible demo state. User takeover aborts synchronously,
// restores its starting state, then the real input event takes over.
const sleep=(ms,signal)=>new Promise((resolve,reject)=>{ if(signal.aborted) return reject(signal.reason); const abort=()=>{ clearTimeout(timer); reject(signal.reason); }; const timer=setTimeout(()=>{ signal.removeEventListener('abort',abort); resolve(); },ms); signal.addEventListener('abort',abort,{once:true}); });
export const sceneDefs={
  button: async (cell,s)=>{ const b=$('save-demo'); try { b.dataset.force='hover'; await sleep(550,s); b.dataset.force='pressed'; await sleep(180,s); delete b.dataset.force; b.click(); await sleep(2000,s); } finally { delete b.dataset.force; clearTimeout(saves.get(b)); delete b.dataset.state; b.innerHTML=`${icon('save')}<span>保存變更</span>`; } },
  icon: async (cell,s)=>{ const b=$('heart-demo'),initial=b.getAttribute('aria-pressed'); try { b.dataset.force='pressed'; await sleep(160,s); delete b.dataset.force; b.click(); await sleep(1200,s); } finally { delete b.dataset.force; b.setAttribute('aria-pressed',initial); $('icon-feedback').textContent='小尺寸，也有手感。'; } },
  checkbox: async (cell,s)=>{ const initial=[$('check-cup').checked,$('check-plate').checked]; try { $('check-plate').click(); await sleep(1000,s); $('check-all').click(); await sleep(1000,s); } finally { [$('check-cup').checked,$('check-plate').checked]=initial; syncChecks(); } },
  radio: async (cell,s)=>{ const initial=cell.querySelector('input:checked'); try { $('radio-satin').click(); await sleep(1100,s); $('radio-raw').click(); await sleep(1000,s); } finally { initial.checked=true; } },
  // NEW demo-only force states. Same material variables as :active; no new input API.
  switch: async (cell,s)=>{ const b=$('switch-demo'),el=b.closest('.cl-switch'),v=b.checked; try { for(const rest of [900,500]) { el.dataset.force='contact'; await sleep(180,s); b.click(); await sleep(120,s); delete el.dataset.force; await sleep(rest,s); } } finally { delete el.dataset.force; b.checked=v; } },
  slider: async (cell,s)=>{ const el=cell.querySelector('.cl-range'),api=get(el),v=api.value; try { el.dataset.force='drag'; for(const n of [45,30,46,75,62]) { const from=api.value,start=performance.now(); while(performance.now()-start<360) { if(s.aborted) throw s.reason; api.value=Math.round(from+(n-from)*Math.min(1,(performance.now()-start)/360)); await sleep(16,s); } api.value=n; } delete el.dataset.force; await sleep(700,s); } finally { delete el.dataset.force; api.value=v; delete api.input.dataset.direction; } },
  field: async (cell,s)=>{ const el=$('field-demo').closest('.cl-field'); try { el.dataset.force='focus'; await sleep(1500,s); } finally { delete el.dataset.force; } },
  select: async (cell,s)=>{ const api=get(cell.querySelector('.cl-select')),v=api.value; try { api.open(); await sleep(700,s); api.highlight(1); await sleep(700,s); api.choose(1); api.close(); await sleep(900,s); } finally { api.close(); api.value=v; $('select-demo').dispatchEvent(new Event('change')); } },
  tabs: async (cell,s)=>{ const api=get(cell.querySelector('.cl-tabs')),v=api.value; try { api.select(1); await sleep(1000,s); api.select(2); await sleep(1000,s); } finally { api.select(v); } },
  progress: async (cell,s)=>{ const api=get($('progress-demo')),v=api.value; try { for(const n of [20,38,61,82,100]) { api.value=n; await sleep(380,s); } await sleep(600,s); } finally { api.value=v; } },
  card: async (cell,s)=>{ const b=$('card-save'),v=b.getAttribute('aria-pressed'); try { b.click(); await sleep(1300,s); } finally { b.setAttribute('aria-pressed',v); } },
  dialog: async (cell,s)=>{ const api=get($('specimen-dialog')); try { api.open({preview:true}); await sleep(2100,s); } finally { if(api.el.hasAttribute('data-contained')) api.close(); } },
};
const systemMotion=matchMedia('(prefers-reduced-motion: reduce)');
const reduced={get matches(){return systemMotion.matches||$('reduced-motion').checked;}};
let playing=!reduced.matches;
const players=[...document.querySelectorAll('[data-scene]')].map((cell,i)=>({cell,visible:false,held:false,ready:performance.now()+i*650,run:null,releaseTimer:null,touch:false}));
let lastStart=-Infinity;
const stop=p=>{ p.run?.abort(new DOMException('Paused','AbortError')); };
const canPlay=()=>playing&&!reduced.matches&&!document.hidden;
function updatePlayback() { $('playback').setAttribute('aria-pressed',String(playing)); $('playback-icon').innerHTML=icon(playing?'pause':'play'); $('playback-label').textContent=playing?'暫停展示':'播放展示'; $('playback').setAttribute('aria-label',playing?'暫停所有自動展示':'恢復自動展示'); $('playback-status').textContent=reduced.matches?'已減少動態 · 可手動操作':playing?'錯落播放中 · 接觸元件即可接管':'展示已暫停 · 所有元件仍可操作'; document.body.toggleAttribute('data-paused',!canPlay()); document.body.toggleAttribute('data-reduced',reduced.matches); }
function hold(p) { clearTimeout(p.releaseTimer); p.held=true; p.cell.dataset.held=''; stop(p); }
function release(p) { clearTimeout(p.releaseTimer); p.releaseTimer=setTimeout(()=>{ if(p.cell.contains(document.activeElement)||p.touch||(matchMedia('(hover:hover)').matches&&p.cell.matches(':hover'))) return; p.held=false; delete p.cell.dataset.held; p.ready=performance.now()+300; },3000); }
const io=new IntersectionObserver(entries=>{ for(const entry of entries) { const p=players.find(p=>p.cell===entry.target); p.visible=entry.isIntersecting; p.cell.toggleAttribute('data-visible',p.visible); if(!p.visible) stop(p); } },{threshold:.3});
for(const p of players) {
  io.observe(p.cell);
  p.cell.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse') hold(p); });
  p.cell.addEventListener('pointerdown',e=>{ p.touch=e.pointerType!=='mouse'; hold(p); });
  p.cell.addEventListener('pointerup',()=>{ p.touch=false; release(p); });
  p.cell.addEventListener('pointercancel',()=>{ p.touch=false; release(p); });
  p.cell.addEventListener('pointerleave',()=>release(p));
  p.cell.addEventListener('focusin',()=>hold(p));
  p.cell.addEventListener('focusout',e=>{ if(!p.cell.contains(e.relatedTarget)) release(p); });
}
function tick() {
  if(!canPlay()) { players.forEach(stop); return; }
  const now=performance.now(); if(now-lastStart<700) return;
  const visible=players.filter(p=>p.visible&&!p.cell.closest('[hidden]')); const limit=Math.max(1,Math.floor(visible.length/3)); if(players.filter(p=>p.run).length>=limit) return;
  const p=visible.filter(p=>!p.run&&!p.held&&now>=p.ready&&!(p.cell.dataset.scene==='progress'&&progressTimer)).sort((a,b)=>a.ready-b.ready)[0]; if(!p) return;
  const ctrl=new AbortController(); p.run=ctrl; lastStart=now; p.cell.dataset.playing='';
  sceneDefs[p.cell.dataset.scene](p.cell,ctrl.signal).catch(e=>{ if(e?.name!=='AbortError') console.error(e); }).finally(()=>{ if(p.run===ctrl) p.run=null; delete p.cell.dataset.playing; p.ready=performance.now()+3500+Math.random()*1800; });
}
$('playback').addEventListener('click',()=>{ if(reduced.matches) { playing=false; toast('系統已啟用減少動態，標本保留手動操作。'); } else playing=!playing; if(!playing) players.forEach(stop); updatePlayback(); });
function motionChanged() { if(reduced.matches) { playing=false; players.forEach(stop); } updatePlayback(); }
systemMotion.addEventListener('change',motionChanged);
$('reduced-motion').addEventListener('change',motionChanged);
document.addEventListener('visibilitychange',()=>{ if(document.hidden) players.forEach(stop); updatePlayback(); });
updatePlayback();
setInterval(tick,150);
