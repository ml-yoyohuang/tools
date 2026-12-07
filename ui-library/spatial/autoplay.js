// Scheduling inherits the reference wall's cancellable, visible-only scene model.
// A trusted interaction hands ownership to the user until they explicitly resume that cell.
import {get,wait} from './components.js';
export function createAutoplay({setProgress}){
 const toggle=document.querySelector('#autoplay'),reduce=matchMedia('(prefers-reduced-motion: reduce)'),motionReview=document.querySelector('#reduce-motion');
 let manualReduced=false;const isReduced=()=>reduce.matches||manualReduced;
 let enabled=!reduce.matches,lastStart=-Infinity;const players=[];
 const pause=()=>{for(const p of players)stop(p);};
 const update=()=>{toggle.setAttribute('aria-pressed',String(enabled));toggle.disabled=isReduced();document.querySelector('#play-label').textContent=enabled?'暫停展示':isReduced()?'動態已減少':'恢復展示';document.querySelector('#play-symbol').textContent=enabled?'Ⅱ':'▷';document.querySelector('#play-status').textContent=isReduced()?'已依減少動態偏好停播':enabled?'微互動自動展示中':'自動展示已暫停';document.body.toggleAttribute('data-paused',!enabled);document.body.toggleAttribute('data-reduced',isReduced());};
 const scenes={
  async button(c,s){const b=c.querySelector('[data-save]'),api=get(b);api.reset();b.dataset.force='hover';await wait(700,s);b.dataset.force='pressed';await wait(160,s);delete b.dataset.force;await api.run(s);},
  async icon(c,s){const b=c.querySelector('[data-toggle]'),initial=b.getAttribute('aria-pressed');await wait(500,s);b.click();await wait(1600,s);b.setAttribute('aria-pressed',initial);c.querySelector('[data-icon-feedback]').textContent='提示沿連線依附操作來源。';},
  async checkbox(c,s){const kids=[...c.querySelectorAll('input[name=wall-equipment]')],initial=kids.map(k=>k.checked),parent=get(c.querySelector('.sp-choice'));for(const k of kids){await wait(700,s);k.click();}await wait(1000,s);kids.forEach((k,i)=>k.checked=initial[i]);parent.syncParent();},
  async radio(c,s){const inputs=[...c.querySelectorAll('input')],initial=inputs.findIndex(x=>x.checked);for(const i of [1,2,initial]){await wait(900,s);inputs[i].click();}},
  async switch(c,s){const input=c.querySelector('input'),initial=input.checked;input.click();await wait(1500,s);if(input.checked!==initial)input.click();await wait(700,s);},
  async slider(c,s){const api=get(c.querySelector('.sp-slider')),initial=api.value;for(const v of [58,70,82,70,58,initial]){api.value=v;await wait(340,s);}await wait(600,s);},
  async field(c,s){const el=c.querySelector('.sp-field');el.dataset.force='focus';await wait(1700,s);delete el.dataset.force;await wait(700,s);},
  async select(c,s){const api=get(c.querySelector('.sp-select'));api.open();await wait(900,s);api.activate(1);await wait(700,s);api.close();await wait(400,s);},
  async tabs(c,s){const api=get(c.querySelector('.sp-tabs')),initial=api.index;for(const i of [1,2,initial]){await wait(1000,s);api.select(i);}},
  async progress(c,s){for(const v of [12,34,64,82,100]){setProgress(v);await wait(650,s);}await wait(1000,s);setProgress(64);},
  async card(c,s){const b=c.querySelector('[data-toggle]'),initial=b.getAttribute('aria-pressed');await wait(700,s);b.click();await wait(1600,s);b.setAttribute('aria-pressed',initial);},
  async dialog(c,s){const api=get(c.querySelector('.sp-dialog'));api.open({focus:false,source:c.querySelector('[data-contained-open]')});await wait(2300,s);api.close('demo',{focus:false});await wait(400,s);}
 };
 function stop(p){if(!p.ctrl)return;p.ctrl.abort(new DOMException('Paused','AbortError'));p.ctrl=null;delete p.el.dataset.playing;for(const el of p.el.querySelectorAll('[data-force]'))delete el.dataset.force;
   if(p.el.dataset.scene==='select')get(p.el.querySelector('.sp-select')).close({immediate:true});
   if(p.el.dataset.scene==='button')get(p.el.querySelector('[data-save]')).stop();
 }
 function play(p){const ctrl=new AbortController();p.ctrl=ctrl;p.el.dataset.playing='';scenes[p.el.dataset.scene](p.el,ctrl.signal).catch(e=>{if(e?.name!=='AbortError')console.error(e);}).finally(()=>{if(p.ctrl===ctrl){p.ctrl=null;delete p.el.dataset.playing;p.ready=performance.now()+4500+players.indexOf(p)*130;}for(const el of p.el.querySelectorAll('[data-force]'))delete el.dataset.force;});}
 for(const [i,el]of [...document.querySelectorAll('[data-scene]')].entries()){
   const p={el,visible:false,hover:false,manual:false,ctrl:null,ready:performance.now()+1000+i*900};players.push(p);
   const manual=e=>{if(!e.isTrusted||e.target.closest('.scene-resume'))return;p.manual=true;stop(p);el.querySelector('.scene-indicator').hidden=true;el.querySelector('.scene-resume').hidden=false;};
   el.addEventListener('pointerdown',manual,{capture:true});el.addEventListener('keydown',manual,{capture:true});
   el.addEventListener('pointerenter',()=>{p.hover=true;stop(p);});el.addEventListener('pointerleave',()=>{p.hover=false;p.ready=performance.now()+3500;});
   el.addEventListener('focusin',()=>stop(p));el.addEventListener('focusout',()=>p.ready=performance.now()+3500);
   el.querySelector('.scene-resume').addEventListener('click',()=>{p.manual=false;el.querySelector('.scene-resume').hidden=true;el.querySelector('.scene-indicator').hidden=false;p.ready=performance.now()+2500;el.querySelector('.scene-resume').blur();});
 }
 const io=new IntersectionObserver(entries=>{for(const e of entries){const p=players.find(p=>p.el===e.target);p.visible=e.isIntersecting;if(!p.visible)stop(p);}},{threshold:.45});players.forEach(p=>io.observe(p.el));
 const tick=()=>{if(!enabled||isReduced()||document.hidden||document.querySelector('dialog[open]'))return;const now=performance.now(),visible=players.filter(p=>p.visible),running=players.filter(p=>p.ctrl);if(now-lastStart<900||running.length>=Math.max(1,Math.min(2,Math.floor(visible.length/3))))return;
   const next=visible.filter(p=>!p.ctrl&&!p.manual&&!p.hover&&!p.el.contains(document.activeElement)&&now>=p.ready).sort((a,b)=>a.ready-b.ready)[0];if(next){lastStart=now;play(next);}};
 const timer=setInterval(tick,180);
 toggle.addEventListener('click',()=>{enabled=!enabled;if(isReduced())enabled=false;if(!enabled)pause();update();});
 motionReview.checked=reduce.matches;motionReview.disabled=reduce.matches;
 motionReview.addEventListener('change',()=>{manualReduced=motionReview.checked;enabled=!isReduced();pause();update();});
 reduce.addEventListener('change',()=>{motionReview.checked=reduce.matches||manualReduced;motionReview.disabled=reduce.matches;enabled=!isReduced();pause();update();});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
 document.querySelector('#full-dialog').addEventListener('sp-open',pause);
 window.addEventListener('pagehide',()=>{pause();clearInterval(timer);io.disconnect();});update();
}
