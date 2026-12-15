'use strict';
// Shared robot-to-station receive console. Sound output is opt-in; no microphone or network API.
(function(g){
const A=g.RobotAcoustics;
function mount(cfg){
 const $=s=>dlg.querySelector('[data-p="'+s+'"]'),dlg=document.createElement('dialog'),btn=document.createElement('button');
 btn.type='button';btn.id='payloadOpen';btn.setAttribute('aria-haspopup','dialog');dlg.id='payloadConsole';dlg.className='payloadConsole';(document.querySelector(cfg.host)||document.body).append(btn);document.body.append(dlg);
 dlg.innerHTML='<div class="pcHead"><div><small>RCS　/　PAYLOAD OPS</small><h2 data-p="title"></h2></div><button data-p="close">×</button></div><section data-p="exp"><b data-p="envTitle"></b><div class="pcControls"><select data-p="env"></select><select data-p="climate"></select><label data-p="angleLabel"><span data-p="angle"></span> <input type="range" min="20" max="85" step="5" value="55" data-p="pitch"></label><button data-p="leak"></button></div><output data-p="values"></output><canvas width="480" height="96" data-p="plot"></canvas><small data-p="legend"></small></section><section><b data-p="audioTitle"></b><p data-p="help"></p><div class="pcControls"><button data-p="mic"></button><button data-p="network"></button><button data-p="tone"></button><button data-p="send"></button><button data-p="listen"></button><button data-p="monitor"></button><button data-p="sample"></button><button data-p="wav"></button><button data-p="advance"></button></div><output data-p="rx" dir="ltr"></output><canvas width="480" height="76" data-p="wave"></canvas><output data-p="events" aria-live="polite"></output></section>';
 let bus=new A.Link(),aud=null,monitor=false,lastAudio=0,sound=false,mic=true,network=true,tone=false,seen=0,identity=null,lastUi=-1,lastSource=null,lang='',hist=[],bucket=-1,previousT=-1;
 const txt=(a,b)=>document.documentElement.lang==='en'?b:a;
 function write(k,s){if($(k).textContent!==s)$(k).textContent=s}
 function locale(){lang=document.documentElement.lang;btn.textContent=cfg.fleet?txt('أجهزة البعثة والصوت','Payload & audio'):txt('الصوت والتنبيهات','Audio & alerts');write('title',btn.textContent);$('close').setAttribute('aria-label',txt('إغلاق','Close'));write('envTitle',txt('أجهزة المسح والملاحة','Survey & navigation payload'));write('angle',txt('ميل كاميرا المسح','Survey camera tilt'));write('audioTitle',txt('قناة الصوت: الروبوت ← استقبال المحطة','Acoustic downlink · robot to station'));write('help',txt('إشارة محاكاة؛ لا يُستخدم ميكروفون الجهاز. التحليل بوحدة dBFS. يتطلب تسليم الحزم تقدّم زمن المحاكاة.','Synthetic signal; no device microphone. Levels in dBFS. Packet delivery requires advancing simulation time.'));
 const env=$('env');env.setAttribute('aria-label',txt('بيئة البعثة','Mission environment'));env.replaceChildren(...[['auto',txt('تلقائي حسب السيناريو','Scenario default')],['calm',txt('هواء / ماء هادئ','Calm conditions')],['rough',txt('هبّات ومطر / تيار قوي','Gusts & rain / strong current')]].map(([v,label])=>new Option(label,v)));
 $('climate').setAttribute('aria-label',txt('المناخ المفترض','Assumed climate'));$('climate').replaceChildren(...[['mild',txt('مناخ معتدل','Temperate climate')],['arid',txt('مناخ حار جاف','Hot arid climate')],['humid',txt('مناخ رطب','Humid climate')]].map(([v,l])=>new Option(l,v)));
 write('send',txt('إرسال تنبيه من الروبوت','Send robot alert'));write('sample',txt('سماع آخر عينة','Play received sample'));write('advance',txt('تقدّم 0.5 ث','Step 0.5 s'));$('advance').hidden=!cfg.step
 }
 function reset(){bus.reset();lastAudio=0;seen=0;tone=false;mic=true;network=true;lastUi=-1;hist=[];bucket=-1;previousT=-1}
 function inputs(d){const s=d.sim,id=d.kind==='sea'?'hydro':'mic',p=s?.packets[id],lp=s?.packets.link?.v;return {id,p,on:s?!!p:mic,link:(s?!!lp:network)?{delay:lp?lp[1]/1000:.10}:null}}
 function tick(){let d=cfg.get();if(!d)return;if(d.kind!==identity||d.t<previousT){reset();identity=d.kind}previousT=d.t;lastSource=d;
 const {link,p,on}=inputs(d);bus.tick(d.t,d.kind,d.speed||0,d.near||0,tone||!!d.fault,on,link,p?.pcm);
 if(d.sim&&Math.floor(d.t)!==bucket){bucket=Math.floor(d.t);let v=d.sim.packets;hist.push([v.airTemp?.v?.[0]??v.waterTemp?.v?.[0],v.humidity?.v?.[0]??v.salinity?.v?.[0]]);if(hist.length>60)hist.shift()}
 if(monitor&&dlg.open&&bus.latest&&bus.latest.id!==lastAudio&&aud?.state==='running'){lastAudio=bus.latest.id;play(bus.latest.data.pcm,A.N/A.hz)}
 if(seen!==(bus.alerts.at(-1)?.id||0)){seen=bus.alerts.at(-1)?.id||0;if(seen&&sound&&aud?.state==='running')play(A.capture('road',0,0,0,true),.24)}
 if(lang!==document.documentElement.lang)locale();if(dlg.open&&(performance.now()-lastUi>120||lastUi<0)){render(d);lastUi=performance.now()}
 }
 function play(pcm,seconds){if(!aud||!pcm)return;let len=Math.round(A.hz*seconds),buf=aud.createBuffer(1,len,A.hz),v=buf.getChannelData(0);for(let i=0;i<len;i++)v[i]=pcm[i%pcm.length]*.35*Math.min(1,i/60,(len-i)/80);const src=aud.createBufferSource();src.buffer=buf;src.connect(aud.destination);src.onended=()=>src.disconnect();src.start()}
 async function unlock(){try{aud||=new (window.AudioContext||window.webkitAudioContext)();await aud.resume();return aud.state==='running'}catch{return false}}
 function drawWave(a){let c=$('wave'),p=c.getContext('2d');p.fillStyle='#0a1c22';p.fillRect(0,0,c.width,c.height);if(!a)return;p.strokeStyle='#79e7c4';p.beginPath();a.pcm.forEach((x,i)=>{let y=38-x*63;if(i)p.lineTo(i*1.36,y);else p.moveTo(0,y)});p.stroke();a.power.forEach((v,i)=>{p.fillStyle=['#90bbf3','#86d4d2','#e6c576','#f2a775'][i];p.fillRect(365+28*i,65-v*100,18,v*100)})}
 function plot(s){const c=$('plot'),p=c.getContext('2d');p.fillStyle='#10252c';p.fillRect(0,0,480,96);
 if(s.kind==='air'){const a=s.packets.thermal?.pixels;if(a)for(let j=0;j<12;j++)for(let i=0;i<20;i++){let v=(a[j*20+i]-20)/36;p.fillStyle='hsl('+(255-245*v)+',78%,'+(25+40*v)+'%)';p.fillRect(i*9,j*8,9,8)}}
 else{const e=s.packets.imageSonar;if(e?.v){p.strokeStyle='#69dba9';e.v.forEach((r,i)=>{let a=(i-4)*.2,h=84*r/e.limit;p.beginPath();p.moveTo(90,91);p.lineTo(90+h*Math.sin(a),91-h*Math.cos(a));p.stroke()})}}
 for(let k=0;k<2;k++){p.strokeStyle=k?'#8ad9d2':'#ffd36d';p.beginPath();let moving=false;hist.forEach(([a,b],i)=>{let v=k?b:a;if(v==null){moving=false;return}let y=90-v*(k?.8:2);if(moving)p.lineTo(205+4.5*i,y);else p.moveTo(205+4.5*i,y);moving=true});p.stroke()}
 }
 function render(d){let s=d.sim,{on,link}=inputs(d),a=bus.latest?.data,air=d.kind==='air',sea=d.kind==='sea';$('exp').hidden=!(s&&(air||sea));
 if(s&&(air||sea)){let fmt=(id)=>{let p=s.packets[id];return p?.v?p.v.map(n=>n.toFixed(1)).join(' / ')+' '+Fleet.defs[id].unit:'—'};
 $('env').value=s.environment;$('climate').hidden=!air;$('climate').value=s.climate;$('angleLabel').hidden=!air;$('pitch').value=s.pitch;$('leak').hidden=!sea;write('leak',s.leak?txt('إصلاح التسرب','Clear leak'):txt('محاكاة تسرب','Inject leak'));
 const ids=air?['wind','rain','airTemp','humidity','airPress','thermal']:['waterPress','bottom','currentSea','salinity','waterTemp','turbidity'];
 write('values',ids.map(id=>Fleet.catalog.find(e=>e.id===id).name[lang==='en'?1:0]+': '+fmt(id)).join('   ·   '));
 write('legend',(air?txt('خريطة حرارة أرضية','Ground heat map'):txt('أشعة السونار التصويري','Imaging sonar fan'))+'　|　'+txt('آخر 60 ثانية: حرارة بالذهبي، ورطوبة أو ملوحة بالأخضر','Last 60 s: temperature (gold), RH or salinity (teal)'));plot(s)}
 write('monitor',txt('استماع للحزم الواردة','Monitor received packets')+' '+(monitor?'●':'○'));$('monitor').setAttribute('aria-pressed',monitor);$('listen').setAttribute('aria-pressed',sound);write('wav',txt('حفظ العينة WAV','Save sample WAV'));$('wav').disabled=!a;
 write('mic',(sea?txt('هيدروفون','Hydrophone'):txt('ميكروفون','Microphone'))+' '+(on?'●':'○'));write('network',txt('وصلة المحطة','Station link')+' '+(link?'●':'○'));write('tone',txt('اختبار نغمة 1 kHz','1 kHz test source')+' '+((s?s.testTone:tone)?'●':'○'));write('listen',txt('سماع التنبيهات','Audible alerts')+' '+(sound?'●':'○'));$('sample').disabled=!a;$('send').disabled=!link;
 write('rx',(link?'LINK '+Math.round(link.delay*1000)+' ms':'OFFLINE')+'　 RX '+(a?'#'+bus.latest.id+'　'+a.db.toFixed(1)+' dBFS　'+a.dominant+' Hz':'—')+'　 DROP '+bus.drops);
 drawWave(a);write('events',bus.alerts.slice(-3).map(p=>p.t.toFixed(1)+' s · '+(p.source==='tone'?txt('استلمت المحطة إنذار نغمة مكتشفة','Station received detected-tone alarm'):txt('استلمت المحطة تنبيه الروبوت','Station received robot alert'))).join('\n')||txt('لا تنبيهات مستلمة','No received alerts'))
 }
 function update(){lastUi=-1;tick();if(lastSource)render(lastSource)}
 btn.onclick=()=>{dlg.showModal();update()};$('close').onclick=()=>dlg.close();$('env').onchange=e=>{cfg.get().sim.environment=e.target.value;update()};$('pitch').oninput=e=>{cfg.get().sim.pitch=+e.target.value;cfg.redraw?.();update()};
 $('climate').onchange=e=>{cfg.get().sim.climate=e.target.value;update()};$('leak').onclick=()=>{let s=cfg.get().sim;s.leak=!s.leak;update()};$('tone').onclick=()=>{let s=cfg.get().sim;if(s)s.testTone=!s.testTone;else tone=!tone;update()};
 $('mic').onclick=()=>{let d=cfg.get(),{id,on}=inputs(d);if(d.sim){d.sim.toggle(id,!on);cfg.changed?.()}else mic=!mic;update()};
 $('network').onclick=()=>{let d=cfg.get(),{link}=inputs(d);if(d.sim){d.sim.toggle('link',!link);cfg.changed?.()}else network=!network;update()};
 dlg.addEventListener('close',()=>{monitor=false});$('monitor').onclick=async()=>{monitor=!monitor&&await unlock();update()};$('wav').onclick=()=>{let p=bus.latest;if(!p)return;let a=document.createElement('a'),url=URL.createObjectURL(new Blob([A.wav(p.data.pcm)],{type:'audio/wav'}));a.href=url;a.download='robots-control-simulator-'+lastSource.kind+'-rx-'+p.id+'.wav';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)};
 $('send').onclick=()=>{let d=cfg.get();bus.put(d.t,'alarm','operator',inputs(d).link);update()};$('listen').onclick=async()=>{sound=!sound&&await unlock();update()};$('sample').onclick=async()=>{if(await unlock())play(bus.latest?.data.pcm,.32)};$('advance').onclick=()=>{cfg.step?.();update()};
 locale();return {tick,reset,export:()=>({received:bus.received,alerts:bus.alerts,dropped:bus.drops})}
}
g.PayloadDesk={mount};
})(globalThis);
