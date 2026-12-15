'use strict';
// Wall-clock scheduling is independent of simulation speed. A changed rack density
// represents a different population; do not reuse observations across layouts.
(function(g){
 const F=typeof module!=='undefined'?require('./dc-facility'):g.Facility;
 const id=(fill,n,u)=>fill+':'+n+':'+u;
 const alarm=e=>e.led==='red'||e.temp>=48;
 function select(spec,history={},now=Date.now()){
  const {fill,mode}=spec;
  if(![4,8,16].includes(fill))throw Error('fill');
  if(mode==='one'){
   const c=F.cabs[spec.which];if(!c||!Number.isInteger(spec.u)||spec.u<1||spec.u>fill)throw Error('slot');
   return [c.n,...(spec.tour?[0,1,2].filter(h=>h!==c.h).map(h=>h*200+c.n%200):[])].map(n=>({n,units:[spec.u]}))
  }
  if(mode!=='all'&&mode!=='group')throw Error('mode');
  const group=mode==='group',result=[];
  if(group&&(!spec.rooms?.length||!spec.rooms.every(x=>F.rooms.includes(x))))throw Error('rooms');
  if(group&&spec.rule==='before'&&!Number.isFinite(spec.before))throw Error('date');
  if(group&&spec.rule==='age'&&(!Number.isInteger(spec.days)||spec.days<1||spec.days>3650))throw Error('days');
  // Sweep adjacent faces together, reversing direction on alternate aisles.
  for(const c of F.cabs){
   if(group&&(!spec.rooms.includes(F.rooms[c.h])||(spec.row&&spec.row!==c.row+1)))continue;
   const units=[];
   for(let u=1;u<=fill;u++){
    if(group&&spec.unit&&spec.unit!==u)continue;
    const seen=history[id(fill,c.n,u)];
    if(group)switch(spec.rule){
     case 'never':if(seen)continue;break;
     case 'before':if(!seen||seen.at>=spec.before)continue;break;
     case 'age':if(seen&&seen.at>now-spec.days*86400000)continue;break;
     case 'alerts':if(!seen||!alarm(seen))continue;break;
     case 'any':break;
     default:throw Error('rule')
    }
    units.push(u)
   }
   if(units.length)result.push({n:c.n,units})
  }
  const score=n=>{const c=F.cabs[n],lane=F.nodes[c.dock].lane;return lane*100+(lane%2?c.col:19-c.col)*2+c.row%2};
  return result.sort((a,b)=>score(a.n)-score(b.n))
 }
 function next(at,repeat,now){
  if(repeat==='once')return null;
  if(!Number.isFinite(at)||!Number.isFinite(now)||!['hourly','daily','weekly'].includes(repeat))throw Error('time');
  if(repeat==='hourly')return at+Math.max(1,Math.floor((now-at)/3600000)+1)*3600000;
  const d=new Date(at),days=repeat==='weekly'?7:1;
  d.setDate(d.getDate()+days*Math.max(1,Math.floor((now-at)/(days*86400000))));
  while(+d<=now)d.setDate(d.getDate()+days);
  return +d
 }
 function due(jobs,now){
  return jobs.filter(j=>j.enabled&&j.at<=now).sort((a,b)=>a.at-b.at)[0]
 }
 function claim(jobs,now){
  const j=due(jobs,now);if(!j)return null;
  const picked={...j},future=next(j.at,j.repeat,now);
  if(future===null)jobs.splice(jobs.indexOf(j),1);else j.at=future;
  return picked
 }
 function record(history,fill,sample,at){
  const k=id(fill,sample.n,sample.u),old=history[k];
  history[k]={at,temp:sample.temp,led:sample.led,count:(old?.count||0)+1}
 }
 const api={select,id,alarm,next,due,claim,record};
 if(typeof module!=='undefined')module.exports=api;else g.Patrol=api
})(globalThis);
