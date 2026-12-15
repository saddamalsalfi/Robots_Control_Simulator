'use strict';
const assert=require('node:assert/strict'),{Drive,readPad}=require('../js/teleop'),S=require('../js/survey-core'),F=require('../js/fleet-core'),DC=require('../js/dc-core'),Campus=require('../js/dc-facility'),{Base,visible}=require('../js/dc-drive');
const eq=(a,b,epsilon=.00001)=>assert(Math.abs(a-b)<epsilon,a+' != '+b);
const pad={mapping:'standard',axes:[.1,-1,.5,-.55],buttons:[]};
assert(!readPad({...pad,mapping:'unknown'}));assert(!readPad({...pad,connected:false}));
const analog=readPad(pad);assert(analog.v===1&&Math.abs(analog.w)===0&&analog.side<0&&analog.z>0);
for(const [profile,max] of [['road',3.4],['lab',2.25],['air',18],['sea',7]]){
 const config={profile,front:100,vertical:profile==='air'||profile==='sea'};
 const d=new Drive();d.take();d.press('w','fwd');d.press('a','left');
 let c=d.command(.016,config);assert(c.v>0&&c.w>0&&c.v<max);for(let i=0;i<60;i++)c=d.command(1/60,config);
 const cruise=c.v;d.press('shift','boost');for(let i=0;i<60;i++)c=d.command(1/60,config);eq(c.v,max);assert(c.v>cruise);
 d.press('j','port');d.press('e','rise');for(let i=0;i<60;i++)c=d.command(1/60,config);
 assert(Math.hypot(c.v,d.side)<=max+.0001);assert.equal(d.side>0,config.vertical);assert.equal(c.z>0,config.vertical);
 d.clear();d.axes('pad',analog);assert(d.command(.016,config).v>0);d.up('pad');assert.equal(d.command(.016,config).v,0);
 d.press('w','fwd');d.command(.05,{...config,front:.3});assert.equal(d.reason,'obstacle');assert.equal(d.command(.05,config).v,0);
 d.stop();d.axes('pad',analog);assert.equal(d.command(.05,config).v,0);assert(!d.release());d.unlock();assert(d.release())
}
for(const k of ['air','sea']){
 const sim=hz=>{let s=S.site(20,45,300),m=new S.Run(s,k,[[-80,0],[80,0]],null),d=new Drive();d.take();m.setManual(true);
  d.press('w','fwd');d.press('j','port');d.press('e','rise');const h=m.y;
  for(let i=0;i<hz;i++)m.step(1/hz,d);
  assert(m.p[0]>-80&&m.p[1]>1&&m.y>h&&m.leg===1);
  return {d,m}};
 let {d,m}=sim(60),b=sim(120).m;assert(S.dist(m.p,b.p)<.12);
 d.stop();const p=[...m.p,m.y];m.step(.05,d);assert.deepEqual([...m.p,m.y],p);
 d.unlock();d.release();m.setManual(false);assert(m.active&&!m.manual);assert.deepEqual([...m.p,m.y],p);m.step(.05);assert(m.v>=0&&m.v<1);
 for(let n=0;n<4000&&!m.done;n++)m.step(.05);assert(m.done,k+' failed to rejoin');
 let l=new F.Sim(k);l.plan=()=>({state:'manual',speed:0,turn:0,lift:0,side:1,tool:0});l.step(1/60);assert(l.body.z<0);
}
assert(!visible({x:0,z:0},{x:2,z:0},[[.9,1.1,-1,1]]));
for(const campus of [false,true]){
 const r=campus?new Campus.Run():new DC.Lab();
 if(campus){r.block=true;r.tour=true;r.begin()}else assert.equal(r.start(DC.example.en,4,false),null);
 const b=new Base(r,campus?Campus:null),d=new Drive();
 d.take();b.take();d.press('s','back');for(let i=0;i<20;i++)b.advance(.016,d,DC.scan);
 assert(r.travel>.1);const p={...r.p};d.release();b.hand();assert.deepEqual(r.p,p);
 for(let i=0;i<24000&&r.phase!=='done';i++)if(!b.advance(.05,d,DC.scan))r.step(.05);
 assert.equal(r.phase,'done');assert(campus?r.evidence.length===3:r.records.length>0)
}
console.log('PASS: four drive profiles, boost, analogue axes, braking, rate consistency, air/sea strafe and handover, two indoor bases resume and finish inspection.');
