'use strict';
(function(g){
const Y=g.Yard||(typeof require!=='undefined'&&require('./navigation')),P=Y.P;
const extra={O:[78,-12],P:[78,13],Q:[32,62],R:[0,62],S:[-24,62],T:[-72,62],U:[-72,25],V:[-72,-7],W:[-72,-23],X:[78,62],Z:[78,-37],a:[112,-37],b:[112,-12],c:[112,13],d:[112,62],e:[149,-37],f:[149,-12],g:[149,13],h:[149,62],i:[112,38],j:[149,38],k:[78,38]};
Object.assign(P,extra);for(let e of 'EO FP GQ HR IS ST TU UJ VK VW UV WA QR RS QX DZ ZO OP Pk kX Za Ob Pc ki Xd ab bc ci id ae bf cg ij dh ef fg gj jh'.split(' '))if(!Y.edges.includes(e))Y.edges.push(e);
const D=Y.dist,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const sites=[['hub','A','المستودع المركزي','Central depot'],['west','T','المحطة الغربية','West terminal'],['green','Q','الحديقة الشمالية','North gardens'],['sun','i','محطة الطاقة','Solar station'],['dock','e','الرصيف الشرقي','East freight dock'],['water','h','محطة المياه','Waterworks']];
const buildings=[[-12,10,15,9],[14,10,17,10],[-12,-13,12,7],[20,-39,26,11],[-36,42,18,10],[-60,40,12,15],[93,-25,18,11],[132,-25,17,10],[132,0,17,11],[94,2,13,9],[132,48,14,9]];
function project(p,e){const a=P[e[0]],b=P[e[1]],n=D(a,b),t=cl(((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/(n*n),0,1),q=mix(a,b,t);return {e,t,s:t*n,n,p:q,d:D(p,q)}}
function closest(p){let hit=null;for(let e of Y.edges){let z=project(p,e);if(!hit||z.d<hit.d)hit=z}return hit}
function choose(p){if(!p||!p.every(Number.isFinite)||p[0]<-87||p[0]>164||p[1]<-52||p[1]>77)return null;let on=closest(p);return {requested:p.slice(),p:on.d<=2.30?p.slice():on.p.slice(),on,snapped:on.d>2.30}}
function shortest(pos,goal,blocks=[],time=0){if(!goal)return null;let st=closest(pos),end=goal.on,coords={...P,'@':st.p,'$':end.p},adj={},haz=blocks.filter(b=>b.until>time);function link(a,b,len){(adj[a]??=[]).push([b,len]);(adj[b]??=[]).push([a,len])}
for(let e of Y.edges){let n=D(P[e[0]],P[e[1]]),parts=[[e[0],0],[e[1],n]];if(e===st.e)parts.push(['@',st.s]);if(e===end.e)parts.push(['$',end.s]);parts.sort((a,b)=>a[1]-b[1]);
for(let j=1;j<parts.length;j++){let [a,s]=parts[j-1],[b,t]=parts[j];if(t-s>.001&&haz.some(z=>z.e===e&&s<z.s+.50&&t>z.s-.50))continue;link(a,b,t-s)}}
let open=['@'],ds={'@':0},via={},ids=null;while(open.length){open.sort((a,b)=>ds[a]+D(coords[a],end.p)-ds[b]-D(coords[b],end.p));let a=open.shift();if(a==='$'){ids=[a];while(ids[0]!=='@')ids.unshift(via[ids[0]]);break}for(let [b,c] of adj[a]||[]){let d=ds[a]+c;if(d+1e-6<(ds[b]??Infinity)){via[b]=a;ds[b]=d;if(!open.includes(b))open.push(b)}}}
if(!ids)return null;let raw=[pos,...ids.map(i=>coords[i]),goal.p],pts=[];for(let v of raw)if(!pts.length||D(v,pts.at(-1))>.035)pts.push([...v]);let route=Y.poly(pts);
return {route,ids,len:route.len}}
function journal(n,code,detail=''){if(n.diary[0]?.code===code&&n.diary[0]?.detail===detail)return;n.diary.unshift({t:n.t,code,detail});n.diary.length=Math.min(12,n.diary.length)}
function attach(n){let original=n.step.bind(n);Object.assign(n,{userGoal:null,command:false,idle:false,hazards:[],diary:[],missionReplans:0});
n.preview=p=>{let goal=choose(p);return {goal,plan:shortest([n.x,n.y],goal,n.hazards,n.t)}};
function routeNow(){let p=shortest([n.x,n.y],n.userGoal,n.hazards,n.t);n.v=0;n.wait=0;n.s=0;n.retryAt=n.t+2.5;if(!p){n.route=Y.poly([[n.x,n.y]]);n.state='waitingRoute';n.waitingRoute=true;journal(n,'noRoute');return false}n.ids=p.ids;n.route=p.route;n.waitingRoute=false;n.state='drive';return true}
n.dispatch=p=>{let goal=choose(p);if(!goal)return false;n.command=true;n.idle=false;n.userGoal=goal;n.done=false;n.goalNo=0;n.goals=['◎'];n.missionReplans=0;n.started=n.t;n.startDistance=n.distance;n.diary=[];let ok=routeNow();journal(n,ok?'dispatch':'noRoute');return true};
n.abort=()=>{n.command=false;n.idle=true;n.userGoal=null;n.v=0;n.done=false;n.s=0;n.route=Y.poly([[n.x,n.y]]);n.goals=[];n.state='cancelled';journal(n,'cancel')};
n.step=(dt,scan)=>{if(n.idle){n.t+=dt;n.v=0;n.state='cancelled';return}if(!n.command){original(dt,scan);return}
n.t+=dt;if(n.done)return;n.hazards=n.hazards.filter(v=>v.until>n.t);if(n.waitingRoute){n.v=0;n.state='waitingRoute';if(n.t>=n.retryAt&&routeNow())journal(n,'retry');return}
const pos=[n.x,n.y],goal=n.userGoal.p;if(D(pos,goal)<.31&&n.route.len-n.s<.9){n.done=true;n.v=0;n.state='arrived';journal(n,'arrived');return}
let best=n.s,err=D(pos,Y.sample(n.route,n.s));for(let i=1;i<=45;i++){let u=Math.min(n.route.len,n.s+i*.065),d=D(pos,Y.sample(n.route,u));if(d+1e-5<err){err=d;best=u}if(u>=n.route.len)break}n.s=best;
let rem=n.route.len-n.s,tgt=Y.sample(n.route,n.s+Math.min(rem,cl(.85+n.v*.44,.85,2.3))),ang=wrap(Math.atan2(tgt[1]-n.y,tgt[0]-n.x)-n.yaw),near=Math.min(...scan.slice(12,19)),turn=Math.abs(ang)>.68;
let limit=Math.min(3.45,n.speedLimit??3.45),des=Math.min(limit,Math.max(.15,rem*1.22))*cl(1-Math.abs(ang)*.75,0,1);
if(turn)des=0;else des=Math.min(des,Math.sqrt(Math.max(0,2*2.15*(near-1.66))));
n.state=turn?'align':near<3.2?'yield':'drive';if(near<1.95&&!turn){n.wait+=dt;des=0;if(n.wait>.6)journal(n,'yield')}else n.wait=0;
if(n.wait>3.3){let at=[n.x+(near+.40)*Math.cos(n.yaw),n.y+(near+.40)*Math.sin(n.yaw)],edge=closest(at);if(edge.d<3.4){let old=n.hazards.find(b=>b.e===edge.e&&Math.abs(b.s-edge.s)<2);if(old){old.until=n.t+80}else n.hazards.push({e:edge.e,s:edge.s,p:edge.p,until:n.t+80});n.missionReplans++;n.replans++;journal(n,'blocked',edge.e);if(routeNow())journal(n,'detour',edge.e);return}n.wait=0}
n.v+=cl(des-n.v,-3.8*dt,1.16*dt);n.v=Math.max(0,n.v);n.yaw=wrap(n.yaw+cl(2.25*ang,-1.38,1.38)*dt);let d=n.v*dt;n.x+=d*Math.cos(n.yaw);n.y+=d*Math.sin(n.yaw);n.distance+=d;if(!n.pathLog.length||D(n.pathLog.at(-1),[n.x,n.y])>.48)n.pathLog.push([n.x,n.y])};
return n}
// Simulation actors in the added districts; exposed to the sensor generator only.
const loops=[['b','c','i','j','g','f','b'],['T','S','I','J','U','T']].map(ids=>Y.poly(ids.map(id=>P[id])));
function localTraffic(t){let vehicles=loops.map((r,i)=>{let travel=(t*(i?1.55:1.9)+8)%r.len,a=Y.sample(r,travel),b=Y.sample(r,(travel+.07)%r.len),yaw=Math.atan2(b[1]-a[1],b[0]-a[0]);return {id:'REG'+i,kind:i?'bike':'auto',variant:1,x:a[0]+1.85*Math.sin(yaw),y:a[1]-1.85*Math.cos(yaw),yaw,rad:i?.76:1.18}});
let w=t%24,dir=Math.floor(t/24)%2?-1:1,f=Math.min(1,w/7.5);vehicles.push({id:'SOL-WALK',kind:'person',variant:1,x:94.5,y:13+dir*(-4.4+8.8*f),yaw:dir*Math.PI/2,rad:.30,walking:w<7.5});return vehicles}
const api={localTraffic,choose,shortest,closest,project,attach,journal,buildings,sites,Y,bounds:[-87,-52,164,77]};g.Atlas=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
