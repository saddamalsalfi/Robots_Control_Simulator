'use strict';
const assert=require('node:assert/strict'),D=require('../js/dc-core'),M=require('../js/dc-missions');
const run=(s,intent,asset='')=>{
 const l=new D.Lab();l.configure(s);let cmd=M.templates[intent][1];if(asset)cmd='Verify server '+asset;assert.equal(l.start(cmd,4,true),null);
 for(let i=0;i<40000&&l.phase!=='done';i++)l.step(.05);assert.equal(l.phase,'done');assert(l.log.some(e=>e.k==='yield'));assert(!l.contact);
 assert(l.records.every(e=>e.id===e.target));return l;
};
let l=run('batch','all');assert.deepEqual(l.roomVisits,['one','two','three']);assert.equal(new Set(l.records.map(r=>r.target)).size,94);assert.equal(l.records.length,94);
assert.equal(run('batch','largest').records.length,48);
for(const [model,room] of [['B8','south'],['F12','south'],['A1','north']]){l=run('asset','asset',model);assert.equal(l.records.length,1);assert.equal(l.records[0].model,model);assert.equal(l.records[0].room,room)}
l=run('thermal','thermal');const survey=l.records.filter(x=>x.pass==='survey'),confirm=l.records.filter(x=>x.pass==='confirm');assert.equal(survey.length,16);assert.deepEqual(confirm.map(x=>x.target),survey.filter(x=>x.temp!==null&&x.temp>=48).map(x=>x.target));assert.equal(confirm.length,2);
l=new D.Lab();l.configure('asset');assert.equal(l.start('test',4,false,{intent:'all',asset:''}),'unknownCommand');assert.equal(l.phase,'idle');assert.equal(l.start('test',4,false,{intent:'asset',asset:'B13'}),'unknownCommand');
assert.equal(l.start('Inspect B8 please',4,false,{intent:'asset',asset:'B8'}),null);assert.equal(l.planner,'gemini');assert.equal(l.active.model,'B8');console.log('PASS batch 48+38+8=94 across three rooms; largest 48; B8/F12 south and A1 north; thermal 16+2 observed rechecks; plan whitelist.');
