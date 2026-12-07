// Runs in a private iframe after the unchanged before/after component code.
// Force markers are review fixtures; native controls and the real controller remain.
if(document.getElementById('playback').getAttribute('aria-pressed')==='true') document.getElementById('playback').click();
const qaOrder=['button','icon','checkbox','radio','switch','slider','field','select','tabs','progress','card','dialog'];
const qaTiles=new Map(qaOrder.map(k=>[k,document.querySelector(`[data-scene="${k}"]`)]));
const qaBooking=document.getElementById('booking');
let qaController=null;
function qaSend(type,payload={}) { parent.postMessage({source:'clay-review',version:qaVersion,type,...payload},'*'); }
function qaSetup(mode,gray) {
  document.body.toggleAttribute('data-qa-gray',gray);
  if(mode==='layout') return qaSend('ready-view');
  document.body.dataset.qaMode=mode;
  const area=document.createElement('div'); area.id='qa-area'; document.body.append(area);
  if(mode==='booking') area.append(qaBooking);
  else if(mode==='field') {
    area.innerHTML='<div class="qa-state-grid">'+['Default','Focus','Error','Error + Focus'].map((name,i)=>`<section class="qa-state"><h3>${name}</h3>${field('qa-field-'+i,'作品名稱',{value:'日常的一只小杯',hint:i>1?'請使用 2–12 個字元。':'替作品留下一個名字。',invalid:i>1})}</section>`).join('')+'</div>';
    for(const i of [1,3]) document.getElementById('qa-field-'+i).closest('.cl-field').dataset.force='focus';
  } else if(mode==='detail') {
    const group=(suffix)=>`<div class="qa-detail-grid ${suffix?'qa-magnified':''}" ${suffix?'aria-hidden="true" inert':''}><section class="qa-detail"><h3>Checkbox</h3>${checkbox('qa-mixed'+suffix,'部分',{mixed:true})}${!suffix?checkbox('qa-yes','已選',{checked:true})+checkbox('qa-no','未選'):''}</section><section class="qa-detail"><h3>Radio</h3>${radio('qa-radio'+suffix,'已選','qa-radio'+suffix,{checked:true})}${!suffix?radio('qa-radio-off','未選','qa-radio'):''}</section><section class="qa-detail"><h3>Switch</h3>${toggle('qa-toggle'+suffix,'啟用',{checked:true})}${!suffix?toggle('qa-off','關閉'):''}</section></div>`;
    area.innerHTML='<p class="qa-size-caption">原尺寸 · 相同內容與狀態</p>'+group('')+'<p class="qa-size-caption">3× 細節 · 不改動元件本身尺寸</p>'+group('-zoom');
    upgrade(area);
  } else if(mode==='select') {
    area.innerHTML=select('qa-select','挑選一塊泥土',[{value:'white',label:'白陶土'},{value:'red',label:'赤陶土'},{value:'black',label:'黑陶土'}]); upgrade(area); const api=get(area.querySelector('.cl-select')); api.open(); api.highlight(1);
  } else {
    const grid=document.createElement('div'); grid.className='cl-wall'; area.append(grid);
    const keys=mode==='motion'?['button','switch','slider']:qaOrder;
    for(const key of keys) grid.append(qaTiles.get(key));
    // Default snapshot is kept deterministic and identical between the versions.
    document.getElementById('check-all')?.setAttribute('data-qa-mixed','');
  }
  qaSend('ready-view');
}
async function qaReplay() {
  qaController?.abort(); qaController=new AbortController(); const signal=qaController.signal;
  const b=document.getElementById('save-demo'),sw=document.getElementById('switch-demo'),switchEl=sw.closest('.cl-switch'),rangeEl=document.getElementById('range-demo').closest('.cl-range'),rangeApi=get(rangeEl);
  const initial={checked:sw.checked,value:rangeApi.value}; const records=[]; const started=performance.now();
  let switched=false,restored=false,lastSample=-Infinity;
  try {
    while(performance.now()-started<2450&&!signal.aborted) {
      const t=performance.now()-started;
      b.toggleAttribute('data-qa-pressed',t<180); if(t<180) b.dataset.force='pressed'; else delete b.dataset.force;
      if((t>=350&&t<650)||(t>=1850&&t<2150)) switchEl.dataset.force='contact'; else delete switchEl.dataset.force;
      if(t>=530&&!switched) { sw.click(); switched=true; }
      if(t>=2030&&!restored) { sw.click(); restored=true; }
      if(t>=900&&t<1620) {
        rangeEl.dataset.force='drag'; const right=t>=1260; const from=right?30:62,to=right?78:30,start=right?1260:900;
        rangeApi.value=Math.round(from+(to-from)*Math.min(1,(t-start)/360)); rangeApi.input.dataset.direction=right?'right':'left';
      } else delete rangeEl.dataset.force;
      if(t-lastSample>=45) {
        const puck=switchEl.querySelector('.cl-switch-puck');
        records.push({t:Math.round(t),button:getComputedStyle(b).transform,puckWidth:parseFloat(getComputedStyle(puck).width),puck:getComputedStyle(puck).transform,switchChecked:sw.checked,slider:rangeApi.value,drag:rangeEl.dataset.force==='drag'}); lastSample=t;
      }
      await new Promise(requestAnimationFrame);
    }
  } finally {
    delete b.dataset.force; delete b.dataset.qaPressed; delete switchEl.dataset.force; delete rangeEl.dataset.force;
    sw.checked=initial.checked; rangeApi.value=initial.value; delete rangeApi.input.dataset.direction;
    await new Promise(r=>setTimeout(r,450));
    records.push({t:Math.round(performance.now()-started),released:true,button:getComputedStyle(b).transform,puckWidth:parseFloat(getComputedStyle(switchEl.querySelector('.cl-switch-puck')).width),remainingForce:document.querySelectorAll('#qa-area [data-force]').length});
    qaSend('record',{records,interrupted:signal.aborted});
  }
}
addEventListener('message',e=>{
  if(e.source!==parent||e.data?.source!=='clay-review-control') return;
  const d=e.data;
  if(d.command==='setup') qaSetup(d.mode,d.gray);
  if(d.command==='gray') document.body.toggleAttribute('data-qa-gray',d.gray);
  if(d.command==='replay') qaReplay();
  if(d.command==='interrupt') qaController?.abort();
});
qaSend('loaded');
