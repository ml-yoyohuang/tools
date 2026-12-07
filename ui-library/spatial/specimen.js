import {upgrade,get,wait} from './components.js';
import {icon,button,iconButton,checkbox,radio,switchControl,field,slider,select,tabs,progress,dialogPanel,workSource} from './markup.js';
import {createAutoplay} from './autoplay.js';

const cell=(scene,title,en,relation,content,note)=>`<article class="specimen" data-scene="${scene}"><header class="specimen-head"><h3>${title}<span>${en}</span></h3></header><div class="specimen-content">${content}</div><footer class="specimen-foot"><span class="scene-indicator">自動展示</span><button type="button" class="scene-resume" hidden>恢復這組展示</button></footer></article>`;

document.querySelector('#relations').innerHTML=`<div class="sp-shared-plane"><div class="sp-shared-nav">${tabs('shared-tabs',[
  ['工作空間','<h2>午後工作室</h2><p>2–6 人 · 自然採光</p><small>週一至週五，09:00–18:00</small>'],
  ['空間設備','<h2>讓工具就位</h2><p>投影、網路與共用桌面。</p><small>選取的部件接入同一個平面。</small>'],
  ['使用須知','<h2>留一點安靜</h2><p>適合專注工作與小型討論。</p><small>離開時請將設備回到原位。</small>']
])}</div><div class="sp-shared-controls">${select('場地配置','shared-room',[['light','採光工作室'],['quiet','安靜閱覽室'],['meet','協作討論室']])}${switchControl('照明已接入',{checked:true})}</div><div class="sp-shared-action"><p class="small-note">目前配置</p>${workSource('午後工作室','開啟設定工作層',{attrs:'data-workbench-open'})}<p class="sp-shared-feedback" role="status">設定與來源共用接合面。</p></div></div>`;

