// Independent implementations following Inkdot's upgrade(root) / get(el) convention.
// Checkbox parent synchronization and APG keyboard patterns derive from the reference logic.
const instances = new WeakMap();
let uid = 0;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const emit = (el, type, detail) => el.dispatchEvent(new CustomEvent(`sp-${type}`, { bubbles:true, detail }));
export const get = el => instances.get(el);
export const wait = (ms, signal) => new Promise((resolve,reject) => {
  if (signal?.aborted) return reject(signal.reason);
  const done = () => { signal?.removeEventListener('abort',abort); resolve(); };
  const timer=setTimeout(done,ms);
  const abort=()=>{clearTimeout(timer);reject(signal.reason);};
  signal?.addEventListener('abort',abort,{once:true});
});
export const icon = name => `<svg class="sp-icon" viewBox="0 0 24 24" aria-hidden="true">${({
  plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="m5 12 4 4L19 6"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>',bookmark:'<path d="M6 4h12v16l-6-4-6 4z"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="1"/><path d="M15 8V4H4v11h4"/>',
  more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  settings:'<path d="M4 7h16M4 17h16"/><rect x="7" y="4" width="4" height="6" rx="1" fill="var(--sp-base)"/><rect x="14" y="14" width="4" height="6" rx="1" fill="var(--sp-base)"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M5 16v4h14v-4"/>',
  warning:'<path d="m12 3 10 18H2zM12 9v5m0 3h.01"/>',room:'<path d="M4 20V4h16v16M2 20h20M8 8h3v4H8zm7 6v6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
})[name] || ''}</svg>`;

class Button {
  constructor(el){this.el=el;this.initial=el.innerHTML;this.ctrl=null;el.addEventListener('click',()=>{if(this.ctrl?.signal.aborted)this.reset();this.run();});}
  setState(state){
    this.el.dataset.state=state;
    this.el.setAttribute('aria-busy',String(state==='loading'));
    const label={loading:'儲存中',success:'已儲存',idle:'儲存變更'}[state];
    this.el.querySelector('.sp-button-face').innerHTML=state==='loading'?`<span class="sp-loading-bars" aria-hidden="true"><i></i><i></i><i></i></span>${label}`:`${icon(state==='success'?'check':'plus')}${label}`;
    emit(this.el,'statechange',{state});
  }
  async run(signal){
    if(this.el.getAttribute('aria-busy')==='true')return;
    this.ctrl?.abort();this.ctrl=new AbortController();
    const own=this.ctrl;const abort=()=>own.abort(signal.reason);signal?.addEventListener('abort',abort,{once:true});
    try{this.setState('loading');await wait(1000,own.signal);this.setState('success');await wait(1700,own.signal);this.reset();}
    catch(e){if(e?.name!=='AbortError')throw e;}
    finally{signal?.removeEventListener('abort',abort);}
  }
  reset(){this.el.innerHTML=this.initial;this.el.dataset.state='idle';this.el.setAttribute('aria-busy','false');}
  stop(){this.ctrl?.abort();}
}

class Checkbox {
  constructor(el){
    this.el=el;this.input=el.querySelector('input');
    if(this.input.hasAttribute('data-indeterminate'))this.input.indeterminate=true;
    if(this.input.dataset.controls){
      const scope=el.closest('fieldset,form,[data-sp-scope]')||document;
      this.children=()=>[...scope.querySelectorAll(`input[name="${CSS.escape(this.input.dataset.controls)}"]`)];
      this.input.addEventListener('change',()=>{for(const kid of this.children())if(!kid.disabled)kid.checked=this.input.checked;this.emit();});
      scope.addEventListener('change',e=>{if(this.children().includes(e.target))this.syncParent();});this.syncParent();
    }else this.input.addEventListener('change',()=>this.emit());
  }
  emit(){emit(this.el,'change',{checked:this.input.checked,indeterminate:this.input.indeterminate});}
  syncParent(){const kids=this.children().filter(k=>!k.disabled),on=kids.filter(k=>k.checked).length;this.input.checked=on>0&&on===kids.length;this.input.indeterminate=on>0&&on<kids.length;this.emit();}
}

