'use strict';
(function(g){
const P={A:[-42,-23],B:[-24,-23],C:[0,-23],D:[32,-23],E:[47,-12],F:[47,13],G:[32,25],H:[0,25],I:[-24,25],J:[-42,13],K:[-42,-7],L:[-24,0],M:[0,0],N:[32,0]};
const edges='AB BC CD DE EF FG GH HI IJ JK KA BL LI CM MH DN NG LM MN'.split(' ');
const missions={patrol:['D','G','I','A'],docks:['F'],survey:['L','H','D'],return:['A']};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),wrap=x=>Math.atan2(Math.sin(x),Math.cos(x)),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),key=(a,b)=>[a,b].sort().join('');
function astar(start,end,blocked=new Set()){let q=[start],d={[start]:0},via={};while(q.length){q.sort((a,b)=>d[a]+dist(P[a],P[end])-d[b]-dist(P[b],P[end]));let a=q.shift();if(a===end){let s=[end];while(s[0]!==start)s.unshift(via[s[0]]);return s}for(let e of edges){if(!e.includes(a)||blocked.has(key(...e)))continue;let b=e.replace(a,''),v=d[a]+dist(P[a],P[b]);if(v<(d[b]??Infinity)){via[b]=a;d[b]=v;if(!q.includes(b))q.push(b)}}}return []}
function poly(points){let pts=[points[0]],mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);for(let i=1;i<points.length-1;i++){let a=points[i-1],b=points[i],c=points[i+1],u=mix(b,a,Math.min(.32,2.7/(dist(a,b)||1))),v=mix(b,c,Math.min(.32,2.7/(dist(b,c)||1)));pts.push(u);for(let j=1;j<=10;j++){let t=j/10;pts.push(mix(mix(u,b,t),mix(b,v,t),t))}}if(points.length>1)pts.push(points.at(-1));let lens=[0];for(let i=1;i<pts.length;i++)lens.push(lens.at(-1)+dist(pts[i-1],pts[i]));return {pts,lens,len:lens.at(-1)}}
function sample(route,s){s=clamp(s,0,route.len);let i=1;while(i<route.pts.length&&route.lens[i]<s)i++;if(i===route.pts.length)return route.pts.at(-1);let a=route.pts[i-1],b=route.pts[i],f=(s-route.lens[i-1])/(dist(a,b)||1);return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]}
function edgeNear(x,y,ids){let best=Infinity,sel;for(let i=1;i<ids.length;i++){let a=P[ids[i-1]],b=P[ids[i]],d=dist(a,b),f=clamp(((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/(d*d),0,1),z=dist([x,y],[a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])]);if(z<best){best=z;sel=[ids[i-1],ids[i]]}}return sel}
function scan(r,bodies){let out=[];for(let j=-15;j<=15;j++){let a=r.yaw+j*.055,ux=Math.cos(a),uy=Math.sin(a),v=12;for(let b of bodies){let x=b.x-r.x,y=b.y-r.y,d=x*ux+y*uy,h=b.rad*b.rad-(x*x+y*y-d*d);if(h<0||d<0)continue;v=Math.min(v,Math.max(0,d-Math.sqrt(h)))}out.push(v)}return out}
function obstacles(closed=true){return closed?[-2,-1,0,1,2].map(i=>({x:15,y:-23+i*.76,rad:.47})):[]}
const trafficRoutes=[poly([P.A,P.B,P.L,P.I,P.H,P.M,P.C,P.B,P.A]),poly([P.M,P.N,P.G,P.H,P.I,P.L,P.M]),poly([P.E,P.F,P.G,P.N,P.D,P.E])];
function traffic(t){return trafficRoutes.map((r,i)=>{let s=(t*[1.42,1.1,1.65][i]+[10,4,7][i])%r.len,a=sample(r,s),b=sample(r,(s+.09)%r.len);let yaw=Math.atan2(b[1]-a[1],b[0]-a[0]);return {x:a[0]+1.95*Math.sin(yaw),y:a[1]-1.95*Math.cos(yaw),yaw,rad:.83,type:i}})}
class Nav{
constructor(m='patrol'){this.x=P.A[0];this.y=P.A[1];this.yaw=0;this.v=0;this.t=0;this.distance=0;this.blocked=new Set();this.replans=0;this.pathLog=[];this.setMission(m)}
setMission(m){this.mission=m;this.goals=[...missions[m]];this.goalNo=0;this.done=false;this.wait=0;this.seen=0;this.recover=0;this.origin=Object.keys(P).sort((a,b)=>dist(P[a],[this.x,this.y])-dist(P[b],[this.x,this.y]))[0];this.plan(this.origin)}
plan(start){this.ids=astar(start,this.goals[this.goalNo],this.blocked);if(!this.ids.length){this.done=true;this.state='noPath';this.v=0;return}let coords=[[this.x,this.y],...this.ids.filter((id,j)=>j||dist([this.x,this.y],P[id])>.85).map(i=>P[i])].filter((a,i,l)=>!i||dist(a,l[i-1])>.1);this.route=poly(coords);this.s=0;this.wait=0;this.state='drive'}
step(dt,ranges){this.t+=dt;if(this.done)return;let loc=[this.x,this.y];for(let i=0;i<32;i++){let v=Math.min(this.route.len,this.s+.075);if(dist(loc,sample(this.route,v))<=dist(loc,sample(this.route,this.s))+.00001&&v>this.s)this.s=v;else break}
let goal=P[this.goals[this.goalNo]],remain=this.route.len-this.s;
if(remain<.7&&dist(loc,goal)<.8){if(++this.goalNo>=this.goals.length){this.done=true;this.state='arrived';this.v=0;return}this.plan(this.goals[this.goalNo-1]);return}
let target=sample(this.route,this.s+clamp(1.15+.46*this.v,1.15,3)),err=wrap(Math.atan2(target[1]-this.y,target[0]-this.x)-this.yaw);
let near=Math.min(...ranges.slice(12,19)),movingAway=Math.abs(err)>1.05;
let des=clamp((remain+.08)*1.5,.24,3.4)*clamp(1-Math.abs(err)*.61,0,1);
if(!movingAway)des=Math.min(des,Math.sqrt(Math.max(0,2*2.5*(near-1.55))));
this.state=movingAway?'align':near<3?'yield':'drive';
if(near<1.95&&!movingAway){this.wait+=dt;des=0}else this.wait=0;
// A persistent occupied lane, not an object label, triggers rerouting.
if(this.wait>3.2){let probe=[this.x+(near+.5)*Math.cos(this.yaw),this.y+(near+.5)*Math.sin(this.yaw)],e=edgeNear(...probe,this.ids);if(e&&!this.blocked.has(key(...e))){let tentative=new Set(this.blocked).add(key(...e));if(astar(e[0],this.goals[this.goalNo],tentative).length){this.blocked=tentative;this.replans++;this.v=0;this.plan(e[0]);return}}}
des=Math.min(des,this.speedLimit??Infinity);let step=clamp(des-this.v,-3.8*dt,1.15*dt);this.v=Math.max(0,this.v+step);this.yaw=wrap(this.yaw+clamp(2*err,-1.25,1.25)*dt);
let ds=this.v*dt;this.x+=ds*Math.cos(this.yaw);this.y+=ds*Math.sin(this.yaw);this.distance+=ds;if(!this.pathLog.length||dist(this.pathLog.at(-1),[this.x,this.y])>.55)this.pathLog.push([this.x,this.y])}
}
let API={P,edges,dist,key,astar,poly,sample,scan,obstacles,traffic,Nav};g.Yard=API;if(typeof module!=='undefined')module.exports=API;
})(globalThis);



