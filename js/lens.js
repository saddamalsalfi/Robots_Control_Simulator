'use strict';
// Decode actual registered colour/depth images; no object list or simulator geometry.
function extractLens({rgb,depth,W,H,cam},odom){let n=W*H,m=new Uint8Array(n),xyz=new Float32Array(n*3),q=new Int32Array(n),marks=[],blobs=[];
let tan=Math.tan(cam.fov*Math.PI/360),e=cam.matrixWorld.elements,ne=cam.near,fa=cam.far;
for(let i=0;i<n;i++){let j=i*4,R=rgb[j],G=rgb[j+1],B=rgb[j+2],kind=(R>G*1.32&&B>G*1.14||B>R*1.35&&B>G*1.25)?2:(G>R*1.18&&B>R*1.12&&Math.abs(B-G)<48)?1:0;if(!kind)continue;
let u=(depth[j+3]+(depth[j+2]+(depth[j+1]+depth[j]/256)/256)/256)/256,Z=ne*fa/(fa-u*(fa-ne));if(Z>24||Z<.25)continue;
let X=((i%W+.5)/W*2-1)*tan*cam.aspect*Z,Y=((Math.floor(i/W)+.5)/H*2-1)*tan*Z;
let h=e[1]*X+e[5]*Y-e[9]*Z+e[13];if(kind===1?Math.abs(h-.05)>.085:h<.24||h>1.22)continue;
m[i]=kind;xyz[i*3]=e[0]*X+e[4]*Y-e[8]*Z+e[12];xyz[i*3+1]=-(e[2]*X+e[6]*Y-e[10]*Z+e[14]);xyz[i*3+2]=Z}
for(let i=0;i<n;i++){if(!m[i])continue;let kind=m[i],end=1,x=0,y=0,col=[0,0,0];q[0]=i;m[i]=0;
for(let h=0;h<end;h++){let k=q[h],u=k%W;x+=xyz[k*3];y+=xyz[k*3+1];for(let v=0;v<3;v++)col[v]+=rgb[k*4+v];for(let j of [u?k-1:-1,u<W-1?k+1:-1,k-W,k+W])if(j>=0&&j<n&&m[j]===kind&&Math.abs(xyz[j*3+2]-xyz[k*3+2])<(kind===1?.65:1.1)){m[j]=0;q[end++]=j}}
if(kind===1&&end<130)marks.push({x:x/end,y:y/end});if(kind===2&&end>=5)blobs.push({x:x/end,y:y/end,color:col.map(v=>v/end),count:end})}
let fused=[];for(let b of blobs.sort((a,b)=>b.count-a.count)){let norm=c=>Math.hypot(...c)||1;let a=fused.find(z=>Math.hypot(z.x-b.x,z.y-b.y)<1.25&&z.color.reduce((s,v,i)=>s+v*b.color[i],0)/(norm(z.color)*norm(b.color))>.985);if(a){let f=b.count/(a.count+b.count);a.x+=(b.x-a.x)*f;a.y+=(b.y-a.y)*f;a.count+=b.count}else fused.push(b)}
// A depth camera measures a visible shell, not the footprint centre. Use a fixed compact-cart prior.
for(let b of fused){let dx=b.x-e[12],dy=b.y+e[14],n=Math.hypot(dx,dy)||1;b.x+=.30*dx/n;b.y+=.30*dy/n}
return {marks,blobs:fused}}


