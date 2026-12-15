'use strict';
// Metric reconstruction, not a survey of the client's building. Shared by navigation and both views.
(function(g){
const rooms=['A','B','C'], width=108, depth=36, trunks=[3,18,33];
const xs=Array.from({length:33},(_,i)=>36*Math.floor(i/11)+3+(i%11)*3);
const zs=Array.from({length:20},(_,i)=>+(i<10?5.3+1.1*i:20.8+1.1*(i-10)).toFixed(2));
const levels=[...trunks,...zs].sort((a,b)=>a-b),nodes=[],adj=[],edges=[],cabs=[],walls=[];
const key=(a,b)=>Math.min(a,b)+':'+Math.max(a,b),node=(lane,z)=>lane*levels.length+levels.indexOf(z);
const pad=n=>String(n).padStart(2,'0');
for(let lane=0;lane<xs.length;lane++)for(let z of levels){nodes.push({x:xs[lane],z,lane});adj.push([])}
function join(a,b){let p=nodes[a],q=nodes[b],d=Math.abs(p.x-q.x)+Math.abs(p.z-q.z);adj[a].push([b,d]);adj[b].push([a,d]);edges.push([a,b])}
for(let i=0;i<xs.length;i++)for(let j=0;j<levels.length;j++){let a=node(i,levels[j]);if(j)join(a-1,a);if(i&&trunks.includes(levels[j]))join(node(i-1,levels[j]),a)}
for(let h=0;h<3;h++)for(let row=0;row<10;row++)for(let col=0;col<20;col++){
 const lane=h*11+row+row%2,x=h*36+4.5+row*3,z=zs[col],dir=row%2?1:-1;
 cabs.push({h,row,col,x,z,face:x+dir*.36,dir,dock:node(lane,z),id:rooms[h]+'-'+pad(row+1)+'-'+pad(col+1),n:cabs.length})
}
for(const x of [36,72])for(const [z0,z1] of [[0,1.6],[4.4,16.6],[19.4,31.6],[34.4,36]])walls.push([x-.12,x+.12,z0,z1]);
function path(start,goal,closed=''){
 const dist=new Float64Array(nodes.length).fill(Infinity),prev=new Int32Array(nodes.length).fill(-1),queue=[[start,0]];
 dist[start]=0;
 while(queue.length){queue.sort((a,b)=>b[1]-a[1]);let [a,d]=queue.pop();if(d!==dist[a])continue;if(a===goal)break;
 for(const [b,w] of adj[a])if(key(a,b)!==closed&&d+w<dist[b]-1e-8){dist[b]=d+w;prev[b]=a;queue.push([b,d+w])}}
 if(!Number.isFinite(dist[goal]))return null;let ids=[];for(let a=goal;a>=0;a=prev[a])ids.push(a);return {ids:ids.reverse(),metres:dist[goal]}
}
const start=node(16,33),height=(u,n)=>.52+(u-.5)*1.12/n,ang=x=>Math.atan2(Math.sin(x),Math.cos(x));
const indicator=(cabinet,slot)=>(cabinet+slot)%23===0?'red':'green';
function readTarget(p,c,u,n){
 const d=nodes[c.dock],yaw=c.dir<0?0:Math.PI;if(Math.hypot(p.x-d.x,p.z-d.z)>.05||Math.abs(ang(yaw-p.yaw))>.025)return null;
 return {id:c.id+'/U'+pad(u),height:height(u,n),led:indicator(c.n,u),temp:28+(3*c.n+7*u)%25}
}
class Run{
 constructor(){this.fill=8;this.which=496;this.u=4;this.tour=false;this.block=false;this.autoHome=true;this.reset()}
 reset(){
  this.node=start;this.p={...nodes[start],yaw:0};this.t=0;this.travel=0;this.evidence=[];
  this.active=false;this.paused=false;this.phase='ready';this.progress=0;this.interrupted=false;this.returning=false;this.parked=true;
  this.preview()
 }
 preview(batch){
  if(this.active)return;
  this.u=Math.min(this.u,this.fill);const c=cabs[this.which];
  const single=this.tour?[c,...[0,1,2].filter(h=>h!==c.h).map(h=>cabs[h*200+c.row*20+c.col])]:[c];
  const groups=batch??single.map(c=>({n:c.n,units:[this.u]}));
  this.tasks=groups.map(g=>cabs[g.n]);this.units=groups.map(g=>g.units.slice());
  this.total=this.units.reduce((v,a)=>v+a.length,0);
  this.goal=this.tasks[0]||c;this.closed='';this.points=[];this.legs=[];this.length=0;this.homePath=null;
  if(!this.total)return;
  const first=path(this.node,this.goal.dock).ids;
  if(this.block&&first.length>1){const j=Math.max(1,Math.floor(first.length*.55));this.closed=key(first[j-1],first[j])}
  let a=this.node;
  for(const target of this.tasks){
   const leg=path(a,target.dock,this.closed);a=target.dock;
   this.legs.push(leg);this.length+=leg.metres
  }
  this.points=this.legs.flatMap((l,i)=>i?l.ids.slice(1):l.ids);
  if(this.autoHome){this.homePath=path(a,start,this.closed);this.length+=this.homePath.metres}
 }
 begin(batch){
  if(this.active)return false;
  this.preview(batch);if(!this.total)return false;
  this.evidence=[];this.travel=0;this.t=0;this.progress=0;this.leg=0;this.slot=0;this.u=this.units[0][0];
  this.phase='drive';this.active=true;this.paused=false;this.next=1;this.goal=this.tasks[0];this.parked=false;
  this.interrupted=false;this.returning=false;return true
 }
 returnNow(){
  if(this.returning)return;
  // Finish the current edge first. A mid-edge cancellation must never cut across a rack.
  const via=this.active&&this.phase==='drive'?this.legs[this.leg].ids[this.next]??this.node:this.node;
  this.interrupted=this.active&&this.evidence.length<this.total;
  this.homePath=path(via,start,this.closed);
  const delta=Math.hypot(this.p.x-nodes[via].x,this.p.z-nodes[via].z);
  this.next=delta>1e-6?0:1;this.length=this.travel+delta+this.homePath.metres;
  this.active=true;this.returning=true;this.paused=false;this.parked=false;this.progress=0;this.phase='return'
 }
 step(dt){
  if(!this.active||this.paused)return;
  this.t+=dt;
  if(this.phase==='drive'||this.phase==='return'){
   const leg=this.returning?this.homePath:this.legs[this.leg];
   if(this.next>=leg.ids.length){this.phase=this.returning?'dock':'align';return}
   const id=leg.ids[this.next],n=nodes[id],dx=n.x-this.p.x,dz=n.z-this.p.z,d=Math.hypot(dx,dz);
   if(d<1e-7){this.node=id;this.next++;return}
   const err=ang(Math.atan2(-dx,-dz)-this.p.yaw);
   if(Math.abs(err)>.01){this.p.yaw+=Math.sign(err)*Math.min(Math.abs(err),dt*2.8);return}
   const jump=Math.min(d,1.45*dt);this.p.x+=dx*jump/d;this.p.z+=dz*jump/d;this.travel+=jump;
   if(d<=jump+1e-8){this.node=id;this.next++}return
  }
  if(this.phase==='dock'||this.phase==='align'){
   const err=ang((this.returning||this.goal.dir<0?0:Math.PI)-this.p.yaw);
   this.p.yaw+=Math.sign(err)*Math.min(Math.abs(err),dt*2.8);
   if(Math.abs(err)<.01){
    if(this.returning){this.p.yaw=0;this.active=this.returning=false;this.node=start;this.parked=true;this.phase=this.interrupted?'cancelled':'done'}
    else{this.phase='inspect';this.progress=0}
   }
   return
  }
  this.progress=Math.min(1,this.progress+dt*.67);if(this.progress<1)return;
  const sample=readTarget(this.p,this.goal,this.u,this.fill);
  if(!sample){this.phase='unverified';this.active=false;return}
  this.evidence.push({...sample,t:this.t,n:this.goal.n,u:this.u});
  if(++this.slot<this.units[this.leg].length){
   this.u=this.units[this.leg][this.slot];this.progress=0;return
  }
  if(this.leg+1===this.legs.length){
   if(this.autoHome)this.returnNow();else{this.phase='done';this.active=false}
   return
  }
  this.goal=this.tasks[++this.leg];this.slot=0;this.u=this.units[this.leg][0];this.next=1;this.phase='drive';this.progress=0
 }
}
const api={rooms,width,depth,trunks,xs,zs,nodes,adj,edges,cabs,walls,key,node,path,start,height,indicator,readTarget,Run};if(typeof module!=='undefined')module.exports=api;else g.Facility=api
})(globalThis);
