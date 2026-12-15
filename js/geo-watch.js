'use strict';
// Local planar robotics lab. World geometry -> labeled ray returns -> association -> motion governor.
// Scheduler parameters and future actor trajectories are never passed to the governor.
(function(g){
const G=g.GeoLab||(typeof require==='function'?require('./geo-core'):null);
const D=G.dist,cl=(v,l,h)=>Math.max(l,Math.min(h,v)),mix=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
const proj=(p,a,b)=>{let x=b[0]-a[0],y=b[1]-a[1],u=cl(((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1),0,1);return D(p,[a[0]+u*x,a[1]+u*y])};
const cross=(x,y,u,v)=>x*v-y*u;
const sizes={walker:[.65,.65,1.72],cycle:[1.6,.63,1.45],barrier:[.62,2.5,.96]};
class Walls{
 constructor(net){this.cells=new Map;for(let b of net.buildings){let p=b.p,x=p.map(a=>a[0]),y=p.map(a=>a[1]);for(let i=Math.floor(Math.min(...x)/24);i<=Math.floor(Math.max(...x)/24);i++)for(let j=Math.floor(Math.min(...y)/24);j<=Math.floor(Math.max(...y)/24);j++){let k=i+','+j;if(!this.cells.has(k))this.cells.set(k,[]);this.cells.get(k).push(b)}}}
 near(p,r){let a=new Set;for(let i=Math.floor((p[0]-r)/24);i<=Math.floor((p[0]+r)/24);i++)for(let j=Math.floor((p[1]-r)/24);j<=Math.floor((p[1]+r)/24);j++)for(let b of this.cells.get(i+','+j)||[])a.add(b);return a}
 solid(p,r=.55){for(let b of this.near(p,r)){let inside=false;for(let j=0;j<b.p.length;j++){let a=b.p[j],d=b.p[(j+1)%b.p.length];if(proj(p,a,d)<r)return true;if((a[1]>p[1])!==(d[1]>p[1])&&p[0]<(d[0]-a[0])*(p[1]-a[1])/(d[1]-a[1])+a[0])inside=!inside}if(inside)return true}return false}
}
// Build a traversable subgraph once. Mapped ways through an extruded building are not
// treated as driveable (bridges, arcades and multi-level access are not modeled here).
function navigable(net,walls){let nodes=new Map,edges=[];for(let e of net.edges){let free=true,steps=Math.ceil(e.len/.50);for(let j=0;j<=steps&&free;j++)free=!walls.solid(G.lerp(e.a,e.b,j/steps),.85);if(free){edges.push(e);nodes.set(e.u,e.a);nodes.set(e.v,e.b)}}return {...net,edges,nodes}}
function circles(o){let offs=o.kind==='barrier'?[-.93,-.46,0,.46,.93]:o.kind==='cycle'?[-.45,0,.45]:[0],a=o.yaw+(o.kind==='barrier'?Math.PI/2:0);return offs.map(j=>[o.p[0]+j*Math.cos(a),o.p[1]+j*Math.sin(a),o.kind==='walker'?.34:o.kind==='cycle'?.32:.37,o.kind])}
function sense(walls,actors,r,cap){let seg=[],cs=actors.flatMap(circles),out=[];for(let b of walls.near(r.p,cap))for(let j=0;j<b.p.length;j++){let a=b.p[j],d=b.p[(j+1)%b.p.length];if(proj(r.p,a,d)<=cap)seg.push([a[0]-r.p[0],a[1]-r.p[1],d[0]-a[0],d[1]-a[1]])}
 for(let j=-36;j<=36;j++){let a=r.yaw+j*Math.PI/108,c=Math.cos(a),s=Math.sin(a),range=cap,kind=null;for(let [x,y,u,v] of seg){let den=c*v-s*u;if(Math.abs(den)<1e-7)continue;let z=cross(x,y,u,v)/den,k=cross(x,y,c,s)/den;if(z>=0&&z<range&&k>=0&&k<=1){range=z;kind='wall'}}
 for(let [px,py,rad,k] of cs){let x=px-r.p[0],y=py-r.p[1],f=x*c+y*s,h=rad**2-(x*s-y*c)**2;if(h<0||f<0)continue;let z=Math.max(0,f-Math.sqrt(h));if(z<range){range=z;kind=k}}
 out.push({j,range,kind,p:[r.p[0]+range*c,r.p[1]+range*s]})}return out}
class Tracks{constructor(){this.ids=0;this.list=[]}
 update(scan,t){let groups=[],last=null;for(let ray of scan){if(!sizes[ray.kind]){last=null;continue}if(!last||last.kind!==ray.kind||D(last.pts.at(-1),ray.p)>1.3)groups.push(last={kind:ray.kind,pts:[]});last.pts.push(ray.p)}
 let used=new Set;for(let a of groups){let p=[0,0];for(let q of a.pts)p=p.map((v,i)=>v+q[i]/a.pts.length);let old=this.list.filter(o=>o.kind===a.kind&&!used.has(o)&&t-o.t<=1.3&&D(o.p,p)<2.5).sort((m,n)=>D(m.p,p)-D(n.p,p))[0];
 if(!old){old={id:++this.ids,kind:a.kind,p,v:[0,0],t,count:0};this.list.push(old)}let dt=t-old.t;if(dt>.03)old.v=old.v.map((v,i)=>.68*v+.32*cl((p[i]-old.p[i])/dt,-4,4));old.p=p;old.t=t;old.count++;used.add(old)}
 this.list=this.list.filter(o=>t-o.t<1.25);for(let o of this.list){o.age=t-o.t;o.pred=[.5,1,2].map(h=>o.p.map((v,i)=>v+o.v[i]*h))}}
}
// Remove only the occupied span of each road, maintaining legal directions and connectivity at its ends.
function detour(net,start,goal,p,radius=2.15){let edges=[],nodes=new Map(net.nodes);for(let [i,e] of net.edges.entries()){let x=e.b[0]-e.a[0],y=e.b[1]-e.a[1],f=((p[0]-e.a[0])*x+(p[1]-e.a[1])*y)/e.len,h=radius**2-((p[0]-e.a[0])*y/e.len-(p[1]-e.a[1])*x/e.len)**2;
 if(h<=0||f+Math.sqrt(h)<=0||f-Math.sqrt(h)>=e.len){edges.push(e);continue}let l=cl((f-Math.sqrt(h))/e.len,0,1),u=cl((f+Math.sqrt(h))/e.len,0,1);
 for(let [a,b,k] of [[0,l,'L'],[u,1,'R']])if((b-a)*e.len>.08){let from=G.lerp(e.a,e.b,a),to=G.lerp(e.a,e.b,b),n=a===0?e.u:'avoid'+i+k,m=b===1?e.v:'avoid'+i+k;nodes.set(n,from);nodes.set(m,to);edges.push({...e,a:from,b:to,u:n,v:m,len:D(from,to)})}}
 let n={...net,nodes,edges},a=G.snap(n,start,.25),b=G.snap(n,goal,.25);if(!a||!b)return null;let route=G.route(n,a,b);if(!route||route.pts.some((q,i)=>i&&proj(p,route.pts[i-1],q)<radius-.01))return null;return route}
function along(run,p,ahead=10,width=1){let start=run.p,d=0;while(d<ahead&&run.s+d<run.r.len){let step=Math.min(.8,ahead-d,run.r.len-run.s-d);if(step<1e-6)break;let end=G.sample(run.r,run.s+d+step).p;if(proj(p,start,end)<width)return d;start=end;d+=step}return Infinity}
class Lab{
 constructor(net,seed=1){this.net=net;this.walls=new Walls(net);this.drive=navigable(net,this.walls);this.seed=seed>>>0;this.weather='dry';this.enabled=true;this.reset()}
 reset(){this.events=[];this.actors=[];this.tracks=new Tracks;this.scan=[];this.next=0;this.front=null;this.cause='clear';this.wait=0;this.retry=0;this.replans=0;this.log=[];this.nextSpawn=0;this.mobileMode='none';this.lastAction='';this.hits=0}
 rand(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296}
 inject(r,kind){if(!r||this.events.length>=3)return false;let left=r.r.len-r.s;if(left<5)return false;let target=9+4*this.rand(),side=this.rand()<.5?-1:1;for(let off of [0,2.5,-2,5,9,14,19,25,33,42,55]){
 let s=r.s+Math.min(left-1.5,target+off),pt=G.sample(r.r,s),normal=[-Math.sin(pt.yaw),Math.cos(pt.yaw)],at=z=>pt.p.map((v,i)=>v+normal[i]*z),valid=(p,rad)=>p.slice(0,2).every(v=>Math.abs(v)+rad<this.net.site.r)&&!this.walls.solid(p,rad);
 if(this.events.some(e=>D(e.p,pt.p)<5)||D(pt.p,r.p)<4)continue;
 let cw=kind==='cycle'?.7:.40,extent=(dir,max)=>{let v=0;for(let z=.2;z<=max+.01;z+=.2){if(!valid(at(z*dir),cw))break;v=z}return v};
 let from=kind==='barrier'?0:extent(side,3.2),to=kind==='barrier'?0:extent(-side,4.4);
 if(kind==='barrier'?!circles({kind,p:pt.p,yaw:pt.yaw}).every(c=>valid(c,c[2])):Math.min(from,to)<1.25)continue;
 this.events.push({kind,p:pt.p,yaw:pt.yaw,t:D(pt.p,r.p)<=16?r.t:null,side,from,to,duration:kind==='barrier'?23:kind==='cycle'?8:13});return true}return false}
 world(r){if(this.mobileMode==='mixed'&&r.t>=this.nextSpawn&&r.state==='running'){this.inject(r,['walker','cycle','barrier'][Math.floor(3*this.rand())]);this.nextSpawn=r.t+15+10*this.rand()}
 for(let e of this.events)if(e.t===null&&D(e.p,r.p)<=16)e.t=r.t;this.events=this.events.filter(e=>e.t===null||r.t-e.t<e.duration);this.actors=this.events.filter(e=>e.t!==null).map(e=>{let t=r.t-e.t,lat=e.kind==='barrier'?0:e.side*(e.from*(1-cl(t/(e.kind==='cycle'?2.6:3.6),0,1))-cl((t-(e.kind==='cycle'?4:8))/3.5,0,1)*e.to);return {kind:e.kind,p:[e.p[0]-Math.sin(e.yaw)*lat,e.p[1]+Math.cos(e.yaw)*lat],yaw:e.yaw+(e.kind==='barrier'?0:-e.side*Math.PI/2)}})}
 update(r){this.world(r);if(!this.enabled){this.front=null;this.scan=[];this.tracks.list=[];return}if(r.t+1e-7<this.next)return;this.next=r.t+.10;let cap=this.weather==='mist'?8:20;this.scan=sense(this.walls,this.actors,r,cap);this.front=Math.min(...this.scan.filter(o=>Math.abs(o.j)<=5).map(o=>o.range));this.tracks.update(this.scan,r.t)}
 contact(p){return this.walls.solid(p,.42)||this.actors.some(o=>circles(o).some(c=>D(c,p)<c[2]+.48))}
 note(r,code){this.cause=code;if(code!==this.lastAction){this.lastAction=code;this.log.push({t:r.t,code});if(this.log.length>80)this.log.shift()}}
 auto(r,dt){this.update(r);r.t+=dt;let v=Math.min(this.weather==='mist'?1.25:2.5,r.v+1.4*dt,Math.sqrt(3.5*(r.r.len-r.s))),code='clear',closest=Infinity,block=null;
 if(!this.enabled){this.note(r,'fault');r.v=0;return null}
 // Ignore facade returns outside the robot's swept corridor, even when close beside a narrow road.
 for(let o of this.scan){if(!o.kind)continue;let d=along(r,o.p,8,o.kind==='wall'?.53:.94);if(d<closest){closest=d;block=o}}
 let risk=false;for(let o of this.tracks.list)if(o.age<.25&&o.kind!=='barrier'&&o.count>2){for(let t of [.5,1,1.5]){let p=o.p.map((v,i)=>v+t*o.v[i]),q=G.sample(r.r,r.s+Math.min(2.5,Math.max(r.v,.8))*t).p;if(D(p,q)<1.65)risk=true}}
 if(closest<7){v=Math.min(v,Math.sqrt(3*Math.max(0,closest-2.7)));code=v<.04?'yield':'braking'}if(risk){v=0;code='yield'}
 if(block&&block.kind==='barrier'&&v<.02)this.wait+=dt;else this.wait=0;
 if(this.wait>=2.5&&r.t>=this.retry){this.retry=r.t+3;let pt=this.tracks.list.find(o=>o.kind==='barrier'&&o.age<.25)?.p||block.p,goal=r.r.pts.at(-1);let path=detour(this.drive,r.p,goal,pt,2.0);if(path){r.r=path;r.s=0;r.v=0;r.yaw=G.sample(path,0).yaw;this.replans++;this.wait=0;this.note(r,'detour');return path}code='noAlternative'}
 if(this.wait>=2.5&&r.t<this.retry&&code==='yield')code='noAlternative';let d=Math.min(v*dt,r.r.len-r.s),n=G.sample(r.r,r.s+d);
 if(d>0&&this.contact(n.p)){v=0;d=0;code='contact';if(this.lastAction!=='contact')this.hits++}
 if(d){r.s+=d;r.trip+=d;r.p=n.p;r.yaw=n.yaw}r.v=v;if(r.r.len-r.s<.001){r.p=r.r.pts.at(-1).slice();r.state='arrived';r.v=0;code='arrived'}this.note(r,code);return null}
}
g.GeoWatch={Lab,Walls,Tracks,sense,sizes,detour,along,circles};if(typeof module!=='undefined')module.exports=g.GeoWatch
})(globalThis);
