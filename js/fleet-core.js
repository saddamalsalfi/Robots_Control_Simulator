'use strict';
// Reduced-order, deterministic platform and instrument models. No browser/renderer dependency.
(function(g){
const catalog=g.FleetCatalog||(typeof require==='function'?require('./fleet-catalog'):null);
const E=g.FleetExp||require('./fleet-expedition'),A=g.RobotAcoustics||require('./robot-acoustics');
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),deg=a=>180*a/Math.PI;
const P={
 factory:{name:['الميدان البيئي والصناعي','Industrial & environmental'],task:['مسح جودة الهواء حول وحدات المعالجة','Air-quality inspection around process units'],payload:'gas smoke pm airTemp humidity airPress thermal rad',fix:'beacon',alt:0,goals:[[0,0,0],[14,7,0],[22,-6,0]],obs:[[-3,4,2.3,5],[8,-5,2.1,6],[23,4,1.6,4]]},
 farm:{name:['المزرعة الدقيقة','Precision farm'],task:['قياس التربة والغطاء النباتي في ثلاث قطع','Sample soil and canopy in three plots'],payload:'soilWet soilTemp soilPH multi',fix:'gnss',alt:0,goals:[[-4,-5,0],[7,-5,0],[18,6,0]],obs:[[-2,2,1.5,3],[10,2,2.0,3],[20,-4,1.3,2]]},
 air:{name:['محطة المسح الجوي','Aerial survey'],task:['مسح ثلاث نقاط على ارتفاعات مختلفة','Survey three stations at different altitudes'],payload:'down baro flow wind rain thermal airTemp humidity airPress',fix:'gnss',alt:5,goals:[[-4,0,7],[9,-6,10],[20,5,6]],obs:[[-2,5,1.4,9],[9,2,1.4,13],[18,-4,1.3,8]]},
 sea:{name:['مختبر قاع البحر','Subsea observatory'],task:['مسح الموصلية والحرارة على ثلاثة أعماق','Profile water conductivity and temperature at three depths'],payload:'conduct waterTemp salinity turbidity bottom currentSea',fix:'beacon',alt:4,goals:[[-4,0,5],[9,-6,8],[20,5,6]],obs:[[-2,5,2.0,8],[10,3,2.4,10],[14,-7,1.8,5]]}
};
const groups={ground:'factory farm',dry:'factory farm air',all:'factory farm air sea',water:'sea'};
const defs={};function reg(ids,units,hz,which,role){let u=units.split('|');ids.split(' ').forEach((id,i)=>defs[id]={unit:u[i]??u[0],hz,applies:(groups[which]||which).split(' '),role})}
reg('rgb mono event','RGB|%|evt/s',10,'all','opt');reg('stereo tof structured rgbd','m',8,'all','range');reg('laser lidar2 lidar3','m',10,'dry','range');reg('doppler mmwave','m/s|m',6,'dry','radar');reg('sonic ir','m',10,'ground','range');reg('line cliff induct cap','%|m|0/1|%',8,'ground','near');reg('bump tactile skin press','0/1|cells|%|kPa',12,'ground','contact');reg('load force','N|N,N·m',5,'ground','tool');reg('mic array','dB*|°',5,'dry','audio');reg('hydro','dB*',5,'sea','audio');
reg('accel gyro imu mag tilt','m/s²|°/s|°,°/s|µT|°',12,'all','att');reg('rotary','rev/s',12,'ground','drive');reg('linear joint limit','mm|°|0/1',10,'ground','tool');reg('gnss','m',4,'all','pos');reg('beacon','m',6,'all','pos');reg('current volts motorTemp batTemp vibration','A|V|°C|°C|g RMS',4,'all','power');
reg('airTemp humidity airPress gas smoke pm thermal rad','°C|%RH|hPa|ppm*|%|µg/m³|°C|cps',4,'factory','payload');reg('soilWet soilTemp soilPH multi','% VWC|°C|pH|NDVI',4,'farm','payload');reg('baro down flow','m|m|rad/s',10,'air','flight');reg('imageSonar sonar waterPress dvl conduct waterTemp','m|m|kPa|m/s|mS/cm|°C',8,'sea','sub');
for(const [id,,,unit,hz,which,role] of E.devices)reg(id,unit,hz,which,role);
for(const id of ['airTemp','airPress','humidity','thermal'])defs[id].applies.push('air');
defs.mic.unit=defs.hydro.unit='dBFS';
const useful={factory:'mic array link rgb rgbd lidar2 bump imu rotary beacon airTemp humidity gas pm thermal current volts',farm:'mic array link rgb stereo lidar2 cliff bump imu gnss rotary linear soilWet soilTemp soilPH multi current',air:'rgb gimbal stereo mmwave imu gnss baro down flow wind rain airTemp airPress humidity thermal link mic array current volts',sea:'mono imageSonar sonar imu beacon waterPress dvl hydro conduct waterTemp bottom currentSea salinity turbidity leak link current volts'};
const rangeIds='lidar2 lidar3 laser stereo tof structured rgbd mmwave sonic ir sonar imageSonar'.split(' ');
const roleMap={opt:['ملخص بصري','Optical feature'],range:['تجنّب العوائق','Obstacle avoidance'],radar:['حركة نسبية / مدى','Relative motion / range'],near:['استشعار السطح والقرب','Surface & proximity'],contact:['حماية التماس','Contact interlock'],tool:['مراقبة الأداة','Tool telemetry'],audio:['رصد صوتي','Acoustic monitoring'],att:['حركة واتجاه','Motion & heading'],drive:['حركة العجلات','Wheel odometry'],pos:['تموضع أفقي','Horizontal localization'],power:['مراقبة المنظومة','System health'],payload:['عيّنة مهمة','Mission sample'],flight:['قياس طيران','Flight measurement'],sub:['قياس مائي','Subsea measurement']};
const ID=catalog.map(e=>e.id);if(ID.some(id=>!defs[id]))throw Error('Incomplete instrument registry');
const noise=(id,t)=>Math.sin((ID.indexOf(id)+19)*17.13+Math.floor(t*defs[id].hz+1e-7)*1.618);
function scan(b,ob,a,far,dy=0){let hit=far;for(const [x,z,r,h] of ob){let X=x-b.x,Z=z-b.z,along=X*Math.cos(a)+Z*Math.sin(a),side=-X*Math.sin(a)+Z*Math.cos(a),d=r*r-side*side;if(d<0||along<=0)continue;let v=Math.max(0,along-Math.sqrt(d)),y=b.y+.42+dy*v;if(y>=0&&y<=h)hit=Math.min(hit,v)}return hit}
function distance(b,q){return Math.hypot(b.x-q[0],b.z-q[1])}
function world(f){let b=f.body,ob=f.obstacles(),y=b.y,sea=f.kind==='sea',depth=sea?14-y:0,k=f.challenge?1:0;
let peak=Math.exp(-((b.x-10)**2+(b.z-3)**2)/70),soil=.45+.26*Math.sin(b.x*.17)+.14*Math.cos(b.z*.21),light=clamp(.68+.18*Math.sin(b.x*.19)-.07*k-(sea?depth*.032:0),.10,.98);
let sweep=(far,angles,dy=0)=>angles.map(a=>scan(b,ob,b.a+a,far,dy));
let contact=ob.some(([x,z,r,h])=>Math.hypot(b.x-x,b.z-z)<r+.63&&y<h+.25);
return {b,ob,depth,k,peak,soil,light,sweep,contact,src:Math.atan2(4-b.z,8-b.x),sound:40+23*peak+2*b.v+4*k,
front:scan(b,ob,b.a,30),sw:sweep(26,[-.55,-.27,0,.27,.55]),line:Math.exp(-Math.abs(b.z+5)*3),metal:ob.some(([x,z,r,h])=>h>=4&&Math.abs(Math.hypot(b.x-x,b.z-z)-r)<1.2&&y<h)}}
// Only transducers see the world; the controller below only receives valid packet values.
function measure(id,w,f){let {b,depth,k,peak,soil,light,sw,sweep}=w,v=b.v,t=f.t,n=noise(id,t),sea=f.kind==='sea',q=w.front,effort=.18+.27*v+.20*Math.abs(b.vy)+.15*k;
const ranged=(a,m)=>({v:a.map(x=>clamp(x+n*.025,0,m)),limit:m});const val=(...v)=>({v});const missing=reason=>({v:null,reason});
const ext=E.read(id,w,f);if(ext)return val(...ext);
if(f.kind==='air'){const k=E.exposure(f),[temp,rh]=({mild:[24,47],arid:[35,24],humid:[28,67]})[f.climate];if(id==='airTemp')return val(temp-.06*b.y-3*k+Math.sin(t*.1));if(id==='airPress')return val(1014-.12*b.y-6*k);
if(id==='humidity')return val(clamp(rh+37*k+3*n,0,100));if(id==='thermal'){const pixels=E.thermal(f);return {v:[Math.max(...pixels)],pixels}}}
switch(id){
case 'rgb':return val(...[1,sea?1.32:1.04,sea?1.48:.83].map(c=>Math.round(clamp(light*c,0,1)*255)));
case 'mono':return val(light*100);case 'event':{let prev=f.lightPrev;f.lightPrev=light;return val(prev==null?0:Math.round(65000*Math.abs(Math.log(light/prev))))}
case 'stereo':case 'tof':case 'structured':case 'rgbd':{let max=({stereo:14,tof:8,structured:6,rgbd:10})[id]*(sea?.46:1)*(1-.18*k);let p=ranged(sweep(max,id==='tof'?[0]:[-.22,0,.22]),max);if(id==='rgbd')p.rgb=[1,sea?1.32:1.04,sea?1.48:.83].map(c=>Math.round(clamp(light*c,0,1)*255));return p}
case 'laser':return ranged([q],30);case 'lidar2':return ranged(sweep(24,[-.7,-.35,0,.35,.7]),24);case 'lidar3':return ranged([-.20,0,.20].flatMap(h=>sweep(26,[-.35,0,.35],h)),26);
case 'doppler':{if(q>=29.9){f.dopPrev=null;return missing('noEcho')}let prev=f.dopPrev;f.dopPrev={q,t};return val(prev&&t>prev.t?(q-prev.q)/(t-prev.t):0)}
case 'mmwave':return ranged(sweep(30,[-.24,0,.24]),30);case 'sonic':return ranged([Math.min(...sweep(4,[-.2,0,.2]))],4);
case 'ir':return ranged([q],1.8);case 'line':return val(14+82*w.line);case 'cliff':return val(.16+(Math.abs(b.z)>11?1.5:0));case 'induct':return val(+w.metal);case 'cap':return val(clamp(8+65/(1+q*q)+16*soil,0,100));case 'bump':return val(+w.contact);case 'tactile':return val(w.contact?4:0);case 'skin':return val(w.contact?24:0);case 'press':return val(w.contact?8+3*v:0);case 'load':return val(18+5*b.tool);case 'force':return val(4+11*b.tool,w.contact?1.4:.17*b.tool);
case 'mic':case 'hydro':{let pcm=A.capture(f.kind,t,b.v,peak,f.testTone||(f.kind==='sea'&&f.packets.leak?.v?.[0]===1)||((f.challenge||f.environment==='rough')&&peak>.4));let a=A.analyze(pcm);return {v:[a.db],dominant:a.dominant,bands:a.power,alarm:a.alarm,pcm}}case 'array':return val(deg(wrap(w.src-b.a))+n);
case 'accel':return val(b.dv,b.v*b.da,9.81);case 'gyro':return val(deg(b.da));case 'imu':return val(deg(b.a)+n*.2,deg(b.da));case 'mag':return val(43*Math.cos(b.a),43*Math.sin(b.a),-18);case 'tilt':return val(deg(Math.atan2(b.vy,3)),deg(Math.atan2(b.v*b.da,9.81)));
case 'rotary':return val(v/(2*Math.PI*.23));case 'linear':return val(b.tool*210);case 'joint':return val(12+65*b.tool);case 'limit':return val(+(b.tool>.97));case 'gnss':return sea&&depth>.18?missing('submerged'):val(b.x+.09*n,b.z-.07*n);case 'beacon':return val(b.x+.045*n,b.z+.055*n);
case 'current':return val(1.2+effort*5);case 'volts':return val(25.3-(1-b.soc)*4-.3*effort);case 'motorTemp':return val(b.temp);case 'batTemp':return val(23+(b.temp-22)*.35);case 'vibration':return val(.008+.014*v+.018*Math.abs(b.da)+.007*k);
case 'airTemp':return val(22+7*peak+1.2*k);case 'humidity':return val(52-9*peak+12*k);case 'airPress':return val(1012.4-.13*b.y-3*k);case 'gas':return val(2+peak*(17+14*k));case 'smoke':return val(2+peak*(18+34*k));case 'pm':return val(8+peak*(35+30*k));case 'thermal':return val(25+peak*38);case 'rad':return val(Math.round(7+19*peak+2*n));
case 'soilWet':case 'soilTemp':case 'soilPH':if(b.tool<.92)return missing('soilContact');return val(id==='soilWet'?12+25*soil+4*k:id==='soilTemp'?19+5*(1-soil):6.15+.8*soil);
case 'multi':{let red=.2+.12*(1-soil),nir=.38+.43*soil;return val((nir-red)/(nir+red))}
case 'baro':return val(b.y+.06*n);case 'down':return val(b.y+.018*n);case 'flow':return val(v/Math.max(.25,b.y)+.002*n);
case 'imageSonar':return ranged(sweep(32,[-.8,-.6,-.4,-.2,0,.2,.4,.6,.8]),32);case 'sonar':return ranged(sweep(18,[-.27,0,.27]),18);case 'waterPress':return val(101.325+10.055*depth);case 'dvl':return b.y>13?missing('noEcho'):val(v,.009*n,b.vy);case 'conduct':return val(47+.44*depth+2*peak);case 'waterTemp':return val(23-.64*depth+1.4*peak);
default:throw Error(id)}}
function decide(kind,s,goal,phase){const p=P[kind],v=id=>s[id]?.v,fix=v(p.fix)||v(p.fix==='beacon'?'gnss':'beacon'),heading=v('imu')?v('imu')[0]*Math.PI/180:v('mag')?Math.atan2(v('mag')[1],v('mag')[0]):null;
let alt=kind==='air'?(v('baro')||v('down'))?.[0]:kind==='sea'&&v('waterPress')?(v('waterPress')[0]-101.325)/10.055:kind==='sea'?undefined:0;
const stop=(state)=>({state,speed:0,turn:0,lift:0,tool:0});
if(v('leak')?.[0])return {...stop('leakAscent'),lift:alt!=null&&alt>.12?.8:0};
if(phase.done)return stop('done');if(!fix&&!phase.estimate)return stop('noFix');if(heading==null)return stop('noHeading');if(alt==null)return stop('noHeight');
let obs=rangeIds.flatMap(id=>s[id]?.v&&s[id].limit>2?[s[id]]:[]);if(!obs.length)return stop('noRange');
if(['bump','press','tactile','skin'].some(id=>v(id)?.[0]>0))return stop('contact');
if(v('ir')?.[0]<.82)return stop('contact');if(v('cliff')?.[0]>.65)return stop('cliff');
let lift=clamp((goal[2]-alt)*.9,-1.25,1.25)*(kind==='sea'?-1:1),dx=goal[0]-(fix||phase.estimate)[0],dz=goal[1]-(fix||phase.estimate)[1],d=Math.hypot(dx,dz);
if(d<.85&&Math.abs(goal[2]-alt)<.40){let payload=p.payload.split(' ').filter(id=>s[id]?.v);return {state:payload.length?'sample':'noPayload',speed:0,turn:0,lift,tool:1,atSite:true,payload}}
let err=wrap(Math.atan2(dz,dx)-heading),front=Math.min(...obs.map(o=>{let a=o.v;return a[Math.floor(a.length/2)]>=o.limit-.07?Infinity:a[Math.floor(a.length/2)]})),avoid=front<3.3&&Math.abs(err)<1.1;
let turn=avoid?-.9:clamp(err*1.7,-1.3,1.3),speed=avoid?.4:Math.min(3,d)*clamp(1-Math.abs(err)*.50,.02,1);
if(kind==='sea'&&v('bottom')?.[0]<1.4)lift=Math.max(0,lift);let limited=!fix||v('wind')?.[0]>7||v('currentSea')?.[0]>1||obs.every(o=>o.limit<=10)||v('gas')?.[0]>18||v('vibration')?.[0]>.061;if(limited)speed=Math.min(speed,1.4);
return {state:avoid?'avoid':limited?'caution':'drive',speed,turn,lift,tool:0}}
class Sim{
constructor(kind='factory'){this.reset(kind)}
reset(kind){if(!P[kind])throw Error('platform');this.environment='auto';this.climate='mild';this.est=null;this.leak=false;this.testTone=false;this.pitch=55;this.kind=kind;this.p=P[kind];this.t=0;this.body={x:-20,z:0,a:0,y:kind==='sea'?14-this.p.alt:this.p.alt,v:0,vy:0,da:0,dv:0,tool:0,temp:22,soc:1};this.on=new Set(useful[kind].split(' '));this.packets={};this.seq={};this.dopPrev=null;this.lightPrev=null;this.leg=0;this.dwell=0;this.records=[];this.challenge=false;this.done=false;this.cmd={state:'drive',speed:0,turn:0,lift:0,tool:0};this.sense();this.plan()}
obstacles(){return this.challenge?[...this.p.obs,[3,1.5+2*Math.sin(this.t*.32),1.1,this.kind==='air'?12:this.kind==='sea'?11:2.4]]:this.p.obs}
toggle(id,on){if(!defs[id]?.applies.includes(this.kind))return false;if(on)this.on.add(id);else{this.on.delete(id);delete this.packets[id];if(id==='doppler')this.dopPrev=null;if(id==='event')this.lightPrev=null}this.sense();this.plan();return true}
sense(){let w=world(this);for(let id of this.on){let old=this.packets[id],hz=defs[id].hz;if(old&&Math.floor((this.t+1e-7)*hz)===Math.floor((old.t+1e-7)*hz))continue;let o=measure(id,w,this);this.seq[id]=(this.seq[id]||0)+1;this.packets[id]={...o,t:this.t,n:this.seq[id]}}}
plan(){const estimate=E.estimate(this)?.v;let c=this.cmd=decide(this.kind,this.packets,this.p.goals[this.leg],{done:this.done,estimate});return c}
step(dt=.05){let b=this.body,c=this.plan(dt),v0=b.v;this.t+=dt;
b.v=c.speed;b.da=c.turn;b.vy=c.lift;b.dv=(b.v-v0)/dt;b.a=wrap(b.a+b.da*dt);b.side=c.side||0;
b.x+=(b.v*Math.cos(b.a)+b.side*Math.sin(b.a))*dt;b.z+=(b.v*Math.sin(b.a)-b.side*Math.cos(b.a))*dt;if(Math.hypot(b.v,b.side)>.02&&(this.kind==='air'||this.kind==='sea')){let [vx,vz]=E.flow(this);b.x+=dt*vx;b.z+=dt*vz;}b.y=clamp(b.y+b.vy*dt,0,14);b.tool=clamp(b.tool+Math.sign(c.tool-b.tool)*Math.min(Math.abs(c.tool-b.tool),1.7*dt),0,1);b.temp+=((22+5*b.v+Math.abs(b.vy)*2)-b.temp)*.10*dt;b.soc=Math.max(.1,b.soc-(.00006+.00004*b.v)*dt);
for(let [x,z,r,h] of this.obstacles()){let dx=b.x-x,dz=b.z-z,d=Math.hypot(dx,dz);if(d<r+.6&&b.y<h+.1){b.x=x+dx/(d||1)*(r+.6);b.z=z+dz/(d||1)*(r+.6);b.v=b.side=0}}
this.sense();c=this.plan();if(c.atSite&&c.payload.length){this.dwell+=dt;if(this.dwell>=1.6){this.records.push({station:this.leg+1,t:this.t,samples:Object.fromEntries(c.payload.map(id=>[id,{...this.packets[id]}]))});this.dwell=0;if(this.leg===2)this.done=true;else this.leg++;this.plan()}}else this.dwell=0}
}
let api={catalog,defs,P,Sim,decide,roleMap,rangeIds};g.Fleet=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);

