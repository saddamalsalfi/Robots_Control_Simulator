'use strict';
// Control authority for the local simulation only. All speeds in metres/s, yaw in radians/s.
(function(g){
const zero=()=>({v:0,w:0,z:0}),clip=(x,l=-1,h=1)=>Math.max(l,Math.min(h,x));
const profiles={
 // precision, cruise, boost, max turn, vertical, acceleration, reverse
 road:[.75,2.15,3.4,2.6,0,13,1.7],
 lab:[.6,1.8,2.25,2.55,1.8,11,1.35],
 air:[2,10,18,2.35,5,35,10],
 sea:[1,4,7,1.9,2,17,4],
 default:[.55,1.25,2.25,1.75,.75,9,.45]
};
const stickAxis=(x,dead=.12)=>Number.isFinite(x)?Math.sign(x)*Math.pow(clip((Math.abs(x)-dead)/(1-dead),0,1),1.3):0;
function readPad(p){
 if(!p||p.mapping!=='standard'||p.connected===false)return null;
 const axes=p.axes,button=i=>!!p.buttons[i]?.pressed;
 return {v:-stickAxis(axes[1]),w:-stickAxis(axes[0]),side:-stickAxis(axes[2]),
         z:-stickAxis(axes[3]),boost:button(7),brake:button(1),toggle:button(9),camera:button(3)};
}
class Drive{
 constructor(){this.active=false;this.latched=false;this.inputs=new Map();this.analog=new Map();this.level=1;this.lastBeat=null;this.clear()}
 clear(reason='idle'){this.inputs.clear();this.analog.clear();this.out=zero();this.side=0;this.reason=reason;this.padReady=false}
 take(){this.active=true;this.latched=false;this.lastBeat=null;this.clear()}
 release(){if(this.latched)return false;this.active=false;this.clear();return true}
 stop(){this.latched=true;this.clear('estop')}
 unlock(){this.latched=false;this.clear()}
 press(source,act){if(this.active&&!this.latched)this.inputs.set(source,act)}
 axes(source,value){if(!this.active||this.latched)return;
  if(value&&(value.v||value.w||value.side||value.z||value.boost))this.analog.set(source,value);
  else this.up(source)}
 moving(){return [...this.inputs.values()].some(a=>a!=='boost')||[...this.analog.values()].some(a=>a.v||a.w||a.side||a.z)}
 up(source){this.inputs.delete(source);this.analog.delete(source);if(!this.moving()){this.out=zero();this.side=0}}
 beat(now){if(this.active&&this.lastBeat!==null&&now-this.lastBeat>1500)this.clear('link');this.lastBeat=now}
 command(dt,s={}){
  if(!this.active||this.latched||s.block){this.clear(this.latched?'estop':s.block||'idle');return this.out}
  const a=new Set(this.inputs.values()),analog=[...this.analog.values()];
  const axis=(p,n,k)=>clip(+a.has(p)-a.has(n)+analog.reduce((v,u)=>v+(u[k]||0),0));
  const boost=a.has('boost')||analog.some(x=>x.boost),level=boost?2:this.level;
  let f=axis('fwd','back','v'),w=axis('left','right','w'),z=s.vertical?axis('rise','sink','z'):0,side=s.vertical?axis('port','starboard','side'):0;
  if(!f&&!w&&!z&&!side){this.out=zero();this.side=0;if(!['link','boundary','obstacle'].includes(this.reason))this.reason='idle';return this.out}
  if(f>0&&(!Number.isFinite(s.front)||s.front<1.35)){this.clear(Number.isFinite(s.front)?'obstacle':'fault');return this.out}
  const profile=profiles[s.profile]||profiles.default,lim=Math.min(s.cap??profile[2],profile[level]);
  const norm=Math.max(1,Math.hypot(f,side)),dtSafe=clip(dt,0,.1);
  // Release is immediate, including when another axis is still held.
  const ramp=(old,goal,rate)=>!goal?0:old*goal<0?0:old+clip(goal-old,-rate*dtSafe,rate*dtSafe);
  const safe=f>0?Math.sqrt(2*profile[5]*.65*Math.max(0,s.front-1.35)):lim;
  const goal=f/norm*(f<0?Math.min(lim,profile[6]):Math.min(lim,safe));
  let v=clip(ramp(this.out.v,goal,profile[5]),-Math.min(lim,profile[6]),Math.min(lim,safe));
  this.side=ramp(this.side,side*lim/norm,profile[5]);
  const scale=Math.max(1,Math.hypot(v,this.side)/(lim||1));v/=scale;this.side/=scale;
  const turn=profile[3]*[.45,.84,1][level],lift=profile[4]*[.35,.8,1][level];
  this.reason='driving';return this.out={v,w:ramp(this.out.w,w*turn,19),z:ramp(this.out.z,z*lift,profile[5])}
 }
}
const labels={open:['تولّي القيادة','Take control'],fold:['طيّ اللوحة مع بقاء القيادة يدوية','Fold deck; keep manual authority'],show:['إظهار لوحة القيادة اليدوية','Show manual drive deck'],title:['لوحة قيادة الروبوت','Remote drive deck'],manual:['قيادة يدوية','Manual control'],idle:['جاهز · بانتظار أمر','Ready · awaiting input'],driving:['تنفيذ أمر المشغّل','Operator command active'],paused:['المحاكاة متوقفة','Simulation paused'],fault:['توقف: قياس أساسي مفقود','Hold: required sensor unavailable'],obstacle:['توقف: عائق أمامي','Hold: obstacle ahead'],boundary:['حدّ مجال الحركة','Travel boundary reached'],impact:['توقف: تماس','Hold: contact'],signal:['توقف: إشارة مرور','Hold: traffic signal'],crossing:['إفساح لعبور','Yielding to crossing'],link:['توقف: انقطاع الإدخال','Hold: input interrupted'],estop:['إيقاف الطوارئ مثبّت','Emergency stop latched'],trip:['مسافة التدخل','Manual trip'],speed:['السرعة','Speed'],heading:['الاتجاه','Heading'],range:['المدى الأمامي','Front range'],height:['الارتفاع','Altitude'],depth:['العمق','Depth'],limit:['حدّ السرعة','Speed limit'],fine:['دقيق','Precision'],normal:['عادي','Normal'],transit:['انتقال','Transit'],fwd:['تقدّم','Forward'],back:['رجوع','Reverse'],left:['يسار','Left'],right:['يمين','Right'],rise:['صعود','Rise'],sink:['نزول','Descend'],brake:['فرملة','Brake'],estopBtn:['إيقاف طوارئ','Emergency stop'],unlock:['فكّ قفل الطوارئ','Reset stop latch'],handover:['تسليم للقيادة الذاتية','Return to autonomy'],help:['اضغط مطوّلًا للقيادة. الأسهم أو WASD للحركة، والمسافة للفرملة.','Hold to drive. Arrows or WASD to move; Space to brake.'],extra:[' E للصعود وQ للنزول.',' E to rise, Q to descend.']};
const label=k=>(labels[k]||[k,k])[document.documentElement.lang==='en'?1:0];
Object.assign(labels,{
 title:['القيادة الحرّة','Free drive'],port:['انزلاق يسار','Strafe left'],starboard:['انزلاق يمين','Strafe right'],boost:['تسريع','Boost'],
 handover:['قيادة ذاتية','Autopilot'],fold:['طي لوحة القيادة','Fold controls'],show:['إظهار لوحة القيادة','Show controls'],
 stick:['اسحب للتقدم والانعطاف','Drag to drive & turn'],help:['W/S حركة · A/D دوران · Shift تسريع · مسافة فرملة · M تبديل','W/S drive · A/D turn · Shift boost · Space brake · M switch'],
 extra:[' · J/L جانبي · E/Q رأسي',' · J/L strafe · E/Q lift'],
 camera:['تبديل الكاميرا','Cycle camera'],compact:['تبديل حجم اللوحة','Toggle compact deck'],pad:['يد ألعاب متصلة','Gamepad connected'],braking:['الفرامل مفعّلة','Brake engaged']
});
const text=(el,value)=>{if(el.textContent!==value)el.textContent=value};
class Deck{
 constructor({launcher,take,hand,halt,info,canTake=()=>true}){
  const d=this.d=new Drive(),p=this.el=document.createElement('section');
  this.info=info;this.halt=halt;this.openButton=launcher;this.brakes=new Set();
  if(launcher.parentElement.classList.contains('strip'))launcher.parentElement.prepend(launcher);
  p.id='pilotDeck';p.tabIndex=-1;p.hidden=true;p.setAttribute('aria-labelledby','pdTitle');
  p.innerHTML='<div class="pd-bar"><b id="pdTitle" data-pd="title"></b><span id="pdState" role="status"></span><small id="pdPad" hidden data-pd="pad"></small><button id="pdCam" data-pd="camera"></button><button id="pdMini">▭</button><button id="pdFold">⌄</button></div>'+
   '<div class="pd-body"><div class="pd-stickbox"><div id="pdStick" dir="ltr"><i></i></div><small data-pd="stick"></small></div>'+
   '<div class="pd-center"><div class="pd-gauges"></div><div class="pd-controls"><select id="pdGain"><option value="0" data-pd="fine"></option><option value="1" data-pd="normal" selected></option><option value="2" data-pd="transit"></option></select><div class="pd-boost"></div><button id="pdStop"></button><button id="pdAuto" data-pd="handover"></button></div><small class="pd-help"></small></div>'+
   '<div class="pd-pad" dir="ltr"></div></div>';
  const restore=this.restore=document.createElement('button');
  restore.id='pdRestore';restore.type='button';restore.hidden=true;restore.setAttribute('aria-controls',p.id);
  const mount=()=>{let root=document.fullscreenElement;if(!root||root===document.documentElement)root=document.body;if(root!==p.parentElement){if(d.active)this.neutral();root.append(p,restore)}};
  mount();document.addEventListener('fullscreenchange',mount);
  const get=s=>p.querySelector(s),focus=()=>p.focus({preventScroll:true});
  this.gauges=get('.pd-gauges');this.stick=get('#pdStick');this.nub=this.stick.firstChild;
  for(const id of ['speed','heading','range','trip','vertical']){
   const el=document.createElement('div');el.dataset.gauge=id;el.innerHTML='<small></small><output dir="ltr"></output>';this.gauges.append(el)
  }
  const allowed=()=>d.active&&!d.latched&&!p.hidden&&!this.brakes.size&&!info().paused&&!document.querySelector('dialog[open]');
  const release=id=>{if(!d.inputs.has(id)&&!d.analog.has(id)&&!this.brakes.has(id))return;
   this.brakes.delete(id);d.up(id);if(!d.moving())halt();this.refresh()};
  const brake=id=>{this.brakes.add(id);this.neutral('braking')};
  const capture=(b,down,up)=>{
   b.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();d.beat(performance.now());focus();b.setPointerCapture(e.pointerId);down(e);this.refresh()};
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=up;b.oncontextmenu=e=>e.preventDefault()
  };
  for(const [k,icon,key] of [['port','⇤','J'],['fwd','▲','W'],['starboard','⇥','L'],['left','↶','A'],['brake','■','␣'],['right','↷','D'],['sink','−','Q'],['back','▼','S'],['rise','+','E'],['boost','»','Shift']]){
   const b=document.createElement('button');b.type='button';b.dataset.move=k;
   b.innerHTML='<strong>'+icon+'</strong><kbd>'+key+'</kbd>'+(k==='boost'?'<span data-pd="boost"></span>':'');
   if(['rise','sink','port','starboard'].includes(k))b.className='pd-vertical';
   get(k==='boost'?'.pd-boost':'.pd-pad').append(b);
   capture(b,e=>{const id='p'+e.pointerId;if(k==='brake')brake(id);else if(allowed())d.press(id,k)},e=>release('p'+e.pointerId));
   if(k==='brake')b.onclick=e=>{if(e.detail===0)this.neutral()}
  }
  const drag=e=>{
   if(this.pointer!==e.pointerId||!allowed())return;
   const r=this.stick.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.36),y=(e.clientY-r.top-r.height/2)/(r.height*.36),norm=Math.max(1,Math.hypot(x,y));
   this.nub.style.transform='translate('+x/norm*r.width*.34+'px,'+y/norm*r.height*.34+'px)';
   d.axes('stick',{v:-stickAxis(y/norm,.055),w:-stickAxis(x/norm,.055)})
  };
  capture(this.stick,e=>{if(this.pointer==null&&allowed()){this.pointer=e.pointerId;drag(e)}},e=>{
   if(this.pointer===e.pointerId){this.center();release('stick')}
  });this.stick.onpointermove=drag;
  const fold=()=>{this.neutral();p.hidden=!p.hidden;if(!p.hidden)focus();this.refresh()};
  launcher.setAttribute('aria-controls',p.id);
  launcher.onclick=()=>{if(d.active){fold();return}if(!canTake())return;d.take();p.hidden=false;take();focus();this.refresh()};
  get('#pdFold').onclick=restore.onclick=fold;
  get('#pdMini').onclick=()=>{const mini=p.classList.toggle('pd-mini');get('#pdMini').setAttribute('aria-pressed',mini);focus()};
  const cycle=()=>{
   const layer=document.getElementById('layer'),sel=layer&&['plan','google'].includes(layer.value)&&document.getElementById('camPick')||
    document.querySelector('select#camera,select#cam,select#observer,select#view,select#layer');
   if(!sel||sel.disabled)return;
   const choices=[...sel.options].filter(o=>!o.disabled&&!o.hidden&&!['off','google','plan'].includes(o.value));
   if(!choices.length)return;
   sel.value=choices[(choices.indexOf(sel.selectedOptions[0])+1)%choices.length].value;
   sel.dispatchEvent(new Event('change',{bubbles:true}));focus()
  };
  get('#pdCam').onclick=cycle;
  const auto=get('#pdAuto');auto.onclick=()=>{if(!d.active||!d.release())return;
   this.brakes.clear();this.center();halt();p.hidden=true;hand();launcher.focus({preventScroll:true});this.refresh()};
  const toggle=()=>{if(d.active)auto.click();else launcher.click()};
  get('#pdStop').onclick=()=>{d.latched?d.unlock():d.stop();this.center();halt();this.refresh()};
  get('#pdGain').onchange=e=>{d.level=+e.target.value;focus();this.refresh()};
  const key={ArrowUp:'fwd',KeyW:'fwd',ArrowDown:'back',KeyS:'back',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyE:'rise',KeyQ:'sink',KeyJ:'port',KeyL:'starboard',ShiftLeft:'boost',ShiftRight:'boost'};
  const field=e=>e?.closest?.('dialog[open],input,select,textarea,[contenteditable]:not([contenteditable=false])');
  document.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing||field(e.target)||document.querySelector('dialog[open]'))return;
   if(e.code==='KeyM'){e.preventDefault();if(!e.repeat)toggle();return}
   if(!d.active||p.hidden)return;
   if(e.code==='KeyC'){e.preventDefault();if(!e.repeat)cycle();return}
   if(e.code==='Escape'||e.code==='Space'){e.preventDefault();if(!e.repeat)brake('k'+e.code);return}
   const action=key[e.code];if(!action||!allowed()||(!info().vertical&&['port','starboard','rise','sink'].includes(action)))return;
   if(action!=='boost')e.preventDefault();if(!e.repeat){d.beat(performance.now());d.press('k'+e.code,action);this.refresh()}
  });
  document.addEventListener('keyup',e=>release('k'+e.code));
  const loss=()=>{this.brakes.clear();if(d.active)this.neutral('link')};
  window.addEventListener('blur',()=>{this.blurred=true;loss()});window.addEventListener('focus',()=>{this.blurred=false});
  window.addEventListener('pagehide',loss);document.addEventListener('visibilitychange',()=>{if(document.hidden)loss()});
  document.addEventListener('focusin',e=>{if(field(e.target))loss()});
  let prevToggle=false,prevCamera=false,padIndex=null;
  this.frame=now=>{
   d.beat(now);
   if(document.hidden||this.blurred||!navigator.getGamepads)return;
   let pad;try{pad=Array.from(navigator.getGamepads()).find(p=>p?.connected&&p.mapping==='standard')}catch{return}
   const a=readPad(pad);
   if(padIndex!==(pad?.index??null)){if(padIndex!==null)loss();padIndex=pad?.index??null;d.padReady=false;prevToggle=!!a?.toggle;prevCamera=!!a?.camera;get('#pdPad').hidden=!a}
   if(!a)return;
   const toggleEdge=a.toggle&&!prevToggle,camEdge=a.camera&&!prevCamera;prevToggle=a.toggle;prevCamera=a.camera;
   if(field(document.activeElement)||document.querySelector('dialog[open]'))return;
   if(toggleEdge&&!a.brake)toggle();
   if(!d.active||p.hidden)return;
   if(camEdge)cycle();
   if(a.brake){if(!this.brakes.has('padBrake'))brake('padBrake');return}
   release('padBrake');if(!allowed())return;
   if(!info().vertical)a.side=a.z=0;
   if(!a.v&&!a.w&&!a.side&&!a.z&&!a.boost){d.padReady=true;release('gamepad')}
   else if(d.padReady)d.axes('gamepad',a)
  };
  this.refresh()
 }
 center(){this.pointer=null;this.nub.style.transform=''}
 neutral(reason){this.center();this.d.clear(reason);this.halt();this.refresh()}
 reset(){this.brakes.clear();this.center();this.d.latched=false;this.d.release();this.el.hidden=true;this.refresh()}
 refresh(){
  const p=this.el,d=this.d,lang=document.documentElement.lang,button=this.openButton;
  this.restore.hidden=!d.active||!p.hidden;text(this.restore,'⌃  '+label('show'));
  text(button,label(!d.active?'open':'manual'));button.setAttribute('aria-expanded',d.active&&!p.hidden);
  button.title=label(!d.active?'open':p.hidden?'show':'fold')+' · M';
  if(!d.active)return;
  const v=this.info(),t=p.querySelector('#pdState');
  if(lang!==this.textLang){this.textLang=lang;
   p.querySelectorAll('[data-pd]').forEach(e=>text(e,label(e.dataset.pd)));
   p.querySelectorAll('[data-move]').forEach(b=>{b.title=b.ariaLabel=label(b.dataset.move)+' · '+b.querySelector('kbd').textContent});
   p.querySelector('#pdMini').title=p.querySelector('#pdMini').ariaLabel=label('compact');
   p.querySelector('#pdCam').title=label('camera')+' · C';
   p.querySelector('#pdFold').title=p.querySelector('#pdFold').ariaLabel=label('fold');p.querySelector('#pdGain').ariaLabel=label('limit')
  }
  const code=d.latched?'estop':v.paused?'paused':this.brakes.size?'braking':d.reason;
  text(t,label(code));t.dataset.code=code;p.dataset.latched=d.latched;
  text(p.querySelector('#pdStop'),label(d.latched?'unlock':'estopBtn'));p.querySelector('#pdAuto').disabled=d.latched;
  text(p.querySelector('.pd-help'),label('help')+(v.vertical?label('extra'):''));
  for(const [k,u] of [['speed','m/s'],['heading','°'],['range','m'],['trip','m'],['vertical','m']]){
   const e=this.gauges.querySelector('[data-gauge="'+k+'"]'),val=v[k==='vertical'?'height':k];
   e.hidden=k==='vertical'&&!v.vertical;text(e.firstChild,label(k==='vertical'?v.vertical:k));
   text(e.lastChild,Number.isFinite(val)?val.toFixed(k==='heading'?0:k==='speed'?2:1)+' '+u:'—')
  }
  const held=new Set(d.inputs.values());if([...d.analog.values()].some(a=>a.boost))held.add('boost');
  for(const b of p.querySelectorAll('[data-move]')){
   b.hidden=b.classList.contains('pd-vertical')&&!v.vertical;b.classList.toggle('pd-on',held.has(b.dataset.move)||b.dataset.move==='brake'&&!!this.brakes.size);b.disabled=d.latched
  }
 }
}
g.Teleop={Drive,Deck,label,readPad};if(typeof module!=='undefined')module.exports=g.Teleop
})(globalThis);
