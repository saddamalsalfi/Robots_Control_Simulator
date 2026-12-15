'use strict';
(function(g){
const names={forklift:'رافعة شوكية',courier:'روبوت توصيل',person:'شخص',bike:'دراجة نارية',auto:'مركبة',red:'إشارة حمراء',green:'إشارة خضراء',amber:'إشارة صفراء'};
function classify(r,g,b){if(g>146&&r>90&&g>1.16*r&&g<1.7*r&&b<.47*g)return "forklift";if(b>125&&g>r*1.8&&b>1.15*g&&b<1.65*g)return "courier";if(r>154&&r>g*3&&r>b*3&&Math.abs(b-g)<45)return 'red';if(g>157&&g>r*2.3&&g>b*2)return 'green';if(r>191&&g>.60*r&&g<.88*r&&b<.25*g)return 'amber';if(r>144&&g>r*.32&&g<r*.66&&b<g*.54)return 'person';if(b>116&&b>r*1.29&&r>g*1.38)return 'bike';if((r>g*1.65&&b>g*1.40&&r>b*1.11)||(b>r*1.62&&b>g*1.36))return 'auto';return ''}
function detect(s,hasDepth){let {rgb,depth,W,H,cam}=s,n=W*H,cls=new Array(n),seen=new Uint8Array(n),q=new Int32Array(n),e=cam.matrixWorld.elements,ne=cam.near,fa=cam.far,tan=Math.tan(cam.fov*Math.PI/360);
for(let i=0;i<n;i++){let j=i*4;cls[i]=classify(rgb[j],rgb[j+1],rgb[j+2])}
let boxes=[];for(let i=0;i<n;i++){if(seen[i]||!cls[i])continue;let type=cls[i],count=1,lo=W,hi=-1,bt=H,tp=-1,depths=[],cs=[0,0,0];q[0]=i;seen[i]=1;
for(let k=0;k<count;k++){let j=q[k],u=j%W,v=Math.floor(j/W);lo=Math.min(lo,u);hi=Math.max(hi,u);bt=Math.min(bt,v);tp=Math.max(tp,v);for(let c=0;c<3;c++)cs[c]+=rgb[4*j+c];if(hasDepth){let a=j*4,p=(depth[a+3]+(depth[a+2]+(depth[a+1]+depth[a]/256)/256)/256)/256;let Z=ne*fa/(fa-p*(fa-ne));if(Z<31&&Z>.3)depths.push(Z)}
for(let m of [u?j-1:-1,u<W-1?j+1:-1,j-W,j+W])if(m>=0&&m<n&&!seen[m]&&cls[m]===type){seen[m]=1;q[count++]=m}}
let signal=['red','green','amber'].includes(type),w=hi-lo+1,h=tp-bt+1;if(count<(signal?2:5)||w>W*.9||signal&&(w>h*3||h>w*3))continue;
let u=(lo+hi+1)/2,v=(tp+bt+1)/2,range=null,pos=null;
if(depths.length){depths.sort((a,b)=>a-b);let Z=depths[Math.floor(depths.length/2)],X=(u/W*2-1)*tan*cam.aspect*Z,Y=(v/H*2-1)*tan*Z,hgt=e[1]*X+e[5]*Y-e[9]*Z+e[13];
if(signal?(hgt<1.8||hgt>4.5):type==='person'?(hgt<.8||hgt>1.65):(hgt<.26||hgt>1.8))continue;let x=e[0]*X+e[4]*Y-e[8]*Z+e[12],y=-(e[2]*X+e[6]*Y-e[10]*Z+e[14]);range=Math.hypot(x-e[12],y+e[14]);pos={x:x+(x-e[12])/(range||1)*(signal?0:type==='person'?.09:.27),y:y+(y+e[14])/(range||1)*(signal?0:type==='person'?.09:.27)}}
if(!hasDepth&&type==='person'&&w>h*2.7)continue;
let found=boxes.find(b=>b.type===type&&((pos&&b.pos&&Math.hypot(pos.x-b.pos.x,pos.y-b.pos.y)<(type==='person'?.4:1.35))||!hasDepth&&Math.abs((b.x1+b.x2)/2-u)<(w+b.x2-b.x1)*.6&&Math.abs((b.y1+b.y2)/2-(H-v))<(h+b.y2-b.y1)*.62));
let l=lo,t=H-1-tp,r=hi+1,b=H-bt;if(found){if(pos&&found.pos){let f=count/(count+found.count);found.pos.x+=(pos.x-found.pos.x)*f;found.pos.y+=(pos.y-found.pos.y)*f}found.count+=count;found.x1=Math.min(found.x1,l);found.x2=Math.max(found.x2,r);found.y1=Math.min(found.y1,t);found.y2=Math.max(found.y2,b);continue}
boxes.push({type,x1:l,y1:t,x2:r,y2:b,range,pos,count,signal,color:cs.map(x=>x/count)})}
for(let b of boxes){let h=b.y2-b.y1,w=b.x2-b.x1,scale=b.range?H/(2*tan*b.range):0;
if(b.type==='person'){let mid=(b.y1+b.y2)/2,hh=scale?1.82*scale:Math.max(h*3.2,w*4);b.y1=mid-hh*.34;b.y2=mid+hh*.66;b.x1-=w*.18;b.x2+=w*.18}
else if(b.type==='bike'){let mid=(b.y1+b.y2)/2,hh=Math.max(h,scale*1.68);b.y1=mid-hh*.48;b.y2=mid+hh*.52;b.x1-=w*.36;b.x2+=w*.36}
else if(b.signal){let off=({red:0,amber:1,green:2})[b.type];b.y1-=h*1.18*off;b.y2+=h*1.18*(2-off);b.x1-=w*.40;b.x2+=w*.40}else{b.y1-=h*.40;b.y2+=h*.37}
b.x1=Math.max(0,b.x1);b.y1=Math.max(0,b.y1);b.x2=Math.min(W,b.x2);b.y2=Math.min(H,b.y2)}
return boxes}
function risks(tracks,boxes,pose,v){let list=[],c=Math.cos(pose.yaw),s=Math.sin(pose.yaw);let moving=tracks.filter(q=>q.age<.4),slow=0;
for(let tr of moving){let x=tr.p.x-pose.x,y=tr.p.y-pose.y,lat=-s*x+c*y,along=c*x+s*y,latv=-s*tr.v.x+c*tr.v.y;if(tr.cls==='auto'&&Math.hypot(tr.v.x,tr.v.y)<.85&&along>0&&along<24)slow++;
let rvx=tr.v.x-v*c,rvy=tr.v.y-v*s,t=-(x*rvx+y*rvy)/(rvx*rvx+rvy*rvy||1);
if(t>0&&t<4&&Math.hypot(x+t*rvx,y+t*rvy)<1.9)list.push({kind:'conflict',msg:'تقارب مع '+(names[tr.cls]||'جسم')+' #'+tr.id+' خلال '+t.toFixed(1)+' ث',t});
if(['person','bike'].includes(tr.cls)&&along>0&&along<25&&Math.abs(latv)>.20){let cross=-lat/latv;if(cross>0&&cross<=5)list.push({kind:'cross',msg:'عبور '+names[tr.cls]+' خلال '+cross.toFixed(1)+' ث',t:cross})}}
for(let i=0;i<moving.length;i++)for(let j=i+1;j<moving.length;j++){let a=moving[i],b=moving[j],dx=a.p.x-b.p.x,dy=a.p.y-b.p.y,vx=a.v.x-b.v.x,vy=a.v.y-b.v.y,t=-(dx*vx+dy*vy)/(vx*vx+vy*vy||1);if(t>.12&&t<3&&Math.hypot(dx+t*vx,dy+t*vy)<1.15)list.push({kind:'conflict',msg:'احتمال تماس بين #'+a.id+' و #'+b.id+' خلال '+t.toFixed(1)+' ث',t})}
if(slow>=3)list.push({kind:'queue',msg:'ازدحام مرجّح: '+slow+' مركبات بطيئة أمامية',t:2});
let l=boxes.filter(b=>b.signal).sort((a,b)=>(a.range??99)-(b.range??99))[0];if(l)list.push({kind:'signal',msg:names[l.type]+({red:' · يُتوقع انتظار',amber:' · التوقف مرجّح',green:' · مرور متاح'})[l.type],t:4});
return list.sort((a,b)=>a.t-b.t)}
// Known signal cycle durations; no shared scene clock. Anchor only an observed continuous colour change.
class SignalClock{
 constructor(){this.state=null;this.last=-Infinity;this.start=null}
 update(state,t){if(!state){if(t-this.last>.45)this.start=null;return null}let next={red:'green',green:'amber',amber:'red'},dur={red:8,green:9,amber:2},gap=t-this.last;
 if(gap>.45)this.start=null;else if(state!==this.state)this.start=next[this.state]===state?t:null;
 this.state=state;this.last=t;return {next:next[state],seconds:this.start===null?dur[state]:Math.max(0,dur[state]-t+this.start),anchored:this.start!==null}}
}
let API={names,classify,detect,risks,SignalClock};g.Optics=API;if(typeof module!=='undefined')module.exports=API
})(globalThis);