document.querySelector('#wall').innerHTML=[
  cell('button','按鈕','Button','接觸 / 壓入',`<div class="button-showcase"><div><p class="button-label">主操作 · 有厚度的接觸面</p>${button('儲存變更',{variant:'primary',symbol:'plus',attrs:'data-save'})}</div><div class="button-row">${button('預覽',{attrs:'data-preview'})}${button('無法操作',{attrs:'disabled'})}</div></div>`,'按下時，表面回到槽內。'),
  cell('icon','圖示按鈕','Icon button','嵌合 / 依附',`<div class="icon-row"><div class="icon-column">${iconButton('收藏空間','bookmark',{toggle:true})}<span>可切換</span></div><div class="icon-column">${iconButton('複製名稱','copy',{attrs:'data-copy'})}<span>即時回饋</span></div><div class="icon-column">${iconButton('開啟配置','settings',{attrs:'data-config'})}<span>附著提示</span></div></div><p class="small-note" data-icon-feedback aria-live="polite">提示沿連線依附操作來源。</p>`,'小部件，共用相同接觸法則。'),
  cell('checkbox','核取方塊','Checkbox','嵌入 / 接合',`<fieldset class="choice-group"><legend>展示設備</legend>${checkbox('全部設備',{controls:'wall-equipment'})}<div class="checkbox-nested">${checkbox('自然採光',{name:'wall-equipment',checked:true})}${checkbox('錄音設備',{name:'wall-equipment'})}</div>${checkbox('尚未開放',{disabled:true})}</fieldset>`,'部分選取是一根尚未接滿的橫樑。'),
  cell('radio','單選按鈕','Radio','定位 / 同心',`<fieldset class="choice-group"><legend>空間配置</legend>${radio('開放工作','wall-layout','open',{checked:true,desc:'共享同一個基礎平面'})}${radio('獨立專注','wall-layout','focus',{desc:'保留自己的工作範圍'})}${radio('協作討論','wall-layout','team',{desc:'讓部件圍繞共同焦點'})}</fieldset>`,'接環定位，一次只有一個中心。'),
  cell('switch','開關','Switch','滑移 / 揭露',`<div class="switch-row">${switchControl('空間照明',{checked:true})}<span data-switch-state>ON</span></div><div class="switch-row">${switchControl('靜音模式')}<span data-switch-state>OFF</span></div><div class="switch-row">${switchControl('遠端控制',{disabled:true})}<span>LOCKED</span></div>`,'同一個滑閂，在兩個位置之間移動。'),
  cell('slider','滑桿','Slider','軌道 / 依附',`${slider('環境亮度','wall-brightness',{value:48})}<p class="small-note">數值跟隨把手，始終保持連線。</p>`,'拖曳或使用方向鍵微調。'),
  cell('field','文字輸入','Text field','槽內 / 聚焦',`${field('空間名稱','wall-name',{value:'午後工作室',help:'文字進入槽內，焦點接上側壁。'})}${field('聯絡信箱','wall-email',{value:'hello@',type:'email',help:'我們會寄送預約確認。',error:'請輸入完整的電子郵件地址'})}`,'焦點與錯誤都有自己的邊界。'),
  cell('select','下拉選單','Select','延伸 / 回接',`${select('選擇工作空間','wall-room',[['light','採光工作室'],['quiet','安靜閱覽室'],['meet','協作討論室'],['closed','錄音間 · 尚未開放',true]])}<p class="small-note">從觸發部件延伸，選取後回接。<br>支援方向鍵、Enter 與 Escape。</p>`,'展開方向依可用空間調整。'),
  cell('tabs','頁籤','Tabs','延續 / 共享',tabs('wall-tabs',[
    ['概覽','<p>午後工作室</p><small>2–6 人 · 自然採光</small>'],
    ['設備','<p>桌面、投影與網路。</p><small>所有工具，接入同一個工作面。</small>'],
    ['使用須知','<p>保留安靜。</p><small>使用上下方向鍵切換頁籤。</small>']
  ]),'選取不是標記，是邊界的接合。'),
  cell('progress','進度與等待','Progress','填充 / 推進',`<div class="progress-stack">${progress('空間準備中','wall-progress',64)}<div class="sp-loading"><span class="sp-loading-bars" aria-hidden="true"><i></i><i></i><i></i></span><span>正在同步配置</span></div>${button('重新播放進度',{variant:'quiet',attrs:'data-progress-replay'})}</div>`,'橫樑前進，接點標示當前位置。'),
  cell('card','資訊容器','Card','層板 / 附件',`<article class="sp-card"><div class="sp-card-attachment">${iconButton('收藏工作室','bookmark',{toggle:true})}</div><header class="sp-card-header"><h3>午後工作室</h3></header><div class="sp-card-body"><p class="card-meta">自然採光 · 適合專注工作</p><div class="sp-card-metric">2–6 <small>人 / 獨立工作區</small></div></div><footer class="sp-card-foot"><span>今天仍有可用時段</span><span class="sp-tag">可預約</span></footer></article>`,'附件在邊界，內容留在基面。'),
  cell('dialog','對話框','Dialog','離面 / 工作區',`<div class="sp-dialog-stage"><div class="stage-base">${workSource('午後工作室','開啟工作層',{attrs:'data-contained-open'})}<div class="stage-lines" aria-hidden="true"><span></span><span></span></div></div>${dialogPanel('保留這個空間？','<p>目前配置將保留在這個工作空間。</p>',{id:'inline-dialog',contained:true})}</div><div class="dialog-launch">${button('體驗完整對話框',{variant:'quiet',attrs:'data-modal-open'})}</div>`,'關閉後，回到剛才的操作來源。'),
].join('');

