'use strict';
// Local synthetic inspection lab. All lengths/angles are simulation estimates (m, radians).
(function (host) {
const M=typeof module!=='undefined'?require('./dc-missions'):host.Missions;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), TAU=2*Math.PI;
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const spec=[['west','W',-5,8,6],['center','C',0,12,4],['east','E',5,48,7]];
const shoulder=1.03,L1=.53,L2=.51, folded=[0,1.94,-2.54,.60,0,0];
const example={ar:'افحص مؤشرات الخوادم في الغرفة الأقل زيارة',en:'Inspect server indicators in the least visited room'};
function parse(text){
 const s=String(text).trim().toLowerCase().replace(/[َ-ْ]/g,'').replace(/[أإآ]/g,'ا').replace(/[-–]/g,' ').replace(/[؟?!.,،]/g,'').replace(/\s+/g,' ').trim();
 // Restricted grammar, never silently execute unsupported instructions.
 const verbs=['افحص مؤشرات الخوادم في ','inspect server indicators in '];
 const v=verbs.find(p=>s.startsWith(p)); if(!v)return null;
 return ({'the least visited room':'visits','the room with the fewest servers':'count','الغرفة الاقل زيارة':'visits','الغرفة الاقل عددا للخوادم':'count'})[s.slice(v.length)]||null;
}
function directory(center=4){return spec.map(([key,abbr,x,count,v])=>({key,abbr,x,count,visits:key==='center'?center:v}));}
function select(rooms,metric){if(!['visits','count'].includes(metric))return null;const a=[...rooms].sort((a,b)=>a[metric]-b[metric]);return a[0][metric]===a[1][metric]?null:a[0]}
function slots(room){return Array.from({length:room.count},(_,i)=>({room:room.key,model:M.model(room,i),id:room.abbr+'-'+String(i+1).padStart(2,'0'),rack:1+Math.floor(i/8),row:i%8,x:room.x+1.26,y:.56+.156*(i%8),z:.15-1.34*Math.floor(i/8)}))}
// The planner's inventory hierarchy contains locations and history, never LED/heat truth.
function sceneGraph(rooms){return {id:'DC-01',floors:[{id:'F1',rooms:rooms.map(r=>{
 const racks=[];for(const s of slots(r)){if(!racks[s.rack-1])racks.push({id:r.abbr+'/R'+s.rack,servers:[]});racks[s.rack-1].servers.push(s)}
 return {...r,racks}
})}]}}
function fixture(s){let n=Number(s.id.split('-').pop());return {led:n%7===3?'red':'green',temp:n%8===6?54:30+(n*3)%8,covered:n%11===4}}
function joints(y){const x=.70,dy=y-shoulder,b=-Math.acos(clamp((x*x+dy*dy-L1*L1-L2*L2)/(2*L1*L2),-1,1)),a=Math.atan2(dy,x)-Math.atan2(L2*Math.sin(b),L1+L2*Math.cos(b));return [0,a,b,-a-b,0,0]}
function optic(p,q){
 const pitch=q[1]+q[2]+q[3], a=q[1],b=a+q[2], yaw=p.yaw+q[0],x=L1*Math.cos(a)+L2*Math.cos(b)+.10*Math.cos(pitch);
 return {x:p.x+x*Math.cos(yaw),y:shoulder+L1*Math.sin(a)+L2*Math.sin(b)+.10*Math.sin(pitch),z:p.z-x*Math.sin(yaw),yaw:yaw+q[4],pitch,roll:q[5]};
}
function measure(p,q,room,t){
 const c=optic(p,q);let seen=null;
 for(const s of slots(room)){
  const dx=s.x-c.x,dz=s.z-c.z,dy=s.y-c.y,d=Math.hypot(dx,dz);
  if(d<.25||d>1.05||Math.abs(angle(Math.atan2(-dz,dx)-c.yaw))>.14||Math.abs(Math.atan2(dy,d)-c.pitch)>.105)continue;
  seen=s;break;
 }
 if(!seen)return {id:null,time:t,led:null,temp:null,grid:null,quality:'noTarget'};
 const f=fixture(seen);if(f.covered)return {id:seen.id,model:seen.model,time:t,led:null,temp:null,grid:null,quality:'occluded'};
 const grid=Array.from({length:96},(_,i)=>{let xx=(i%12-6)/3,yy=(Math.floor(i/12)-4)/2.2;return Math.round(10*(25+(f.temp-25)*Math.exp(-xx*xx-yy*yy)))/10});
 return {id:seen.id,model:seen.model,time:t,led:f.led,temp:Math.max(...grid),grid,quality:'observed'};
}
// Sensor ray / axis-aligned box intersection in the horizontal plane.
function hit(x,z,dx,dz,b){let lo=0,hi=7;for(const [p,d,min,max] of [[x,dx,b[0],b[1]],[z,dz,b[2],b[3]]]){if(Math.abs(d)<1e-8){if(p<min||p>max)return 7}else{const a=(min-p)/d,c=(max-p)/d;lo=Math.max(lo,Math.min(a,c));hi=Math.min(hi,Math.max(a,c));if(lo>hi)return 7}}return lo}
function scan(p,boxes,enabled){
 const rays=[]; for(let h=0;h<2;h++){if(!enabled[h])continue;
  const u=h?-.26:.26,v=h?.27:-.27,co=Math.cos(p.yaw),si=Math.sin(p.yaw),x=p.x+u*co+v*si,z=p.z-u*si+v*co;
  for(let i=0;i<=40;i++){const a=p.yaw+h*Math.PI+(i-20)*Math.PI/40,dx=-Math.sin(a),dz=-Math.cos(a);let d=7;for(const b of boxes)d=Math.min(d,hit(x,z,dx,dz,b));rays.push({x,z,dx,dz,d,rel:angle(a-p.yaw),head:h})}
 }return rays;
}
class Lab{
 constructor(){this.scenario='history';this.rooms=directory();this.enabled=[true,true];this.reset()}
 configure(k){if(!Object.hasOwn(M.configs,k))throw Error('unknown scenario');this.scenario=k;this.reset();this.rooms=M.rooms(k,4)}
 reset(){this.confirming=false;this.roomVisits=[];this.targets=[];this.t=0;this.p={x:0,z:5,yaw:0};this.q=folded.slice();this.phase='idle';this.speed=0;this.paused=false;this.estop=false;this.cart=null;this.records=[];this.log=[];this.active=null;this.index=0;this.rays=[];this.reason='idle';this.last=null;this.room=null;this.scanAt=-1;this.travel=0;this.clock=0;this.contact=false;this.heading=0;}
 note(k){if(this.reason!==k){this.reason=k;this.log.push({t:this.t,k})}}
 start(text,center,cart=true,plan=null){
  if(!['idle','done'].includes(this.phase))return 'busy';
  const p=plan||M.local(this.scenario,text);if(!M.validate(this.scenario,p))return 'unknownCommand';
  if(!Number.isInteger(center)||center<0||center>99)return 'badHistory';
  const graph=sceneGraph(M.rooms(this.scenario,center)),rs=graph.floors[0].rooms,metric=p.intent;
  let selected=rs;
  if(metric==='visits'||metric==='count'){const r=select(rs,metric);if(!r)return 'ambiguous';selected=[r]}
  if(metric==='largest')selected=[rs.reduce((a,b)=>a.count>b.count?a:b)];
  let targets=selected.flatMap(r=>r.racks.flatMap(k=>k.servers));if(metric==='asset')targets=targets.filter(s=>s.model===p.asset);
  if(!targets.length)return 'unknownCommand';
  this.reset();this.graph=graph;this.instruction=text;this.planner=plan?'gemini':'local';this.plan={...p};this.rooms=rs;this.metric=metric;this.targets=targets;this.active=targets[0];
  this.room=rs.find(r=>r.key===this.active.room);this.roomVisits=[];this.cartPending=cart;this.phase='drive';
  this.route=[{x:this.room.x,z:5},{x:this.room.x,z:this.active.z}];this.note('selected');return null;
 }
 obstacles(){const b=[];for(const r of this.rooms){for(let i=0;i<Math.ceil(r.count/8);i++){let z=.15-i*1.34;b.push([r.x+1.26,r.x+2.10,z-.55,z+.55])}}
 if(this.cart)b.push([this.cart.x-.40,this.cart.x+.40,this.cart.z-.32,this.cart.z+.32]);return b}
 moveArm(goal,dt){let ready=true;this.q=this.q.map((v,i)=>{const e=goal[i]-v;if(Math.abs(e)>dt*1.9)ready=false;return v+clamp(e,-dt*1.9,dt*1.9)});return ready}
 step(dt=.05,manualBase=false){
  if(!Number.isFinite(dt)||dt<=0||dt>.11)throw Error('fixed integration step expected');
  this.heading=this.p.yaw;this.speed=0;if(this.paused||['idle','done'].includes(this.phase))return;
  this.t+=dt;
  if(this.cartPending&&this.phase==='drive'&&this.p.z<4.45&&Math.abs(this.p.x-this.room.x)<.1){
   this.cart={x:this.room.x,z:2.7,t:0};this.cartPending=false;this.scanAt=-1}
  if(this.cart){this.cart.t+=dt;if(this.cart.t>5)this.cart.x+=dt*.8;if(this.cart.x>this.room.x+1.9){this.cart=null;this.scanAt=-1}}
  if(this.t>=this.scanAt){this.rays=scan(this.p,this.obstacles(),this.enabled);this.scanAt=this.t+.10}
  if(this.estop){this.note('em');return}
  if(this.contact){this.note('contact');return}
  if(!this.enabled.every(Boolean)){this.note('lidarHold');return}
  if(manualBase)return;
  if(this.phase==='drive'){
   const w=this.route[0],dx=w.x-this.p.x,dz=w.z-this.p.z,d=Math.hypot(dx,dz);
   if(d<.006){this.route.shift();if(!this.route.length){if(this.roomVisits.at(-1)!==this.room.key)this.roomVisits.push(this.room.key);this.phase='align';this.note('align')}return}
   const err=angle(Math.atan2(-dx,-dz)-this.p.yaw);if(Math.abs(err)>.013){this.p.yaw=angle(this.p.yaw+clamp(err,-dt*2.3,dt*2.3));this.note('turn');return}
   const range=this.rays.filter(r=>Math.abs(r.rel)<.39).reduce((a,r)=>Math.min(a,r.d),7);
   if(range<.65){this.note('yield');return}
   const m=Math.min(d,dt*Math.min(1.2,Math.max(.12,(range-.54)*1.4)));const nx=this.p.x+dx/d*m,nz=this.p.z+dz/d*m;
   if(this.obstacles().some(b=>Math.hypot(nx-clamp(nx,b[0],b[1]),nz-clamp(nz,b[2],b[3]))<.39)){this.contact=true;this.note('contact');return}
   this.p.x=nx;this.p.z=nz;this.speed=m/dt;this.travel+=m;this.note(range<1.35?'slow':'drive');return
  }
  if(this.phase==='align'){if(Math.abs(this.p.yaw)>.006){this.p.yaw+=clamp(-this.p.yaw,-dt*2,dt*2);return}this.p.yaw=0;this.phase='aim';this.note('aim')}
  if(this.phase==='aim'){
   if(this.moveArm(joints(this.active.y),dt)){this.phase='sample';this.clock=0;this.note('sample')}return}
  if(this.phase==='sample'){this.clock+=dt;if(this.clock<.55)return;
   let m=measure(this.p,this.q,this.room,this.t);if(m.id!==this.active.id)m={id:null,led:null,temp:null,grid:null,quality:'noTarget',time:this.t};
   this.last={...m,target:this.active.id,model:m.model||null,room:this.room.key,pass:this.confirming?'confirm':'survey',rack:this.active.rack};this.records.push(this.last);
   const prev=this.active;this.active=this.targets[++this.index]||null;
   if(!this.active&&this.metric==='thermal'&&!this.confirming){const hot=new Set(this.records.filter(x=>x.temp!==null&&x.temp>=48).map(x=>x.target));const repeat=this.targets.filter(x=>hot.has(x.id));if(repeat.length){this.targets.push(...repeat);this.active=this.targets[this.index];this.confirming=true;this.note('confirm')}}
   if(this.active&&this.active.room===prev.room&&this.active.rack===prev.rack){this.phase='aim';this.note('aim')}else{this.phase='stow';this.note('stow')}return}
  if(this.phase==='stow'&&this.moveArm(folded,dt)){
   if(!this.active){this.phase='done';this.note('done')}else{const next=this.rooms.find(r=>r.key===this.active.room);this.route=next.key===this.room.key?[]:[{x:this.room.x,z:5},{x:next.x,z:5}];this.room=next;this.route.push({x:next.x,z:this.active.z});this.phase='drive';this.note('drive')}
  }
 }
}
const api={Lab,sceneGraph,directory,slots,fixture,select,parse,example,scan,joints,optic,measure,folded,shoulder,L1,L2};
if(typeof module!=='undefined')module.exports=api;else host.DC=api;
})(globalThis);
