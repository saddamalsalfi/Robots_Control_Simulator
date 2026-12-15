'use strict';
(function(g){
const {D,angle,wrap,dt}=g.LabMath||require('./math.js');
function associate(tracks,actual){let pairs=[];for(let tr of tracks)for(let obj of actual){let d=D(tr.p,obj);if(d<1)pairs.push({tr,obj,d})}pairs.sort((a,b)=>a.d-b.d);let u=new Set(),v=new Set();return pairs.filter(({tr,obj})=>{if(u.has(tr.id)||v.has(obj.id))return false;u.add(tr.id);v.add(obj.id);return true})}
function behavior(path,heading){if(D(path[15],path[20])<.10)return 'stop';return Math.abs(wrap((heading??angle(path[0],path[4]))-angle(path[16],path[20])))>.32?'turn':'continue'}
function errors(path,y,h){let sum=0;for(let j=1;j<=h;j++)sum+=D(path[j],y[j]);return [sum/h,D(path[h],y[h])]}
const E={associate,behavior,errors};g.LabEval=E;if(typeof module!=='undefined')module.exports=E;
})(globalThis);

