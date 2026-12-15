'use strict';
// Sensor-only low-obstacle guard: registered axial depth + mounting calibration + measured odometry.
// No scene actors, random seed, collision bodies, future events, or hazard labels.
(function(g){
function observe(s){const {W,H,cam,depth}=s,e=cam.matrixWorld.elements,ne=cam.near,fa=cam.far,tan=Math.tan(cam.fov*Math.PI/360),hor=Math.hypot(e[8],e[10])||1,bins=Array.from({length:42},()=>({n:0,x0:Infinity,x1:-Infinity,f:0,l:0,h:0}));
for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){let j=4*(y*W+x),u=(depth[j+3]+(depth[j+2]+(depth[j+1]+depth[j]/256)/256)/256)/256,Z=ne*fa/(fa-u*(fa-ne));if(Z<.2||Z>8.6)continue;let X=((x+.5)/W*2-1)*tan*cam.aspect*Z,Y=((y+.5)/H*2-1)*tan*Z,dx=e[0]*X+e[4]*Y-e[8]*Z,dz=e[2]*X+e[6]*Y-e[10]*Z,h=e[1]*X+e[5]*Y-e[9]*Z+e[13],f=.627-(dx*e[8]+dz*e[10])/hor,l=-.156+dx*e[0]+dz*e[2];if(h<.095||h>1.65||f<.55||f>=8.3||Math.abs(l)>.61)continue;let b=bins[Math.floor(f/.20)];b.n++;b.x0=Math.min(b.x0,x);b.x1=Math.max(b.x1,x);b.f+=f;b.l+=l;b.h=Math.max(h,b.h)}
for(let b of bins)if(b.n>=3&&b.x1-b.x0>=2)return {f:b.f/b.n,l:b.l/b.n,low:b.h<.43,height:b.h,samples:b.n};return null}
class Guard{constructor(){this.reset()}reset(){this.last=null;this.low=null;this.time=-Infinity}
ingest(s,p,t){this.last=observe(s);this.time=t;if(this.last?.low&&p){let {f,l}=this.last,c=Math.cos(p.yaw),sn=Math.sin(p.yaw);this.low={x:p.x+f*c+l*sn,y:p.y+f*sn-l*c,yaw:p.yaw,t}}}
range(p,t,ok){let hit=t-this.time<.26&&this.last?{...this.last,memory:false}:null,z=this.low;if(z&&p&&ok&&t-z.t<=5.6){let c=Math.cos(p.yaw),s=Math.sin(p.yaw),x=z.x-p.x,y=z.y-p.y,f=c*x+s*y,l=s*x-c*y;if(Math.cos(z.yaw-p.yaw)>.88&&f>.6&&f<3.35&&Math.abs(l)<.65&&(!hit||hit.f>f+.08))hit={f,l,low:true,memory:true}}return hit}}
g.Clearance={Guard,observe};if(typeof module!=='undefined')module.exports=g.Clearance
})(globalThis);
