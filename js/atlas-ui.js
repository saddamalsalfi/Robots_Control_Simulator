'use strict';
class MissionDesk{
constructor(api){this.api=api;this.z=1;this.center=[38.5,12.5];this.selected=null;this.message=null;this.lastNav=null;
const $=id=>document.getElementById(id);this.$=$;
let dlg=document.createElement('dialog');dlg.id='routeDesk';dlg.setAttribute('aria-labelledby','rdTitle');dlg.innerHTML=`<div class="rdTop"><div><span class="rdCode">RCS / DISPATCH 05</span><h2 id="rdTitle"></h2></div><button id="rdClose" type="button">×</button></div>
<div class="rdGrid"><div class="rdChart"><canvas id="rdCanvas" aria-label="Mission map"></canvas><div class="rdTools"><button id="rdIn">+</button><button id="rdOut">−</button><button id="rdFit"></button><button id="rdFollow"></button></div><span id="rdScale"></span></div>
<div class="rdSide"><span class="rdCode">01 / DESTINATION</span><p id="rdHint"></p><select id="rdSite"></select><div class="rdCoords" dir="ltr"><label>E · m<input id="rdX" type="number" step="0.1" min="-87" max="164"></label><label>N · m<input id="rdY" type="number" step="0.1" min="-52" max="77"></label></div>
<p id="rdPin"></p><strong id="rdPreview"></strong><button class="primary" id="rdSend"></button><button id="rdCancel"></button>
<div class="rdLine"></div><span class="rdCode">02 / MISSION LOG</span><p id="rdLive"></p><div id="rdLog"></div></div></div><div id="rdLegend"></div>`;
$('console').append(dlg);this.dlg=dlg;let launch=document.createElement('button');launch.id='missionMap';document.querySelector('.strip').prepend(launch);launch.onclick=()=>this.open();
$('map3').style.cursor='crosshair';$('map3').onclick=e=>{let n=api.nav();this.open();let canvas=$('map3'),r=canvas.getBoundingClientRect(),f=Math.min(r.width/canvas.width,r.height/canvas.height),w=canvas.width*f,h=canvas.height*f,x=(e.clientX-r.left-(r.width-w)/2)/f,y=(e.clientY-r.top-(r.height-h)/2)/f;if(x>=0&&x<=canvas.width&&y>=0&&y<=canvas.height)this.pick(this.world(x,y,this.transform(canvas.width,canvas.height,false)))};
$('rdClose').onclick=()=>dlg.close();dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
$('rdFit').onclick=()=>{this.z=1;this.center=[38.5,12.5];this.refresh()};
$('rdFollow').onclick=()=>{let n=api.nav();if(api.poseOK()){this.center=[n.x,n.y];this.z=2.5;this.refresh()}};
$('rdIn').onclick=()=>this.zoom(1.4);$('rdOut').onclick=()=>this.zoom(1/1.4);$('rdSite').onchange=e=>{let site=Atlas.sites.find(s=>s[0]===e.target.value);if(site)this.pick(Atlas.Y.P[site[1]],true)};
for(let k of ['rdX','rdY'])$(k).oninput=()=>{let x=$('rdX').value,y=$('rdY').value;this.selected=x!==''&&y!==''?Atlas.choose([Number(x),Number(y)]):null;this.message=this.selected?null:'invalid';$('rdSite').value='';this.refresh()};
$('rdSend').onclick=()=>{if(!this.selected||!api.poseOK())return;api.send(this.selected.requested);this.message='sent';this.refresh();dlg.close()};
$('rdCancel').onclick=()=>{api.cancel();this.selected=null;this.message='cancel';this.refresh()};
let cv=$('rdCanvas'),drag=null,swallow=false;cv.onpointerdown=e=>{drag=[e.clientX,e.clientY,...this.center];swallow=false;cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!drag)return;let dx=e.clientX-drag[0],dy=e.clientY-drag[1];if(Math.hypot(dx,dy)>4||swallow){swallow=true;let q=this.transform(cv.clientWidth,cv.clientHeight,true);this.center=[Math.max(-87,Math.min(164,drag[2]-dx/q.s)),Math.max(-52,Math.min(77,drag[3]+dy/q.s))];this.refresh()}};
cv.onpointerup=()=>{drag=null};cv.onpointercancel=()=>{drag=null;swallow=true};cv.onclick=e=>{if(swallow){swallow=false;return}let r=cv.getBoundingClientRect();this.pick(this.world(e.clientX-r.left,e.clientY-r.top,this.transform(r.width,r.height,true)))};
cv.onwheel=e=>{e.preventDefault();this.zoom(e.deltaY<0?1.2:1/1.2)};new ResizeObserver(()=>{if(dlg.open)this.refresh()}).observe(cv);
}
tr(ar,en){return Locale.lang==='en'?en:ar}
fmt(n){return n.toFixed(1)}
point(p){return '\u2066('+p.map(n=>this.fmt(n)).join(', ')+')\u2069'}
zoom(f){this.z=Math.max(1,Math.min(7,this.z*f));if(this.z===1)this.center=[38.5,12.5];this.refresh()}
open(){this.message=null;let n=this.api.nav();if(!this.selected&&n.userGoal)this.selected=n.userGoal;this.dlg.showModal();this.pick(this.selected?.requested||null,true);requestAnimationFrame(()=>this.refresh())}
pick(p,site=false){this.selected=p?Atlas.choose(p):null;this.message=p&&!this.selected?'invalid':null;let $=this.$;if(!site)$('rdSite').value='';$('rdX').value=p?p[0].toFixed(1):'';$('rdY').value=p?p[1].toFixed(1):'';this.refresh()}
transform(w,h,large){let s=Math.max(.1,Math.min((w-16)/251,(h-16)/129))*(large?this.z:1),[cx,cy]=large?this.center:[38.5,12.5];return {s,x:w/2-cx*s,y:h/2+cy*s}}
world(x,y,v){return [(x-v.x)/v.s,(v.y-y)/v.s]}
draw(cv,n,large,preview){let w=large?cv.clientWidth:cv.width,h=large?cv.clientHeight:cv.height;if(!w||!h)return;let d=large?Math.min(2,window.devicePixelRatio||1):1;if(large&&(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d))){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
let c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.fillStyle='#0a191f';c.fillRect(0,0,w,h);let v=this.transform(w,h,large),p=([x,y])=>[v.x+x*v.s,v.y-y*v.s];
function line(points,col,width,dash=[]){if(points.length<2)return;c.strokeStyle=col;c.lineWidth=width;c.setLineDash(dash);c.beginPath();points.forEach((a,i)=>c[i?'lineTo':'moveTo'](...p(a)));c.stroke();c.setLineDash([])}
function dot(a,r,col,stroke=false){c.beginPath();c.arc(...p(a),r,0,Math.PI*2);if(stroke){c.strokeStyle=col;c.lineWidth=1.5;c.stroke()}else{c.fillStyle=col;c.fill()}}
function rect(x,y,w,h,col){let [a,b]=p([x,y]);c.fillStyle=col;c.fillRect(a-w*v.s/2,b-h*v.s/2,w*v.s,h*v.s)}
for(let x=-100;x<180;x+=10)line([[x,-65],[x,90]],'#172d34',1);for(let y=-60;y<95;y+=10)line([[-105,y],[181,y]],'#172d34',1);
rect(92,27,25,19,'#25403e');rect(131,54,25,10,'#253e48');for(let [x,y,l,b] of Atlas.buildings)rect(x,y,l,b,'#2c4044');
let Y=Atlas.Y;for(let e of Y.edges)line([Y.P[e[0]],Y.P[e[1]]],'#344e55',Math.max(2,4.5*v.s));if(large)for(let e of Y.edges)line([Y.P[e[0]],Y.P[e[1]]],'#597177',.75,[3,4]);
let trails=n.pathLog;if(this.api.poseOK())line(trails,'#e6efe5',large?2:1.5);if(n.route&&!n.done&&!n.idle){let pts=[Y.sample(n.route,n.s),...n.route.pts.filter((q,i)=>n.route.lens[i]>n.s)];line(pts,'#73e5bd',large?3.2:2)}
if(large&&preview)line(preview.route.pts,'#f6cd85',2.8,[6,4]);for(let tr of this.api.tracks()){dot([tr.p.x,tr.p.y],2.5,'#9ec8ff');if(tr.m[0])line(tr.m[0].path.map(q=>[q.x,q.y]),'#96bde5',1,[2,2])}
for(let b of n.hazards||[])if(b.until>n.t){dot(b.p,6,'#ed946c',true);let [x,y]=p(b.p);c.fillStyle='#f8aa85';c.textAlign='center';c.fillText('×',x,y+3)}
c.font=large?'12px Segoe UI':'10px Consolas';c.textAlign='center';for(let [_,id,ar,en] of Atlas.sites){let a=Y.P[id];dot(a,large?3:2,'#b8cfcc');let [x,y]=p(a);c.fillStyle='#cbddda';if(large&&x>=0&&x<=w&&y>=0&&y<h)c.fillText(this.tr(ar,en),Math.max(48,Math.min(w-48,x)),y-9)}
function target(a,col){dot(a,large?8:5,col,true);dot(a,2.5,col)}
if(n.userGoal)target(n.userGoal.p,'#86f4c9');if(large&&this.selected){target(this.selected.p,'#ffce7f');if(this.selected.snapped){dot(this.selected.requested,4,'#f0a788',true);line([this.selected.requested,this.selected.p],'#e99e76',1,[3,4])}}
if(this.api.poseOK()){let [x,y]=p([n.x,n.y]);c.save();c.translate(x,y);c.rotate(-n.yaw);c.beginPath();c.moveTo(9,0);c.lineTo(-6,-5);c.lineTo(-3,0);c.lineTo(-6,5);c.closePath();c.fillStyle='#baffdc';c.fill();c.restore()}
c.direction='ltr';c.textAlign='left';c.fillStyle='#91b5b8';c.font='11px Consolas';c.fillText('N ↑  E →',10,large?54:17);if(large){let unit=this.z>3?5:20;c.lineWidth=1;c.strokeStyle='#99b9ba';c.beginPath();c.moveTo(12,h-16);c.lineTo(12+unit*v.s,h-16);c.stroke();c.fillText(unit+' m',12,h-21)}}
reason(k){const d={dispatch:['أُرسلت الوجهة','Dispatched'],blocked:['رصد انسدادًا مستمرًا','Persistent obstruction'],detour:['اختار طريقًا بديلًا','Chose a detour'],retry:['استؤنف التخطيط','Route available again'],noRoute:['لا مسار متاح؛ سيعيد الفحص','No route; retrying'],arrived:['وصل وتوقف','Arrived and stopped'],cancel:['أُلغيت المهمة','Mission cancelled'],yield:['ينتظر خلوّ الممر','Waiting for clearance'],hold:['توقف احترازي لفقد القياسات','Sensor interlock'],impact:['توقّف بسبب التماس','Contact interlock'],signal:['ينتظر إشارة المرور','Waiting for signal'],crossing:['يفسح الطريق لجسم عابر','Yielding to crossing traffic'],drive:['يتبع المسار','Following route'],align:['يضبط اتجاهه','Aligning'],resume:['استأنف السير','Resumed travel'],waitingRoute:['ينتظر طريقًا متاحًا','Waiting for a route'],cancelled:['في انتظار مهمة','Awaiting a mission']};return this.tr(...(d[k]||d.drive))}
update(n){this.$('missionMap').textContent=this.tr('◎ خريطة الوجهات','◎ Dispatch map');this.$('map3').title=this.tr('انقر لاختيار وجهة','Click to select a destination');this.draw(this.$('map3'),n,false);if(this.lastNav!==n){this.selected=null;this.message=null;this.lastNav=n}if(this.dlg.open)this.refresh()}
refresh(){let n=this.api.nav();if(!n||!this.dlg.open)return;let $=this.$,l=this.tr.bind(this),s=this.selected,ready=this.api.poseOK(),plan=s&&ready?Atlas.shortest([n.x,n.y],s,n.hazards,n.t):null;this.draw($('rdCanvas'),n,true,plan);
$('rdTitle').textContent=l('غرفة توجيه المهام','Mission dispatch');$('rdHint').textContent=l('انقر نقطة على الطريق أو أدخل إحداثياتها. اسحب لتحريك الخريطة.','Pick a point on a road or enter coordinates. Drag to pan.');$('rdCanvas').setAttribute('aria-label',l('خريطة تفاعلية لاختيار وجهة','Interactive destination map'));$('rdSite').setAttribute('aria-label',l('المعالم','Landmarks'));$('rdClose').setAttribute('aria-label',l('إغلاق','Close'));$('rdFit').textContent=l('كامل الميدان','Fit map');$('rdFollow').textContent=l('الروبوت','Robot');$('rdFollow').disabled=!ready;
if($('rdSite').dataset.lang!==Locale.lang){let was=$('rdSite').value;$('rdSite').innerHTML='<option value="">'+l('اختر معلمًا…','Choose a landmark…')+'</option>'+Atlas.sites.map(([v,id,ar,en])=>'<option value="'+v+'">'+l(ar,en)+'</option>').join('');$('rdSite').value=was;$('rdSite').dataset.lang=Locale.lang}
$('rdPin').textContent=this.message==='invalid'?l('إحداثيات خارج الميدان أو غير مكتملة.','Coordinates outside the map or incomplete.'):s?(s.snapped?l('النقطة خارج الطريق؛ وجهة الوصول المقترحة: ','Off road; proposed arrival point: '):l('نقطة الوصول: ','Arrival point: '))+this.point(s.p)+(s.snapped?' · Δ '+s.on.d.toFixed(1)+' m':''):l('لم تُحدّد وجهة بعد.','No destination selected.');
$('rdPreview').textContent=!ready?l('بانتظار بيانات التموضع','Awaiting localization'):plan?(l('طول مسار المعاينة: ','Preview route: ')+plan.len.toFixed(1)+' m'):s?this.reason('noRoute'):'—';
$('rdSend').textContent=s?.snapped?l('تأكيد النقطة البديلة وإرسال','Confirm road point & send'):l('إرسال الروبوت إلى الوجهة','Dispatch robot to point');$('rdSend').disabled=!s||!ready;$('rdCancel').textContent=l('إلغاء المهمة وإيقاف الروبوت','Cancel mission & stop');$('rdCancel').disabled=!n.command||n.done;
$('rdLive').textContent=n.userGoal?this.reason(n.state)+' · '+this.point(n.userGoal.p)+' · '+(n.waitingRoute?'—':n.done?'0.0':Math.max(0,n.route.len-n.s).toFixed(1))+' m '+l('متبقٍ','remaining')+' · '+(n.missionReplans||0)+' '+l('تحويلات','detours')+' · '+l('المقطوع ','travelled ')+(n.distance-n.startDistance).toFixed(1)+' m'+(n.done?' · '+l('خطأ الوصول ','arrival error ')+Atlas.Y.dist([n.x,n.y],n.userGoal.p).toFixed(2)+' m':''):n.idle?this.reason('cancelled'):l('وضع المهمة المسبقة','Preset mission');
$('rdLog').replaceChildren(...n.diary.slice(0,6).map(v=>{let p=document.createElement('div');p.textContent=v.t.toFixed(1)+' s · '+this.reason(v.code)+(v.detail?' / '+v.detail:'');return p}));
$('rdScale').textContent=this.z.toFixed(1)+'×';$('rdLegend').textContent=l('أخضر: المسار النشط  ·  ذهبي متقطع: المعاينة  ·  برتقالي: انسداد مرصود  ·  أبيض: الأثر','Green: active route   ·   Dashed amber: preview   ·   Orange: sensed closure   ·   White: travelled path');}
}

