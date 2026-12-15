'use strict';
const assert=require('node:assert/strict'), A=require('../js/atlas'),Y=A.Y,W=require('../js/field-world'),C=require('../js/clearance'),O=require('../js/field-optics');
const pose=t=>({x:-42+Math.min(64,t*.56),y:-23,yaw:0}),h=(d)=>JSON.stringify(d.record);
function series(seed,profile='mixed',tape=null,offset=0){let d=new W.Director({seed,profile,density:'busy',tape}),summary={};for(let i=0;i<=3600;i++){let t=i/20,p=pose(t);p.x+=offset;let n=d.record.length,packet=d.step(t,p);assert(d.active.length<=3);assert(packet.entities.every(a=>Number.isFinite(a.x+a.y+a.yaw)&&a.rad>0));
if(d.record.length>n&&!tape){let e=d.record.at(-1);assert(Math.hypot(e.x-p.x,e.y-p.y)>=8);assert(W.actors(e,t).every(a=>Math.hypot(a.x-p.x,a.y-p.y)>=a.rad+4.1));}
for(let a of d.active)summary[a.kind]=true;
if(i%200===0){let n=d.log.length;assert.deepEqual(d.step(t,p),packet);assert.equal(d.log.length,n)}
}return d}
let cases=[],seeds=[1,7,17,21,65,71,109,233,487,765,800,2026],counts=Object.fromEntries(W.K.map(k=>[k,0])),collisions=0;
for(let seed of seeds){let d=series(seed);cases.push(h(d));let e=series(seed),r=series(seed,'mixed',d.record,49);assert.equal(h(e),h(d));assert.equal(h(r),h(d));assert.deepEqual(d.log,r.log);
let kinds=new Set(d.record.map(e=>e.kind));assert.equal(kinds.size,7);for(let e of d.record)counts[e.kind]++;collisions+=d.hits.size;
for(let o of d.log.filter(q=>q.what==='impact'))assert(d.record.find(e=>e.id===o.id).at<o.t)}
assert.equal(new Set(cases).size,seeds.length);
let s=series(21,'low');assert(s.record.every(e=>e.kind==='low'));let e=s.record[0],p={x:e.x-6*Math.cos(e.yaw),y:e.y-6*Math.sin(e.yaw),yaw:e.yaw},d=new W.Director({tape:[e]});let packet=d.step(e.at+e.enter+1,p);assert.equal(packet.laserBodies.length,0);assert(Math.min(...Y.scan(p,packet.bodies))<6.5);assert.equal(Math.min(...Y.scan(p,packet.laserBodies)),12);
assert.equal(O.classify(154,219,43),'forklift');assert.equal(O.classify(41,164,218),'courier');
function floor(load){let W=96,H=60,cam={matrixWorld:{elements:[1,0,0,0,0,1,0,0,0,0,1,0,0,1.32,0,1]},near:.1,far:80,fov:60,aspect:1.6},buf=new Uint8Array(4*W*H);buf.fill(255);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){let dy=((y+.5)/H*2-1)*Math.tan(Math.PI/6),z=dy<0?-1.32/dy:Infinity;if(load&&Math.abs(x-W/2)<5&&dy<0&&1.32+4*dy>.10&&1.32+4*dy<.34)z=4;if(z>=80)continue;let v=Math.floor((cam.far-cam.near*cam.far/z)/(cam.far-cam.near)*2**32),j=4*(y*W+x);for(let k=0;k<4;k++){buf[j+k]=v%256;v=Math.floor(v/256)}}return {W,H,depth:buf,cam}}
assert.equal(C.observe(floor(false)),null);let g=new C.Guard(),p0={x:0,y:0,yaw:0};g.ingest(floor(true),p0,0);let found=g.range(p0,0,true);assert(found.low&&found.samples>=3);g.ingest(floor(false),{x:2,y:0,yaw:0},.1);assert(g.range({x:2,y:0,yaw:0},.2,true).memory);g.reset();assert.equal(g.range(p0,.3,true),null);
console.log('12 independent seeds x 180 simulated seconds; all 7 families in every run; 12 unique tapes.');console.log('Starts:',JSON.stringify(counts),'traffic impacts:',collisions);console.log('All 12 same-input reruns and all 12 tapes replayed identically (replay observer offset: 49 m).');console.log('Depth fixture: flat ground rejected; low load at '+found.f.toFixed(2)+' m, '+found.samples+' samples; outside laser plane; short memory and reset PASS.');

