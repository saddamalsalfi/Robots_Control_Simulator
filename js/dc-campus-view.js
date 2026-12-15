'use strict';
class CampusView extends DCScene {
 floor(){} // The deployment hall replaces the small Table 2 set.
 constructor(canvas,run){
  super(canvas,run);const F=Facility;this.s.background.set(0x10232b);this.s.fog=null;this.camera.far=550;this.camera.updateProjectionMatrix();
  this.unit=new THREE.BoxGeometry(1,1,1);this.batch=(count,color,transform)=>{
   const m=new THREE.InstancedMesh(this.unit,this.material(color),count),o=new THREE.Object3D();
   for(let i=0;i<count;i++){const [x,y,z,w,h,d]=transform(i);o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix)}
   m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();this.s.add(m);return m};
  const tones=[0x438e93,0x757bab,0xb38b56];
  for(let h=0;h<3;h++){
   const origin=36*h;this.box(this.s,35.95,.15,36,origin+18,-.083,18,0x486069);
   for(let a=0;a<11;a++)this.box(this.s,1.05,.012,32,origin+3+a*3,.002,18,a%2?0x526169:tones[h]);
   this.label('HALL  '+F.rooms[h]+'    /    200',13,2.1,this.s,origin+18,2.5,.6);
   for(const z of F.trunks)this.box(this.s,36,.012,1.35,origin+18,.015,z,0x759894);
  }
  for(const [x,X,z,Z] of F.walls)this.box(this.s,X-x,1.55,Z-z,(x+X)/2,.775,(z+Z)/2,0x8c9da0);
  this.racks=this.batch(600,0x233644,i=>{let c=F.cabs[i];return [c.x,1.02,c.z,.72,2.04,.89]});
  this.batch(600,0x577784,i=>{let c=F.cabs[i];return [c.x,2.048,c.z,.74,.032,.90]});
  this.route=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xfada70}));this.route.renderOrder=5;this.s.add(this.route);
  this.homeLine=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0x63f5e0}));this.s.add(this.homeLine);
  const dock=F.nodes[F.start];this.box(this.s,1.55,.035,1.45,dock.x,.045,dock.z,0x33bfa8);
  this.label('BASE',2,.45,this.s,dock.x,.88,dock.z+.78);
  this.focus=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(.82,2.15,.99)),new THREE.LineBasicMaterial({color:0xffdc65}));this.s.add(this.focus);
  this.badge=this.label("DC-01",.42,.064,this.s,0,0,0);this.badgeKey="";this.bar=this.box(this.s,.5,.75,.5,0,.375,0,0xff643f);this.resizeUnits(run.fill);this.plan(run)
 }
 resizeUnits(n){if(this.slots===n)return;this.slots=n;for(const m of (this.panels||[])){this.s.remove(m);m.dispose()}
  const place=(i,led)=>{const c=Facility.cabs[Math.floor(i/n)],u=i%n+1;
   return [c.face+c.dir*(led?.042:.015),Facility.height(u,n),c.z+(led?.26:0),led?.025:.034,led?.033:.90*1.12/n,led?.07:.78]};
  this.panels=[this.batch(600*n,0x8295a0,i=>place(i,false)),this.batch(600*n,0xffffff,i=>place(i,true)),this.batch(600*n,0x2d4650,i=>{const [x,y,z]=place(i,false),c=Facility.cabs[Math.floor(i/n)];return [x+c.dir*.019,y,z-.18,.008,.36*1.12/n,.20]})];
  const green=new THREE.Color(0x46dcae),red=new THREE.Color(0xff5252);for(let i=0;i<600*n;i++)this.panels[1].setColorAt(i,Facility.indicator(Math.floor(i/n),i%n+1)==='red'?red:green);this.panels[1].instanceColor.needsUpdate=true;
  this.cv.dataset.cabinets=this.racks.count;this.cv.dataset.servers=this.panels[0].count
 }
 plan(r){this.resizeUnits(r.fill);this.route.geometry.dispose();this.route.geometry=new THREE.BufferGeometry().setFromPoints(r.points.map(i=>{let p=Facility.nodes[i];return new THREE.Vector3(p.x,.07,p.z)}));this.homeLine.geometry.dispose();this.homeLine.geometry=new THREE.BufferGeometry().setFromPoints((r.homePath?.ids||[]).map(i=>{const p=Facility.nodes[i];return new THREE.Vector3(p.x,.095,p.z)}));this.bar.visible=!!r.closed;
  if(r.closed){const [a,b]=r.closed.split(':').map(i=>Facility.nodes[i]);this.bar.position.set((a.x+b.x)/2,.375,(a.z+b.z)/2)}}
 pick(event){const b=this.cv.getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera({x:2*(event.clientX-b.left)/b.width-1,y:1-2*(event.clientY-b.top)/b.height},this.camera);return ray.intersectObject(this.racks)[0]?.instanceId}
 draw(r,mode){
  let w=this.cv.clientWidth,h=this.cv.clientHeight;if(!w||!h)return;let cam=this.camera;
  if(w!==this.w||h!==this.h){this.r.setSize(w,h,false);this.w=w;this.h=h;cam.aspect=w/h;cam.updateProjectionMatrix()}
  let b=this.base;b.position.set(r.p.x,0,r.p.z);b.rotation.y=r.p.yaw;this.wheels.forEach(o=>o.rotation.x=-r.travel/.16);
  const inspecting=r.phase==='inspect'||(r.phase==='done'&&!r.parked),blend=inspecting?r.progress:0,q=DC.folded.map((v,i)=>v+(DC.joints(Facility.height(r.u,r.fill))[i]-v)*blend);
  this.j[0].rotation.y=q[0];this.j[1].rotation.z=q[1];this.j[2].rotation.z=q[2];this.j[3].rotation.z=q[3];
  const c=r.goal,id=c.id+' / U'+String(r.u).padStart(2,'0');this.badge.visible=inspecting;this.focus.visible=!r.returning&&!r.parked&&!!r.total;this.homeLine.visible=r.returning;this.route.visible=!r.returning;
  if(this.badge.visible){if(this.badgeKey!==id){this.s.remove(this.badge);this.badge.material.map.dispose();this.badge.material.dispose();this.badge.geometry.dispose();this.badge=this.label(id,.245,.047,this.s,0,0,0);this.badgeKey=id}
   this.badge.position.set(c.face+c.dir*.055,Facility.height(r.u,r.fill),c.z);this.badge.rotation.y=c.dir*Math.PI/2}
  this.focus.position.set(c.x,1.07,c.z);
  const v=(x,y,z)=>new THREE.Vector3(x,y,z);let eye,to;
  if(mode==='lens'||mode==='chase'){eye=b.localToWorld(mode==='lens'?v(0,.76,-.42):v(-.45,2.5,2.4));to=b.localToWorld(mode==='lens'?v(0,.80,-3):v(0,.68,-.4))}
  else if(mode==='wrist'){eye=this.j[5].localToWorld(v(.135,0,0));to=this.j[5].localToWorld(v(1.2,0,0))}
  else{const all=mode==='all',x=all?54:36*(r.returning||r.parked&&r.phase!=='ready'?Math.min(2,Math.floor(r.p.x/36)):r.goal.h)+18,dist=Math.max(42,12+(all?58:20)/(Math.tan(cam.fov*Math.PI/360)*cam.aspect));to=v(x,0,18);eye=v(x,dist*.79,18+dist*.62)}
  cam.position.copy(eye);cam.lookAt(to);this.r.render(this.s,cam)
 }
}
