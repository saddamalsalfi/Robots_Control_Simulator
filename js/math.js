'use strict';
(function(g){
const dt=.1,W=208,H=168,F=89,Z=12;
const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), pt=(x,y)=>({x,y}), mix=(a,b,t)=>pt(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function rng(seed){let a=seed>>>0;return ()=>((a=(Math.imul(1664525,a)+1013904223)>>>0)/4294967296)}
function project(p,z,r){let x=p.x-r.x,y=p.y-r.y,c=Math.cos(r.yaw),s=Math.sin(r.yaw),k=F/(Z-z);return pt(W/2+(x*s-y*c)*k,H/2-(x*c+y*s)*k)}
function unproject(u,v,depth,r){let l=(W/2-u)*depth/F,f=(H/2-v)*depth/F,c=Math.cos(r.yaw),s=Math.sin(r.yaw);return pt(r.x+f*c-l*s,r.y+f*s+l*c)}
const M={dt,W,H,F,Z,D,pt,mix,angle,wrap,rng,project,unproject};g.LabMath=M;if(typeof module!=='undefined')module.exports=M;
})(globalThis);