class Slider {
  constructor(el){this.el=el;this.input=el.querySelector('input');this.output=el.querySelector('output');this.sync();new ResizeObserver(()=>this.placeReading()).observe(el);this.input.addEventListener('input',()=>{this.sync();emit(el,'change',{value:this.value});});el.closest('form')?.addEventListener('reset',()=>queueMicrotask(()=>this.sync()));}
  get value(){return Number(this.input.value);}
  set value(v){this.input.value=v;this.sync();this.input.dispatchEvent(new Event('input',{bubbles:true}));}
  sync(){const {min,max,value}=this.input;this.el.style.setProperty('--value',(value-min)/(max-min)*100);this.output.value=`${value}${this.el.dataset.unit||''}`;this.input.setAttribute('aria-valuetext',this.output.value);this.placeReading();}
  placeReading(){const rail=this.el.querySelector('.sp-slider-rail'),width=rail.clientWidth,ratio=(this.value-this.input.min)/(this.input.max-this.input.min),half=this.output.offsetWidth/2;const x=ratio*width,clamped=Math.max(half-14,Math.min(x,width+14-half));this.output.style.setProperty('--read-shift',`${clamped-x}px`);this.output.style.setProperty('--read-tether',`${x-clamped}px`);}
}

class Field {
  constructor(el){this.el=el;this.input=el.querySelector('input');this.help=el.querySelector('.sp-field-help');this.defaultHelp=el.dataset.help??this.help?.textContent??'';this.input.addEventListener('input',()=>{if(this.input.getAttribute('aria-invalid')==='true')this.validate();});this.input.addEventListener('blur',()=>{if(this.input.value)this.validate();});}
  setError(text){this.input.setAttribute('aria-invalid','true');this.help.innerHTML=`${icon('warning')}<span></span>`;this.help.querySelector('span').textContent=text;this.help.setAttribute('data-error','');}
  clearError(){this.input.removeAttribute('aria-invalid');this.help.textContent=this.defaultHelp;this.help.removeAttribute('data-error');}
  validate(){if(!this.input.validity.valid){this.setError(this.input.validity.valueMissing?'請填寫此欄位':'請輸入完整的電子郵件地址');return false;}this.clearError();return true;}
}

