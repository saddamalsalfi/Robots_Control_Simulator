'use strict';
// East/north tangent plane for a sub-kilometre operational box. No WebGL or Google dependency.
(function(g){const M=111319.49079327358,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),cl=(v,a,b)=>Math.min(b,Math.max(a,v));
function area(lat,lng,r=300){if(![lat,lng,r].every(Number.isFinite)||Math.abs(lat)>80||Math.abs(lng)>179.98||r<120||r>350)throw Error('coords');let mx=M*Math.cos(lat*Math.PI/180);return {lat,lng,r,box:{south:lat-r/M,west:lng-r/mx,north:lat+r/M,east:lng+r/mx},xy:(y,x)=>[(x-lng)*mx,(y-lat)*M],ll:p=>({lat:lat+p[1]/M,lng:lng+p[0]/mx})}}
const allowed=new Set('residential living_street service unclassified tertiary secondary primary pedestrian footway path cycleway track road'.split(' '));
function compact(data){if(!data||!Array.isArray(data.elements)||data.elements.length>130000)throw Error('data');let coords=new Map(data.elements.filter(e=>e.type==='node').map(e=>[e.id,[e.lat,e.lon]]));let ways=[];
for(let e of data.elements){if(e.type!=='way'||!e.tags||(!e.tags.highway&&!e.tags.building)||!e.nodes)continue;let t={};for(let k of ['name','name:ar','name:en','highway','building','access','foot','oneway','junction','height','building:levels','width'])if(e.tags[k])t[k]=String(e.tags[k]).slice(0,180);
let nd=e.nodes.map((id,i)=>{let a=coords.get(id)||[e.geometry?.[i]?.lat,e.geometry?.[i]?.lon];return [id,...a]});if(nd.every(n=>n.every(Number.isFinite)))ways.push({id:e.id,t,nd})}
return ways}
function clip(a,b,r){let lo=0,hi=1;for(let i=0;i<2;i++){let v=b[i]-a[i];if(Math.abs(v)<1e-12){if(Math.abs(a[i])>r)return null;continue}let u=(-r-a[i])/v,w=(r-a[i])/v;if(u>w)[u,w]=[w,u];lo=Math.max(lo,u);hi=Math.min(hi,w);if(hi-lo<=1e-8)return null}return [lo,hi]}
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function clipPoly(poly,r){for(let k=0;k<4;k++){let axis=k%2,sign=k<2?1:-1,src=poly;poly=[];for(let i=0;i<src.length;i++){let a=src[(i+src.length-1)%src.length],b=src[i],ia=sign*a[axis]<=r,ib=sign*b[axis]<=r;if(ia!==ib)poly.push(lerp(a,b,(sign*r-a[axis])/(b[axis]-a[axis])));if(ib)poly.push(b)}}return poly}
function build(site,ways){let edges=[],nodes=new Map,buildings=[];for(let {id,t,nd} of ways){if(nd.length<2)continue;let p=nd.map(n=>site.xy(n[1],n[2]));
if(t.building&&t.building!=='no'&&nd[0][0]===nd.at(-1)[0]){let poly=clipPoly(p.slice(0,-1),site.r);if(poly.length>=3){let h=parseFloat(t.height),floors=parseFloat(t['building:levels']);buildings.push({p:poly,h:cl(h>0?h:floors>0?3*floors:7,2,90),estimated:!(h>0)})}}
if(!allowed.has(t.highway)||['private','no'].includes(t.access)||t.foot==='no')continue;
let on=t.oneway==='-1'?-1:['yes','true','1'].includes(t.oneway)||t.junction==='roundabout'&&t.oneway!=='no'?1:0;
for(let i=1;i<p.length;i++){let seg=clip(p[i-1],p[i],site.r);if(!seg)continue;let [l,h]=seg,a=lerp(p[i-1],p[i],l),b=lerp(p[i-1],p[i],h),len=dist(a,b);if(len<.10)continue;
let u=l<1e-8?'n'+nd[i-1][0]:'c'+id+':'+i+':a',v=h>1-1e-8?'n'+nd[i][0]:'c'+id+':'+i+':b';nodes.set(u,a);nodes.set(v,b);edges.push({u,v,a,b,len,on,name:t.name||'',ar:t['name:ar']||t.name||'',en:t['name:en']||t.name||'',width:cl(parseFloat(t.width)||(['path','footway','cycleway'].includes(t.highway)?2:/(primary|secondary)/.test(t.highway)?10:6),1.4,18)})}}
if(!edges.length)throw Error('roads');return {site,nodes,edges,buildings}}
function snap(net,p,limit=40){if(!p||!p.every(Number.isFinite)||p.some(v=>Math.abs(v)>net.site.r+.05))return null;let best=null;for(let [i,e] of net.edges.entries()){let t=cl(((p[0]-e.a[0])*(e.b[0]-e.a[0])+(p[1]-e.a[1])*(e.b[1]-e.a[1]))/(e.len**2),0,1),q=lerp(e.a,e.b,t),d=dist(p,q);if(d<=limit&&(!best||d<best.d))best={i,t,p:q,d}}return best}
function search(net,s,g){let adj=new Map(),coords=new Map(net.nodes);const link=(a,b,w)=>{if(!adj.has(a))adj.set(a,[]);adj.get(a).push([b,w])};for(let [i,e] of net.edges.entries()){let arr=[[0,e.u],[1,e.v]];for(let [z,id] of [[s,'S'],[g,'G']])if(z&&z.i===i){arr.push([z.t,id]);coords.set(id,z.p)}arr.sort((a,b)=>a[0]-b[0]);for(let j=1;j<arr.length;j++){let [t,a]=arr[j-1],[u,b]=arr[j],w=(u-t)*e.len;if(e.on>=0||w<1e-6)link(a,b,w);if(e.on<=0||w<1e-6)link(b,a,w)}}
let queue=[[0,'S']],ds=new Map([['S',0]]),prev=new Map();
function push(it){let i=queue.length;queue.push(it);while(i){let p=(i-1)>>1;if(queue[p][0]<=it[0])break;queue[i]=queue[p];i=p}queue[i]=it}
function pop(){let a=queue[0],x=queue.pop();if(queue.length){let i=0;while(2*i+1<queue.length){let j=2*i+1;if(j+1<queue.length&&queue[j+1][0]<queue[j][0])j++;if(queue[j][0]>=x[0])break;queue[i]=queue[j];i=j}queue[i]=x}return a}
while(queue.length){let [d,u]=pop();if(d!==ds.get(u))continue;if(u==='G')break;for(let [v,w] of adj.get(u)||[]){let n=d+w;if(n<(ds.get(v)??Infinity)-1e-8){ds.set(v,n);prev.set(v,u);push([n,v])}}}
return {ds,prev,coords}}
function route(net,s,g){if(!s||!g)return null;let {ds,prev,coords}=search(net,s,g);if(!(ds.get('G')>=2))return null;let ids=['G'];while(ids.at(-1)!=='S')ids.push(prev.get(ids.at(-1)));let pts=[],cum=[];for(let k of ids.reverse()){let p=coords.get(k);if(pts.length&&dist(pts.at(-1),p)<.001)continue;cum.push(pts.length?cum.at(-1)+dist(pts.at(-1),p):0);pts.push(p)}return {pts,cum,len:cum.at(-1)}}
function suggest(net){let order=net.edges.map((e,i)=>[dist(lerp(e.a,e.b,.5),[0,0]),i]).sort((a,b)=>a[0]-b[0]);for(let [,i] of order.slice(0,32)){let e=net.edges[i],s={i,t:.5,p:lerp(e.a,e.b,.5),d:0},r=search(net,s,null),far=[...r.ds].filter(([k,v])=>net.nodes.has(k)&&v>=8).sort((a,b)=>Math.abs(a[1]-160)-Math.abs(b[1]-160))[0];if(!far)continue;let j=net.edges.findIndex(e=>e.u===far[0]||e.v===far[0]),ed=net.edges[j],g={i:j,t:ed.u===far[0]?0:1,p:net.nodes.get(far[0]),d:0};if(route(net,s,g))return [s,g]}return null}
function sample(r,s){s=cl(s,0,r.len);let j=1;while(j<r.cum.length-1&&r.cum[j]<s)j++;let a=r.pts[j-1],b=r.pts[j];return {p:lerp(a,b,(s-r.cum[j-1])/(r.cum[j]-r.cum[j-1])),yaw:Math.atan2(b[1]-a[1],b[0]-a[0])}}
class Run{constructor(r){if(!r||r.len<2)throw Error('route');this.r=r;this.s=0;this.t=0;this.trip=0;this.v=0;Object.assign(this,sample(r,0));this.state='running'}
step(dt){if(this.state!=='running')return;this.t+=dt;this.v=Math.min(2.5,this.v+1.4*dt,Math.sqrt(3.5*(this.r.len-this.s)));let d=Math.min(this.r.len-this.s,this.v*dt);this.s+=d;this.trip+=d;Object.assign(this,sample(this.r,this.s));if(this.r.len-this.s<.001){this.s=this.r.len;this.p=this.r.pts.at(-1).slice();this.state='arrived';this.v=0}}
}
const api={area,compact,build,snap,route,suggest,sample,Run,dist,lerp};g.GeoLab=api;if(typeof module!=='undefined')module.exports=api})(globalThis);
