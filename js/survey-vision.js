'use strict';
(function(g){
// Connected colour components from decoded RGB only. No entity list, mesh projection or ID buffer.
function blobs(rgba,w,h){const cls=new Uint8Array(w*h),todo=new Int32Array(w*h),out=[];
 for(let i=0;i<cls.length;i++){let r=rgba[4*i],v=rgba[4*i+1],b=rgba[4*i+2];cls[i]=r>195&&b>140&&v<100?1:v>175&&b>170&&r<100?2:0}
 for(let i=0;i<cls.length;i++){let k=cls[i];if(!k)continue;let lo=w,hi=0,top=h,bot=0,n=0,count=1;todo[0]=i;cls[i]=0;
 while(n<count){let j=todo[n++],x=j%w,y=j/w|0;lo=Math.min(lo,x);hi=Math.max(hi,x);top=Math.min(top,y);bot=Math.max(bot,y);
 for(let b of [x?j-1:-1,x+1<w?j+1:-1,j-w,j+w])if(b>=0&&b<cls.length&&cls[b]===k){cls[b]=0;todo[count++]=b}}
 if(n>=5&&hi-lo>=1&&bot-top>=1)out.push({k,x:lo/w,y:top/h,w:(hi-lo+1)/w,h:(bot-top+1)/h,n})}
 return out}
class Tracks{constructor(){this.old=[];this.next=1}update(a,t){let used=new Set();for(let b of a){let prev=null,best=.12;for(let p of this.old){if(p.k!==b.k||used.has(p.id)||t-p.last>1.5)continue;let d=Math.hypot(b.x+b.w/2-p.x-p.w/2,b.y+b.h/2-p.y-p.h/2);if(d<best){best=d;prev=p}}b.id=prev?.id||this.next++;b.last=t;used.add(b.id)}this.old=[...a,...this.old.filter(p=>!used.has(p.id)&&t-p.last<1.5)];return a}}
const api={blobs,Tracks};g.SurveyVision=api;if(typeof module!=='undefined')module.exports=api
})(globalThis);
