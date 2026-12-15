'use strict';
// Display-only assets; annotated cuboids use measured tracks, not actor coordinates.
class GeoObserver extends GeoScene{
build(net){if(this.badges)for(let o of this.badges.values())o.badge.material.map?.dispose();super.build(net);this.models=new Map;this.badges=new Map;this.observed=null}
body(kind){const T=THREE,g=new T.Group(),dark=0x243941,mint=0x4cbeaa,orange=0xef9950;
 const part=(shape,color,x,y,z)=>{let o=new T.Mesh(shape,new T.MeshStandardMaterial({color,roughness:.7}));g.add(o);o.position.set(x,y,z);return o},box=(x,y,z,w,h,d,c)=>part(new T.BoxGeometry(w,h,d),c,x,y,z),ball=(x,y,z,r,c)=>part(new T.SphereGeometry(r,10,8),c,x,y,z),wheel=(x,y,z,r)=>{let o=part(new T.TorusGeometry(r,.055,7,18),dark,x,y,z);return o};
 if(kind==='barrier'){box(0,.71,0,.26,.43,2.48,0xe9e5d8);for(let j=-2;j<=2;j++)box(0,.71,j*.43,.28,.43,.20,0xc65c39);for(let z of [-.91,.91]){box(0,.32,z,.13,.55,.14,dark);box(0,.10,z,.63,.18,.4,dark)}ball(0,1.03,0,.10,orange)}
 if(kind==='walker'){let legs=[];for(let z of [-.12,.12]){legs.push(box(0,.43,z,.19,.77,.17,0x314956));box(.04,.11,z,.28,.15,.17,dark);box(0,1.12,z*2.0,.15,.46,.13,0xe1a67e)}box(0,1.08,0,.34,.53,.44,orange);box(0,1.16,0,.36,.08,.46,0xffebb2);ball(0,1.53,0,.186,0xbf9277);g.userData.legs=legs}
 if(kind==='cycle'){for(let x of [-.51,.5])wheel(x,.32,0,.29);box(0,.52,0,1.15,.14,.17,mint);box(.42,.79,0,.07,.52,.1,dark);box(.42,1.05,0,.08,.08,.60,dark);box(-.26,.76,0,.36,.10,.22,dark);box(-.14,1.02,0,.29,.48,.39,0x786aae);ball(-.09,1.41,0,.17,0xf3b16e)}
 this.sc.add(g);return g}
setWorld(lab,t){let used={};for(let pool of this.models.values())pool.forEach(o=>o.visible=false);for(let a of lab?.actors||[]){let k=a.kind,i=used[k]||0;used[k]=i+1;if(!this.models.has(k))this.models.set(k,[]);let pool=this.models.get(k),o=pool[i]||(pool[i]=this.body(k));o.visible=true;o.position.set(a.p[0],0,-a.p[1]);o.rotation.y=a.yaw;o.userData.legs?.forEach((v,j)=>v.rotation.z=.15*Math.sin(4*t+j*Math.PI))}
 this.sc.fog.density=lab?.weather==='mist'?.040:.0017;
 let alive=new Set;for(let a of lab?.tracks.list||[]){alive.add(a.id);let o=this.badges.get(a.id);if(!o){let T=THREE,d=GeoWatch.sizes[a.kind],geo=new T.BoxGeometry(...[d[0],d[2],d[1]]),wire=new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color:0x79ffcc,transparent:true}));geo.dispose();let c=document.createElement('canvas');c.width=128;c.height=40;let ctx=c.getContext('2d');ctx.fillStyle='#11322e';ctx.fillRect(0,0,128,40);ctx.fillStyle='#b6ffe1';ctx.font='bold 26px sans-serif';ctx.textAlign='center';ctx.fillText('T'+String(a.id).padStart(2,'0'),64,30);let badge=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true}));badge.scale.set(1.2,.375,1);this.sc.add(wire,badge);this.badges.set(a.id,o={wire,badge})}
 let h=GeoWatch.sizes[a.kind][2];o.wire.position.set(a.p[0],h/2,-a.p[1]);o.wire.rotation.y=Math.hypot(...a.v)>.3?Math.atan2(a.v[1],a.v[0]):0;o.wire.material.opacity=a.age>.2?.35:.97;o.badge.position.set(a.p[0],h+.3,-a.p[1]);o.badge.material.opacity=o.wire.material.opacity}
 for(let [k,o] of this.badges)if(!alive.has(k)){for(let a of [o.wire,o.badge]){this.sc.remove(a);if(a===o.wire)a.geometry.dispose();a.material.map?.dispose();a.material.dispose()}this.badges.delete(k)}}
draw(mode,run,a,route){if(!['rear','side','front'].includes(mode))return super.draw(mode,run,a,route);
 let w=this.c.clientWidth,h=this.c.clientHeight;if(!w||!h)return;if(this.w!==w||this.h!==h){this.r.setSize(w,h,false);this.w=w;this.h=h}let q=run||{p:a?.p||[0,0],yaw:route?GeoLab.sample(route,0).yaw:0},[x,y]=q.p,c=Math.cos(q.yaw),s=Math.sin(q.yaw);this.bot.visible=!!(run||a);this.bot.position.set(x,0,-y);this.bot.rotation.y=q.yaw;
 let [f,l,z]=mode==='side'?[-1,6.8,2.8]:mode==='front'?[6.6,1,2.6]:[-6,0,2.4];this.cam.position.set(x+f*c-l*s,z,-y-f*s-l*c);this.cam.lookAt(x+.35*c,.85,-y-.35*s);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();this.r.render(this.sc,this.cam)}
}
class WatchMap{
constructor(){this.markers=new Map;this.cone=null;this.last=null}
clear(){if(this.cone)this.cone.setPath([]);this.last=null;for(let pair of this.markers.values()){pair.c.setMap(null);pair.l.setPath([]);pair.l.setMap?.(null)}this.markers.clear()}
draw(gm,site,run,lab,follow){if(!gm?.map||gm.failed)return;if(!run){this.clear();return}let m=google.maps;if(!this.cone)this.cone=new m.Polyline({map:gm.map,clickable:false,strokeColor:'#fff0a2',strokeWeight:2});let line=watchCone(run,lab?.weather==='mist'?8:16);this.cone.setPath(line.map(p=>site.ll(p)));
let seen=new Set;for(let a of lab?.tracks.list||[]){seen.add(a.id);let pair=this.markers.get(a.id);if(!pair){pair={c:new m.Circle({map:gm.map,clickable:false,radius:1.3,strokeWeight:2,strokeColor:'#552a16',fillColor:'#ff995c',fillOpacity:1}),l:new m.Polyline({map:gm.map,clickable:false,strokeColor:'#ffb276',strokeWeight:2})};this.markers.set(a.id,pair)}
pair.c.setCenter(site.ll(a.p));pair.c.setMap(gm.map);pair.c.setOptions?.({fillOpacity:a.age>.2?.3:1});pair.l.setPath([a.p,...a.pred].map(p=>site.ll(p)))}
for(let [i,p] of this.markers)if(!seen.has(i)){p.c.setMap(null);p.l.setPath([]);p.l.setMap?.(null);this.markers.delete(i)}
if(follow&&(!this.last||GeoLab.dist(run.p,this.last)>4)){gm.map.panTo?.(site.ll(run.p));this.last=run.p.slice()}if(!follow)this.last=null}
}
function watchCone(run,r){let p=run.p,a=run.yaw;return [p,...[-.52,0,.52].map(d=>[p[0]+r*Math.cos(a+d),p[1]+r*Math.sin(a+d)]),p]}

