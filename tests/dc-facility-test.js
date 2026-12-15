'use strict';
const F=require('../js/dc-facility'),assert=require('node:assert/strict');
const ids=new Set(F.cabs.map(c=>c.id));
assert.equal(ids.size,600);assert.deepEqual(F.rooms.map((_,i)=>F.cabs.filter(c=>c.h===i).length),[200,200,200]);
assert.equal(F.width*F.depth,3888);assert.equal(F.xs.length,33);assert.deepEqual(F.trunks,[3,18,33]);
const boxes=F.cabs.map(c=>[c.x-.36,c.x+.36,c.z-.445,c.z+.445]).concat(F.walls);
for(const [ai,bi] of F.edges){const a=F.nodes[ai],b=F.nodes[bi];assert(a.x===b.x||a.z===b.z);
 for(const [x,X,z,Z] of boxes){const gapX=Math.max(0,x-Math.max(a.x,b.x),Math.min(a.x,b.x)-X),gapZ=Math.max(0,z-Math.max(a.z,b.z),Math.min(a.z,b.z)-Z);assert(Math.hypot(gapX,gapZ)>.52,'clearance '+ai+':'+bi)}}
for(const c of F.cabs)assert(F.path(F.start,c.dock),'reachable: '+c.id);
for(const fill of [4,8,16]){
 const r=new F.Run();r.fill=fill;r.which=599;r.u=fill;r.tour=true;r.block=true;r.preview();assert(r.length>108&&r.closed);
 for(const l of r.legs)for(let i=1;i<l.ids.length;i++)assert.notEqual(F.key(l.ids[i-1],l.ids[i]),r.closed);
 assert.equal(F.readTarget(r.p,r.goal,r.u,fill),null);
 r.begin();r.paused=true;r.step(1);assert.equal(r.travel,0);r.paused=false;
 for(let n=0;r.active&&n<16000;n++){const {x,z}=r.p;r.step(.04);assert(Math.hypot(r.p.x-x,r.p.z-z)<=.059)}
 assert.equal(r.phase,'done');assert.deepEqual(r.evidence.map(e=>e.id),['C','A','B'].map(h=>h+'-10-20/U'+String(fill).padStart(2,'0')));
 assert(Math.abs(r.length-r.travel)<.00001);assert.equal(F.readTarget({...r.p,yaw:r.p.yaw+Math.PI},r.goal,r.u,fill),null);
}
console.log('PASS: 3 x 200 cabinets; 33 longitudinal aisles, 3 crossways; 600/600 reachable; all graph segments clear; blocked tours visit C/A/B at 4, 8 and 16 slots per cabinet.');
