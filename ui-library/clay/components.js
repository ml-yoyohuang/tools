// Native controls own their state. Controllers add material feedback and ARIA.
export const paths = {
  check: '<path d="m5 12 4 4 10-10"/>', minus:'<path d="M5 12h14"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', heart:'<path d="M20.8 4.9a5.5 5.5 0 0 0-7.8 0L12 6l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 22l8.8-9.3a5.5 5.5 0 0 0 0-7.8Z" transform="translate(1 0) scale(.9)"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  bell:'<path d="M5 16h14l-2-3V9a5 5 0 0 0-10 0v4Zm5 4h4"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>', pause:'<path d="M9 5v14M15 5v14" stroke-width="3"/>', play:'<path d="m8 5 10 7-10 7Z"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>', bookmark:'<path d="M6 4h12v17l-6-4-6 4Z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', save:'<path d="M5 3h12l4 4v14H3V3Zm2 0v7h10V3M7 21v-7h10v7"/>',
};
export function icon(name, cls = '') { return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.check}</svg>`; }
export function button(text, {variant='', icon:ico='', type='button', attrs=''}={}) { return `<button type="${type}" class="cl-button" ${variant ? `data-variant="${variant}"` : ''} ${attrs}>${ico ? icon(ico) : ''}<span>${text}</span></button>`; }
export function iconButton(name, label, {tone='', pressed, disabled=false, attrs=''}={}) { return `<button type="button" class="cl-icon" aria-label="${label}" ${tone ? `data-tone="${tone}"` : ''} ${pressed !== undefined ? `aria-pressed="${pressed}"` : ''} ${disabled ? 'disabled' : ''} ${attrs}>${icon(name)}</button>`; }
export function checkbox(id, text, {checked=false, disabled=false, mixed=false, name='', value='on', attrs=''}={}) { return `<label class="cl-choice" for="${id}"><input type="checkbox" id="${id}" name="${name || id}" value="${value}" ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''} ${mixed ? 'data-indeterminate' : ''} ${attrs}><span class="cl-choice-mark" aria-hidden="true">${icon('check','cl-check')}${icon('minus','cl-minus')}</span><span>${text}</span></label>`; }
export function radio(id,text,name,{checked=false,value=id}={}) { return `<label class="cl-choice cl-radio" for="${id}"><input type="radio" name="${name}" id="${id}" value="${value}" ${checked ? 'checked' : ''}><span class="cl-choice-mark" aria-hidden="true"></span><span>${text}</span></label>`; }
export function toggle(id,text,{checked=false,disabled=false}={}) { return `<label class="cl-switch" for="${id}"><input type="checkbox" role="switch" id="${id}" name="${id}" ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''}><span class="cl-switch-track" aria-hidden="true"><span class="cl-switch-puck"></span></span><span>${text}</span></label>`; }
export function range(id,text,{value=50,min=0,max=100,unit='%',step=1}={}) { return `<div class="cl-range" data-unit="${unit}"><div class="cl-range-head"><label for="${id}">${text}</label><output for="${id}">${value}${unit}</output></div><div class="cl-range-bed"><div class="cl-range-track" aria-hidden="true"><div class="cl-range-fill"></div></div><input id="${id}" name="${id}" type="range" min="${min}" max="${max}" value="${value}" step="${step}"></div><div class="cl-range-ticks" aria-hidden="true"><span>${min}${unit}</span><span>${max}${unit}</span></div></div>`; }
export function field(id,text,{value='',placeholder='',type='text',hint='',required=false,compact=false,invalid=false}={}) { return `<div class="cl-field ${compact ? 'cl-field-compact' : ''}" ${invalid ? 'data-invalid' : ''}><label for="${id}">${text}${required ? '（必填）' : ''}</label><div class="cl-field-well"><input id="${id}" name="${id}" type="${type}" value="${value}" placeholder="${placeholder}" ${required ? 'required' : ''} ${type==='email' ? 'autocomplete="email"' : 'autocomplete="off"'} aria-describedby="${id}-hint" ${invalid ? 'aria-invalid="true"' : ''}></div><p class="cl-field-hint" id="${id}-hint">${hint}</p></div>`; }
export function select(id,text,options,{selected=0}={}) { return `<div class="cl-select"><label id="${id}-label" for="${id}-trigger">${text}</label><select name="${id}" id="${id}" aria-labelledby="${id}-label">${options.map((o,i)=>`<option value="${o.value}" ${i===selected ? 'selected' : ''}>${o.label}</option>`).join('')}</select></div>`; }
export function tabs(id,labels,panels) { return `<div class="cl-tabs" id="${id}"><div class="cl-tablist" role="tablist" aria-label="${id==='booking-tabs' ? '陶藝課程' : '材料類型'}" style="--cl-count:${labels.length}"><span class="cl-tab-indicator" aria-hidden="true"></span>${labels.map((l,i)=>`<button class="cl-tab" type="button" role="tab" id="${id}-tab-${i}" aria-selected="${i===0}" aria-controls="${id}-panel-${i}" tabindex="${i===0 ? 0 : -1}">${l}</button>`).join('')}</div>${panels.map((p,i)=>`<div class="cl-tabpanel" id="${id}-panel-${i}" role="tabpanel" aria-labelledby="${id}-tab-${i}" tabindex="0" ${i ? 'hidden' : ''}><p>${p}</p></div>`).join('')}</div>`; }

const instances = new WeakMap();
function emit(el,detail) { el.dispatchEvent(new CustomEvent('cl-change',{bubbles:true,detail})); }

export class ClayRange {
  constructor(el) { this.el=el; this.input=el.querySelector('input'); this.output=el.querySelector('output'); this.previous=this.value; this.input.addEventListener('input',()=>{ this.input.dataset.direction=this.value>=this.previous ? 'right' : 'left'; this.previous=this.value; this.sync(); emit(el,{value:this.value}); }); this.sync(); }
  get value() { return Number(this.input.value); }
  set value(v) { this.input.value=String(v); this.input.dataset.direction=this.value>=this.previous?'right':'left'; this.previous=this.value; this.sync(); }
  sync() { const {min,max}=this.input; const f=(this.value-Number(min))/(Number(max)-Number(min)||1); this.el.style.setProperty('--cl-position',`${f*100}%`); const text=`${this.value}${this.el.dataset.unit || ''}`; this.output.textContent=text; this.input.setAttribute('aria-valuetext',text); }
}

export class ClaySelect {
  constructor(el) {
    this.el=el; this.native=el.querySelector('select'); this.active=this.native.selectedIndex;
    const id=this.native.id;
    this.trigger=document.createElement('button'); this.trigger.type='button'; this.trigger.id=`${id}-trigger`; this.trigger.className='cl-select-trigger'; this.trigger.setAttribute('role','combobox'); this.trigger.setAttribute('aria-expanded','false'); this.trigger.setAttribute('aria-haspopup','listbox'); this.trigger.setAttribute('aria-controls',`${id}-menu`); this.trigger.setAttribute('aria-labelledby',`${id}-label ${id}-value`); this.trigger.innerHTML=`<span id="${id}-value"></span>${icon('chevron')}`;
    this.menu=document.createElement('div'); this.menu.id=`${id}-menu`; this.menu.className='cl-select-menu'; this.menu.setAttribute('role','listbox'); this.menu.setAttribute('aria-labelledby',`${id}-label`); this.menu.setAttribute('popover','manual'); this.menu.tabIndex=-1;
    this.options=[...this.native.options].map((o,i)=>{ const opt=document.createElement('div'); opt.className='cl-option'; opt.id=`${id}-option-${i}`; opt.setAttribute('role','option'); opt.textContent=o.label; opt.dataset.index=i; this.menu.append(opt); return opt; });
    this.native.hidden=true; el.append(this.trigger,this.menu); this.sync();
    this.trigger.addEventListener('click',()=>this.isOpen ? this.close() : this.open());
    this.trigger.addEventListener('keydown',e=>this.key(e));
    this.trigger.addEventListener('blur',()=>this.close());
    this.menu.addEventListener('pointerdown',e=>e.preventDefault());
    this.menu.addEventListener('pointermove',e=>{ const o=e.target.closest('.cl-option'); if(o) this.highlight(Number(o.dataset.index)); });
    this.menu.addEventListener('click',e=>{ const o=e.target.closest('.cl-option'); if(o) { this.choose(Number(o.dataset.index)); this.close(); this.trigger.focus({preventScroll:true}); } });
    this.native.addEventListener('change',()=>this.sync());
    this.outside=e=>{ if(!el.contains(e.target)) this.close(); };
    this.reflow=()=>this.place();
    this.native.form?.addEventListener('reset',()=>setTimeout(()=>this.sync()));
  }
  get isOpen() { return this.trigger.getAttribute('aria-expanded')==='true'; }
  get value() { return this.native.value; }
  set value(v) { this.native.value=v; this.sync(); }
  sync() { this.trigger.querySelector('span').textContent=this.native.selectedOptions[0]?.label || ''; this.options.forEach((o,i)=>o.setAttribute('aria-selected',String(i===this.native.selectedIndex))); }
  highlight(i) { this.active=Math.max(0,Math.min(this.options.length-1,i)); this.options.forEach((o,k)=>o.toggleAttribute('data-active',k===this.active)); this.trigger.setAttribute('aria-activedescendant',this.options[this.active].id); this.options[this.active].scrollIntoView({block:'nearest'}); }
  choose(i) { this.native.selectedIndex=i; this.sync(); this.native.dispatchEvent(new Event('input',{bubbles:true})); this.native.dispatchEvent(new Event('change',{bubbles:true})); emit(this.el,{value:this.value}); }
  place() { if(!this.isOpen) return; const r=this.trigger.getBoundingClientRect(); const below=innerHeight-r.bottom-14; const above=r.top-14; const top=below<180&&above>below; this.menu.style.setProperty('--cl-available',`${Math.max(44,top?above:below)}px`); this.menu.style.width=`${Math.min(r.width,innerWidth-24)}px`; this.menu.style.left=`${Math.max(12,Math.min(r.left,innerWidth-this.menu.offsetWidth-12))}px`; this.menu.style.top=`${top ? Math.max(12,r.top-this.menu.offsetHeight-7) : r.bottom+7}px`; }
  open() { if(this.isOpen) return; this.menu.showPopover(); this.trigger.setAttribute('aria-expanded','true'); this.place(); this.highlight(this.native.selectedIndex); document.addEventListener('pointerdown',this.outside,true); addEventListener('resize',this.reflow); addEventListener('scroll',this.reflow,true); }
  close() { if(!this.isOpen) return; this.menu.hidePopover(); this.trigger.setAttribute('aria-expanded','false'); this.trigger.removeAttribute('aria-activedescendant'); document.removeEventListener('pointerdown',this.outside,true); removeEventListener('resize',this.reflow); removeEventListener('scroll',this.reflow,true); }
  key(e) {
    const k=e.key;
    if(['ArrowDown','ArrowUp','Home','End','Enter',' ','Escape','Tab'].includes(k)) {
      if(k==='Tab') { this.close(); return; }
      e.preventDefault();
      if(k==='Escape') { this.close(); return; }
      if(!this.isOpen) { this.open(); if(k==='Home') this.highlight(0); if(k==='End') this.highlight(this.options.length-1); return; }
      if(k==='ArrowDown') this.highlight(this.active+1);
      if(k==='ArrowUp') this.highlight(this.active-1);
      if(k==='Home') this.highlight(0);
      if(k==='End') this.highlight(this.options.length-1);
      if(k==='Enter'||k===' ') { this.choose(this.active); this.close(); }
    } else if(k.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey) {
      e.preventDefault(); clearTimeout(this.typeTimer); this.typed=(this.typed||'')+k.toLowerCase(); this.typeTimer=setTimeout(()=>this.typed='',600); if(!this.isOpen) this.open(); const i=this.options.findIndex(o=>o.textContent.toLowerCase().startsWith(this.typed)); if(i>=0) this.highlight(i);
    }
  }
}

export class ClayTabs {
  constructor(el) { this.el=el; this.list=el.querySelector('.cl-tablist'); this.tabs=[...el.querySelectorAll('[role="tab"]')]; this.tabs.forEach((t,i)=>{ t.addEventListener('click',()=>this.select(i)); t.addEventListener('keydown',e=>{ let next=i; if(e.key==='ArrowRight') next=(i+1)%this.tabs.length; else if(e.key==='ArrowLeft') next=(i-1+this.tabs.length)%this.tabs.length; else if(e.key==='Home') next=0; else if(e.key==='End') next=this.tabs.length-1; else return; e.preventDefault(); this.select(next); this.tabs[next].focus(); }); }); }
  get value() { return this.tabs.findIndex(t=>t.getAttribute('aria-selected')==='true'); }
  select(i) { this.list.style.setProperty('--cl-index',i); this.tabs.forEach((t,k)=>{ t.setAttribute('aria-selected',String(i===k)); t.tabIndex=i===k?0:-1; document.getElementById(t.getAttribute('aria-controls')).hidden=i!==k; }); emit(this.el,{value:i}); }
}

export class ClayProgress {
  constructor(el) { this.el=el; this.bar=el.querySelector('[role="progressbar"]'); this.output=el.querySelector('output'); this.value=Number(this.bar.getAttribute('aria-valuenow')); }
  get value() { return this._value; }
  set value(v) { this._value=Math.max(0,Math.min(100,Number(v))); this.bar.style.setProperty('--cl-progress',`${this._value}%`); this.bar.setAttribute('aria-valuenow',this._value); this.output.textContent=`${this._value}%`; }
}

export class ClayDialog {
  constructor(el) {
    this.el=el;
    el.addEventListener('click',e=>{ const close=e.target.closest('[data-close]'); if(close) this.close(close.dataset.close); else if(e.target===el) { const r=el.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) this.close('dismiss'); } });
    el.addEventListener('cancel',e=>{ e.preventDefault(); this.close('cancel'); });
    el.addEventListener('keydown',e=>{
      if(e.key!=='Tab'||!el.matches(':modal')) return;
      const controls=[...el.querySelectorAll('button:not(:disabled),input:not(:disabled),a[href],[tabindex="0"]')].filter(n=>n.getClientRects().length);
      const first=controls[0],last=controls.at(-1);
      if(e.shiftKey&&document.activeElement===first) { e.preventDefault(); last?.focus(); }
      else if(!e.shiftKey&&document.activeElement===last) { e.preventDefault(); first?.focus(); }
    });
  }
  open({preview=false,opener=document.activeElement}={}) { this.el.removeAttribute('data-contained'); if(this.el.open) this.el.close(); this.opener=opener; if(preview) { this.el.dataset.contained=''; this.el.setAttribute('open',''); } else { this.el.showModal(); } }
  close(value='cancel') { const preview=this.el.hasAttribute('data-contained'); if(this.el.open) this.el.close(value); this.el.removeAttribute('data-contained'); if(!preview) this.opener?.focus({preventScroll:true}); this.el.dispatchEvent(new CustomEvent('cl-close',{bubbles:true,detail:{value,preview}})); }
}

export function setError(el,message) { const input=el.querySelector('input'); el.toggleAttribute('data-invalid',!!message); input.setAttribute('aria-invalid',String(!!message)); el.querySelector('.cl-field-hint').textContent=message||el.dataset.defaultHint||''; }
export function upgrade(root=document) {
  for(const [selector,Type] of [['.cl-range',ClayRange],['.cl-select',ClaySelect],['.cl-tabs',ClayTabs],['.cl-progress',ClayProgress],['dialog.cl-dialog',ClayDialog]]) for(const el of root.querySelectorAll(selector)) if(!instances.has(el)) instances.set(el,new Type(el));
  root.querySelectorAll('[data-indeterminate]').forEach(el=>{ el.indeterminate=true; el.removeAttribute('data-indeterminate'); });
  root.querySelectorAll('.cl-field').forEach(el=>{ el.dataset.defaultHint=el.querySelector('.cl-field-hint').textContent; });
}
export const get=el=>instances.get(el);