// Native select remains the form value. Enhanced control is a select-only combobox.
class Select {
  constructor(el){
    this.el=el;this.native=el.querySelector('select');this.label=el.querySelector('label');this.active=-1;this.typed='';this.closeTimer=0;
    const id=`sp-select-${++uid}`;this.trigger=document.createElement('button');this.trigger.type='button';this.trigger.className='sp-select-trigger';this.trigger.id=`${id}-trigger`;
    this.trigger.setAttribute('role','combobox');this.trigger.setAttribute('aria-haspopup','listbox');this.trigger.setAttribute('aria-expanded','false');this.trigger.setAttribute('aria-controls',`${id}-list`);
    this.label.htmlFor=this.trigger.id;this.label.id||=`${id}-label`;this.trigger.setAttribute('aria-labelledby',this.label.id);
    this.trigger.innerHTML=`<span class="sp-select-dock" aria-hidden="true"><i></i></span><span class="sp-select-value"></span><span class="sp-select-latch" aria-hidden="true">${icon('chevron')}</span>`;
    this.pop=document.createElement('div');this.pop.className='sp-select-popover';this.pop.setAttribute('popover','manual');
    this.list=document.createElement('ul');this.list.className='sp-select-list';this.list.id=`${id}-list`;this.list.setAttribute('role','listbox');this.list.setAttribute('aria-labelledby',this.label.id);this.pop.append(this.list);
    this.options=[...this.native.options].map((o,i)=>{const li=document.createElement('li');li.className='sp-select-option';li.id=`${id}-option-${i}`;li.textContent=o.text;li.setAttribute('role','option');li.setAttribute('aria-disabled',String(o.disabled));this.list.append(li);return li;});
    el.append(this.trigger,this.pop);el.dataset.enhanced='';this.sync();
    this.trigger.addEventListener('click',()=>this.isOpen?this.close():this.open());this.trigger.addEventListener('keydown',e=>this.key(e));
    this.list.addEventListener('pointermove',e=>{const i=this.options.indexOf(e.target.closest('li'));if(i>=0)this.activate(i);});
    this.list.addEventListener('pointerdown',e=>e.preventDefault());
    this.list.addEventListener('click',e=>{const i=this.options.indexOf(e.target.closest('li'));if(this.enabled(i)){this.select(i);this.close();}});
    this.outside=e=>{if(!el.contains(e.target))this.close();};
    this.reflow=()=>{const r=this.trigger.getBoundingClientRect(),header=document.querySelector('.wall-header')?.getBoundingClientRect().bottom||0;if(r.bottom<header||r.top>innerHeight)this.close({immediate:true});else this.place();};
    this.trigger.addEventListener('blur',()=>setTimeout(()=>{if(!el.contains(document.activeElement))this.close();},0));
    this.native.addEventListener('change',()=>this.sync());this.native.form?.addEventListener('reset',()=>queueMicrotask(()=>this.sync()));
  }
  get value(){return this.native.value;}
  set value(v){this.native.value=v;this.sync();}
  get isOpen(){return this.el.hasAttribute('data-open');}
  enabled(i){return i>=0&&i<this.options.length&&!this.native.options[i].disabled;}
  sync(){this.trigger.querySelector('.sp-select-value').textContent=this.native.selectedOptions[0]?.text||'';this.trigger.disabled=this.native.disabled;this.options.forEach((o,i)=>o.setAttribute('aria-selected',String(i===this.native.selectedIndex)));}
  activate(i){if(!this.enabled(i))return;this.active=i;this.options.forEach((o,k)=>o.toggleAttribute('data-active',k===i));this.trigger.setAttribute('aria-activedescendant',this.options[i].id);}
  select(i){if(!this.enabled(i))return;this.native.selectedIndex=i;this.sync();this.native.dispatchEvent(new Event('input',{bubbles:true}));this.native.dispatchEvent(new Event('change',{bubbles:true}));emit(this.el,'change',{value:this.value});}
  place(){
    const r=this.trigger.getBoundingClientRect(),header=document.querySelector('.wall-header')?.getBoundingClientRect().bottom||0,below=innerHeight-r.bottom-12,above=r.top-header-12,natural=this.options.length*48+12;
    const up=below<Math.min(natural,200)&&above>below,available=Math.max(44,up?above:below),socket=24;
    this.pop.style.setProperty('--pop-width',`${Math.min(r.width-socket,innerWidth-36)}px`);this.pop.style.setProperty('--pop-height',`${available}px`);
    this.pop.dataset.side=up?'above':'below';this.el.dataset.side=this.pop.dataset.side;this.pop.style.left=`${r.left+socket}px`;
    this.pop.style.top=up?'auto':`${r.bottom-1}px`;this.pop.style.bottom=up?`${innerHeight-r.top-1}px`:'auto';
  }
  open(){
    if(this.trigger.disabled)return;clearTimeout(this.closeTimer);this.el.dataset.open='';this.trigger.setAttribute('aria-expanded','true');
    if(!this.pop.matches(':popover-open'))this.pop.showPopover();this.place();this.activate(this.native.selectedIndex);
    requestAnimationFrame(()=>{if(this.isOpen)this.pop.dataset.visible='';});
    document.addEventListener('pointerdown',this.outside);window.addEventListener('resize',this.reflow);window.addEventListener('scroll',this.reflow,true);emit(this.el,'open',{});
  }
  close({immediate=false}={}){
    delete this.el.dataset.open;delete this.pop.dataset.visible;this.trigger.setAttribute('aria-expanded','false');this.trigger.removeAttribute('aria-activedescendant');
    clearTimeout(this.closeTimer);const hide=()=>{if(this.pop.matches(':popover-open'))this.pop.hidePopover();};
    if(immediate||reduced.matches||document.body.hasAttribute('data-reduced'))hide();else this.closeTimer=setTimeout(hide,340);
    document.removeEventListener('pointerdown',this.outside);window.removeEventListener('resize',this.reflow);window.removeEventListener('scroll',this.reflow,true);
  }
  key(e){
    if(e.key==='Tab'){this.close();return;}
    if(e.key==='Escape'){if(this.isOpen){e.preventDefault();e.stopPropagation();this.close();}return;}
    if(['Enter',' '].includes(e.key)){e.preventDefault();if(this.isOpen){this.select(this.active);this.close();}else this.open();return;}
    if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
      e.preventDefault();if(!this.isOpen)this.open();let i=e.key==='Home'?0:e.key==='End'?this.options.length-1:this.active+(e.key==='ArrowDown'?1:-1);const d=['ArrowUp','End'].includes(e.key)?-1:1;
      while(i>=0&&i<this.options.length&&!this.enabled(i))i+=d;if(this.enabled(i)){this.activate(i);this.options[i].scrollIntoView({block:'nearest'});}return;
    }
    if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){clearTimeout(this.typeTimer);this.typed+=e.key.toLocaleLowerCase();const i=[...this.native.options].findIndex((o,i)=>this.enabled(i)&&o.text.toLocaleLowerCase().startsWith(this.typed));if(i>=0){if(this.isOpen)this.activate(i);else this.select(i);}this.typeTimer=setTimeout(()=>this.typed='',700);}
  }
}