document.querySelector('#application-content').innerHTML=`<div class="application-shell"><form class="booking-form" id="booking" novalidate>
  <div class="booking-head"><div><h3>預約一段專注的時間</h3><p>選好空間，其他的交給我們。</p></div><span class="sp-tag">本機互動範例</span></div>
  <div class="form-grid">
    ${field('稱呼','booking-name',{required:true,help:'預約時如何稱呼你？',name:'guest'})}
    ${field('電子郵件','booking-email',{type:'email',required:true,help:'用於寄送預約資訊。',name:'email'})}
    <div class="form-full">${select('工作空間','booking-room',[['light','採光工作室'],['quiet','安靜閱覽室'],['meet','協作討論室']])}</div>
    <div class="form-full">${slider('使用時間','booking-hours',{min:1,max:8,value:3,unit:' 小時',name:'hours'})}</div>
    <fieldset class="choice-group form-full"><legend>使用方式</legend><span class="sp-field-label" aria-hidden="true">使用方式</span><div class="button-row">${radio('個人專注','purpose','solo',{checked:true})}${radio('團隊協作','purpose','team')}</div></fieldset>
  </div>
  <div class="booking-options">${switchControl('到場前開啟照明',{checked:true,name:'lighting'})}${checkbox('需要投影設備',{name:'projector'})}</div>
  <div class="booking-actions">${button('確認預約',{variant:'primary',symbol:'check',attrs:'id="booking-submit"'})}<span class="booking-result" id="booking-result" role="status">資料只在此頁面示範，不會送出。</span></div>
</form><aside class="booking-summary" aria-label="預約摘要"><div><div class="summary-top"><span>你的工作空間</span>${icon('room')}</div><div class="room-visual" aria-hidden="true"><div class="room-back"></div><div class="room-window"></div><div class="room-floor"></div><div class="room-table"></div></div><div class="summary-room"><h3 id="summary-room">採光工作室</h3><p id="summary-description">朝南的窗，剛好的光線與安靜。</p></div><dl class="summary-details"><div><dt>使用時間</dt><dd id="summary-hours">3 小時</dd></div><div><dt>使用方式</dt><dd id="summary-purpose">個人專注</dd></div><div><dt>照明 / 投影</dt><dd id="summary-equipment">開啟 / 不需要</dd></div></dl></div><div class="summary-cost-wrap"><div class="summary-cost"><span>預估費用</span><strong id="summary-price">NT$ 900</strong></div><p class="summary-caption">依空間與使用時間即時更新。</p></div></aside></div>`;

document.querySelector('.room-visual').remove();
document.querySelector('.summary-top').outerHTML=workSource('採光工作室','查看這份預約配置',{attrs:'data-booking-work'});
document.querySelector('#modal-root').innerHTML=dialogPanel('調整空間配置',`<p>設定儲存在來源工作室，收回後仍會保留。</p>${switchControl('保留目前空間配置',{checked:true})}${switchControl('開啟到場照明',{checked:true})}`,{id:'full-dialog'});
upgrade();

// All manual controls drive real state and announce local feedback.
for(const row of document.querySelectorAll('.switch-row'))row.addEventListener('change',()=>{const label=row.querySelector('[data-switch-state]');if(label)label.textContent=row.querySelector('input').checked?'ON':'OFF';});
const iconCell=document.querySelector('[data-scene=icon]');
iconCell.querySelector('[data-toggle]').addEventListener('click',e=>{iconCell.querySelector('[data-icon-feedback]').textContent=e.currentTarget.getAttribute('aria-pressed')==='true'?'已收藏這個空間。':'已取消收藏。';});
iconCell.querySelector('[data-copy]').addEventListener('click',async e=>{const target=e.currentTarget;try{await navigator.clipboard.writeText('採光工作室');target.querySelector('.sp-button-face').innerHTML=icon('check');iconCell.querySelector('[data-icon-feedback]').textContent='已複製「採光工作室」。';}catch{iconCell.querySelector('[data-icon-feedback]').textContent='此瀏覽器未允許複製；空間名稱：採光工作室。';}});
iconCell.querySelector('[data-config]').addEventListener('click',()=>get(document.querySelector('#full-dialog')).open({source:iconCell.querySelector('[data-config]')}));
document.querySelector('[data-preview]').addEventListener('click',()=>{document.querySelector('#application').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});document.querySelector('#booking-name').focus({preventScroll:true});});
const inline=get(document.querySelector('#inline-dialog'));
document.querySelector('[data-contained-open]').addEventListener('click',e=>inline.open({source:e.currentTarget}));
document.querySelector('#inline-dialog').addEventListener('sp-close',e=>{if(e.detail.value==='confirm')document.querySelector('[data-contained-open] small').textContent='已保留空間';});
document.querySelector('[data-modal-open]').addEventListener('click',()=>{inline.close('handoff',{focus:false,immediate:true});get(document.querySelector('#full-dialog')).open({source:document.querySelector('[data-contained-open]')});});
document.querySelector('[data-workbench-open]').addEventListener('click',e=>get(document.querySelector('#full-dialog')).open({source:e.currentTarget}));
document.querySelector('[data-booking-work]').addEventListener('click',e=>get(document.querySelector('#full-dialog')).open({source:e.currentTarget}));
document.querySelector('#full-dialog').addEventListener('sp-open',()=>{const api=get(document.querySelector('#full-dialog')),lighting=api.source?.matches('[data-booking-work]')?document.querySelector('[name=lighting]'):document.querySelector('.sp-shared-controls input[role=switch]');document.querySelectorAll('#full-dialog input')[1].checked=lighting.checked;});
document.querySelector('#full-dialog').addEventListener('sp-close',e=>{if(e.detail.value!=='confirm')return;const api=get(document.querySelector('#full-dialog')),lighting=api.source?.matches('[data-booking-work]')?document.querySelector('[name=lighting]'):document.querySelector('.sp-shared-controls input[role=switch]');lighting.checked=document.querySelectorAll('#full-dialog input')[1].checked;lighting.dispatchEvent(new Event('input',{bubbles:true}));lighting.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('.sp-shared-feedback').textContent='配置已回接到午後工作室。';});
document.querySelector('#shared-room').addEventListener('change',e=>{const label=e.target.selectedOptions[0].text;document.querySelector('[data-workbench-open] strong').textContent=label;document.querySelector('[data-workbench-open]').dataset.sourceTitle=label;});

