'use strict';
const assert=require('node:assert/strict'),Y=require('../js/navigation');
for(let m of ['patrol','survey','docks'])for(let c of [false,true]){let n=new Y.Nav(m),min=99,first=null;for(let k=0;k<4000&&!n.done;k++){let bs=Y.obstacles(c).concat(Y.traffic(n.t)),old=n.replans;n.step(.05,Y.scan(n,bs));min=Math.min(min,...bs.map(b=>Math.hypot(n.x-b.x,n.y-b.y)-b.rad));if(n.replans>old)first=n.t}
assert.equal(n.state,'arrived');assert.equal(n.replans,+c);if(c)assert(n.blocked.has('CD'));assert(min>.9);console.log(m+' '+(c?'blocked':'open')+' arrived | '+n.distance.toFixed(1)+' m | '+n.t.toFixed(1)+' s | replans='+n.replans+' | clearance(center to obstacle)='+min.toFixed(2)+' m'+(first?' | detected at '+first.toFixed(1)+' s':''))}

