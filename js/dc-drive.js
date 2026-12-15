'use strict';
// Shared mobile base for the two inspection simulators. Arm work remains automatic.
(function(g){
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const inside=(p,boxes)=>boxes.some(([l,r,t,b])=>p.x>l-.4&&p.x<r+.4&&p.z>t-.4&&p.z<b+.4);
 const point=p=>({x:p.x,z:p.z});
 function visible(a,b,boxes){
  // Segment vs. expanded cabinet/wall slabs, including corners.
  return !boxes.some(([l,r,t,h])=>{
   let lo=0,hi=1;
   for(const [start,end,min,max] of [[a.x,b.x,l-.4,r+.4],[a.z,b.z,t-.4,h+.4]]){
    const d=end-start;
    if(Math.abs(d)<1e-9){if(start<=min||start>=max)return false;continue}
    const u=(min-start)/d,v=(max-start)/d;
    lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));
    if(lo>=hi)return false
   }
   return true
  })
 }
 function bounds(x,X,z,Z){return [[x-2,x,z,Z],[X,X+2,z,Z],[x,X,z-2,z],[x,X,Z,Z+2]]}
 function obstacles(r,facility){
  if(!facility)return [...bounds(-11.5,11.5,-8.9,10),...r.obstacles(),...r.rooms.map(a=>[a.x-1.91,a.x-1.81,1.39,1.51])];
  const boxes=[...bounds(0,facility.width,0,facility.depth),...facility.walls,...facility.cabs.map(c=>[c.x-.5,c.x+.5,c.z-.46,c.z+.46])];
  if(r.closed){
   const [a,b]=r.closed.split(':').map(i=>facility.nodes[i]),x=(a.x+b.x)/2,z=(a.z+b.z)/2;
   boxes.push([x-.12,x+.12,z-.12,z+.12])
  }
  return boxes
 }
 class Base{
  constructor(run,facility){this.run=run;this.facility=facility;this.reset()}
  reset(){this.returnPath=[];this.speed=0;this.front=null;this.nextScan=-1}
  take(){
   const r=this.run;this.start=r.travel;r.paused=false;this.nextScan=-1;
   this.boxes=obstacles(r,this.facility);
   // Keep the remaining connector if an operator takes over again mid-return.
   this.returnPath.push(point(r.p));this.speed=r.speed=0
  }
  hand(){
   const r=this.run;this.speed=r.speed=0;
   if(this.facility){
    const F=this.facility,list=F.nodes.map((p,i)=>[i,distance(r.p,p)]).sort((a,b)=>a[1]-b[1]);
    for(const [id,d] of list){
     if(d>7)break;
     if(!visible(r.p,F.nodes[id],this.boxes))continue;
     const path=F.path(id,r.goal.dock,r.closed);if(!path)continue;
     r.legs[r.leg]=path;r.next=0;r.points=r.legs.slice(r.leg).flatMap(l=>l.ids);
     r.length=r.travel+d+r.legs.slice(r.leg).reduce((s,l)=>s+l.metres,0)+(r.homePath?.metres||0);
     this.returnPath=[];return
    }
   }else{
    const goal=r.route[0];
    if(goal&&visible(r.p,goal,this.boxes))this.returnPath=[]
   }
  }
  advance(dt,drive,scan){
   const r=this.run,p=r.p,manual=drive.active;
   if(!manual&&!this.returnPath.length)return false;
   if(r.paused)return true;
   if(this.facility)r.t+=dt;
   else{r.step(dt,true);this.boxes=obstacles(r)}
   if(r.t>=this.nextScan){
    const rays=this.facility?scan(p,this.boxes,[true,false]):r.rays;
    this.front=Math.min(7,...rays.filter(ray=>Math.abs(ray.rel)<.34).map(ray=>ray.d));this.nextScan=r.t+.1
   }
   const fault=r.estop||r.contact||r.enabled?.some(on=>!on);
   let v=0,w=0;
   if(manual){
    const cmd=drive.command(dt,{profile:'lab',cap:2.1,front:this.front,block:fault?'fault':null});
    v=cmd.v;w=cmd.w
   }else if(!fault){
    const next=this.returnPath.at(-1),gap=distance(next,p);
    if(gap<.003){this.returnPath.pop();this.speed=r.speed=0;return true}
    const err=Math.atan2(p.x-next.x,p.z-next.z)-p.yaw,turn=Math.atan2(Math.sin(err),Math.cos(err));
    w=Math.max(-2.4,Math.min(2.4,turn/dt));if(Math.abs(turn)<.01)v=Math.min(1.35,gap/dt)
   }
   p.yaw+=dt*w;
   const q={x:p.x-Math.sin(p.yaw)*dt*v,z:p.z-Math.cos(p.yaw)*dt*v};
   if(v&&inside(q,this.boxes)){if(manual)drive.clear('obstacle');v=0}
   if(v){
    if(manual&&!visible(this.returnPath.at(-1),q,this.boxes))this.returnPath.push(point(p));
    Object.assign(p,q);r.travel+=Math.abs(v)*dt
   }
   this.speed=r.speed=v;return true
  }
 }
 function mount(r,F,redraw){
  const el=k=>document.getElementById(k),base=new Base(r,F),button=el('pilotOpen');
  const deck=new Teleop.Deck({launcher:button,canTake:()=>r.phase==='drive'&&!r.estop&&!r.contact,info:()=>({paused:r.paused,speed:base.speed,heading:(360-((r.p.yaw*180/Math.PI)%360))%360,trip:r.travel-base.start,range:base.front}),
   take:()=>{base.take();el('rate').value='1';redraw()},
   halt:()=>base.speed=r.speed=0,hand:()=>{base.hand();redraw()}
  });
  function update(){
   button.disabled=!deck.d.active&&(r.phase!=='drive'||!!r.estop||!!r.contact);
   el('rate').disabled=deck.d.active;el('reset').disabled=deck.d.active;
   deck.refresh();
   if(deck.d.active)el(F?'status':'phase').textContent=Teleop.label('manual')
  }
  update();
  return {deck,base,update,reset:()=>{base.reset();deck.reset()},step:dt=>base.advance(dt,deck.d,DC.scan)}
 }
 const api={mount,Base,visible,obstacles};
 if(typeof module!=='undefined')module.exports=api;else g.IndoorDrive=api
})(globalThis);
