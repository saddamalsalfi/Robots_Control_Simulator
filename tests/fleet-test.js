'use strict';
const {root, outputs} = require('../scripts/paths.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),F=require('../js/fleet-core');require('../js/fleet-notes');const base=root,step=(s,n)=>{for(let i=0;i<n;i++)s.step()};let total=0,visited=new Set;
assert.equal(F.catalog.length,73);assert.equal(new Set(F.catalog.map(i=>i.id)).size,73);assert.equal(Object.keys(FleetNotes).length,73);
let ref=path.join(base,'data','sensor-reference.md'),rows=fs.readFileSync(ref,'utf8').split(/\r?\n/).filter(l=>l.startsWith('- ')).map(s=>s.slice(2).trim().replace(/\.$/,''));assert.equal(rows.length,128);F.catalog.filter(e=>!e.extension).forEach((e,i)=>{assert.deepEqual(e.name,[rows[i],rows[64+i]]);assert.equal(FleetNotes[e.id].length,2);assert(F.defs[e.id].hz>0)});
for(let k of Object.keys(F.P)){
 for(let challenge of [false,true]){let s=new F.Sim(k);s.challenge=challenge;for(let i=0;i<2000&&!s.done;i++)s.step();assert(s.done,k+' complete');assert.equal(s.records.length,3);s.records.forEach((r,i)=>{assert.equal(r.station,i+1);assert(Object.values(r.samples).every(p=>p.v&&p.t<=r.t&&p.v.every(Number.isFinite)))});if(k==='farm')assert(s.records.every(r=>r.samples.soilWet&&r.samples.soilTemp&&r.samples.soilPH));console.log(k+' | '+(challenge?'disturbed':'nominal')+' | 3/3 samples | '+s.t.toFixed(2)+' simulated s');total++}
 let s=new F.Sim(k);for(let m of F.catalog){let {id}=m,possible=F.defs[id].applies.includes(k);assert.equal(s.toggle(id,true),possible);if(possible){visited.add(id);assert(s.packets[id]);assert(s.packets[id].v?.every(Number.isFinite)||s.packets[id].reason);let a=s.seq[id];s.toggle(id,false);step(s,4);assert.equal(s.packets[id],undefined);assert.equal(s.seq[id],a);s.toggle(id,true);assert(s.seq[id]>a)}else assert(!s.on.has(id))}
}
assert.equal(visited.size,73);let f=new F.Sim('farm');assert.equal(f.packets.soilWet.reason,'soilContact');f.toggle('gnss',false);assert.equal(f.cmd.state,'noFix');f.toggle('beacon',true);assert.notEqual(f.cmd.state,'noFix');f.toggle('imu',false);assert.equal(f.cmd.state,'noHeading');f.toggle('mag',true);assert.notEqual(f.cmd.state,'noHeading');
F.rangeIds.forEach(i=>f.toggle(i,false));assert.equal(f.cmd.state,'noRange');let pos=[f.body.x,f.body.z];step(f,20);assert.deepEqual(pos,[f.body.x,f.body.z]);
let a=new F.Sim('air');a.toggle('baro',false);assert.notEqual(a.cmd.state,'noHeight');a.toggle('down',false);assert.equal(a.cmd.state,'noHeight');a.toggle('baro',true);assert.notEqual(a.cmd.state,'noHeight');
let u=new F.Sim('sea');u.toggle('gnss',true);assert.equal(u.packets.gnss.reason,'submerged');u.toggle('waterPress',false);assert.equal(u.cmd.state,'noHeight');u.toggle('waterPress',true);assert.notEqual(u.cmd.state,'noHeight');
let ind=new F.Sim('factory');step(ind,20);assert.equal(ind.packets.imu.n,13);assert.equal(ind.packets.gas.n,5);assert.equal(ind.packets.rgbd.rgb.length,3);
let no=new F.Sim('farm');no.p.payload.split(' ').forEach(i=>no.toggle(i,false));step(no,500);assert.equal(no.records.length,0);assert.equal(no.cmd.state,'noPayload');no.toggle('soilPH',true);step(no,40);assert.equal(no.records.length,1);
console.log('PASS 64/64 source-matched bilingual instruments; sampling, disable/re-enable, compatibility, wet GNSS rejection, probe insertion, heading/position/range/vertical fallback and stop; '+total+'/8 missions completed.');

