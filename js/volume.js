'use strict';
// Input: visible RGB-D samples, camera calibration and an optional observed velocity.
// No simulator actors, meshes, IDs, truth dimensions or future positions.
(function(g){
const faces=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]];
const edges=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
function fit(s,b,track){if(b.range==null||!b.pos)return null;
const {W,H,cam,rgb,depth}=s,e=cam.matrixWorld.elements,near=cam.near,far=cam.far,k=Math.tan(cam.fov*Math.PI/360),sig=b.signal,person=b.type==='person',bike=b.type==='bike';
const left=Math.max(0,Math.floor(b.x1)-1),right=Math.min(W-1,Math.ceil(b.x2)+1),bot=Math.max(0,H-1-Math.ceil(b.y2)-1),top=Math.min(H-1,H-1-Math.floor(b.y1)+1),ww=right-left+1,hh=top-bot+1;
if(ww<1||hh<1)return null;
const pts=new Array(ww*hh),q=[],vis=new Uint8Array(ww*hh);let radius=sig?.72:person?.61:bike?1.14:1.65;
for(let j=bot;j<=top;j++)for(let i=left;i<=right;i++){let n=(j-bot)*ww+i-left,a=4*(j*W+i),d=(depth[a+3]+(depth[a+2]+(depth[a+1]+depth[a]/256)/256)/256)/256,z=near*far/(far-d*(far-near));if(z<=.28||z>=31)continue;
let u=(2*(i+.5)/W-1)*z*k*cam.aspect,v=(2*(j+.5)/H-1)*z*k,x=e[0]*u+e[4]*v-e[8]*z+e[12],y=e[1]*u+e[5]*v-e[9]*z+e[13],north=-(e[2]*u+e[6]*v-e[10]*z+e[14]);
if(y<(sig?1.80:.085)||y>(sig?4.4:person||bike?2.25:2.1)||Math.hypot(x-b.pos.x,north-b.pos.y)>radius)continue;
pts[n]={x,y,north,z};if(Optics.classify(rgb[a],rgb[a+1],rgb[a+2])===b.type){q.push(n);vis[n]=1}}
if(q.length<(sig?2:4))return null;
for(let j=0;j<q.length;j++){let a=q[j],u=a%ww;for(let t of [u?a-1:-1,u<ww-1?a+1:-1,a-ww,a+ww])if(pts[t]&&!vis[t]&&Math.abs(pts[a].z-pts[t].z)<.30+pts[a].z*.018){q.push(t);vis[t]=1}}
let points=q.map(i=>pts[i]),low=(v,f)=>v[Math.floor((v.length-1)*f)],span=v=>{v.sort((a,b)=>a-b);return [low(v,.015),low(v,.985)]};
let a=track&&Math.hypot(track.v.x,track.v.y)>.55&&!person?Math.atan2(track.v.y,track.v.x):null;
if(a===null){let best=Infinity;for(let j=0;j<12;j++){let t=j*Math.PI/24,c=Math.cos(t),s=Math.sin(t),u=span(points.map(p=>p.x*c+p.north*s)),v=span(points.map(p=>-p.x*s+p.north*c)),area=(u[1]-u[0]+.025)*(v[1]-v[0]+.025);if(area<best-1e-5){a=t;best=area}}}
let c=Math.cos(a),sn=Math.sin(a),u=span(points.map(p=>p.x*c+p.north*sn)),v=span(points.map(p=>-p.x*sn+p.north*c)),y=span(points.map(p=>p.y));let pitch=2*k*b.range/H;
// A single lens cannot observe the far wall. Complete thin dimensions conservatively,
// away from the camera; do not report the inferred thickness as a directly observed surface.
function complete(p,min,eye){let margin=Math.min(.10,pitch*.55);p[0]-=margin;p[1]+=margin;let add=Math.max(0,min-(p[1]-p[0]));if(eye<(p[0]+p[1])/2)p[1]+=add;else p[0]-=add}
let major=person?.38:sig?.35:bike?1.18:1.04,minor=person?.29:sig?.29:bike?.32:.58,along=track&&Math.hypot(track.v.x,track.v.y)>.55&&!person||u[1]-u[0]>=v[1]-v[0];
complete(u,along?major:minor,e[12]*c-e[14]*sn);complete(v,along?minor:major,-e[12]*sn-e[14]*c);
if(sig){let lit=points.filter(p=>p.y>0).map(p=>p.y).sort((a,b)=>a-b);let center=low(lit,.5);
if(y[1]-y[0]<.70){let mid=center+({red:-.44,amber:0,green:.44})[b.type];y=[mid-.69,mid+.69]}}
else{if(y[0]<.65)y[0]=.04;else y[0]=Math.max(.04,y[0]-(person?.95:bike?.60:.28));y[1]+=Math.min(.14,.6*pitch);if(person)y[1]=Math.max(y[1],y[0]+1.58)}
let corners=Array.from({length:8},(_,i)=>{let U=u[i&1],V=v[(i>>1)&1];return [U*c-V*sn,y[(i>>2)&1],-(U*sn+V*c)]});
return {corners,dims:[u[1]-u[0],v[1]-v[0],y[1]-y[0]],samples:points.length,estimated:true}}
function project(box,cam,W,H){let e=cam.matrixWorld.elements,tan=Math.tan(cam.fov*Math.PI/360),eye=[e[12],e[13],e[14]],r=box.corners.map(p=>{let x=p[0]-eye[0],y=p[1]-eye[1],z=p[2]-eye[2];return [x*e[0]+y*e[1]+z*e[2],x*e[4]+y*e[5]+z*e[6],-(x*e[8]+y*e[9]+z*e[10])]});
let front=faces.map(f=>f.reduce((s,i)=>s+r[i][2],0)/4),visible=new Set();for(let i=0;i<6;i+=2)for(let j of faces[front[i]<front[i+1]?i:i+1])visible.add(j);
function px(a){return [(1+a[0]/(a[2]*tan*cam.aspect))*W/2,(1-a[1]/(a[2]*tan))*H/2]}
return edges.flatMap(([i,j])=>{let a=r[i],b=r[j],n=cam.near+.001;if(a[2]<n&&b[2]<n)return [];if(a[2]<n||b[2]<n){let t=(n-a[2])/(b[2]-a[2]),p=a.map((v,k)=>v+(b[k]-v)*t);if(a[2]<n)a=p;else b=p}return [{a:px(a),b:px(b),rear:!visible.has(i)||!visible.has(j)}]})}
g.DepthBox={fit,project,edges};if(typeof module!=='undefined')module.exports=g.DepthBox;
})(globalThis);
