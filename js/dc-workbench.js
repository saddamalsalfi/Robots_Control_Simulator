'use strict';
// Independent service scene; shared geometry with a cloned robot, never writes simulated joint poses.
const DCparts={
 drive:{n:['مجموعة الدفع','Differential drive'],io:['أمر السرعة ← دوران العجلتين ← انتقال القاعدة','Speed command → wheel rotation → base displacement'],read:l=>l.speed.toFixed(2)+' m/s · '+l.travel.toFixed(1)+' m',off:[0,-.18,0]},
 compute:{n:['الحاسوب وشاشة المشغّل','Controller & operator display'],io:['مهمة معتمدة ← ترتيب الأهداف ← قرار سير أو فحص','Approved plan → ordered targets → drive or inspect'],read:l=>(l.active?.id||'—')+' · T+'+l.t.toFixed(1)+' s',off:[0,.09,0]},
 scan:{n:['ماسحا الليدار القطريان','Diagonal LiDAR pair'],io:['نبضتان ماسحتان ← مسافات العوائق ← إبطاء أو انتظار','Range sweeps → obstacle distance → slow or yield'],read:l=>l.enabled.map((v,i)=>(i?'B: ':'A: ')+(v?'ON':'OFF')).join(' · ')+' · '+l.rays.length+' rays',off:[0,.04,-.22]},
 optics:{n:['عدسة القيادة','Chassis camera'],io:['منظار أمامي ثابت ← صورة الممر في وضع القيادة','Fixed forward viewpoint → operator drive feed'],read:l=>'RGB · '+Math.round(l.p.yaw*180/Math.PI)+'°',off:[0,.10,-.23]},
 arm:{n:['الذراع ومفاصلها الستة','Six-axis inspection arm'],io:['موضع الخادم ← زوايا المفاصل ← محاذاة الرأس','Panel position → joint angles → wrist alignment'],read:l=>l.q.map((v,i)=>'J'+(i+1)+' '+Math.round(v*180/Math.PI)+'°').join(' · '),off:[0,.37,0]},
 wrist:{n:['رأس الفحص','Wrist instrument head'],io:['محاذاة وقرب ← وسم وقراءة بصرية وحرارية ← دليل مؤقت','Alignment and range → tag, LED, thermal sample → timestamped evidence'],read:l=>l.last?l.last.target+' · '+(l.last.temp==null?'—':l.last.temp+' °C'):'—',off:[.19,0,0]},
 safety:{n:['التوقف الطارئ وشريط التلامس','E-stop & contact strip'],io:['إيقاف يدوي أو تلامس ← منع الحركة ← توقف القاعدة والذراع','E-stop or contact input → motion interlock → hold base and arm'],read:l=>(l.estop||l.contact)?'STOP':'READY',off:[0,.02,.20]}
};
class DCWorkbench{
 constructor(view){
  this.view=view;this.key='arm';this.a=-.82;this.b=.25;this.dist=3.6;this.explode=false;this.demo=false;
  this.scene=new THREE.Scene();this.scene.background=new THREE.Color(0x102631);this.scene.add(new THREE.HemisphereLight(0xeaffff,0x748089,2.4));
  let light=new THREE.DirectionalLight(0xffeace,2.3);light.position.set(3,5,4);this.scene.add(light);
  this.clone=view.base.clone(true);this.clone.position.set(0,.22,0);this.scene.add(this.clone);
  this.parts={};this.nodes={};
  this.clone.traverse(o=>{if(o.name)this.nodes[o.name]=o;if(!o.isMesh||!o.userData.part)return;
   (this.parts[o.userData.part]||=[]).push(o);o.material=o.material.clone();o.userData.orig=o.material.color.clone()});
  this.anchor=this.clone.children.map(o=>({o,home:o.position.clone(),key:o.userData.part||o.getObjectByProperty('isMesh',true)?.userData.part}));
  let grid=new THREE.GridHelper(8,40,0x38786e,0x21424a);this.scene.add(grid);this.pick=new THREE.Raycaster();this.cam=new THREE.PerspectiveCamera(39,1,.025,40);
  // Illustrative scan geometry is deliberately separate from logged measurements.
  const vertices=[];for(let head=0;head<2;head++){let sign=head?-1:1;
   for(let i=0;i<=20;i++){let a=head*Math.PI+(i-10)*Math.PI/20,x=sign*.26,z=-sign*.27;vertices.push(x,.445,z,x-.72*Math.sin(a),.445,z-.72*Math.cos(a))}}
  let geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  this.fan=new THREE.LineSegments(geom,new THREE.LineBasicMaterial({color:0x59edae,transparent:true,opacity:.55}));this.clone.add(this.fan);
  this.choose('arm');
 }
 choose(k){if(!DCparts[k])return;this.key=k;for(const [key,items] of Object.entries(this.parts))for(const o of items){const m=o.material;m.color.copy(o.userData.orig);if(m.emissive)m.emissive.setHex(key===k?0x197659:0x000000);if(key!==k)m.color.lerp(new THREE.Color(0x556e75),.45)}}
 hit(x,y){this.pick.setFromCamera(new THREE.Vector2(x,y),this.cam);return this.pick.intersectObject(this.clone,true).find(h=>h.object.userData.part)?.object.userData.part}
 draw(w,h){
  const m=this.view.lab,sec=performance.now()*.001,v=(Math.sin(sec*1.6)+1)/2,q=this.demo?DC.folded.map((a,i)=>a+(DC.joints(1.36)[i]-a)*v):m.q;
  for(let i=0;i<6;i++){const o=this.nodes['J'+i];o.rotation[['y','z','z','z','y','x'][i]]=q[i]}
  for(let i=0;i<2;i++)this.nodes['wheel'+i].rotation.x=this.demo?-sec*1.8:-m.travel/.16;
  for(let a of this.anchor){a.o.position.copy(a.home);const d=DCparts[a.key]?.off;if(this.explode&&d)a.o.position.add(new THREE.Vector3(...d))}
  this.nodes.J5.position.x=this.explode?.18:0;
  this.fan.visible=this.key==='scan';this.fan.position.set(0,this.explode?.04:0,this.explode?-.22:0);
  this.fan.material.opacity=this.demo?.39+.15*Math.cos(sec*3):.55;
  const c=this.cam,b=this.b,d=this.dist;c.aspect=w/h;c.updateProjectionMatrix();const at=new THREE.Vector3(0,1.06,0);c.position.set(Math.sin(this.a)*Math.cos(b)*d,at.y+Math.sin(b)*d,Math.cos(this.a)*Math.cos(b)*d);c.lookAt(at);this.view.r.render(this.scene,c)
 }
}