export function setProgress(value){const el=document.querySelector('#wall-progress');el.style.setProperty('--value',value);el.setAttribute('aria-valuenow',value);el.querySelector('[data-progress-number]').textContent=`${value}%`;}
let progressCtrl;
document.querySelector('[data-progress-replay]').addEventListener('click',async()=>{progressCtrl?.abort();progressCtrl=new AbortController();try{for(const v of [0,24,48,76,100]){setProgress(v);await wait(550,progressCtrl.signal);}}catch(e){if(e?.name!=='AbortError')throw e;}});

const form=document.querySelector('#booking');
const roomData={light:{name:'採光工作室',description:'朝南的窗，剛好的光線與安靜。',price:300},quiet:{name:'安靜閱覽室',description:'遠離交談聲，留給閱讀與思考。',price:200},meet:{name:'協作討論室',description:'一張共同的桌面，讓想法在此接合。',price:500}};
function updateSummary(){const data=new FormData(form),room=roomData[data.get('booking-room')],hours=Number(data.get('hours'));document.querySelector('#summary-room').textContent=room.name;document.querySelector('#summary-description').textContent=room.description;document.querySelector('#summary-hours').textContent=`${hours} 小時`;document.querySelector('#summary-purpose').textContent=data.get('purpose')==='solo'?'個人專注':'團隊協作';document.querySelector('#summary-equipment').textContent=`${data.has('lighting')?'開啟':'關閉'} / ${data.has('projector')?'需要':'不需要'}`;document.querySelector('#summary-price').textContent=`NT$ ${(hours*room.price).toLocaleString('en-US')}`;}
let confirmed=false;
form.addEventListener('input',()=>{updateSummary();if(confirmed){confirmed=false;document.querySelector('#booking-result').textContent='設定已變更，可重新確認。';document.querySelector('#booking-submit .sp-button-face').innerHTML=`${icon('check')}確認預約`;}});
form.addEventListener('change',()=>{updateSummary();document.querySelector('[data-booking-work] strong').textContent=document.querySelector('#summary-room').textContent;});
document.querySelector('#booking-submit').type='submit';
form.addEventListener('submit',e=>{e.preventDefault();let first;for(const el of form.querySelectorAll('.sp-field'))if(!get(el).validate())first||=el.querySelector('input');if(first){first.focus();document.querySelector('#booking-result').textContent='請完成稱呼與電子郵件。';return;}confirmed=true;document.querySelector('#booking-submit .sp-button-face').innerHTML=`${icon('check')}已確認`;document.querySelector('#booking-result').textContent=`${form.elements.guest.value}，已在本頁保留 ${document.querySelector('#summary-room').textContent}，${form.elements.hours.value} 小時。`;});
document.querySelector('#monochrome').addEventListener('change',e=>document.body.toggleAttribute('data-monochrome',e.target.checked));
createAutoplay({setProgress});
