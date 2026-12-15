'use strict';
const assert=require('node:assert/strict'),S=require('../js/survey-core'),{Drive}=require('../js/teleop');require('../js/survey-bathy');
for(const k of ['air','sea'])for(const mode of ['perimeter','weather']){
 let s=S.site(20.83,-156.73,k==='air'?300:1600),m=new S.Run(s,k,S.itinerary(s.r,mode),SurveyBathy,mode);m.active=true;for(let i=0;i<100000&&!m.done;i++)m.step(.1);assert(m.done&&m.avoids>0)}
for(let k of ['air','sea']){let s=S.site(20.83,-156.73,300),m=new S.Run(s,k,S.sweep(s.r),SurveyBathy);let d=new Drive();d.take();m.manual=m.active=true;let y=m.y;
 d.press('a','fwd');d.press('b','rise');for(let i=0;i<24;i++)m.step(.1,d);assert(m.trip>1&&m.y>y);assert.equal(m.leg,1);
 d.stop();let p=[...m.p,m.y];for(let i=0;i<15;i++)m.step(.1,d);assert.deepEqual([...m.p,m.y],p);assert(!d.release());d.unlock();d.press('a','fwd');m.ranging=false;m.step(.1,d);assert.equal(m.v,0);
 m.ranging=true;d.release();m.manual=false;m.step(.1);assert.notEqual(m.mode,'manual')}
console.log('PASS: four alternate missions completed; both pilot modes move and climb, preserve waypoint, stop on range loss, latch emergency stop and hand back.');