class Tabs {
  constructor(el){this.el=el;this.list=el.querySelector('[role=tablist]');this.tabs=[...this.list.querySelectorAll('[role=tab]')];this.list.addEventListener('click',e=>{const i=this.tabs.indexOf(e.target.closest('[role=tab]'));if(i>=0)this.select(i);});
    this.list.addEventListener('keydown',e=>{let i=this.tabs.indexOf(document.activeElement);if(i<0)return;const rtl=getComputedStyle(this.list).direction==='rtl';if(e.key==='Home')i=0;else if(e.key==='End')i=this.tabs.length-1;else if(e.key==='ArrowDown'||e.key==='ArrowRight')i=(i+(rtl&&e.key==='ArrowRight'?-1:1)+this.tabs.length)%this.tabs.length;else if(e.key==='ArrowUp'||e.key==='ArrowLeft')i=(i+(rtl&&e.key==='ArrowLeft'?1:-1)+this.tabs.length)%this.tabs.length;else return;e.preventDefault();this.select(i,{focus:true});});
    this.select(Math.max(0,this.tabs.findIndex(t=>t.getAttribute('aria-selected')==='true')));
  }
  get index(){return this.tabs.findIndex(t=>t.getAttribute('aria-selected')==='true');}
  select(index,{focus=false}={}){const selected=this.tabs[index];if(!selected||selected.disabled)return;this.tabs.forEach((t,i)=>{const on=i===index;t.setAttribute('aria-selected',String(on));t.tabIndex=on?0:-1;const p=document.getElementById(t.getAttribute('aria-controls'));if(p)p.hidden=!on;});if(focus)selected.focus();emit(this.el,'change',{index});}
}

