'use strict';
const fs=require('node:fs'), path=require('node:path'),assert=require('node:assert/strict');
const entry=path.resolve(process.argv[2]), src=fs.readFileSync(entry,'utf8');
for(const [,name] of src.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)) assert(fs.statSync(path.join(path.dirname(entry),name)).isFile(), name);
if(src.includes('src="../js/geo-drive-ui.js"')){
 assert(src.includes('id="geoFeed"') && src.includes('id="camPick"') && src.includes('id="laserOK"'));
 const W=require('../js/geo-watch'),r=W.sense(new W.Walls({buildings:[]}),[],{p:[0,0],yaw:0},20);
 assert.equal(r.length,73);
 console.log('Robots Control Simulator / map + synchronized camera / obstacle governor: OK');
}else{
 assert(src.includes('src="../js/geo-ui.js"') && !src.includes('id="geoFeed"'));
 console.log('Robots Control Simulator / mutually exclusive map and 3D view: OK');
}
