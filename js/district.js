'use strict';
// Simulator only. Perception receives rendered pixels and sampled measurements, not these IDs.
(function(g){
const light=t=>t%19<8?'red':t%19<17?'green':'amber',gtime=t=>Math.floor(t/19)*9+Math.min(9,Math.max(0,t%19-8));
function objects(sc,t){if(sc==='yard')return [];let v=[],add=(id,kind,x,y,yaw,rad,extra={})=>v.push({id,kind,x,y,yaw,rad,...extra});
let w=t%19,cycle=Math.floor(t/19),dir=cycle%2?-1:1,pr=Math.min(1,w/7.6);for(let i=0;i<2;i++)add('P'+i,'person',-30.2+i*.95,-23+dir*(-4.2+8.4*Math.min(1,Math.max(0,(w-i*.7)/7.1))),dir*Math.PI/2,.3,{walking:w<8.3,variant:i});
let run=(t+1)%25;add('M0','bike',-36+Math.min(run,4)*1.1+Math.max(0,run-8)*2.45,-21.2,0,.76);
if(sc==='queue'){for(let i=0;i<6;i++)add('Q'+i,'auto',-35.5+Math.floor(i/2)*4.5+(i%2)*.9+Math.min(44,gtime(t)*1.12),i%2?-20.8:-25.05,0,1.25,{variant:i})}
if(sc==='crash'){let k=Math.min(t,3.6);add('X1','auto',-32.6+k*1.12,-23.8,0,1.25,{damaged:t>=3.6});add('X2','auto',-27.0,-28.7+k*1.36,Math.PI/2,1.25,{variant:1,damaged:t>=3.6})}
return v}
function incident(t,sc){return sc==='crash'&&t>=3.6}
g.District={light,objects,incident};if(typeof module!=='undefined')module.exports=g.District
})(globalThis);

