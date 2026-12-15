'use strict';
// Simulator-side stressor director. No robot module imports this file or receives its tape.
(function(g){const A=g.Atlas||(typeof require!=='undefined'&&require('./atlas')),Y=A.Y;
const K=['fork','low','blind','incident','gate','amr','mist'],profiles={mixed:K,cargo:['fork','low','amr'],crossing:['blind','fork','amr'],incident:['incident'],works:['gate','mist','low'],low:['low']};
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=x=>{x=cl(x);return x*x*(3-2*x)},wrap=x=>Math.atan2(Math.sin(x),Math.cos(x)),D=Y.dist;
function random(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let x=Math.imul(a^(a>>>15),1|a);x^=x+Math.imul(x^(x>>>7),61|x);return ((x^(x>>>14))>>>0)/4294967296}}
function actors(e,t){let u=t-e.at;if(u<-.0001||u>=e.life)return [];u=Math.max(0,u);let c=Math.cos(e.yaw),s=Math.sin(e.yaw),side=e.side,enter=e.enter,exit=e.life-3,leave=smooth((u-exit)/3),arr=[];
function actor(id,kind,f,l,h,rad,top,opts={}){arr.push({id:e.id+':'+id,kind,x:e.x+f*c-l*s,y:e.y+f*s+l*c,yaw:e.yaw+h,rad,top,...opts})}
let across=side*(4.4-(4.4+e.bias)*smooth(u/enter)+5.1*leave);
switch(e.kind){
case 'fork':actor('F','forklift',0,across,-side*Math.PI/2,.88,1.90,{lift:.22+.38*smooth(u/enter)*(1-leave),beacon:true});break;
case 'low':actor('L','skate',0,across,-side*Math.PI/2,.69,.265);break;
case 'blind':{actor('V','van',-1.65,side*2.74,0,1.2,1.88);for(let j=0;j<e.people;j++){let f=cl((u-e.delay-j*.83)/(7.8/e.speed));actor('P'+j,'person',.55+j*.70,side*(4.1-8.6*f),-side*Math.PI/2,.32,1.85,{walking:f>0&&f<1,variant:j%2})}break}
case 'incident':{let brake=e.delay,dist=e.speed*Math.min(u,brake)+e.speed*(Math.min(Math.max(0,u-brake),1)-.5*Math.min(Math.max(0,u-brake),1)**2),front=dist-1,follower=Math.min(front-2.44,-1-e.gap+e.speed*1.23*u),hit=front-follower<=2.441,stopped=u>brake+1;
actor('A','sedan',front,side*.73+leave*side*3.3,0,1.24,1.26,{variant:0,damaged:hit,beacon:stopped});actor('B','sedan',follower,side*.73+leave*side*3.3,hit?.065*side:0,1.24,1.26,{variant:1,damaged:hit,beacon:hit});break}
case 'gate':actor('G','gate',0,side*(4.6-4.6*smooth(u/enter)+4.6*leave),0,1.54,.98,{beacon:true});break;
case 'amr':{let go=Math.min(u,e.delay)+Math.max(0,u-e.delay-e.wait);actor('R','courier',-2+e.speed*go,side*(1.62-1.25*smooth(u/enter)+2.7*leave),0,.61,.88,{beacon:true});break}
case 'mist':actor('M','fan',0,side*3.45,-side*Math.PI/2,.50,1.21);break}
return arr}
function disks(p){let offs=p.kind==='gate'?[-1.16,-.58,0,.58,1.16]:['van','sedan'].includes(p.kind)?[-.67,0,.67]:[0];return offs.map(f=>{let a=p.yaw+(p.kind==='gate'?Math.PI/2:0);return {x:p.x+f*Math.cos(a),y:p.y+f*Math.sin(a),rad:p.kind==='gate'?.39:offs.length>1?.66:p.rad,top:p.top}})}
const copy=x=>JSON.parse(JSON.stringify(x));
class Director{
constructor({seed=1,profile='mixed',density='normal',tape=null}={}){this.seed=seed>>>0;this.profile=profiles[profile]?profile:'mixed';this.density=['calm','normal','busy'].includes(density)?density:'normal';this.r=random(this.seed);this.phase=this.r()*18;this.shift=this.r()*38;this.next=2+this.r()*2.5;this.record=[];this.log=[];this.active=[];this.bag=[];this.hits=new Set();this.n=0;this.replay=tape!==null;this.tape=tape?copy(tape):[];this.cursor=0;this.last=-1}
note(t,what,e){this.log.push({t:+t.toFixed(2),what,id:e.id,kind:e.kind});}
kind(){if(!this.bag.length){this.bag=profiles[this.profile].slice();for(let i=this.bag.length-1;i>0;i--){let j=Math.floor(this.r()*(i+1));[this.bag[i],this.bag[j]]=[this.bag[j],this.bag[i]]}}return this.bag.pop()}
make(t,robot,others){let r=this.r;let kind=this.kind(),side=r()<.5?-1:1;for(let j=0;j<24;j++){
let off=(r()-.5)*(j<10?.80:2.4),ang=robot.yaw+off,ahead=11+r()*11,raw=[robot.x+Math.cos(ang)*ahead,robot.y+Math.sin(ang)*ahead],hit=A.closest(raw),edge=hit.e,pa=Y.P[edge[0]],pb=Y.P[edge[1]],dd=Y.dist(pa,pb),s=cl(hit.s,3.5,dd-3.5),x=pa[0]+s*(pb[0]-pa[0])/dd,y=pa[1]+s*(pb[1]-pa[1])/dd,yaw=Math.atan2(pb[1]-pa[1],pb[0]-pa[0]);if(Math.abs(wrap(yaw-robot.yaw))>Math.PI/2)yaw=wrap(yaw+Math.PI);
if(D([x,y],[robot.x,robot.y])<8||this.active.some(z=>D([z.x,z.y],[x,y])<9))continue;
let e={id:'H'+(this.n+1),kind,edge,x,y,yaw,side,at:+t.toFixed(2),enter:2.1+r()*2.7,life:(kind==='incident'?24:kind==='blind'?17:14)+r()*9,delay:1.7+r()*2.1,wait:2+r()*6,gap:3.4+r()*1.8,bias:r()*.65-.25,people:r()<.5?1:2,speed:.76+r()*.65};
let bodies=actors(e,t);if(bodies.some(p=>Math.hypot(p.x-robot.x,p.y-robot.y)<p.rad+4.1||others.some(o=>Math.hypot(p.x-o.x,p.y-o.y)<p.rad+o.rad+.28)||A.buildings.some(([bx,by,w,h])=>Math.abs(p.x-bx)<w/2+p.rad&&Math.abs(p.y-by)<h/2+p.rad)))continue;
return e}return null}
step(t,robot,others=[]){if(t+1e-7<this.last)throw Error('Simulation time must be monotonic');let fresh=t>this.last+1e-8;this.last=t;
if(fresh){let keep=[];for(let e of this.active){if(t>=e.at+e.life)this.note(t,'clear',e);else keep.push(e)}this.active=keep;
let add=e=>{this.n++;this.active.push(e);this.record.push(copy(e));this.note(t,'start',e)};
if(this.replay){while(this.cursor<this.tape.length&&this.tape[this.cursor].at<=t+1e-7)add(copy(this.tape[this.cursor++]))}
else if(t+1e-7>=this.next){let cap=this.density==='busy'?3:2;let e=this.active.length<cap?this.make(t,robot,others):null;if(e)add(e);this.next=t+(e?(this.density==='busy'?6:this.density==='calm'?18:11)+this.r()*6:1.2)}}
let entities=[],mist=0;for(let e of this.active){let actorsNow=actors(e,t);entities.push(...actorsNow);if(e.kind==='incident'&&actorsNow.some(p=>p.damaged)&&!this.hits.has(e.id)){this.hits.add(e.id);this.note(t,'impact',e)}
if(e.kind==='mist'){let d=Math.hypot(robot.x-e.x,robot.y-e.y);mist=Math.max(mist,cl((13-d)/9)*smooth((t-e.at)/1.7)*smooth((e.at+e.life-t)/2))}}
let bodies=entities.flatMap(disks);return {entities,bodies,laserBodies:bodies.filter(b=>b.top>.50),mist}}
}
g.FieldWorld={Director,actors,disks,profiles,K,random};if(typeof module!=='undefined')module.exports=g.FieldWorld
})(globalThis);
