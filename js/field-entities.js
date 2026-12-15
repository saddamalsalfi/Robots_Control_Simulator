'use strict';
class FieldEntities{
constructor(view,city){this.v=view;this.city=city;this.slots=new Map();this.wet=null}
create(p){const v=this.v,T=THREE,k=p.kind;if(k==='person')return this.city.model({...p,kind:'person'});
let g=new T.Group();v.scene.add(g);let b=v.box.bind(v,g),t=v.tube.bind(v,g),ball=(x,y,z,w,l,h,c)=>v.part(g,'ball',x,y,z,w,l,h,c);let coat=(o,col)=>{o.material=new T.MeshBasicMaterial({color:col});return o};let dark=0x29383b,metal=0x839899;v.shadow(g,0,0,k==='gate'?1.2:2.6,k==='gate'?3.4:1.6);
function wheels(x1,x2,y,r){for(let x of [x1,x2])for(let side of [-1,1]){t(x,side*y,r,2*r,2*r,.14,dark,0,Math.PI/2);t(x,side*(y+.078),r,1.12*r,1.12*r,.018,metal,0,Math.PI/2)}}
function lamp(x,y,h){let l=coat(ball(x,y,h,.15,.15,.18,0xddaa45),0xffbd48);g.userData.lamp=l}
if(k==='forklift'){wheels(-.48,.43,.42,.26);b(-.06,0,.43,1.33,.9,.34,dark);coat(b(-.38,0,.72,.73,.91,.45,0x9adb2b),0x9adb2b);b(.06,0,.66,.49,.76,.15,0x577069);b(-.03,0,.87,.34,.51,.15,dark);b(-.16,0,.99,.11,.49,.36,dark);
for(let x of [-.39,.34])for(let s of [-1,1])b(x,s*.37,1.24,.067,.06,1.0,dark);coat(b(-.03,0,1.77,.95,.91,.095,0x9adb2b),0x9adb2b);
for(let s of [-1,1])b(.58,s*.23,1.05,.095,.09,1.80,metal);let lift=new T.Group();g.add(lift);for(let s of [-1,1])v.box(lift,1.00,s*.24,0,.94,.095,.065,0x6e8284);v.box(lift,.63,0,.13,.13,.76,.30,dark);g.userData.lift=lift;lamp(-.35,.27,1.90)}
if(k==='skate'){wheels(-.46,.46,.34,.077);b(0,0,.14,1.28,.83,.12,0x6e6857);for(let i=0;i<5;i++)b(-.5+i*.25,0,.232,.19,.87,.052,0xab9473);for(let s of [-1,1])b(.53,s*.34,.25,.15,.12,.04,0xf3e3be)}
if(k==='courier'){wheels(-.39,.38,.34,.17);b(0,0,.28,1.16,.73,.26,dark);coat(b(0,0,.56,1.04,.70,.39,0x29a4da),0x29a4da);b(0,0,.78,1.02,.72,.075,0xc4d0ce);t(.28,0,.90,.22,.22,.16,dark);for(let s of [-1,1])b(.552,s*.24,.55,.04,.12,.08,0xf4e4bd);lamp(-.36,-.22,.84)}
if(k==='gate'){for(let s of [-1,1]){b(0,s*1.02,.19,.62,.37,.31,dark);b(0,s*1.02,.52,.12,.13,.68,metal)}b(0,0,.72,.22,2.9,.38,0xe9e2ce);for(let j=-3;j<=3;j++)b(0,j*.39,.72,.237,.17,.37,0xa74938);lamp(0,0,1.02)}
if(k==='sedan'||k==='van'){let van=k==='van',c=van?0x596d78:p.variant?0x994975:0xb54466;wheels(-.82,.80,.52,.24);b(0,0,.47,2.42,1.10,.40,dark);coat(b(0,0,.75,2.45,1.15,.40,c),c);b(-.12,0,van?1.27:1.05,van?1.84:1.37,1.05,van?.84:.36,0x516b76);b(-.25,0,van?1.70:1.27,van?1.85:1.42,1.08,.075,0xb9c5c1);if(van)b(-.55,0,1.25,1.25,1.07,.76,0x8d9d9c);for(let s of [-1,1]){b(1.24,s*.39,.75,.025,.27,.12,0xf5edcc);b(-1.24,s*.39,.75,.03,.22,.10,0xb4534f)}lamp(-.74,0,van?1.8:1.35)}
if(k==='fan'){b(0,0,.23,.81,.86,.38,dark);t(0,0,.65,.14,.14,.58,metal);let q=t(0,0,.97,.64,.64,.50,0x768e91);q.rotation.z=Math.PI/2;for(let j=0;j<4;j++)b(.26,0,.81+j*.10,.03,.56,.035,dark);lamp(-.24,.28,.48)}
g.traverse(o=>{if(o.isMesh&&!o.userData.shadow)o.castShadow=true});return g}
update(entities,t,mist,weather){let counts=new Map();for(let a of this.slots.values())for(let obj of a)obj.visible=false;for(let p of entities){let key=p.kind+':'+(p.variant||0),i=counts.get(key)||0;counts.set(key,i+1);if(!this.slots.has(key))this.slots.set(key,[]);let pool=this.slots.get(key),obj=pool[i]||(pool[i]=this.create(p));obj.visible=true;obj.position.set(p.x,0,-p.y);obj.rotation.y=p.yaw;obj.rotation.z=p.damaged?.048:0;if(obj.userData.lift)obj.userData.lift.position.y=p.lift||.18;if(obj.userData.lamp)obj.userData.lamp.material.color.setHex(p.beacon&&(Math.floor(t*3)%2===0)?0xffb334:0x685c40);if(obj.legs)obj.legs.forEach((l,j)=>l.rotation.z=p.walking?.48*Math.sin(t*5.8+j*Math.PI):0)}
this.v.scene.fog.density=(weather==='storm'?.059:weather==='rain'?.031:.006)+.085*mist}
}