if(typeof THREE!=='undefined'){
class CitySet{
constructor(v){this.v=v;this.t=0;this.nodes=new Map();this.group=new THREE.Group();v.scene.add(this.group);let T=THREE,b=(x,y,h,w,l,d,c)=>v.box(this.group,x,y,h,w,l,d,c);
for(let i=0;i<9;i++)b(-30,-26+i*.76,.068,2.65,.34,.021,0xebe8d7);for(let s of [-1,1]){b(-30,-23+s*3.9,.11,7,1.1,.17,0x9b9d8f);for(let j=0;j<3;j++)b(-33+j*2,-23+s*3.36,.18,.8,.1,.12,0xe7e2cf)}
b(-33,-23,.071,.25,5.95,.02,0xe4e2cc);b(-29,-19.6,1.72,.13,.13,3.4,0x465457);b(-29,-19.6,2.72,.52,.67,1.73,0x202c32);
this.lamps={};for(let [i,k] of ['red','amber','green'].entries()){let m=v.part(this.group,'ball',-29.29,-19.6,3.20-i*.49,.17,.44,.44,0x333333);m.material=new T.MeshBasicMaterial({color:0x111a20});this.lamps[k]=m}
for(let y of [-17.8,-28.4]){b(-28,y,1.3,.08,.09,2.55,0x728592);let tag=v.label('XING  /  04',1.65,.45,'#eaf2dc','#244d50');tag.position.set(-28,2.25,-y);tag.rotation.y=-Math.PI/2;this.group.add(tag)}
b(-20,-29.7,1.0,5,.18,1.95,0x698889);b(-20,-29.0,2.4,5.6,1.85,.15,0xa4b6ac);for(let x of [-22,-18])b(x,-28.15,1.2,.085,.09,2.38,0x424e50);b(-20,-29.25,.55,3.6,.48,.13,0x8c7959);
this.smoke=new T.Group();v.scene.add(this.smoke);for(let i=0;i<7;i++){let s=new T.Mesh(new T.IcosahedronGeometry(.24,1),new T.MeshLambertMaterial({color:0x566066,transparent:true,opacity:.40,depthWrite:false}));this.smoke.add(s)}
this.rain=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xafc4cf,transparent:true,opacity:.32,depthWrite:false}));this.drops=new Float32Array(6*340);this.rain.geometry.setAttribute('position',new T.BufferAttribute(this.drops,3));this.rain.frustumCulled=false;v.scene.add(this.rain);
this.baseRoad=v.matl(0x414b50).color.clone();
}
model(p){let v=this.v,T=THREE,g=new T.Group(),b=v.box.bind(v,g),t=v.tube.bind(v,g),ball=(x,y,h,w,l,d,c)=>v.part(g,'ball',x,y,h,w,l,d,c);
function paint(m,c){m.material=new T.MeshBasicMaterial({color:c});return m}
if(p.kind==='person'){let vest=p.variant?0xff831e:0xf77b1b;g.legs=[];for(let s of [-1,1]){let leg=new T.Group();leg.position.set(0,.86,s*.115);g.add(leg);v.box(leg,0,0,-.33,.18,.165,.64,0x314658);v.box(leg,.055,0,-.69,.28,.18,.12,0x202c30);g.legs.push(leg);b(.012,s*.23,1.12,.14,.12,.46,0x658191)}
paint(ball(0,0,1.18,.35,.44,.62,vest),vest);b(-.006,0,1.15,.34,.45,.045,0xe2d9a4);ball(0,0,1.65,.27,.27,.33,0xc99272);b(.035,0,1.82,.32,.31,.075,0x435660)}
else if(p.kind==='bike'){for(let x of [-.54,.56]){t(x,0,.31,.56,.56,.16,0x202a2e,0,Math.PI/2);t(x,-.09,.31,.29,.29,.035,0xa6b2b0,0,Math.PI/2)}paint(b(-.02,0,.62,.86,.40,.30,0x8343ed),0x8343ed);b(-.22,0,.84,.61,.34,.12,0x253239);b(.46,0,.83,.09,.1,.72,0x9caeaf);b(.43,0,1.18,.08,.56,.06,0x35434a);b(-.03,0,.94,.32,.46,.20,0x243645);paint(ball(.02,0,1.22,.39,.48,.58,0x8343ed),0x8343ed);ball(.11,0,1.64,.33,.31,.34,0xe2dfd3);b(.245,0,1.66,.065,.28,.12,0x284452);b(.57,0,.91,.1,.24,.13,0xf9e7bb)}
else{let c=p.variant%2?0xac3565:0xb74270;paint(b(0,0,.59,2.55,1.29,.53,c),c);b(-.14,0,1.02,1.42,1.13,.43,0x5e7881);paint(b(-.15,0,1.26,1.33,1.1,.09,c),c);for(let x of [-.83,.82])for(let s of [-1,1]){t(x,s*.6,.34,.53,.53,.19,0x253136,0,Math.PI/2);t(x,s*.71,.34,.25,.25,.03,0x879598,0,Math.PI/2)}for(let s of [-1,1]){b(1.28,s*.42,.63,.05,.25,.13,0xe9e6cd);b(-1.28,s*.46,.6,.035,.22,.14,0xa54e4b)}}
g.traverse(o=>{if(o.isMesh)o.castShadow=true});v.scene.add(g);return g}
update(sc,t,n,cars,weather){this.group.visible=sc!=='yard';for(let o of this.nodes.values())o.visible=false;
for(let p of cars){if(!this.nodes.has(p.id))this.nodes.set(p.id,this.model(p));let o=this.nodes.get(p.id);o.visible=true;o.position.set(p.x,0,-p.y);o.rotation.y=p.yaw+(p.damaged?.11:0);o.rotation.z=p.damaged?.045:0;if(o.legs)o.legs.forEach((l,i)=>l.rotation.z=p.walking?.49*Math.sin(t*5.3+i*Math.PI):0)}
for(let [k,l] of Object.entries(this.lamps))l.material.color.setHex(k!==District.light(t)?0x172228:({red:0xff1818,amber:0xffc00c,green:0x16ff31})[k]);
this.smoke.visible=District.incident(t,sc);if(this.smoke.visible)this.smoke.children.forEach((o,i)=>{let h=(t*.48+i*.29)%2.4;o.position.set(-27.9+h*.25,.82+h,23.9+Math.sin(h+i)*.12);o.scale.setScalar(.38+h*.7);o.material.opacity=.46-h*.13});
let storm=weather==='storm',wet=weather!=='dry';this.rain.visible=wet;if(wet){let a=this.drops;for(let j=0;j<a.length/6;j++){let i=j*6,x=(j*97%337)/337*26-13+(t*(storm?4:1.1))%3,y=8-((j*.387+t*(storm?9:6))%8),z=(j*79%331)/331*25-12;a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=x+(storm?.48:.12);a[i+4]=y-.80;a[i+5]=z+.05}this.rain.geometry.attributes.position.needsUpdate=true;this.rain.position.set(n.x,0,-n.y)}
if(this.prev!==weather){this.prev=weather;this.v.scene.fog.density=storm?.059:wet?.031:.006;this.v.matl(0x414b50).color.copy(this.baseRoad).multiplyScalar(wet?.61:1);this.v.sun.intensity=storm?.67:wet?1.28:2.45;this.v.sky.visible=!wet;this.v.scene.background.setHex(storm?0x768891:wet?0xa4b6bc:this.v.normalSky);this.v.scene.fog.color.copy(this.v.scene.background)}
}}
globalThis.CitySet=CitySet}

