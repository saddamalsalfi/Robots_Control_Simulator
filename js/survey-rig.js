'use strict';
class SurveyRig{
 constructor(sc,k){const T=THREE,sea=k==='sea';this.root=new T.Group();sc.add(this.root);this.spin=[];
 const mats=new Map(),mat=c=>{if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.48,metalness:.28}));return mats.get(c)};
 const obj=(g,c,x,y,z,p=this.root)=>{let m=new T.Mesh(g,mat(c));p.add(m);m.position.set(x,y,z);return m};
 const box=(c,x,y,z,a,b,d,p)=>obj(new T.BoxGeometry(a,b,d),c,x,y,z,p),ball=(c,x,y,z,a,b,d)=>{let m=obj(new T.SphereGeometry(1,24,16),c,x,y,z);m.scale.set(a,b,d);return m};
 const rod=(a,b,r,c)=>{let from=new T.Vector3(...a),to=new T.Vector3(...b),delta=to.clone().sub(from),mid=from.clone().lerp(to,.5);let m=obj(new T.CylinderGeometry(r,r,delta.length(),10),c,mid.x,mid.y,mid.z);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return m};
 const dark=0x183240,amber=0xffb449,silver=0xc9d5d1,teal=0x32c6ac;
 if(!sea){ball(amber,0,0,0,.57,.22,.36);box(dark,0,-.12,0,.74,.17,.54);for(let x of [-.72,.72])for(let z of [-.61,.61]){
 rod([0,0,0],[x,.06,z],.057,dark);obj(new T.CylinderGeometry(.12,.105,.19,16),teal,x,.12,z);let hub=new T.Group();this.root.add(hub);hub.position.set(x,.23,z);box(dark,0,0,0,.84,.025,.08,hub);this.spin.push(hub)}
 for(let z of [-.32,.32]){for(let x of [-.36,.34])rod([x,-.1,z*.8],[x,-.4,z],.034,silver);rod([-.49,-.41,z],[.47,-.41,z],.037,dark)}
 ball(dark,.37,-.24,0,.17,.18,.17);ball(0x78cede,.52,-.25,0,.042,.077,.072);rod([-.3,.12,0],[-.33,.46,0],.024,silver)}
 else{ball(amber,0,.08,0,.97,.34,.42);box(dark,.12,-.28,0,1.35,.25,.55);
 for(let z of [-.54,.54]){for(let x of [-.69,.69])rod([x,-.44,z],[x,.34,z],.049,silver);for(let y of [-.44,.34])rod([-.78,y,z],[.79,y,z],.056,silver);
 let ring=obj(new T.TorusGeometry(.23,.067,10,24),dark,-.59,-.03,z);ring.rotation.y=Math.PI/2;let hub=new T.Group();hub.position.copy(ring.position);this.root.add(hub);box(teal,0,0,0,.05,.44,.07,hub);this.spin.push(hub);ball(0xffefb1,.76,.12,z,.105,.087,.1)}
 ball(0x163d4e,.88,.02,0,.16,.18,.21);rod([-.3,.30,0],[-.33,.55,0],.057,teal)}
 this.sea=sea;this.camera=new T.PerspectiveCamera(52,16/9,.12,14000);this.root.visible=false}
 observe(m,view,mode,output){const key=m.t+':'+mode;if(this.last===key)return;this.last=key;const T=THREE,r=this.root,cam=this.camera;r.position.set(m.p[0],m.y,-m.p[1]);r.rotation.y=m.yaw;r.visible=true;this.spin.forEach((o,i)=>{o.rotation[this.sea?'x':'y']=m.t*(12+i%2*2)*(i%2?-1:1)});
 const pose={chase:[-3.25,1.35,1.65],side:[-.7,.62,3.75],front:[3.4,.80,1.35],top:[-.6,5.5,.15]}[mode]||[-3,1.4,1.55];
 cam.position.copy(r.localToWorld(new T.Vector3(...pose)));cam.lookAt(r.position);view.r.render(view.sc,cam);output.getContext('2d').drawImage(view.c,0,0,output.width,output.height);r.visible=false;output.dataset.camera=mode}
}
