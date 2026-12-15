'use strict';
const fs=require('node:fs'),p=require('node:path'),assert=require('node:assert/strict');
let f=p.resolve(process.argv[2]),html=fs.readFileSync(f,'utf8'),dir=p.dirname(f);
if(html.includes('id="stage"')){for(let m of html.matchAll(/<script src="([^"]+)"/g))assert(fs.existsSync(p.join(dir,m[1])));const Y=require(p.join(dir,'../js/navigation.js'));let n=new Y.Nav('patrol');for(let k=0;k<6000&&!n.done;k++)n.step(.05,Y.scan(n,Y.obstacles(true).concat(Y.traffic(n.t))));assert.equal(n.state,'arrived');console.log('3D / patrol blocked / '+n.distance.toFixed(1)+' m / replans='+n.replans)}
else{assert(html.includes('id="cam"'));assert(html.includes('id="map"'));console.log('Classic / RGB-D replay / 9 s')}

