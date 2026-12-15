'use strict';
(function(g){
// Extensions to the reference catalog; units and rates are explicit for every channel.
const group=['أجهزة البعثة','Expedition payload'];
const devices=[
 ['wind','محطة الرياح','Wind station','m/s, °',4,'air','flight'],
 ['rain','مقياس الهطول','Precipitation gauge','mm/h',2,'air','payload'],
 ['gimbal','كاميرا مسح مثبتة','Stabilized survey camera','° pitch',8,'air','opt'],
 ['link','مودم اتصالات المحطة','Station telemetry modem','%, ms',5,'all','power'],
 ['bottom','مسبار خلوص القاع','Bottom altimeter','m',8,'sea','sub'],
 ['currentSea','مقياس تيّار البحر','Ocean current meter','m/s, °',4,'sea','sub'],
 ['salinity','مجس ملوحة','Salinity probe','PSU',2,'sea','sub'],
 ['turbidity','مقياس عكارة','Turbidity probe','NTU',2,'sea','sub'],
 ['leak','كاشف تسرب الهيكل','Hull leak detector','0/1',8,'sea','sub']
];
const notes={
 wind:['سرعة الرياح واتجاه تدفّقها في الإطار المحلي؛ الهبّات تخفّض سرعة المسح.','Local wind speed and flow direction; gusts cap survey speed.'],
 rain:['معدل الهطول في حالة الطقس المختارة، وليس توقعاً حياً.','Precipitation from the simulated weather preset, not a live forecast.'],
 gimbal:['معاينة من كاميرا الطائرة باتجاه الأرض. يمكن ضبط ميلها من لوحة البعثة.','Ground-facing camera on the aircraft. Change tilt in the expedition console.'],
 link:['جودة الوصلة وزمن العبور باتجاه واحد؛ إسقاط الوصلة يوقف استقبال الصوت.','Link quality and one-way delay. Dropping the link stops acoustic reception.'],
 bottom:['ارتفاع المنصة عن القاع؛ انخفاض الخلوص يحدّ من النزول.','Height above the seabed; low clearance limits descent.'],
 currentSea:['شدة التيار واتجاهه المحلي؛ التيار القوي يحدّ من سرعة المسح.','Current magnitude and local flow direction; strong currents limit survey speed.'],
 salinity:['ملوحة حقل مائي اصطناعي تتغير مع العمق والموقع.','Synthetic water salinity varies with depth and position.'],
 turbidity:['عكارة الماء المحاكى؛ تزداد عند تهيّج الماء واقتراب القاع.','Simulated suspended sediment increases in disturbed water and near the bed.'],
 leak:['في سيناريو التسرب يوقف الروبوت المسح ويبدأ الصعود إذا توفر مرجع العمق.','A detected leak interrupts the survey and commands ascent if depth is available.']
};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function exposure(s){return s.environment==='rough'?1:s.environment==='calm'?0:s.challenge?.70:.16}
function read(id,w,s){let b=w.b,t=s.t,k=exposure(s),n=Math.sin(t*.37+b.x*.09),sea=s.kind==='sea',d=w.depth;
 switch(id){case 'wind':return [1+9*k+(1+n)*.65,50+n*18];case 'rain':return [k>.5?4+13*k+2*n:0];
 case 'gimbal':return [s.pitch];case 'bottom':return [b.y];case 'currentSea':return [.12+1.3*k+.08*n,60+12*n];
 case 'salinity':return [33.8+.09*d+.22*n];case 'turbidity':return [1.3+8*k+4/(1+b.y)];case 'leak':return [+s.leak];
 case 'link':{const q=clamp(98-.48*Math.hypot(b.x+20,b.z)-18*k-(sea?d:0),10,99);return [q,(sea?260:42)+(100-q)*(sea?5:1.3)]}
 }
}
function heat(x,z){return 21+34*Math.exp(-((x-10)**2+(z-3)**2)/70)+13*Math.exp(-((x+7)**2+(z+2)**2)/13)}
// Flat-ground projection for a nadir radiometer. Distinct from RGB luminance.
function thermal(s){let a=[],{x,z,a:yaw,y}=s.body,h=Math.max(.3,y)*.78;for(let j=0;j<12;j++)for(let i=0;i<20;i++){let right=(i-9.5)/10*h,forward=(5.5-j)/10*h;a.push(heat(x+forward*Math.cos(yaw)-right*Math.sin(yaw),z+forward*Math.sin(yaw)+right*Math.cos(yaw)))}return a}
function flow(s){const id=s.kind==='air'?'wind':'currentSea',w=read(id,{b:s.body,depth:14-s.body.y},s);let a=w[1]*Math.PI/180,v=w[0]*(s.kind==='air'?.055:.19);return [v*Math.cos(a),v*Math.sin(a)]}
function estimate(s){
 if(!['air','sea'].includes(s.kind))return null;
 const p=s.packets,fix=p[s.p.fix]?.v||p[s.p.fix==='gnss'?'beacon':'gnss']?.v,stamp=s.t,old=s.est;
 if(fix)return s.est={v:fix.slice(),t:stamp,anchor:stamp,mode:'fix'};
 const air=s.kind==='air',spd=air&&p.flow?.v&&(p.down?.v||p.baro?.v)?p.flow.v[0]*(p.down?.v||p.baro.v)[0]:!air?p.dvl?.v?.[0]:null,hd=p.imu?.v?.[0];
 if(!old||stamp-old.anchor>4||spd==null||hd==null){s.est=null;return null}
 const dt=Math.max(0,stamp-old.t),a=hd*Math.PI/180;
 return s.est={v:[old.v[0]+spd*dt*Math.cos(a),old.v[1]+spd*dt*Math.sin(a)],t:stamp,anchor:old.anchor,mode:air?'FLOW + IMU':'DVL + IMU'}
}
const api={devices,notes,group,read,exposure,thermal,flow,estimate};g.FleetExp=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
