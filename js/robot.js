'use strict';
// The robot imports only calibration/math. No scene names, simulator functions or future truth.
(function(g){
const {W,H,dt,Z,D,pt,mix,angle,wrap,unproject}=g.LabMath||require('./math.js');
class Sync{
 constructor(){this.q={rgb:[],depth:[],odom:[]};this.last=-Infinity}
 put(kind,m){let q=this.q;q[kind].push(m);q[kind].sort((a,b)=>a.t-b.t);if(q[kind].length>4)q[kind].shift();
 for(let c of q.rgb){let near=k=>q[k].reduce((a,b)=>!a||Math.abs(b.t-c.t)<Math.abs(a.t-c.t)?b:a,null),d=near('depth'),o=near('odom');
 if(c.t<=this.last||!o||!d||Math.max(c.t,d.t,o.t)-Math.min(c.t,d.t,o.t)>.025)continue;
 this.last=c.t;for(let [k,m] of [['rgb',c],['depth',d],['odom',o]])q[k]=q[k].filter(z=>z.t>m.t);return {rgb:c,depth:d,odom:o}}
 return null}
}
function observe({rgb,depth,odom}){let a=rgb.data,d=depth.data,mask=new Uint8Array(W*H),queue=new Int32Array(W*H),marks=[],blobs=[];
 for(let i=0,j=0;i<mask.length;i++,j+=4){let lo=Math.min(a[j],a[j+1],a[j+2]),hi=Math.max(a[j],a[j+1],a[j+2]);if(lo>184&&Math.abs(d[i]-Z)<.08)mask[i]=1;else if(hi-lo>55&&d[i]<Z-.15)mask[i]=2}
 for(let i=0;i<mask.length;i++){let kind=mask[i];if(!kind)continue;let end=1,x=0,y=0,dep=0,color=[0,0,0];queue[0]=i;mask[i]=0;
 for(let h=0;h<end;h++){let k=queue[h],u=k%W;x+=u;y+=Math.floor(k/W);dep+=d[k];for(let c=0;c<3;c++)color[c]+=a[k*4+c];
 for(let j of [u?k-1:-1,u<W-1?k+1:-1,k-W,k+W])if(j>=0&&j<mask.length&&mask[j]===kind&&(kind===1||Math.abs(d[j]-d[k])<.105)){mask[j]=0;queue[end++]=j}}
 let p=unproject(x/end,y/end,dep/end,odom);if(kind===1)marks.push(p);else if(end>=5)blobs.push({...p,color:color.map(c=>c/end)})}
 return {marks,blobs}}
function slope(h){let t=0,x=0,y=0;for(let p of h){t+=p.t;x+=p.x;y+=p.y}t/=h.length;x/=h.length;y/=h.length;let den=0,vx=0,vy=0;for(let p of h){let k=p.t-t;den+=k*k;vx+=k*(p.x-x);vy+=k*(p.y-y)}return pt(vx/(den||1),vy/(den||1))}
const speed=v=>Math.hypot(v.x,v.y);
function linear(p,v,a=0){let n=speed(v);return Array.from({length:21},(_,i)=>{let h=i*dt;if(a<0)h=Math.min(h,n/-a);let k=h+(n>.01?.5*a*h*h/n:0);return pt(p.x+v.x*k,p.y+v.y*k)})}
function at(path,s){for(let i=1;i<path.length;i++){let n=D(path[i-1],path[i]);if(s<=n)return mix(path[i-1],path[i],s/(n||1));s-=n}return path.at(-1)}
function projectLine(p,a,b){let dx=b.x-a.x,dy=b.y-a.y;let f=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));return mix(a,b,f)}
function options(tr,nodes){let {p,v,h}=tr,n=speed(v),straight=linear(p,v),base={name:'cv',path:straight,w:1,err:0};
 let old=h.filter(z=>z.t>=h.at(-1).t-1.4&&z.t<=h.at(-1).t-.55),prior=old.length>=3?slope(old):v;
 let accel=(n-speed(prior))/.78,dyaw=wrap(Math.atan2(v.y,v.x)-Math.atan2(prior.y,prior.x));
 let result=(m)=>({m,base,accel,dyaw});
 if(n<.17||accel<-.38&&n<speed(prior)*.88)return result([{name:'stop',path:n<.17?linear(p,pt(0,0)):linear(p,v,Math.max(-2.5,accel)),w:1,err:0}]);
 let hh=h.filter(z=>z.t>=h.at(-1).t-1.05),first=hh[0],yaw=Math.atan2(v.y,v.x),starts=[];
 for(let a of nodes){if(D(first,a)>1.6)continue;for(let b of a.links){let q=projectLine(first,a,b),e=D(first,q);if(e<.53&&Math.abs(wrap(angle(a,b)-yaw))<1.24)starts.push({path:[q,b],a,b,e})}}
 if(!starts.length)return result([{...base,name:'free'}]);
 starts.sort((a,b)=>a.e-b.e);let choices=[];
 function extend(path,a,b,steps,pen){if(steps>0){let next=b.links.filter(c=>c!==a&&Math.abs(wrap(angle(b,c)-angle(a,b)))<1.18&&!path.includes(c));
 if(next.length){for(let c of next)extend([...path,c],b,c,steps-1,pen+.009*Math.abs(wrap(angle(b,c)-angle(a,b))));return}}
 // Project current point onto each polyline; align the history by travelled distance.
 let s=0,best=1e6,sNow=0;for(let i=1;i<path.length;i++){let q=projectLine(p,path[i-1],path[i]),e=D(p,q);if(e<best){best=e;sNow=s+D(path[i-1],q)}s+=D(path[i-1],path[i])}
 if(best>.65||s-sNow<n*2-.15)return;
 let ema=0;for(let z of hh){let past=Math.max(0,sNow-n*(tr.t-z.t));ema+=D(z,at(path,past))**2}ema/=hh.length;
 let back=at(path,Math.max(0,sNow-.40)),front=at(path,sNow+.10),dirErr=Math.abs(wrap(angle(back,front)-yaw));
 let cost=ema*8+best**2*9+dirErr**2*1.55+pen;
 let src=at(path,sNow),out=straight.map((_,i)=>{let z=at(path,sNow+n*i*dt);return pt(p.x+z.x-src.x,p.y+z.y-src.y)});
 choices.push({path:out,cost,err:Math.sqrt(ema)})}
 for(let o of starts.slice(0,6))extend(o.path,o.a,o.b,Math.min(10,Math.ceil(n*3.4)+2),0);
 choices.sort((a,b)=>a.cost-b.cost);let keep=[];
 for(let c of choices){if(c.cost>choices[0].cost+5)break;if(keep.every(z=>D(c.path.at(-1),z.path.at(-1))>.46)){keep.push(c);if(keep.length===3)break}}
 if(!keep.length)return result([{...base,name:'free'}]);
 let total=0;for(let z of keep){let a=wrap(angle(z.path[15],z.path[20])-yaw);z.name=a>.28?'left':a<-.28?'right':'ahead';z.w=Math.exp(-(z.cost-keep[0].cost)*1.6);total+=z.w}for(let z of keep)z.w/=total;
 return result(keep)}
