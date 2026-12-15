'use strict';
(()=>{
const $=id=>document.getElementById(id),F=Facility,r=new F.Run(),cv=$('map'),ctx=cv.getContext('2d');
const copy={
 lastReport:['عرض آخر تقرير فحص','View latest report'],report:['عرض التقرير','View report'],
 title:['موقع نشر روبوت فحص الخوادم','Server inspection deployment'],lab:['مختبر التجارب','Planning lab'],rooms:['غرف خوادم','Server rooms'],racks:['خزانة في الموقع','Cabinets on site'],servers:['خادم محاكى','Simulated servers'],area:['مساحة المخطط التقديرية','Assumed footprint'],map:['خريطة التوجيه','Routing map'],order:['إرسال الروبوت إلى خادم','Dispatch to a server'],help:['اختر خزانة بالنقر في المشهد أو الخريطة، أو حدّد عنوان الخادم أدناه. الخط الذهبي هو مسار المهمة.','Click a cabinet in either view or enter its address below. Gold marks the planned route.'],room:['الغرفة','Room'],row:['الصف','Row'],cab:['الخزانة في الصف','Cabinet in row'],unit:['الخادم في الخزانة','Server slot'],fill:['كثافة افتراضية: خوادم لكل خزانة','Assumed servers per cabinet'],tour:['افحص العنوان المناظر في الغرف الثلاث','Inspect matching address in all three rooms'],block:['أغلق مقطعاً من الطريق وأعد التخطيط','Close a route segment and replan'],reset:['العودة إلى القاعدة','Reset to base'],monitor:['مراقبة المهمة','Mission monitor'],cam:['الكاميرا','Camera'],all:['الموقع بالكامل','Whole site'],roomCam:['الغرفة المختارة','Selected room'],chase:['تتبّع الروبوت','Follow robot'],lens:['عدسة الروبوت','Robot lens'],wrist:['كاميرا الرسغ','Wrist camera'],speed:['تسريع الزمن ×','Time scale ×'],scale:['ما الذي تنقله المحاكاة عن الورقة؟','Reported scale vs. reconstruction'],study:['ص 10: ثلاث غرف، في كل منها نحو 200 خزانة. ص 9: أكثر من 12,000 جهاز و50,000 م² إجمالاً عبر عدة مراكز، وليس داخل هذا الموقع وحده.','p. 10: three rooms with about 200 cabinets each. The >12,000 devices and 50,000 m² on p. 9 are totals across multiple centers, not this site.'],model:['مخطط تقديري بمقياس متري: 36 × 36 م لكل غرفة؛ 10 صفوف × 20 خزانة، و11 ممراً طولياً لكل غرفة، و3 ممرات عرضية متصلة. الأبعاد والممرات وكثافة الخوادم ليست قياسات منشورة. تجارب الجدول 2 مستقلة.','Metric reconstruction: 36 × 36 m per room, 10 rows × 20 cabinets and 11 longitudinal aisles per room, with three connecting crossways. Dimensions, aisles and server density are assumptions. Table 2 experiments are separate.'],source:['قراءة البحث ↗','Read the paper ↗'],gl:['العرض ثلاثي الأبعاد غير متاح؛ خريطة التوجيه أدناه تعمل.','3D unavailable; the routing map below remains active.'],
 ready:['جاهز','Ready'],drive:['قيد الملاحة','Navigating'],align:['محاذاة مع الخزانة','Aligning to cabinet'],inspect:['فحص الخادم','Inspecting server'],done:['اكتمل الفحص','Inspection complete'],unverified:['لم يتأكد الفحص','Unverified'],pause:['إيقاف مؤقت','Pause'],resume:['استئناف','Resume'],go:['بدء الفحص','Start inspection'],read:['قراءة محاكاة','Simulated reading'],route:['المسار','Route'],paused:['متوقف مؤقتاً','Paused']};
Object.assign(copy,{
 nextRun:['الموعد التالي','Next run'],pickServer:['اختيار للفحص','Select for inspection'],runNow:['تشغيل الآن','Run now'],order:['تخطيط جولة الفحص','Inspection dispatch'],reset:['إعادة ضبط المحاكاة','Reset simulation'],scope:['نطاق المهمة','Mission scope'],one:['خادم محدد','Single server'],sweep:['فحص شامل · جميع الخوادم','Full sweep · all servers'],group:['مجموعة حسب شروط الفحص','Filtered server group'],
 schedule:['جدولة الفحص','Schedules'],records:['سجل الخوادم','Server records'],autoHome:['العودة بعد الفحص إلى القاعدة','Return to base after inspection'],goHome:['عودة الآن','Return now'],return:['عودة إلى القاعدة','Returning to base'],dock:['محاذاة في القاعدة','Docking'],cancelled:['انتهت الجولة مبكرًا · في القاعدة','Ended early · at base'],parked:['اكتمل الفحص · في القاعدة','Complete · at base'],rule:['آخر فحص','Inspection history'],any:['الكل','All'],never:['لم تُفحص بعد','Never inspected'],before:['آخر فحص قبل تاريخ محدد','Inspected before a date'],age:['متأخرة أو لم تُفحص','Overdue or never inspected'],alerts:['تحتاج مراجعة','Needs attention'],dateLabel:['قبل بداية يوم (لا يشمل غير المفحوصة)','Before date (inspected only)'],daysLabel:['المدة منذ الفحص بالأيام','Days since inspection'],firstRun:['الموعد الأول · توقيت الجهاز','First run · device time'],repeat:['التكرار','Frequency'],once:['مرة واحدة','Once'],hourly:['كل ساعة','Hourly'],daily:['يوميًا','Daily'],weekly:['أسبوعيًا','Weekly'],close:['إغلاق','Close'],addJob:['حفظ الجدول','Save schedule'],upcoming:['المواعيد المحفوظة','Scheduled jobs'],recent:['آخر الجولات','Recent rounds'],empty:['لا توجد سجلات','No entries'],remove:['حذف','Delete'],enable:['تفعيل','Enable'],disable:['تعليق','Disable'],saved:['حُفظ الموعد','Schedule saved'],badTime:['اختر موعدًا قادمًا','Choose a future time'],timerHelp:['يعمل المؤقت محليًا حين تكون الصفحة ظاهرة. افتحها في تبويب واحد. إذا فات موعد، تُنفّذ جولة واحدة عند العودة بعد انتهاء المهمة الحالية وإغلاق الحوارات. تُحدَّث شروط المجموعة عند التنفيذ.','Runs locally while this page is visible. Use one tab. Missed runs coalesce into one when you return, after the current mission and open dialogs finish. Group criteria are reevaluated at dispatch.'],
 running:['جارية','Running'],skip:['لا خوادم مطابقة','No matches'],match:['خادم مطابق','servers selected'],rackCount:['خزانة','cabinets'],noRooms:['اختر غرفة واحدة على الأقل','Select at least one hall'],badFilter:['تحقّق من التاريخ وعدد الأيام','Check the date and day count'],noStore:['التخزين المحلي غير متاح؛ لن تُحفظ البيانات بعد الإغلاق','Local storage unavailable; changes are temporary'],confirm:['إلغاء بقية الجولة والعودة للقاعدة مع حفظ القراءات المكتملة؟','Cancel remaining checks and return with completed readings?'],confirmDelete:['حذف هذا الجدول؟','Delete this schedule?'],hold:['بانتظار انتهاء المهمة','Waiting for the active mission'],check:['فحص','checks'],issues:['تنبيهات','alerts'],recordHelp:['آخر قراءة لكل خادم بالكثافة المختارة. تنبيه عند ضوء أحمر أو حرارة ≥ 48 °C. هذا حدّ تجريبي في المحاكاة. تُخزّن النتائج والمواعيد في هذا المتصفح.','Latest reading per server at this rack density. Red LED or ≥ 48 °C triggers a simulated alert. Records and schedules are stored in this browser.'],find:['بحث بالعنوان','Search by address'],show:['عرض','Show'],checked:['تم فحصها','Inspected'],server:['عنوان الخادم','Server'],last:['تاريخ آخر فحص','Last inspection'],visits:['عدد الفحوص','Checks'],next:['التالي','Next'],prev:['السابق','Previous'],recordCount:['سجل','records'],pending:['في الانتظار','Pending'],scheduled:['مجدولة','Scheduled'],manualRun:['فورية','On demand'],incomplete:['انقطعت الجولة','Interrupted'],resetWarn:['إعادة تهيئة المحاكاة؟ تبقى قراءات الخوادم والجداول محفوظة.','Reset the simulation? Server records and schedules are retained.'],limit:['الحد 50 جدولًا؛ احذف موعدًا قديمًا','Limit: 50 schedules. Remove an old schedule.']
});
let lang=new URLSearchParams(location.search).get('lang');if(!['ar','en'].includes(lang)){try{lang=localStorage.getItem('rcs.language')}catch{}lang=lang==='en'?'en':'ar'}
const t=k=>copy[k][+(lang==='en')];let view=null,projection=null;
try{view=new CampusView($('view'),r)}catch(err){console.warn('Campus renderer:',err);$('gl').hidden=false}
const P=Patrol,STORE='rcs.dc.patrol.v1',pad=x=>String(x).padStart(2,'0');
const localTime=ms=>{const d=new Date(ms);return new Date(ms-d.getTimezoneOffset()*60000).toISOString().slice(0,16)};
const dateText=ms=>new Date(ms).toLocaleString(lang==='ar'?'ar-EG-u-nu-latn':'en-GB',{dateStyle:'short',timeStyle:'short'});
const ltr=v=>'\u2066'+v+'\u2069';
const fmt=n=>n.toLocaleString('en-US'),addr=(n,u)=>F.cabs[n].id+'/U'+pad(u);
let storeOK=true,db={history:{},jobs:[],runs:[]};
try{
 const previous=JSON.parse(localStorage.getItem(STORE));if(previous?.history&&Array.isArray(previous.jobs)&&Array.isArray(previous.runs))db=previous;
 for(const x of db.runs)if(x.state==='running')x.state='incomplete'
}catch{storeOK=false}
let dirty=false,lastWrite=0;
function save(){
 try{localStorage.setItem(STORE,JSON.stringify(db));dirty=false;lastWrite=Date.now()}
 catch{storeOK=false;$('message').textContent=t('noStore')}
}
addEventListener('pagehide',()=>{if(dirty)save()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)save()});
let pilot,current=null,preview=[],processed=0,errors=0,passed=new Set(),flagged=new Set(),counts=[0,0,0],totals=[0,0,0],issue='',page=0;
const seq=n=>Array.from({length:n},(_,i)=>i+1);
function opts(id,arr,all=false){
 const e=$(id),value=e.value;e.replaceChildren(...arr.map(v=>new Option(v,v)));
 if(all){const any=new Option(t('any'),'0');any.dataset.t='any';e.prepend(any);e.value=arr.includes(+value)?value:'0'}
}
opts('room',F.rooms);opts('row',seq(10));opts('cab',seq(20));opts('rowFilter',seq(10),true);
$('before').value=localTime(Date.now()).slice(0,10);
function density(){
 const n=+$('fill').value,u=Math.min(n,+$('unit').value||4);
 opts('unit',seq(n));$('unit').value=u;opts('slotFilter',seq(n),true)
}
function spec(){
 return {mode:$('scope').value,which:F.rooms.indexOf($('room').value)*200+(+$('row').value-1)*20+(+$('cab').value-1),
  fill:+$('fill').value,u:+$('unit').value,tour:$('tour').checked,block:$('block').checked,autoHome:$('home').checked,
  rooms:[...document.querySelectorAll('.room-pick input:checked')].map(e=>e.value),row:+$('rowFilter').value,unit:+$('slotFilter').value,rule:$('rule').value,
  before:Date.parse($('before').value+'T00:00:00'),days:+$('days').value,rate:$('rate').value}
}
function apply(s){
 $('scope').value=s.mode;$('fill').value=s.fill;density();
 const c=F.cabs[s.which];$('room').value=F.rooms[c.h];$('row').value=c.row+1;$('cab').value=c.col+1;$('unit').value=s.u;
 $('tour').checked=s.tour;$('block').checked=s.block;$('home').checked=s.autoHome;
 for(const b of document.querySelectorAll('.room-pick input'))b.checked=s.rooms.includes(b.value);
 $('rowFilter').value=s.row;$('slotFilter').value=s.unit;$('rule').value=s.rule;
 if(s.before)$('before').value=localTime(s.before).slice(0,10);
 $('days').value=s.days;$('rate').value=s.rate
}
function describe(s){
 let label=s.mode==='one'?addr(s.which,s.u)+(s.tour?' × 3':''):s.mode==='all'?t('sweep'):s.rooms.join(' + ')+' · '+t(s.rule)
  +(s.rule==='before'?' '+localTime(s.before).slice(0,10):s.rule==='age'?' '+s.days+' d':'')
  +(s.row?' · '+t('row')+' '+s.row:'')+(s.unit?' · U'+pad(s.unit):'');
 return label+' · '+s.fill+' U'+(s.autoHome?' · ↩ BASE':'')+' · ×'+s.rate
}
function prepare(s){
 $('singleFields').hidden=s.mode!=='one';$('groupFields').hidden=s.mode!=='group';
 $('dateField').hidden=s.rule!=='before';$('ageField').hidden=s.rule!=='age';
 r.which=s.which;r.u=s.u;r.fill=s.fill;r.tour=s.tour;r.block=s.block;r.autoHome=s.autoHome;
 issue='';try{preview=P.select(s,db.history)}catch(e){preview=[];issue=e.message==='rooms'?'noRooms':'badFilter'}
}
function plan(){
 if(r.active)return;
 prepare(spec());r.preview(preview);r.progress=0;r.phase='ready';r.t=r.travel=0;r.evidence=[];r.interrupted=false;
 processed=errors=0;passed.clear();flagged.clear();counts=[0,0,0];totals=[0,0,0];
 for(const group of preview)totals[F.cabs[group.n].h]+=group.units.length;
 view?.plan(r);hud()
}
const latestReport=()=>db.runs.find(x=>x.summary);
function report(entry,automatic=false){DCReport.show(entry,describe,dateText,automatic)}
$('lastReport').onclick=()=>{const last=latestReport();if(last)report(last)};
function launch(job=null){
 if(r.active)return;
 if($('finalReport').open)$('finalReport').close();
 if(job)apply(job.spec);plan();
 if(issue)return;
 const s=spec(),now=Date.now();
 const entry={at:now,spec:s,scheduled:!!job,total:r.total,count:0,alerts:0,state:r.total?'running':'skip'};
 if(job||r.total){db.runs.unshift(entry);db.runs.length=Math.min(db.runs.length,30);save()}
 if(!r.total){
  if(job){Object.assign(entry,{end:now,travel:0,seconds:0,summary:DCReport.summarize([],totals)});save();report(entry,true)}
  hud();return
 }
 current=entry;pilot.reset();r.begin(preview);view?.plan(r);hud()
}
function collect(){
 if(!current)return;
 const now=Date.now();
 while(processed<r.evidence.length){
  const e=r.evidence[processed++];P.record(db.history,r.fill,e,now);e.at=now;counts[F.cabs[e.n].h]++;
  if(P.alarm(e)){errors++;flagged.add(e.n)}
  if(e.n!==r.goal.n||r.units[r.leg].at(-1)===e.u)passed.add(e.n);
  current.count=processed;current.alerts=errors;dirty=true
 }
 if(!r.active){
  const finished=current;
  Object.assign(finished,{state:r.phase,end:now,travel:r.travel,seconds:r.t,parked:r.parked,summary:DCReport.summarize(r.evidence,totals)});
  current=null;save();hud();report(finished,true);
  if($('recordDialog').open)records();
  if($('scheduleDialog').open){$('jobNotice').textContent='';showJobs()}
 }else if(dirty&&now-lastWrite>2000)save()
}
function hud(){
 $('lastReport').hidden=!latestReport()||r.active;
 $('nservers').textContent=fmt(600*r.fill);$('jobCount').textContent=db.jobs.length;
 $('start').textContent=t(r.active?r.paused?'resume':'pause':'go');$('start').disabled=!r.active&&(!r.total||!!issue);
 $('feed').textContent='DC-01　/　'+t($('camera').selectedOptions[0].dataset.t);
 $('route').textContent=t('route')+'　'+ltr(r.length.toFixed(1)+' m');
 const upcoming=db.jobs.filter(j=>j.enabled).sort((a,b)=>a.at-b.at)[0];
 $('nextRun').hidden=!upcoming;
 if(upcoming)$('nextRun').textContent=t('nextRun')+' · '+dateText(upcoming.at)+(upcoming.at<=Date.now()?' · '+t('pending'):'');
 const phase=t(r.paused?'paused':r.phase==='done'&&r.parked?'parked':r.phase);
 const at=r.returning||r.parked&&r.phase!=='ready'?'BASE':r.total?addr(r.goal.n,r.phase==='ready'?r.units[0][0]:r.u):'—';
 $('phaseName').textContent=phase+'  ·  '+at;
 $('count').textContent=fmt(processed)+' / '+fmt(r.total);
 $('progress').max=r.total||1;$('progress').value=processed;
 $('breakdown').textContent=F.rooms.map((h,i)=>totals[i]?h+' '+counts[i]+'/'+totals[i]:'').filter(Boolean).join('    ')+'   ·   '+errors+' '+t('issues');
 $('estimate').textContent=fmt(r.total)+' '+t('match')+'  ·  '+preview.length+' '+t('rackCount');
 $('message').textContent=!storeOK?t('noStore'):issue?t(issue):!r.total?t('skip'):'';
 $('status').textContent=phase+'  ·  '+ltr(at)+'\n'+ltr(r.travel.toFixed(1)+' m　/　'+r.t.toFixed(1)+' s');
 const log=r.evidence.slice(-5).reverse().map(e=>e.id+'　'+e.temp+' °C　'+(P.alarm(e)?'⚠ ':'')+(lang==='en'?e.led:e.led==='green'?'أخضر':'أحمر')).join('\n');
 const out=log?t('read')+'\n'+log:'';if($('evidence').textContent!==out)$('evidence').textContent=out;
 for(const e of fields)if(e.disabled!==r.active)e.disabled=r.active;
 $('return').disabled=r.parked||r.returning||!!pilot?.deck.d.active;
 $('reset').disabled=r.active;pilot?.update();if(r.active)$('reset').disabled=true
}
function locale(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==='en'?'ltr':'rtl';document.title='Robots Control Simulator | '+t('title');
 for(const e of document.querySelectorAll('[data-t]'))e.textContent=t(e.dataset.t);
 $('lab').href='datacenter.html?lang='+lang;$('lang').textContent=lang==='ar'?'English':'العربية';hud()
}
const fields=[...document.querySelectorAll('#singleFields select,#singleFields input,#groupFields input,#groupFields select,#scope,#fill,#block,#home')];
for(const e of fields)e.onchange=()=>{if(e.id==='fill')density();plan()};
function choose(i){
 if(r.active||!Number.isInteger(i))return;
 const c=F.cabs[i];$('scope').value='one';$('room').value=F.rooms[c.h];$('row').value=c.row+1;$('cab').value=c.col+1;plan()
}
$('view').onclick=e=>choose(view?.pick(e));
$('lang').onclick=()=>{lang=lang==='ar'?'en':'ar';try{localStorage.setItem('rcs.language',lang)}catch{}locale()};
$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.()};
$('start').onclick=()=>{if(pilot.deck.d.active)pilot.deck.neutral();if(r.active){r.paused=!r.paused;hud()}else launch()};
$('reset').onclick=()=>{if(r.active)return;pilot.reset();r.reset();plan()};
$('return').onclick=()=>{
 if(r.parked||r.returning||pilot.deck.d.active||r.active&&!confirm(t('confirm')))return;
 pilot.reset();r.returnNow();view?.plan(r);hud()
};
$('camera').onchange=hud;
function el(tag,value,parent){
 const e=document.createElement(tag);e.textContent=value;parent.append(e);return e
}
function showJobs(){
 $('jobs').replaceChildren();$('runs').replaceChildren();$('jobCount').textContent=db.jobs.length;
 $('newJob').hidden=r.active||!!issue;
 $('schedulePlan').textContent=issue?'':describe(spec())+' · '+$('estimate').textContent;
 if(!db.jobs.length)el('p',t('empty'),$('jobs'));
 for(const j of [...db.jobs].sort((a,b)=>a.at-b.at)){
  const item=el('article','',$('jobs')),body=el('div','',item);
  el('b',t(j.repeat)+' · '+dateText(j.at)+(j.enabled&&j.at<=Date.now()?' · '+t('pending'):''),body);
  el('p',describe(j.spec),body);
  const runNow=el('button',t('runNow'),item);runNow.disabled=r.active;
  runNow.onclick=()=>{if(r.active)return;$('scheduleDialog').close();apply(j.spec);launch()};
  el('button',t(j.enabled?'disable':'enable'),item).onclick=()=>{j.enabled=!j.enabled;save();showJobs()};
  el('button',t('remove'),item).onclick=()=>{if(confirm(t('confirmDelete'))){db.jobs.splice(db.jobs.indexOf(j),1);save();showJobs()}}
 }
 if(!db.runs.length)el('p',t('empty'),$('runs'));
 for(const x of db.runs){
  const body=el('article','',$('runs')),line=el('div','',body);
  if(x.summary)el('button',t('report'),body).onclick=()=>report(x);
  el('b',dateText(x.at)+' · '+t(x.scheduled?'scheduled':'manualRun')+' · '+t(x.parked&&x.state==='done'?'parked':x.state),line);
  el('p',describe(x.spec),line);el('span',x.count+' / '+x.total+' · '+x.alerts+' '+t('issues')+(x.end?' · '+ltr(x.travel.toFixed(1)+' m · '+x.seconds.toFixed(0)+' s'):''),line)
 }
}
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>$(b.dataset.close).close();
$('scheduleOpen').onclick=()=>{
 $('jobNotice').textContent=r.active?t('hold'):issue?t(issue):'';
 $('when').value=localTime(Date.now()+3600000);showJobs();$('scheduleDialog').showModal()
};
$('saveJob').onclick=()=>{
 if(r.active||issue)return;
 const at=Date.parse($('when').value);
 if(!Number.isFinite(at)||at<=Date.now()){$('jobNotice').textContent=t('badTime');return}
 if(db.jobs.length>=50){$('jobNotice').textContent=t('limit');return}
 db.jobs.push({spec:spec(),at,repeat:$('repeat').value,enabled:true});save();
 $('jobNotice').textContent=storeOK?t('saved'):t('noStore');showJobs()
};
function dispatch(){
 if(document.hidden||r.active||document.querySelector('dialog[open]:not(#finalReport[data-automatic="true"])')||pilot.deck.d.active)return;
 const job=P.claim(db.jobs,Date.now());if(job)launch(job)
}
function filtered(){
 const list=[],term=$('find').value.trim().toUpperCase(),filter=$('recordFilter').value;
 for(const c of F.cabs)for(let u=1;u<=r.fill;u++){
  const name=addr(c.n,u),e=db.history[P.id(r.fill,c.n,u)];
  if(!name.includes(term)||filter==='never'&&e||filter==='checked'&&!e||filter==='alerts'&&(!e||!P.alarm(e)))continue;
  list.push({name,e,n:c.n,u})
 }
 return list.sort((a,b)=>(b.e?.at||0)-(a.e?.at||0))
}
function records(){
 const items=filtered(),size=20,max=Math.max(1,Math.ceil(items.length/size));
 page=Math.max(0,Math.min(max-1,page));$('rows').replaceChildren();
 $('recordTotal').textContent=fmt(items.length)+' '+t('recordCount')+' · '+(page+1)+' / '+max;
 $('prevPage').disabled=!page;$('nextPage').disabled=page+1>=max;$('csv').disabled=!items.length;
 for(const {name,e,n,u} of items.slice(page*size,page*size+size)){
  const row=el('tr','',$('rows'));if(e&&P.alarm(e))row.className='alert';
  const target=el('td','',row);target.dir='ltr';
  const pick=el('button',name,target);pick.title=t('pickServer');pick.disabled=r.active;
  pick.onclick=()=>{if(r.active)return;$('recordDialog').close();$('tour').checked=false;$('unit').value=u;choose(n);$('start').focus()};el('td',e?dateText(e.at):t('never'),row);
  el('td',e?.temp??'—',row);el('td',!e?'—':lang==='en'?e.led:e.led==='red'?'أحمر':'أخضر',row);el('td',e?.count||0,row)
 }
}
$('recordsOpen').onclick=()=>{page=0;records();$('recordDialog').showModal()};
$('find').oninput=$('recordFilter').onchange=()=>{page=0;records()};
$('prevPage').onclick=()=>{page--;records()};$('nextPage').onclick=()=>{page++;records()};
$('csv').onclick=()=>{
 const lines=['server,slots_per_rack,last_inspection_utc,temp_c,led,checks,alert'];
 for(const {name,e} of filtered())lines.push([name,r.fill,e?new Date(e.at).toISOString():'',e?.temp??'',e?.led??'',e?.count||0,e?Number(P.alarm(e)):''].join(','));
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='robots-control-simulator-dc01-'+r.fill+'U.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
};
function map(){
 const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const d=Math.min(devicePixelRatio,2);if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
 const s=Math.min((w-14)/108,(h-6)/36),x=(w-108*s)/2,z=(h-36*s)/2;projection={s,x,z};ctx.save();ctx.translate(x,z);ctx.scale(s,s);
 const rect=(x,z,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,z,w,h)};
 for(let i=0;i<3;i++)rect(i*36,0,36,36,['#28424a','#343e52','#483f35'][i]);
 for(let a of F.xs)rect(a-.17,1,.34,34,'#61878a');for(let v of F.trunks)rect(0,v-.35,108,.7,'#709299');
 for(let [x,X,z,Z] of F.walls)rect(x-.12,z,X-x+.24,Z-z,'#c4d8d4');
 for(let c of F.cabs)rect(c.x-.50,c.z-.45,1,.9,'#adc2c3');
 ctx.beginPath();(r.returning?r.homePath.ids:r.points).forEach((id,i)=>{const p=F.nodes[id];if(i)ctx.lineTo(p.x,p.z);else ctx.moveTo(p.x,p.z)});ctx.lineWidth=.47;ctx.strokeStyle=r.returning?'#5be5dc':'#ffdc7f';ctx.stroke();
 for(const c of r.tasks)rect(c.x-.46,c.z-.41,.92,.82,flagged.has(c.n)?'#ff8366':passed.has(c.n)?'#4bdfb3':'#edcf89');
 if(!r.returning&&r.total){ctx.strokeStyle='#fff8d4';ctx.lineWidth=.35;ctx.strokeRect(r.goal.x-1,r.goal.z-1,2,2)}
 const dock=F.nodes[F.start];ctx.strokeStyle='#6df9ed';ctx.lineWidth=.35;ctx.strokeRect(dock.x-1,dock.z-1,2,2);
 ctx.fillStyle='#6df9ed';ctx.font='bold 1.35px monospace';ctx.textAlign='center';ctx.fillText('BASE',dock.x,35.6);
 if(r.closed){let [a,b]=r.closed.split(':').map(i=>F.nodes[i]);rect((a.x+b.x)/2-.6,(a.z+b.z)/2-.6,1.2,1.2,'#ff604c')}
 ctx.beginPath();ctx.arc(r.p.x,r.p.z,.83,0,Math.PI*2);ctx.fillStyle='#5effc7';ctx.fill();
 ctx.fillStyle='white';ctx.font='bold 2px monospace';ctx.textAlign='center';for(let i=0;i<3;i++)ctx.fillText(F.rooms[i],i*36+18,2.15);ctx.restore()
}
cv.onclick=e=>{if(!projection)return;const b=cv.getBoundingClientRect(),{s,x,z}=projection,px=(e.clientX-b.left-x)/s,pz=(e.clientY-b.top-z)/s;let best=1.25,hit;for(let c of F.cabs){let d=Math.hypot(c.x-px,c.z-pz);if(d<best){best=d;hit=c.n}}choose(hit)};
apply({mode:'one',which:r.which,u:r.u,fill:r.fill,tour:false,block:false,autoHome:true,rooms:F.rooms,row:0,unit:0,rule:'any',days:7,rate:'1'});
plan();locale();pilot=IndoorDrive.mount(r,F,()=>{view?.plan(r);hud()});let prev=0,lastHud=0,lastFrame=-1;const audioOps=PayloadDesk.mount({host:'header nav',get:()=>({kind:'dc',t:r.t,speed:pilot.deck.d.active?pilot.base.speed:r.active&&['drive','return'].includes(r.phase)?1.45:0,fault:!!r.closed&&r.active})});function frame(now){audioOps.tick();pilot.deck.frame(now);requestAnimationFrame(frame);if(!pilot.deck.d.active&&now-lastFrame<32)return;lastFrame=now;let dt=Math.min(.25,(now-(prev||now))/1000)*+$('rate').value;prev=now;
 const wasReturning=r.returning;while(dt>1e-5&&r.active&&!r.paused){let s=Math.min(dt,pilot.deck.d.active?1/60:.04);if(!pilot.step(s))r.step(s);dt-=s}if(!wasReturning&&r.returning)view?.plan(r);collect();
 if(now-lastHud>150){hud();lastHud=now}view?.draw(r,$('camera').value);map()}requestAnimationFrame(frame);setInterval(dispatch,1000);dispatch();
})();
