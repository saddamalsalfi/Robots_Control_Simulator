'use strict';
const assert=require('node:assert/strict');global.Optics=require('../js/instrumentation');const V=require('../js/volume');
const cam={near:.1,far:40,fov:60,aspect:1.6,matrixWorld:{elements:[1,0,0,0,0,1,0,0,0,0,1,0,0,1.30,0,1]}},W=192,H=120;
function sample(z,missing=false){let rgb=new Uint8Array(W*H*4),depth=new Uint8Array(rgb.length).fill(255);
let d=Math.floor((cam.far-cam.near*cam.far/z)/(cam.far-cam.near)*4294967296);
for(let y=49;y<=56;y++)for(let x=91;x<=99;x++){let n=4*(y*W+x);rgb.set([178,57,111,255],n);if(!missing)depth.set([d%256,Math.floor(d/256)%256,Math.floor(d/65536)%256,Math.floor(d/16777216)%256],n)}
return V.fit({rgb,depth,W,H,cam},{range:z,pos:{x:0,y:z},type:'auto',x1:90,x2:101,y1:60,y2:74},null)}
let a=sample(4),b=sample(7);assert(a&&b);assert.equal(a.corners.length,8);assert.equal(V.project(a,cam,W,H).length,12);assert(V.project(a,cam,W,H).every(v=>[...v.a,...v.b].every(Number.isFinite)));
let centre=z=>-z.corners.reduce((n,p)=>n+p[2],0)/8;assert(Math.abs(centre(b)-centre(a)-3)<.4);assert.equal(sample(4,true),null);
let behind={corners:a.corners.map(p=>[p[0],p[1],Math.abs(p[2])])};assert.equal(V.project(behind,cam,W,H).length,0);console.log('PASS depth shifts a metric volume; invalid samples produce no cuboid; projection has 12 finite edges and clips geometry behind the lens.');