class Robot{
 constructor(){this.sync=new Sync();this.nodes=[];this.tracks=[];this.seq=0}
 feed(k,m){let p=this.sync.put(k,m);return p?this.step(p):null}
 step(packet,features){let t=packet.rgb.t,{marks,blobs}=features||observe(packet); if(features)this.nodes=this.nodes.filter(n=>D(n,packet.odom)<23);
 for(let p of marks){let a=this.nodes.find(z=>D(z,p)<.36);if(a){a.x+=.12*(p.x-a.x);a.y+=.12*(p.y-a.y)}else this.nodes.push({...p,links:[]})}
 for(let a of this.nodes)a.links=this.nodes.filter(b=>{let d=D(a,b);return d>.73&&d<1.24});
 this.tracks=this.tracks.filter(q=>t-q.last<2.3);let pairs=[];for(let tr of this.tracks){let age=t-tr.last;tr.p=pt(tr.lastP.x+tr.v.x*age,tr.lastP.y+tr.v.y*age);for(let b of blobs){let gap=D(b,tr.p);if(gap<.58+.51*age)pairs.push({tr,b,c:gap+Math.hypot(...b.color.map((x,i)=>(x-tr.color[i])/180))})}}
 pairs.sort((a,b)=>a.c-b.c);let used=new Set(),matched=new Set();
 function update(tr,b){tr.last=t;tr.lastP=tr.p=pt(b.x,b.y);if(!tr.origin)tr.origin=tr.p;if((D(tr.origin,tr.p)>.16 || b.semantic) && tr.h.length>=2)tr.mobile=true;tr.h.push({...tr.p,t});tr.h=tr.h.filter(z=>t-z.t<=2);let short=tr.h.filter(z=>t-z.t<=.55);if(short.length>=2)tr.v=slope(short);tr.color=b.color;tr.cls=b.semantic;used.add(b);matched.add(tr)}
 for(let {tr,b} of pairs)if(!used.has(b)&&!matched.has(tr))update(tr,b);
 for(let b of blobs)if(!used.has(b)){let tr={id:++this.seq,h:[],v:pt(0,0)};this.tracks.push(tr);update(tr,b)}
 let tracks=this.tracks.filter(tr=>tr.mobile).map(tr=>{tr.t=t;let r=options(tr,this.nodes),age=t-tr.last;return {id:tr.id,cls:tr.cls,p:tr.p,v:tr.v,h:tr.h.slice(),lastP:tr.lastP,age,conf:Math.min(.98,.46+.12*tr.h.length)*Math.exp(-age/1.15),...r}});
 return {t,tracks,pose:packet.odom,marks:this.nodes.map(({x,y})=>pt(x,y))}}
}
const A={Robot,Sync,observe};g.LabRobot=A;if(typeof module!=='undefined')module.exports=A;
})(globalThis);



