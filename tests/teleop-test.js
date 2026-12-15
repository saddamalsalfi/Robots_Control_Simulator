'use strict';
const assert=require('node:assert/strict'),{Drive}=require('../js/teleop');let d=new Drive(),field={front:9,cap:1.6},cmd=(s=field)=>d.command(.05,s),zero=()=>({v:0,w:0,z:0});
d.press('x','fwd');assert.deepEqual(cmd(),zero());d.take();assert.deepEqual(cmd(),zero());
d.press('w','fwd');d.press('a','left');for(let i=0;i<80;i++)cmd();assert.equal(d.out.v,1.25);assert(d.out.w>0);d.up('a');assert.equal(cmd().w,0);d.up('w');assert.deepEqual(cmd(),zero());
d.press('s','back');for(let i=0;i<50;i++)cmd();assert.equal(d.out.v,-.45);d.stop();d.press('w','fwd');assert.deepEqual(cmd(),zero());assert.equal(d.release(),false);d.unlock();assert.deepEqual(cmd(),zero());
for(let block of ['impact','signal','crossing','fault']){d.press('w','fwd');assert.deepEqual(cmd({...field,block}),zero());assert.equal(d.reason,block);assert.equal(d.inputs.size,0);assert.deepEqual(cmd(),zero())}
d.press('w','fwd');assert.deepEqual(cmd({front:.6}),zero());assert.equal(d.reason,'obstacle');assert.deepEqual(cmd(),zero());d.press('w','fwd');assert.deepEqual(cmd({front:null}),zero());
d.beat(1);d.press('w','fwd');cmd();d.beat(1600);assert.deepEqual(cmd(),zero());
d.press('up','rise');assert.equal(cmd().z,0);assert(cmd({...field,vertical:true}).z>0);d.up('up');assert.deepEqual(cmd(),zero());
d.press('w','fwd');d.level=2;for(let i=0;i<40;i++)cmd({front:9,cap:.92});assert.equal(d.out.v,.92);assert(d.release());assert.deepEqual(cmd(),zero());console.log('PASS authority, neutral takeover, independent axes, speed limits, reverse creep, dead-man, stale input, forward clearance, latched stop, fresh input on fault recovery, vertical gate and handback.');

