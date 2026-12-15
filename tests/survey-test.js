'use strict';
const a=require('node:assert/strict'),S=require('../js/survey-core'),V=require('../js/survey-vision');require('../js/survey-bathy');const grid=SurveyBathy;
for(const [k,lat,lng,r] of [['air',12.7807,45.0337,300],['sea',20.83,-156.73,1600]]){
 const s=S.site(lat,lng,r),p=S.sweep(r),gj=S.geojson(s,p),q=S.fromJSON(s,gj);a(q.every((v,i)=>S.dist(v,p[i])<1e-6));a.throws(()=>S.validate(s,k,[[0,0],[r+1,0]],grid));a.throws(()=>S.fromJSON(s,{type:'Polygon'}));
 let m=new S.Run(s,k,p,grid);a.equal(S.source(s,k,grid),k==='sea');m.active=true;m.ranging=false;m.step(.1);a.equal(m.mode,'hold');a.equal(m.trip,0);m.ranging=true;let clearance=Infinity;
 for(let i=0;i<120000&&!m.done;i++){m.step(.1);a(m.p.every(x=>Math.abs(x)<=r));clearance=Math.min(clearance,...m.world.map(o=>Math.hypot(S.dist(m.p,o.p),m.y-o.y)-o.r));if(k==='sea')a(m.y-S.floor(s,k,m.p,grid)>8)}
 a(m.done);a(m.avoids>0);a(clearance>2);a(m.trip>S.length(p));console.log(k+': '+(S.length(p)/1000).toFixed(2)+' km plan, '+(m.trip/1000).toFixed(2)+' km travelled, '+m.avoids+' detours, '+clearance.toFixed(1)+' m minimum obstacle clearance.')
}
let w=32,h=24,im=new Uint8ClampedArray(w*h*4);a.deepEqual(V.blobs(im,w,h),[]);for(let x=7;x<13;x++)for(let y=5;y<9;y++)im.set([250,36,210,255],4*(y*w+x));let t=new V.Tracks(),b=t.update(V.blobs(im,w,h),0);a.equal(b.length,1);a.equal(b[0].n,24);a.equal(t.update(V.blobs(im,w,h),.2)[0].id,b[0].id);a.equal(t.update([],1).length,0);
a.throws(()=>S.site(90,0,1000));a.throws(()=>S.site(20,20,5001));console.log('PASS route import/export, area validation, range loss, depth clearance, frame-only components and ID association.');

let z=S.site(20,45,1000),l=new S.Run(z,'air',S.sweep(1000),null);l.active=true;l.positioning=false;for(let i=0;i<60;i++)l.step(.1);a.equal(l.mode,'hold');a.equal(l.v,0);l.positioning=true;l.setHeight=135;for(let i=0;i<20;i++)l.step(.1);a(l.fixAge<1);a(l.y>105);
let grid2=S.validGrid({lon:[44,46],lat:[19,21],z:[[-80,-90],[-60,-70]]});a.equal(S.seabed(grid2,20,45),-75);a.throws(()=>S.validGrid({...grid2,lon:[46,44]}));a.throws(()=>S.validate(z,'sea',S.sweep(1000),{...grid2,z:[[3,3],[3,3]]}));
console.log('PASS GNSS loss, dead reckoning expiry and recovery; altitude change, uploaded bathymetry and land rejection.');

const dense=Array.from({length:900},(_,i)=>{let q=z.ll([-450+i,70]);return [q.lng,q.lat]});a.equal(S.fromJSON(z,{type:'LineString',coordinates:dense}).length,2);a.throws(()=>S.fromJSON(z,{type:'LineString',coordinates:[]}));
