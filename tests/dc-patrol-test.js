'use strict';
const a=require('node:assert/strict'),F=require('../js/dc-facility'),P=require('../js/dc-patrol');
function finish(r){
 for(let i=0;r.active&&i<650000;i++){
  const {x,z}=r.p;r.step(.04);
  if(Math.hypot(x-r.p.x,z-r.p.z)>.05801)throw Error('Position jumped')
 }
 a(!r.active)
}
for(const fill of [4,8,16]){
 const r=new F.Run();r.fill=fill;r.block=true;
 const batch=P.select({mode:'all',fill});a.equal(batch.length,600);
 a(r.begin(batch));a(r.closed);const planned=r.length;
 for(const l of [...r.legs,r.homePath])for(let i=1;i<l.ids.length;i++)a.notEqual(F.key(l.ids[i-1],l.ids[i]),r.closed);
 finish(r);a(r.parked);a.equal(r.node,F.start);a.equal(r.phase,'done');a.equal(r.p.yaw,0);
 a(Math.abs(r.travel-planned)<1e-5);a.equal(r.evidence.length,600*fill);a.equal(new Set(r.evidence.map(e=>e.id)).size,600*fill);
 a.equal(r.p.x,F.nodes[F.start].x);a.equal(r.p.z,F.nodes[F.start].z);
 console.log(fill+' slots: '+r.evidence.length+' unique inspections; '+r.travel.toFixed(1)+' m incl. return; '+r.t.toFixed(1)+' sim s; docked.')
}
const now=Date.parse('2026-12-15T10:00:00Z'),day=86400000,history={};
P.record(history,8,{n:200,u:1,temp:49,led:'green'},now-9*day);
P.record(history,8,{n:201,u:1,temp:32,led:'green'},now-day);
P.record(history,8,{n:202,u:1,temp:32,led:'red'},now);
const scope={fill:8,mode:'group',rooms:['B'],row:1,unit:1,rule:'any',before:now-day,days:7};
const matches=rule=>P.select({...scope,rule},history,now).map(o=>o.n);
a.equal(matches('any').length,20);a.equal(matches('never').length,17);a.equal(matches('age').length,18);
a.deepEqual(matches('before'),[200]);a.deepEqual(matches('alerts').sort(),[200,202]);
a.throws(()=>P.select({...scope,rooms:[]}));a.equal(P.select({...scope,fill:16,rule:'never'},history).length,20);
const jobs=[{at:now-1,repeat:'once',enabled:true},{at:now-8*day,repeat:'weekly',enabled:true},{at:0,repeat:'daily',enabled:false}];
a.equal(P.claim(jobs,now).repeat,'weekly');a.equal(jobs[1].at,now+6*day);
a.equal(P.claim(jobs,now).repeat,'once');a.equal(P.claim(jobs,now),null);a.equal(P.next(now,'hourly',now+7200001),now+10800000);
const r=new F.Run();a(!r.begin([]));r.begin(P.select(scope,history));
while(!r.evidence.length)r.step(.04);for(let n=0;n<15;n++)r.step(.04);
r.returnNow();a(r.returning);r.paused=true;const pt={...r.p};r.step(1);a.deepEqual(r.p,pt);r.paused=false;finish(r);a(r.parked);a.equal(r.phase,'cancelled');a.equal(r.evidence.length,1);
r.autoHome=false;r.begin();finish(r);a(!r.parked);r.returnNow();finish(r);a(r.parked);a.equal(r.evidence.length,1);
console.log('PASS: rack density isolation, room/row/slot, last-inspected, overdue and LED/thermal filters, recurrence coalescing, no matches, pause and early/manual return.');

const {summarize}=require('../js/dc-report');
const samples=[{n:0,id:'A-01-01/U01',temp:50,led:'red'},{n:1,id:'A-01-02/U01',temp:48,led:'green'},{n:401,id:'C-01-02/U01',temp:40,led:'green'}];
const report=summarize(samples,[2,0,2]);
a.equal(report.normal,1);a.equal(report.alerts,2);a.equal(report.red,1);a.equal(report.hot,2);
a.equal(report.max.temp,50);a.equal(report.mean,46);a.equal(report.rooms[2].checked,1);a.equal(report.rooms[2].total,2);
samples[0].temp=10;a.equal(report.priority[0].temp,50);a.equal(report.max.temp,50);
const empty=summarize([],[0,0,0]);a.equal(empty.mean,null);a.equal(empty.max,null);a.equal(empty.normal,0);
console.log('PASS: frozen report, overlapping LED/heat alerts, uninspected slots excluded, empty and partial runs.');
