'use strict';
(function(g){
const M=111319.49,rad=Math.PI/180,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),bearing=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
function site(lat,lng,r){if(![lat,lng,r].every(Number.isFinite)||Math.abs(lat)>80||r<250||r>5000||Math.abs(lng)+r/(M*Math.cos(lat*rad))>=180)throw Error('region');const mx=M*Math.cos(lat*rad);
return {lat,lng,r,box:{west:lng-r/mx,east:lng+r/mx,north:lat+r/M,south:lat-r/M},xy:(a,b)=>[(b-lng)*mx,(a-lat)*M],ll:p=>({lat:lat+p[1]/M,lng:lng+p[0]/mx})}}
function seabed(grid,lat,lng){if(!grid)return null;let i=grid.lon.findIndex(x=>x>=lng),j=grid.lat.findIndex(y=>y>=lat);if(i<1||j<1)return null;let a=(lng-grid.lon[i-1])/(grid.lon[i]-grid.lon[i-1]),b=(lat-grid.lat[j-1])/(grid.lat[j]-grid.lat[j-1]),z=grid.z;return (1-b)*((1-a)*z[j-1][i-1]+a*z[j-1][i])+b*((1-a)*z[j][i-1]+a*z[j][i])}
function validGrid(g){if(!g||![g.lon,g.lat,g.z].every(Array.isArray))throw Error('grid');for(let [a,max] of [[g.lon,180],[g.lat,85]])if(a.length<2||a.length>512||!a.every((x,i)=>Number.isFinite(x)&&Math.abs(x)<=max&&(!i||x>a[i-1])))throw Error('grid');if(g.z.length!==g.lat.length||!g.z.every(row=>Array.isArray(row)&&row.length===g.lon.length&&row.every(x=>Number.isFinite(x)&&x>=-12000&&x<=9000)))throw Error('grid');return g}
function floor(s,k,p,grid){if(k==='air')return 0;let ll=s.ll(p),z=seabed(grid,ll.lat,ll.lng);return z??(-55+8*Math.sin(p[0]/340)*Math.cos(p[1]/390))}
function source(s,k,grid){return k==='sea'&&[[-s.r,-s.r],[s.r,s.r]].every(p=>{let q=s.ll(p);return seabed(grid,q.lat,q.lng)!=null})}
function sweep(r){return [[-.7,-.58],[.7,-.58],[.7,-.18],[-.7,-.18],[-.7,.22],[.7,.22],[.7,.6],[-.7,.6]].map(p=>p.map(v=>v*r))}
function length(p){return p.reduce((d,v,i)=>i?d+dist(v,p[i-1]):0,0)}
function validate(s,k,p,grid){if(!Array.isArray(p)||p.length<2||p.length>160)throw Error('route');
 for(let i=0;i<p.length;i++){if(p[i].length!==2||p[i].some(v=>!Number.isFinite(v)||Math.abs(v)>s.r-2))throw Error('bounds');if(!i)continue;let a=p[i-1],b=p[i],l=dist(a,b);if(l<12)throw Error('short');if(k==='sea'){let n=Math.ceil(l/30);for(let j=0;j<=n;j++)if(floor(s,k,[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n],grid)>-18)throw Error('shallow')}}
 return p}
function fromJSON(s,obj){let o=obj?.type==='Feature'?obj.geometry:obj;if(o?.type!=='LineString'||!Array.isArray(o.coordinates)||o.coordinates.length<2||o.coordinates.length>18000)throw Error('route');
 const p=o.coordinates.map(q=>{if(!Array.isArray(q)||q.length<2||!Number.isFinite(q[0])||!Number.isFinite(q[1]))throw Error('route');let xy=s.xy(q[1],q[0]);if(xy.some(v=>Math.abs(v)>s.r-2))throw Error('bounds');return xy});
 if(p.length<=160&&p.every((v,i)=>!i||dist(v,p[i-1])>=12))return p;
 // Iterative Douglas-Peucker: simplify densely sampled tracks within a 4 m tolerance.
 let keep=new Set([0,p.length-1]),work=[[0,p.length-1]];while(work.length){let [l,r]=work.pop();if(r<=l+1)continue;let a=p[l],b=p[r],dx=b[0]-a[0],dy=b[1]-a[1],den=dx*dx+dy*dy,best=4,mid=-1;
 for(let i=l+1;i<r;i++){let q=p[i],t=cl(((q[0]-a[0])*dx+(q[1]-a[1])*dy)/(den||1),0,1),d=Math.hypot(q[0]-a[0]-t*dx,q[1]-a[1]-t*dy);if(d>best){best=d;mid=i}}
 if(mid>=0){keep.add(mid);if(keep.size>160)throw Error('route');work.push([l,mid],[mid,r])}}
 return [...keep].sort((a,b)=>a-b).map(i=>p[i])}
function geojson(s,p){return {type:'Feature',properties:{source:'Robots Control Simulator simulated survey'},geometry:{type:'LineString',coordinates:p.map(x=>{let q=s.ll(x);return [q.lng,q.lat]})}}}
const offset=(p,a,d,k=0)=>[p[0]+d*Math.cos(a)-k*Math.sin(a),p[1]+d*Math.sin(a)+k*Math.cos(a)];
function fixtures(path,k,level){
 const list=[];for(let i=1;i<path.length;i++){let p=path[i-1],a=bearing(p,path[i]),d=dist(p,path[i]);if(d<60)continue;
 for(let [f,side,r,type] of [[Math.min(51,d*.42),0,5,0],[Math.min(74,d*.68),15,3,1],[d*.78,-24,4,1]]){
 const xy=offset(p,a,f,side);if(path.some(q=>dist(q,xy)<13)||list.some(o=>dist(o.p,xy)<16))continue;list.push({p:xy,y:level(xy),r,type})}}
 return list}
const angles=Array.from({length:25},(_,i)=>(i-12)*5*rad);
function scan(p,y,yaw,world){return angles.map(a=>{let v=100,dx=Math.cos(a+yaw),dz=Math.sin(a+yaw);for(let o of world){let x=o.p[0]-p[0],z=o.p[1]-p[1],t=x*dx+z*dz,r2=o.r**2-(y-o.y)**2-(x*dz-z*dx)**2;if(t>0&&r2>=0)v=Math.min(v,Math.max(0,t-Math.sqrt(r2)))}return v})}
// Guidance takes ONLY range samples, pose, mission route and operating boundary. No obstacle IDs or centers.
function guide(m,ranges){const p=m.fix,dest=m.bypass[0]||m.path[m.leg],a=bearing(p,dest),delta=wrap(a-m.yaw),aim=cl(delta,-.85,.85);
 let risk=Infinity;angles.forEach((v,i)=>{let e=v-aim;if(Math.abs(e)<.78&&Math.abs(Math.sin(e)*ranges[i])<6.7)risk=Math.min(risk,ranges[i])});
 if(!m.ranging||m.fixAge>5)return {mode:'hold',speed:0,turn:0};
 if(risk<32&&Math.abs(delta)<.65&&!m.bypass.length){
 const goald=dist(p,dest);for(let side of [1,-1]){let det=[offset(p,a,Math.min(13,risk*.42),side*19),offset(p,a,Math.min(goald,risk+20),side*19)];if(det.every(q=>q.every(x=>Math.abs(x)<m.site.r-5)&&m.clear(q))){m.bypass=det;m.avoids++;return {mode:'avoid',speed:0,turn:0}}}return {mode:'hold',speed:0,turn:0}}
 return {mode:risk<7?'hold':m.bypass.length?'avoid':'track',speed:risk<7||Math.abs(delta)>.55?0:(m.kind==='air'?16:5)*cl(dist(p,dest)/12,.18,1)*(m.bypass.length?.63:1),turn:cl(delta*2,-1.3,1.3)}}
function itinerary(r,scenario){let a=scenario==='perimeter'?[[-.62,-.56],[.64,-.56],[.70,.54],[-.64,.56],[-.62,-.48]]:scenario==='weather'?[[-.68,-.55],[-.23,-.30],[.26,-.42],[.64,-.05],[.20,.36],[-.55,.58]]:null;return a?a.map(p=>p.map(v=>r*v)):sweep(r)}
class Run{
 constructor(site,k,path,grid,scenario="sweep"){this.scenario=scenario;this.manual=false;this.site=site;this.kind=k;this.grid=grid;this.path=validate(site,k,path,grid).map(p=>p.slice());this.p=path[0].slice();this.leg=1;this.t=0;this.trip=0;this.yaw=bearing(path[0],path[1]);this.clear=p=>k==='air'||floor(site,k,p,grid)<-18;this.level=p=>k==='air'?105:floor(site,k,p,grid)+11;
 this.setHeight=k==='air'?105:11;this.fix=this.p.slice();this.positioning=true;this.fixAge=0;this.fixStamp=0;this.y=this.level(this.p);this.world=fixtures(path,k,this.level);this.trace=[this.p.slice()];this.bypass=[];this.avoids=0;this.active=false;this.done=false;this.ranging=true;this.cam=true;this.uplink=true;this.v=0;this.side=0;this.turn=0;this.vy=0;this.mode='ready';this.fan=scan(this.p,this.y,this.yaw,this.world)}
 get speed(){return Math.hypot(this.v,this.side)}
 halt(){this.v=this.vy=this.side=this.turn=0;
  if(this.manual)this.setHeight=this.kind==='air'?this.y:this.y-floor(this.site,this.kind,this.p,this.grid)}
 setManual(on){
  this.manual=on;this.halt();this.bypass=[];this.active=!this.done;this.mode=on?'manual':'track'
 }
 step(dt,drive){if(!this.active||this.done)return;this.t+=dt;this.fixAge=this.t-this.fixStamp;
 if(this.positioning&&this.fixAge>=(this.kind==='air'?.25:1)){this.fix=[this.p[0]+.16*Math.sin(this.t*.31),this.p[1]+.12*Math.cos(this.t*.23)];this.fixStamp=this.t;this.fixAge=0}
 else{const v=this.v*(this.kind==='air'?1.006:.996);this.fix=offset(this.fix,this.yaw,dt*v,dt*this.side)}
 this.fan=this.ranging?scan(this.p,this.y,this.yaw,this.world):angles.map(()=>NaN);let cmd;
 if(this.manual){const c=drive?.command(dt,{front:Math.min(...this.fan.slice(10,15)),vertical:true,profile:this.kind,block:!this.ranging||this.fixAge>5?'fault':null})||{v:0,w:0,z:0};cmd={mode:'manual',speed:c.v,turn:c.w};this.side=drive?.side||0;this.turn=c.w;
  const air=this.kind==='air',base=air?0:floor(this.site,this.kind,this.p,this.grid);
  this.setHeight=cl(this.y-base+c.z*dt,air?100:7,air?160:17)
 }else{
  cmd=guide(this,this.fan);this.side=0;
  // Ramp up from a neutral takeover without delaying a hold or close-range braking.
  const accel=this.kind==='air'?9:4;
  cmd.speed=Math.min(cmd.speed*(this.scenario==='weather'?.72:1),Math.max(0,this.v)+accel*dt);
  this.turn=cmd.mode==='hold'&&cmd.turn===0?0:this.turn+cl(cmd.turn-this.turn,-5*dt,5*dt);cmd.turn=this.turn
 }
 if(this.manual&&this.scenario==='weather'){cmd.speed*=.72;this.side*=.72}this.mode=cmd.mode;this.yaw=wrap(this.yaw+cmd.turn*dt);this.v=cmd.speed;
 const q=offset(this.p,this.yaw,this.v*dt,this.side*dt);if(this.scenario==='weather'&&this.speed>.02)q[1]+=dt*(this.kind==='air'?.52:.20)*Math.sin(this.t*.22+.4);
 if(this.manual&&this.world.some(o=>Math.hypot(dist(o.p,q),this.y-o.y)<o.r+1.25&&dist(o.p,q)<dist(o.p,this.p))){drive?.clear('obstacle');this.halt();return}
 if(!this.clear(q)||q.some(x=>Math.abs(x)>this.site.r-1)){this.mode='hold';drive?.clear('boundary');this.halt();return}
 this.trip+=dist(this.p,q);this.p=q;
 const target=this.kind==='air'?this.setHeight:Math.min(-3,floor(this.site,this.kind,q,this.grid)+this.setHeight);
 this.vy=this.manual?(drive?.latched||!this.ranging||this.fixAge>5?0:(target-this.y)/dt):cl(target-this.y,-2,2);if(this.manual&&this.vy&&this.world.some(o=>Math.hypot(dist(o.p,q),this.y+this.vy*dt-o.y)<o.r+1.25&&Math.abs(this.y+this.vy*dt-o.y)<Math.abs(this.y-o.y))){drive?.clear('obstacle');this.halt()}this.y+=this.vy*dt;
 if(dist(this.trace.at(-1),q)>Math.max(1,this.site.r/230)){this.trace.push(q.slice());if(this.trace.length>10000)this.trace.splice(1,1)}
 if(!this.manual&&this.fixAge<=5&&dist(this.fix,this.bypass[0]||this.path[this.leg])<1.8){if(this.bypass.length)this.bypass.shift();else if(++this.leg>=this.path.length){this.done=true;this.active=false;this.v=0;this.mode='done';this.leg--;this.trace.push(q.slice())}}}
}
const api={site,validGrid,seabed,floor,source,sweep,itinerary,length,validate,fromJSON,geojson,scan,guide,Run,dist,bearing,angles,cl};g.Survey=api;if(typeof module!=='undefined')module.exports=api
})(globalThis);
