'use strict';
// A report is a snapshot of one run, not a query against the mutable server directory.
(function (g) {
 const patrol=typeof module!=='undefined'?require('./dc-patrol'):g.Patrol;
 function summarize(samples,targets){
  const rooms=targets.map(total=>({total,checked:0,alerts:0}));
  let red=0,hot=0,max=null,sum=0,alerts=0;
  const priority=[];
  for(const e of samples){
   const room=rooms[Math.floor(e.n/200)];room.checked++;sum+=e.temp;
   if(!max||e.temp>max.temp)max={id:e.id,temp:e.temp};
   if(e.led==='red')red++;
   if(e.temp>=48)hot++;
   if(patrol.alarm(e)){
    alerts++;room.alerts++;
    priority.push({id:e.id,temp:e.temp,led:e.led})
   }
  }
  const score=e=>e.temp+(e.led==='red'?100:0);
  priority.sort((a,b)=>score(b)-score(a)||a.id.localeCompare(b.id));
  return {rooms,normal:samples.length-alerts,alerts,red,hot,max,mean:samples.length?sum/samples.length:null,priority:priority.slice(0,5)}
 }
 function show(run,describe,dateText,automatic=false){
  const by=id=>document.getElementById(id),dialog=by('finalReport'),s=run.summary;
  const ar=document.documentElement.lang==='ar',tr=(a,b)=>ar?a:b;
  const number=n=>n.toLocaleString('en-US'),duration=n=>[Math.floor(n/3600),Math.floor(n%3600/60),Math.floor(n%60)].map(x=>String(x).padStart(2,'0')).join(':');
  const put=(id,value)=>{by(id).textContent=value};
  const add=(host,tag,value='',cls='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=value;host.append(el);return el};
  const empty=id=>{const el=by(id);el.replaceChildren();return el};
  const complete=run.state==='done'&&run.count===run.total;
  const state=complete?tr('اكتمل الفحص','Inspection complete'):run.state==='skip'?tr('لا توجد خوادم مطابقة','No matching servers'):run.state==='cancelled'?tr('عودة مبكرة · فحص جزئي','Recalled · partial inspection'):tr('تعذّر تأكيد الفحص','Inspection unverified');
  dialog.dataset.state=run.state;dialog.dataset.automatic=String(automatic);
  put('reportTitle',tr('تقرير الفحص النهائي','Final inspection report'));
  put('reportState',state);
  put('reportBase',run.state==='skip'?tr('لم تبدأ الحركة','Not dispatched'):run.parked?tr('عاد إلى القاعدة','Docked at base'):tr('خارج القاعدة','Away from base'));
  put('reportScope',(run.scheduled?tr('جولة مجدولة','Scheduled'):tr('جولة فورية','On demand'))+' · '+describe(run.spec).split(' · ').map(part=>'\u2068'+part+'\u2069').join(' · '));
  put('reportDate',tr('انتهت في ','Finished ')+dateText(run.end));
  const stats=empty('reportStats');
  function metric(label,value,cls){
   const box=add(stats,'div','',cls);add(box,'span',label);add(box,'b',value).dir='ltr'
  }
  metric(tr('المفحوصة / المطلوبة','Checked / planned'),number(run.count)+' / '+number(run.total),'coverage');
  metric(tr('دون تنبيه','No alert'),number(s.normal),'normal');
  metric(tr('تحتاج مراجعة','Flagged'),number(s.alerts),'flagged');
  metric(tr('لم تُفحص','Not inspected'),number(run.total-run.count),'missed');
  const halls=empty('reportHalls');
  for(const [index,h] of s.rooms.entries()){
   if(!h.total)continue;
   const line=add(halls,'div');
   add(line,'b',tr('الغرفة ','Hall ')+'ABC'[index]);
   const bar=add(line,'progress');bar.max=h.total;bar.value=h.checked;bar.ariaLabel='ABC'[index];
   add(line,'span',number(h.checked)+' / '+number(h.total)).dir='ltr';
   add(line,'span',tr('تنبيهات: ','Alerts: ')+number(h.alerts))
  }
  const facts=empty('reportFacts');
  function fact(label,value){
   const box=add(facts,'div');add(box,'span',label);add(box,'b',value).dir='ltr'
  }
  fact(tr('زمن المحاكاة','Simulation time'),duration(run.seconds));
  fact(tr('المسافة الكلية','Distance travelled'),run.travel.toFixed(1)+' m');
  fact(tr('متوسط الحرارة','Mean temperature'),s.mean==null?'—':s.mean.toFixed(1)+' °C');
  fact(tr('أعلى حرارة','Peak temperature'),s.max?s.max.temp+' °C · '+s.max.id:'—');
  put('reportReasons',run.count?tr('مؤشر أحمر: ','Red LED: ')+s.red+tr('  ·  حرارة 48°م أو أكثر: ','  ·  At least 48 °C: ')+s.hot+
   (s.red+s.hot>s.alerts?tr('  ·  يُحسب الخادم مرة واحدة فقط.','  ·  Overlapping alerts count once.'):''):'');
  const list=empty('reportPriority');
  if(s.priority.length){
   add(list,'h3',tr('أولوية المراجعة','Review first')+' · '+s.priority.length+tr(' من ',' of ')+number(s.alerts));
   for(const e of s.priority){
    const row=add(list,'div');
    add(row,'b',e.id).dir='ltr';add(row,'span',e.temp+' °C').dir='ltr';
    add(row,'span',e.led==='red'?(e.temp>=48?tr('مؤشر أحمر وحرارة مرتفعة','Red LED + heat'):tr('مؤشر أحمر','Red LED')):tr('حرارة مرتفعة','High temperature'))
   }
  }else if(run.count)add(list,'p',tr('لم تُسجّل تنبيهات على الخوادم المفحوصة.','No alerts on inspected servers.'));
  put('reportPrint',tr('طباعة / حفظ PDF','Print / Save PDF'));put('reportClose',tr('إغلاق','Close'));
  by('reportClose').onclick=()=>dialog.close();by('reportPrint').onclick=()=>window.print();
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0
 }
 const api={summarize,show};
 if(typeof module!=='undefined')module.exports=api;else g.DCReport=api
})(globalThis);