class Dialog {
  constructor(el){this.el=el;this.contained=!el.matches('dialog');this.isOpen=false;this.timer=0;this.frame=0;this.reflow=()=>this.place();
    el.addEventListener('cancel',e=>{e.preventDefault();this.close('cancel');});
    el.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&this.contained){e.preventDefault();this.close('cancel');return;}
      if(e.key==='Tab'&&!this.contained&&this.isOpen){
        const items=[...el.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),[href],[tabindex="0"]')].filter(n=>n.getClientRects().length);
        const first=items[0],last=items.at(-1);
        if(!e.shiftKey&&(document.activeElement===last||e.target===last)){e.preventDefault();first?.focus();}
        else if(e.shiftKey&&(document.activeElement===first||e.target===first)){e.preventDefault();last?.focus();}
      }
    });
    el.addEventListener('click',e=>{if(e.target.closest('.sp-dialog-anchor')){if(this.isOpen)this.close('cancel');else this.open({source:this.source});return;}const close=e.target.closest('[data-sp-close]');if(close){this.close(close.dataset.spClose||'cancel');return;}if(e.target===el&&!this.contained)this.close('cancel');});
  }
  place(){
    if(this.contained)return;
    const surface=this.el.querySelector('.sp-dialog-work'),source=this.source?.getBoundingClientRect(),header=document.querySelector('.wall-header')?.getBoundingClientRect().bottom||0;
    const width=Math.min(480,innerWidth-32),sourceWidth=this.source?.matches('.sp-work-source')?Math.min(source.width,innerWidth-32):Math.min(300,width);
    const visible=source&&source.bottom>header&&source.top<innerHeight-24;
    const x=Math.max(16,Math.min(source?.left||16,innerWidth-sourceWidth-16)),y=visible?Math.max(header+12,Math.min(source.top,innerHeight-90)):header+16;
    const anchorHeight=this.el.querySelector('.sp-dialog-anchor').offsetHeight||64,below=innerHeight-y-anchorHeight-20,above=y-header-20;
    const up=below<Math.min(surface.scrollHeight,260)&&above>below;
    const left=Math.max(16,Math.min(x,innerWidth-width-16));
    this.el.dataset.direction=up?'above':'below';this.el.toggleAttribute('data-source-docked',!visible);
    this.el.style.setProperty('--work-x',`${x}px`);this.el.style.setProperty('--work-y',`${y}px`);this.el.style.setProperty('--source-width',`${sourceWidth}px`);this.el.style.setProperty('--work-width',`${width}px`);this.el.style.setProperty('--work-shift',`${left-x}px`);this.el.style.setProperty('--work-available',`${Math.max(140,up?above:below)}px`);
  }
  open({focus=true,source=null}={}){
    clearTimeout(this.timer);clearTimeout(this.settleTimer);cancelAnimationFrame(this.frame);delete this.el.dataset.settled;this.isOpen=true;
    this.source=source||this.source||document.activeElement;
    this.source?.setAttribute('data-attached','');
    if(this.contained){this.el.hidden=false;this.el.parentElement.dataset.dialogOpen='';}
    else {
      const anchor=this.el.querySelector('.sp-dialog-anchor');
      if(this.source?.matches('.sp-work-source'))anchor.innerHTML=this.source.innerHTML;
      else {anchor.innerHTML=`<span class="sp-source-dock" aria-hidden="true">${icon('settings')}</span><span class="sp-source-content"><strong></strong><small>工作層</small></span><span class="sp-source-action" aria-hidden="true">${icon('plus')}</span>`;anchor.querySelector('strong').textContent=this.source?.getAttribute('aria-label')||this.source?.textContent.trim()||'目前工作空間';}
      if(!this.el.open)this.el.showModal();this.place();window.addEventListener('resize',this.reflow);window.addEventListener('scroll',this.reflow,true);
    }
    void this.el.offsetHeight;
    this.frame=requestAnimationFrame(()=>{if(this.isOpen)this.el.dataset.open='';});
    this.settleTimer=setTimeout(()=>{if(this.isOpen)this.el.dataset.settled='';},reduced.matches||document.body.hasAttribute('data-reduced')?0:380);
    if(focus)this.el.querySelector('.sp-dialog-work button')?.focus({preventScroll:true});emit(this.el,'open',{});
  }
  close(value='cancel',{focus=true,immediate=false}={}){clearTimeout(this.timer);clearTimeout(this.settleTimer);cancelAnimationFrame(this.frame);this.isOpen=false;delete this.el.dataset.open;delete this.el.dataset.settled;
    const done=()=>{if(this.isOpen)return;if(this.contained){this.el.hidden=true;delete this.el.parentElement.dataset.dialogOpen;}else if(this.el.open)this.el.close(value);this.source?.removeAttribute('data-attached');window.removeEventListener('resize',this.reflow);window.removeEventListener('scroll',this.reflow,true);if(focus&&this.source?.isConnected){const r=this.source.getBoundingClientRect(),header=document.querySelector('.wall-header')?.getBoundingClientRect().bottom||0;if(r.bottom<header||r.top>innerHeight)this.source.scrollIntoView({block:'center',behavior:'instant'});this.source.focus({preventScroll:true});}emit(this.el,'close',{value});};
    if(immediate||reduced.matches||document.body.hasAttribute('data-reduced'))done();else this.timer=setTimeout(done,340);
  }
}

export function upgrade(root=document){
  const types=[['[data-save]',Button],['.sp-choice[data-kind=checkbox]',Checkbox],['.sp-slider',Slider],['.sp-field',Field],['.sp-select',Select],['.sp-tabs',Tabs],['.sp-dialog',Dialog]];
  for(const [selector,Type]of types)for(const el of root.querySelectorAll(selector))if(!instances.has(el))instances.set(el,new Type(el));
  for(const button of root.querySelectorAll('[data-toggle]:not([data-ready])')){button.dataset.ready='';button.addEventListener('click',()=>{const on=button.getAttribute('aria-pressed')!=='true';button.setAttribute('aria-pressed',String(on));emit(button,'change',{pressed:on});});}
}
