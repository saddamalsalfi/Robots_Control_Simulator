'use strict';
const a=require('node:assert/strict'),D=require('../js/dc-core');
function until(l,p){for(let n=0;n<5000&&!p();n++)l.step(.05);a.ok(p(),l.phase+' '+l.reason)}
function run(v,lang){
 const l=new D.Lab();a.equal(l.start(D.example[lang],v,true),null);
 until(l,()=>l.reason==='yield');const stop={...l.p};l.step(.05);a.deepEqual(l.p,stop);
 l.enabled[0]=false;for(let i=0;i<10;i++)l.step(.05);a.deepEqual(l.p,stop);a.equal(l.reason,'lidarHold');l.enabled[0]=true;
 until(l,()=>l.phase==='aim');l.estop=true;const pose={...l.p},j=l.q.slice();for(let i=0;i<40;i++)l.step(.05);a.deepEqual(l.q,j);a.deepEqual(l.p,pose);l.estop=false;
 until(l,()=>l.phase==='done');a.equal(l.records.length,l.room.count);a.deepEqual(l.q,D.folded);
 a.equal(new Set(l.records.map(r=>r.target)).size,l.records.length);a(l.records.every(r=>r.id===r.target));a(l.records.every((r,i)=>!i||r.time>l.records[i-1].time));
 const cover=l.records.find(r=>r.quality==='occluded');a(cover);a.equal(cover.grid,null);a.equal(cover.temp,null);a.equal(cover.led,null);
 a(l.records.some(r=>r.led==='red'&&r.temp<48));a(l.records.some(r=>r.led==='green'&&r.temp>=48));a(l.records.filter(r=>r.grid).every(r=>r.grid.length===96));
 console.log(l.room.key+' / '+l.records.length+' inspected / '+l.records.filter(r=>r.grid).length+' visible / cart yield, fault stop, E-stop and recovery');return l.room.key}
a.equal(run(4,'ar'),'center');a.equal(run(9,'en'),'west');
let l=new D.Lab();a.equal(l.start('unrelated command',4),'unknownCommand');a.equal(l.start(D.example.ar,6),'ambiguous');a.equal(l.phase,'idle');a.equal(l.start(D.example.en,-1),'badHistory');
a.equal(l.start('Inspect server indicators in the room with the fewest servers',4,false),null);a.equal(l.room.key,'west');
let graph=D.sceneGraph(D.directory());a.equal(graph.floors[0].rooms.flatMap(r=>r.racks.flatMap(k=>k.servers)).length,68);a(!JSON.stringify(graph).includes('"led"'));
let rays=D.scan({x:0,z:0,yaw:0},[[-1,1,-2,-1]],[true,true]);a.equal(rays.length,82);a(rays[20].d<1);a.equal(D.scan(l.p,[],[false,true]).length,41);
let r=D.directory()[1],s=D.slots(r)[0],pose={x:r.x,z:s.z,yaw:0};a.equal(D.measure(pose,D.joints(s.y),r,0).id,s.id);a.equal(D.measure({...pose,x:-3},D.joints(s.y),r,0).quality,'noTarget');
let bumper=new D.Lab();bumper.start(D.example.en,4,false);bumper.route=[{x:0,z:0}];bumper.obstacles=()=>[[-.1,.1,4.60,4.7]];bumper.step(.05);a(bumper.contact);a.equal(bumper.speed,0);a.equal(bumper.reason,'contact');
console.log('PASS bounded bilingual grammar, changed history, tie rejection, hierarchy, optics and independent evidence.');
