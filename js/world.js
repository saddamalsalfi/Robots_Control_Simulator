'use strict';
(function(g){
const {W,H,F,Z,dt,pt,rng,project}=g.LabMath||require('./math.js');
const scenes=['turn','straight','stop','cross','hide','free'];
function world(scene='turn',seed=17){
 if(!scenes.includes(scene))throw Error('unknown scene');
 const R=rng(seed*9173+133), ox=(R()-.5)*1.3,oy=(R()-.5)*.8,rad=1.55+R()*.75;
 const v=1.27+.30*R(),start=-5.6+R()*.65,sign=seed%3===0?-1:1, bend=sign*1.08;
 function lane(s,turn){if(!turn||s<0)return pt(ox+s,oy);
 let a=Math.min(s/rad,Math.abs(bend)),tail=Math.max(0,s-rad*a);
 return pt(ox+rad*Math.sin(a)+tail*Math.cos(bend),oy+sign*rad*(1-Math.cos(a))+tail*Math.sin(bend))}
 let lines=[[],[]],dots=[];for(let i=-10;i<=12;i+=.18)lines[0].push(lane(i,false));
 for(let i=0;i<=12;i+=.18)lines[1].push(lane(i,true));
 // Identical, unlabelled circular paint studs. No connectivity or IDs in sensor packets.
 for(let i=-10;i<=12;i++)dots.push(lane(i,false));
 for(let i=1;i<=11;i++)dots.push(lane(i,true));
 const open=pt(ox,oy-5),cover=pt(ox,oy-4.8);
 function truth(t){
 let s=start+v*t, pose=(id,p,col,shape,h)=>({id,...p,col,shape,h});
 if(scene==='stop'){let b=Math.max(0,t-2.5),br=Math.min(b,1.65);s=start+v*Math.min(t,2.5)+v*(br-br*br/3.3)}
 if(scene==='cross')return [pose('A',pt(ox+start+v*t,oy-4.6),0,0,.62),pose('B',pt(ox+.1,oy-4.6+(t+start/v)*1.04),1,1,.9)];
 if(scene==='free')return [pose('A',pt(ox+start+1.13*t,oy-5.4+.83*Math.sin(.85*t)),2,2,.78)];
 if(scene==='hide')return [pose('A',pt(ox+s,cover.y),2,2,.65)];
 return [pose('A',lane(s,scene==='turn'),0,0,.70)];
 }
 function robot(t){return {x:-2.7+.46*t,y:oy-1.8+.32*Math.sin(.7*t),yaw:.12+.15*Math.sin(.84*t)}}
 function packet(k){let t=k*dt,r=robot(t),n=rng((seed+123)*982451653+k*33931),pose={x:r.x+.012*Math.sin(.8*t+seed),y:r.y+.014*Math.sin(.6*t),yaw:r.yaw+.002*Math.cos(.9*t)},rgb=new Uint8ClampedArray(W*H*4),depth=new Float32Array(W*H);
 function pixel(i,c,d){if(i<0||i>=depth.length||d>depth[i]+.001)return;depth[i]=d;let j=i*4;rgb[j]=c[0];rgb[j+1]=c[1];rgb[j+2]=c[2];rgb[j+3]=255}
 const bg=[24,37,42],road=[62,76,79],pad=[46,64,68],mark=[213,219,204],ob=[95,104,112],cols=[[247,125,59],[84,132,242],[233,97,157]];
 depth.fill(Z);for(let j=0;j<rgb.length;j+=4){rgb[j]=bg[0];rgb[j+1]=bg[1];rgb[j+2]=bg[2];rgb[j+3]=255}
 function stamp(p,z,rx,ry,c,shape=0){let a=project(p,z,r),sc=F/(Z-z),w=rx*sc,h=ry*sc;for(let y=Math.max(0,Math.floor(a.y-h));y<=Math.min(H-1,Math.ceil(a.y+h));y++)for(let x=Math.max(0,Math.floor(a.x-w));x<=Math.min(W-1,Math.ceil(a.x+w));x++){let i=(x-a.x)/w,j=(y-a.y)/h;
 if(shape===1|| (shape===2?Math.abs(i)+Math.abs(j)<=1:i*i+j*j<=1))pixel(y*W+x,c,Z-z)}}
 stamp(open,0,8.2,3.1,pad);
 for(let line of lines)for(let p of line)stamp(p,0,.94,.94,road);
 for(let p of dots)stamp(p,0,.14,.14,mark);
 for(let a of truth(t))stamp(a,a.h,a.shape===2?.38:.29,a.shape===1?.22:.28,cols[a.col],a.shape);
 if(scene==='hide')stamp(cover,2.1,1.0,.85,ob,1);
 for(let i=0;i<depth.length;i++)if(depth[i]<Z-.1)depth[i]+=(n()-.5)*.036;
 return {rgb:{t,data:rgb},depth:{t,data:depth},odom:{t,...pose}};
 }
 return {packet,truth,scene,seed};
}
const S={world,scenes};g.LabWorld=S;if(typeof module!=='undefined')module.exports=S;
})(globalThis);
