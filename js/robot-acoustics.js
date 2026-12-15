'use strict';
// Synthetic PCM only. Frequencies align with DFT bins; level is digital dBFS, not calibrated SPL.
(function(g){
const hz=8000,N=256,bands=[125,250,500,1000],tau=2*Math.PI;
function capture(kind,t,speed,near,alarm=false){
 const base=({air:250,sea:125,factory:250,farm:125,dc:500,road:125})[kind]||125;
 const pcm=new Float32Array(N);let seed=(Math.floor(t*hz)+91)>>>0;
 for(let i=0;i<N;i++){const u=t+i/hz;seed=(Math.imul(1664525,seed)+1013904223)>>>0;
 pcm[i]=(.065+Math.min(4,Math.abs(speed))*.035)*Math.sin(tau*base*u)+(.016+.06*near)*Math.sin(tau*500*u+.6)+.017*(seed/2147483648-1)+(alarm?.42:0)*Math.sin(tau*1000*u)}
 return pcm
}
function analyze(a){const power=bands.map(f=>{let re=0,im=0;for(let i=0;i<a.length;i++){let p=tau*f*i/hz;re+=a[i]*Math.cos(p);im+=a[i]*Math.sin(p)}return 2*Math.hypot(re,im)/a.length});
 let rms=Math.sqrt(a.reduce((v,x)=>v+x*x,0)/a.length),peak=Math.max(...power);return {db:20*Math.log10(Math.max(rms,1e-6)),dominant:peak<.002?0:bands[power.indexOf(peak)],alarm:power[3]>.25,power}}
// Mono PCM16 WAV, preserving the acquired samples without stretching or looping.
function wav(pcm){const b=new ArrayBuffer(44+pcm.length*2),d=new DataView(b);
 const tag=(k,t)=>{for(let i=0;i<t.length;i++)d.setUint8(k+i,t.charCodeAt(i))},u16=(k,v)=>d.setUint16(k,v,true),u32=(k,v)=>d.setUint32(k,v,true);
 tag(0,'RIFF');u32(4,b.byteLength-8);tag(8,'WAVE');tag(12,'fmt ');u32(16,16);u16(20,1);u16(22,1);u32(24,hz);u32(28,hz*2);u16(32,2);u16(34,16);tag(36,'data');u32(40,pcm.length*2);
 pcm.forEach((x,i)=>d.setInt16(44+2*i,Math.round(32767*Math.max(-1,Math.min(1,x))),true));return b}
class Link{
 constructor(){this.reset()}
 reset(){this.queue=[];this.received=[];this.alerts=[];this.drops=0;this.last=-Infinity;this.latest=null;this.alarming=false;this.serial=0}
 put(t,type,data,link){if(!link){this.drops++;return false}this.queue.push({id:++this.serial,t,due:t+link.delay,type,data});return true}
 tick(t,kind,speed,near,source,on,link,frame=null){if(t<this.last-1e-6)this.reset();
 if(!on){this.latest=null;this.alarming=false;this.queue=this.queue.filter(p=>p.type!=='sample')}
 if(!link){this.alarming=false;this.drops+=this.queue.length;this.queue=[];this.latest=null}
 if(t-this.last>=.1999){this.last=t;if(on){let pcm=frame||capture(kind,t,speed,near,source),s=analyze(pcm);this.put(t,'sample',{pcm,...s},link);
 if(s.alarm&&!this.alarming)this.put(t,'alarm','tone',link);this.alarming=!!link&&s.alarm}}
 while(this.queue.length&&this.queue[0].due<=t+1e-8){let p=this.queue.shift();if(p.type==='sample')this.latest=p;else{this.alerts.push({id:p.id,t,source:p.data});if(this.alerts.length>20)this.alerts.shift()}this.received.push([p.type,p.id,t]);if(this.received.length>48)this.received.shift()}
 }
}
const api={hz,N,bands,capture,analyze,wav,Link};g.RobotAcoustics=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
