'use strict';
class DCScene {
 constructor(canvas,lab){
  const T=THREE;this.t=T;this.lab=lab;this.cv=canvas;this.r=new T.WebGLRenderer({canvas,antialias:true,alpha:false});this.r.setPixelRatio(Math.min(devicePixelRatio,1.55));
  this.s=new T.Scene();this.s.background=new T.Color(0x233841);this.s.fog=new T.FogExp2(0x233841,.034);
  this.camera=new T.PerspectiveCamera(52,1,.04,75);this.mat=new Map();this.s.add(new T.HemisphereLight(0xe5f7ff,0x80949c,2.1));
  let sun=new T.DirectionalLight(0xfff3df,2.8);sun.position.set(-7,12,6);this.s.add(sun);
  this.floor();this.robot();this.mode='chase';this.cart=this.group(this.s);this.box(this.cart,.8,.12,.64,0,.19,0,0xeba65b);this.box(this.cart,.62,.56,.53,0,.52,0,0x869ca0);this.box(this.cart,.65,.06,.56,0,.82,0,0xe79a4d);
  for(const x of [-.29,.29])for(const z of [-.22,.22])this.tube(this.cart,.09,.07,x,.09,z,0x152028,'x');this.cart.visible=false;
 }
 group(p,x=0,y=0,z=0){let g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g}
 material(c){if(!this.mat.has(c))this.mat.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.56,metalness:.22}));return this.mat.get(c)}
 mesh(p,geo,x,y,z,c){const o=new THREE.Mesh(geo,this.material(c));o.position.set(x,y,z);p.add(o);if(this.tag)o.userData.part=this.tag;return o}
 box(p,w,h,d,x,y,z,c){return this.mesh(p,new THREE.BoxGeometry(w,h,d),x,y,z,c)}
 tube(p,r,len,x,y,z,c,axis='y'){const o=this.mesh(p,new THREE.CylinderGeometry(r,r,len,20),x,y,z,c);if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;return o}
 label(text,w,h,p,x,y,z){let cv=document.createElement('canvas');cv.width=512;cv.height=96;let c=cv.getContext('2d');c.fillStyle='#18383e';c.fillRect(0,0,512,96);c.fillStyle='#a5efdb';c.font='bold 48px monospace';c.textAlign='center';c.fillText(text,256,64);let tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;let o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));o.position.set(x,y,z);p.add(o);if(this.tag)o.userData.part=this.tag;return o}
 floor(){
  if(this.hall){this.s.remove(this.hall);this.hall.traverse(o=>{o.geometry?.dispose();if(o.material?.map){o.material.map.dispose();o.material.dispose()}})}
  const s=this.hall=this.group(this.s);this.layout=this.lab.scenario;this.box(s,23,.14,22,0,-.08,-1,0x596d75);let grid=new THREE.GridHelper(22,44,0x526c74,0x607781);grid.position.y=.004;s.add(grid);
  this.box(s,23,3.5,.15,0,1.75,-9,0x475f68);this.box(s,23,.13,.08,0,2.7,-8.88,0xaabab8);
  for(let a=-10;a<=10;a+=2){this.box(s,.045,3.5,.05,a,1.75,-8.89,0x68828b);this.box(s,1.35,.06,.1,a,3.08,-8.78,0xd5e6d9)}
  for(let x=-10;x<=10;x+=2.5){for(let z=-7;z<7;z+=2.8)this.box(s,.048,.016,.54,x,.014,z,0xb9be99)}
  for(const room of this.lab.rooms){
   for(let dx of [-.78,.78])this.box(s,.034,.012,10,room.x+dx,.012,-2,0x70bcaf);
   this.box(s,3.9,.10,.12,room.x,2.85,1.45,0x6c8a90);this.box(s,.10,2.83,.12,room.x-1.86,1.415,1.45,0x768b90);
   this.label('AISLE  /  '+room.abbr,1.54,.31,s,room.x,2.84,1.56);
   for(let j=0;j<Math.ceil(room.count/8);j++){let z=.15-1.34*j;this.box(s,.84,2.05,1.1,room.x+1.68,1.025,z,0x22313a);this.box(s,.87,.07,1.14,room.x+1.68,2.07,z,0x52606a)}
   for(let a of DC.slots(room)){
    let f=DC.fixture(a);this.box(s,.05,.146,.97,a.x-.025,a.y,a.z,0x44545d);
    for(let k=0;k<4;k++)this.box(s,.012,.018,.13,a.x-.055,a.y,a.z-.32+k*.17,0x1d3037);
    this.box(s,.018,.054,.044,a.x-.062,a.y,a.z,f.led==='red'?0xff473a:0x46f7a3);
    // Printed panel ID, two rack ears, status lens; all graphics procedurally drawn.
    const idPlate=this.label(a.model||a.id,.25,.054,s,a.x-.065,a.y,a.z+.29);idPlate.rotation.y=-Math.PI/2;
    for(let off of [-.445,.445])this.box(s,.068,.09,.032,a.x-.044,a.y,a.z+off,0x96a6ad);
    if(f.covered)this.box(s,.055,.152,1.01,a.x-.10,a.y,a.z,0x849096);
   }
  }
 }
 robot(){
  let r=this.base=this.group(this.s), ivory=0xe6ebe5,dark=0x22343d,blue=0x4899ad,orange=0xf8a15b;
  let shadow=new THREE.Mesh(new THREE.CircleGeometry(.65,36),new THREE.MeshBasicMaterial({color:0x173038,transparent:true,opacity:.36,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.023;r.add(shadow);
  this.tag='drive';this.wheels=[];for(const x of [-.345,.345]){
   let g=this.group(r,x,.16,0);this.tube(g,.16,.085,0,0,0,dark,'x');this.tube(g,.081,.095,0,0,0,0x8fa4aa,'x');this.box(g,.10,.023,.13,0,0,0,0xc8d8d6);g.name='wheel'+this.wheels.length;g.userData.part='drive';this.wheels.push(g)}
  for(let z of [-.28,.28])this.tube(r,.071,.085,0,.09,z,dark,'x');
  this.box(r,.71,.24,.80,0,.29,0,ivory);this.tag='safety';this.box(r,.72,.045,.82,0,.19,0,dark);this.tag='drive';this.box(r,.61,.075,.69,0,.445,0,blue);
  this.tag='compute';this.box(r,.67,.41,.74,0,.693,0,ivory);
  for(let j=0;j<7;j++)this.box(r,.008,.015,.31,.34,.57+.031*j,.11,dark);
  this.tag='optics';this.box(r,.31,.12,.018,0,.76,-.379,dark);this.tube(r,.035,.02,.065,.76,-.391,0x52849c,'z');
  for(let x of [-1,1]){
   this.tag='safety';this.tube(r,.052,.045,x*.349,.78,0,orange,'x');this.tube(r,.036,.05,x*.367,.78,0,0xc83b35,'x');
   this.tag='scan';this.tube(r,.065,.06,x*.26,.445,-x*.27,dark)}
  this.tag='compute';this.box(r,.59,.285,.014,0,.69,.378,0xc5d3d4);
  for(let i=0;i<8;i++)this.box(r,.19,.012,.016,-.14,.61+i*.022,.391,0x50666e);
  let plate=this.label('DC  /  01',.22,.062,r,.135,.72,.393);
  for(let i=0;i<6;i++)this.box(r,.009,.014,.28,-.34,.57+i*.033,.06,0x58717a);
  this.box(r,.6,.025,.018,0,.45,.355,0x6dd1d8);
  this.box(r,.61,.042,.03,0,.25,.407,0x72878b);
  for(let x of [-.27,.27]){this.box(r,.052,.033,.016,x,.285,.412,0xf39b74);this.box(r,.070,.045,.016,x,.31,-.408,0xe1edc6)}
  let screen=this.box(r,.26,.035,.186,0,.93,-.20,dark);screen.rotation.x=-.42;
  let glass=this.box(r,.22,.012,.14,0,.951,-.205,0x54919a);glass.rotation.x=-.42;
  this.tube(r,.13,.10,0,.95,.0,0xc6d5d4);
  this.tag='arm';let j=this.j=[];j[0]=this.group(r,0,DC.shoulder,0);j[1]=this.group(j[0]);j[2]=this.group(j[1],DC.L1);j[3]=this.group(j[2],DC.L2);j[4]=this.group(j[3]);j[5]=this.group(j[4]);j.forEach((o,i)=>{o.name='J'+i});j[0].userData.part='arm';
  for(let [i,len] of [[1,DC.L1],[2,DC.L2]]){this.tube(j[i],.071,len,len/2,0,0,ivory,'x');this.tube(j[i],.090,.16,0,0,0,ivory,'z');this.tube(j[i],.063,.166,0,0,0,orange,'z')}
  for(let [i,len] of [[1,DC.L1],[2,DC.L2]]){
   this.tube(j[i],.077,.032,len*.73,0,0,0xb5c6c9,'x');
   const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(.04,.055,-.065),new THREE.Vector3(.12,.084,-.08),new THREE.Vector3(len*.66,.085,-.065),new THREE.Vector3(len-.03,.042,-.065)]);
   this.mesh(j[i],new THREE.TubeGeometry(curve,12,.009,6,false),0,0,0,0x3d515a);
  }
  this.tag='wrist';this.box(j[5],.135,.12,.12,.035,0,0,ivory);this.box(j[5],.015,.09,.10,.108,0,0,dark);for(let z of [-.025,.025])this.tube(j[5],.019,.014,.119,0,z,0x326171,'x');this.tag=null;
 }
 draw(){
  const l=this.lab,mode=this.mode==='auto'?(['aim','sample','stow'].includes(l.phase)?'wrist':'chase'):this.mode;
  const w=this.cv.clientWidth,h=this.cv.clientHeight;if(!w||!h)return;
  if(w!==this.w||h!==this.h){this.r.setSize(w,h,false);this.w=w;this.h=h;this.camera.aspect=w/h;this.camera.updateProjectionMatrix()}
  if(this.layout!==l.scenario)this.floor();
  if(this.inspect){this.inspect.draw(w,h);return 'explorer'}
  this.base.position.set(l.p.x,0,l.p.z);this.base.rotation.y=l.p.yaw;this.wheels.forEach(o=>o.rotation.x=-l.travel/.16);
  let q=l.q;this.j[0].rotation.y=q[0];this.j[1].rotation.z=q[1];this.j[2].rotation.z=q[2];this.j[3].rotation.z=q[3];this.j[4].rotation.y=q[4];this.j[5].rotation.x=q[5];
  this.cart.visible=!!l.cart;if(l.cart)this.cart.position.set(l.cart.x,0,l.cart.z);
  const cam=this.camera,eye=new THREE.Vector3(),to=new THREE.Vector3(),b=this.base;
  if(mode==='wrist'){const n=this.j[5];eye.copy(n.localToWorld(new THREE.Vector3(.132,0,0)));to.copy(n.localToWorld(new THREE.Vector3(1.2,0,0)))}
  else if(mode==='lens'){eye.copy(b.localToWorld(new THREE.Vector3(0,.76,-.415)));to.copy(b.localToWorld(new THREE.Vector3(0,.85,-3)))}
  else if(mode==='top'){eye.set(0,15,4);to.set(0,0,-1.4)}
  else{eye.copy(b.localToWorld(new THREE.Vector3(-2.25,1.98,2.5)));to.copy(b.localToWorld(new THREE.Vector3(.18,.81,-.36)))}
  cam.position.copy(eye);cam.up.set(0,1,0);cam.lookAt(to);this.r.render(this.s,cam);return mode;
 }
}
