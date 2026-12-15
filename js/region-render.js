'use strict';
class YardView {
constructor(canvas){
const T=THREE; this.T=T;this.r=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true});this.r.setPixelRatio(Math.min(devicePixelRatio,1.5));this.scene=new T.Scene();this.normalSky=0xbacfd1;this.scene.background=new T.Color(this.normalSky);this.scene.fog=new T.FogExp2(0xb1c7c9,.006);this.scene.add(new T.HemisphereLight(0xfff5df,0x73808a,2.0));this.sun=new T.DirectionalLight(0xffe4bd,2.45);this.sun.position.set(-30,48,27);this.scene.add(this.sun);
this.cam=new T.PerspectiveCamera(48,1,.08,360);this.lens=new T.PerspectiveCamera(59,1.6,.08,72);this.state='chase';this.az=-2.55;this.el=.42;this.radius=5.3;this.mat=new Map();this.geo={box:new T.BoxGeometry(1,1,1),tube:new T.CylinderGeometry(.5,.5,1,20),ball:new T.SphereGeometry(.5,12,9),cone:new T.ConeGeometry(.5,1,10)};this.pool=new Map();this.static=true;
this.paintWorld();this.bake();this.static=false;this.bot=this.buildBot();this.cars=[0,1,2].map(i=>this.cart(i));this.gate=new T.Group();this.scene.add(this.gate);
for(let z of [-24.52,-23.76,-23,-22.24,-21.48]){this.box(this.gate,15,z,.43,.76,.62,.86,0xaf7744);this.box(this.gate,15,z,.53,.79,.66,.14,0xe3dbb9);this.box(this.gate,15,z,.07,.86,.75,.14,0x323f43)}
this.makeSensor();this.orbitEvents(canvas);
}
matl(c){if(!this.mat.has(c))this.mat.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.78,metalness:.13}));return this.mat.get(c)}
part(group,kind,x,y,h,w,l,d,col,rot=0,tilt=0){let geom=this.geo[kind],m=this.matl(col),o=new THREE.Object3D();o.position.set(x,h,-y);o.rotation.order='YXZ';o.rotation.y=rot;o.rotation.x=tilt;o.scale.set(w,d,l);o.updateMatrix();
if(this.static&&!group){let key=kind+':'+col;if(!this.pool.has(key))this.pool.set(key,{geom,m,ms:[]});this.pool.get(key).ms.push(o.matrix);return}
let z=new THREE.Mesh(geom,m);z.position.copy(o.position);z.rotation.copy(o.rotation);z.scale.copy(o.scale);(group||this.scene).add(z);return z}
box(g,x,y,h,w,l,d,c,rot=0){return this.part(g,'box',x,y,h,w,l,d,c,rot)}
tube(g,x,y,h,w,l,d,c,rot=0,tilt=0){return this.part(g,'tube',x,y,h,w,l,d,c,rot,tilt)}
bake(){for(let {geom,m,ms} of this.pool.values()){let o=new THREE.InstancedMesh(geom,m,ms.length);ms.forEach((m,i)=>o.setMatrixAt(i,m));o.computeBoundingSphere();this.scene.add(o)}this.pool.clear()}
label(text,w,h,fg='#faf3d5',bg='#24383b'){let c=document.createElement('canvas');c.width=512;c.height=128;let x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,512,128);x.fillStyle=fg;x.font='bold 74px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(text,256,67,490);let tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;let o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));return o}
floorText(s,x,y,w,rot=0){let z=this.label(s,w,w/4,'#d6d0b9','#475055');z.position.set(x,.058,-y);z.rotation.order='YXZ';z.rotation.x=-Math.PI/2;z.rotation.y=rot;this.scene.add(z)}
paintWorld(){const T=THREE,b=this.box.bind(this,null),tube=this.tube.bind(this,null),{P,edges}=Yard;
b(0,0,-.17,420,300,.3,0x949781);
for(let e of edges){let a=P[e[0]],z=P[e[1]],ang=Math.atan2(z[1]-a[1],z[0]-a[0]),d=Yard.dist(a,z);b((a[0]+z[0])/2,(a[1]+z[1])/2,.012,d+.65,6.9,.05,0x414b50,ang);
for(let k=1;k<d-1;k+=1){let x=a[0]+k*Math.cos(ang),y=a[1]+k*Math.sin(ang);for(let sign of [-1,1]){if(k>3&&k<d-3)b(x-sign*3.09*Math.sin(ang),y+sign*3.09*Math.cos(ang),.044,1.015,.072,.012,0xc1b891,ang)}
if(k%4===1&&k>3&&k<d-3)b(x,y,.048,1.6,.105,.012,0xb6b4a0,ang);
for(let side of [-1,1]){let p=x-side*1.95*Math.sin(ang),q=y+side*1.95*Math.cos(ang);b(p,q,.045,.18,.18,.012,0x5abcb0)}}}
// Painted turning connectors for any permitted turn, not intended traffic futures.
for(let [id,mid] of Object.entries(P)){let nb=edges.filter(e=>e.includes(id)).map(e=>P[e.replace(id,'')]);for(let a of nb)for(let c of nb){if(a===c)continue;let u=[mid[0]-a[0],mid[1]-a[1]],v=[c[0]-mid[0],c[1]-mid[1]];let la=Math.hypot(...u),lb=Math.hypot(...v);u=u.map(x=>x/la);v=v.map(x=>x/lb);if(u[0]*v[1]-u[1]*v[0]<.5)continue;
let pp=[mid[0]-2.7*u[0],mid[1]-2.7*u[1]],ep=[mid[0]+2.7*v[0],mid[1]+2.7*v[1]],last=null;for(let j=0;j<=40;j++){let t=j/40,h=1-t,dx=h*u[0]+t*v[0],dy=h*u[1]+t*v[1],len=Math.hypot(dx,dy),p=[h*h*pp[0]+2*h*t*mid[0]+t*t*ep[0]+1.95*dy/len,h*h*pp[1]+2*h*t*mid[1]+t*t*ep[1]-1.95*dx/len];if(!last||Yard.dist(p,last)>=.93){b(p[0],p[1],.051,.18,.18,.012,0x5abcb0);last=p}}}}
for(let [id,[x,y]] of Object.entries(P)){tube(x,y,.006,6.9,6.9,.06,0x414b50);if(['A','D','G','I','F'].includes(id)){this.floorText(id+'  /  '+({A:'DEPOT',D:'DOCK 2',G:'NORTH',I:'GATE 4',F:'EAST'}[id]),x+.5,y+1.1,3.1);
b(x,y+4.5,1.35,.11,.11,2.7,0x434e50);let sign=this.label('SECTOR '+id,2.2,.58);sign.position.set(x,2.4,-y-4.5);this.scene.add(sign)}}
const shed=(x,y,w,l,h,num)=>{b(x,y,.15,w+1,l+1,.32,0xa9aa9c);b(x,y,h/2,w,l,h,0x788585);b(x,y,h+.16,w+.65,l+.6,.32,0x485b5e);
for(let i=-w/2+.6;i<w/2;i+=1)b(x+i,y-l/2-.03,h/2,.075,.07,h-.12,0xa1aaa4);
for(let i=-w/2+2.3;i<w/2-1;i+=5.2){b(x+i,y-l/2-.085,1.6,3.65,.09,3.2,0x424f54);for(let j=.3;j<3.1;j+=.42)b(x+i,y-l/2-.16,j,3.46,.07,.035,0x818d8c);b(x+i,y-l/2-.16,3.65,3.58,.10,.27,0xadc5c3)}
for(let j=-l/2+.55;j<l/2;j+=1.35)for(let side of [-1,1])b(x+side*(w/2+.04),y+j,h/2,.10,.075,h-.25,0x84938e);for(let i=-w/2+1.1;i<w/2-1;i+=2.8){b(x+i,y+l/2+.06,h*.69,2.42,.1,.76,0x465d61);b(x+i,y+l/2+.13,h*.69,.065,.04,.78,0xa1ada5)}for(let side of [-1,1])b(x+side*(w/2+.11),y,h*.73,.07,l-.9,.61,0x4f686a);
let sign=this.label('HANGAR  '+num,5.4,1.28);sign.position.set(x,h-.8,-(y-l/2-.13));this.scene.add(sign);for(let i=0;i<3;i++)b(x-w*.3+i*w*.25,y,h+.49,1.6,1.2,.6,0x6d7777)};
shed(-12,10,15,9,5,'04');shed(14,10,17,10,5.6,'06');shed(-12,-13,12,7,4.9,'02');shed(20,-39,26,11,6.7,'01');shed(-36,42,18,10,5.4,'08');
for(let i=0;i<8;i++)b(94.5,10.1+i*.82,.066,2.05,.34,.02,0xe3decb);
b(96,17.7,1.18,.10,.10,2.3,0x5d7372);let walk=this.label('SOLAR / XING',1.8,.5);walk.position.set(96,2.1,-17.7);walk.rotation.y=-Math.PI/2;this.scene.add(walk);
// Regional landmarks share the dispatch chart's footprints.
for(let [i,[x,y,w,l]] of Atlas.buildings.slice(5).entries())shed(x,y,w,l,4.8+i%3,'R'+(i+1));
for(let x of [84,90,96,102])for(let y of [19,24,29,33]){b(x,y,.82,.22,.24,1.56,0x626e69);let panel=this.part(null,'box',x,y,1.61,4.0,2.6,.11,0x31566a,0,.20);b(x,y,1.63,4.07,.07,.15,0xb4bbb0)}
for(let x of [122,130,139])for(let y of [52,57]){tube(x,y,1.95,4.3,4.3,3.9,0xa7bdb7);tube(x,y,3.95,4.38,4.38,.14,0x526e76)}
for(let x of [-60,-54,-45,-35,-25,-15,-5,5,15,25])for(let y of [48,54]){if(Atlas.closest([x,y]).d<5||Atlas.buildings.some(([bx,by,w,h])=>Math.abs(x-bx)<w/2+2&&Math.abs(y-by)<h/2+2))continue;tube(x,y,.95,.24,.24,1.9,0x655c49);this.part(null,'ball',x,y,2.8,2.9,3.2,3.4,0x627b64)}
for(let [_,id,ar,en] of Atlas.sites.slice(1)){let [x,y]=P[id];this.floorText(en.toUpperCase(),x-1,y,3.4);let positions=[[x+4.2,y+4.6],[x-4.2,y-4.6],[x+4.2,y-4.6]].sort((a,b)=>Atlas.closest(b).d-Atlas.closest(a).d),[sx,sy]=positions[0];b(sx,sy,1.25,.14,.14,2.5,0x456069);let tag=this.label(en.toUpperCase(),3.1,.65);tag.position.set(sx,2.18,-sy);this.scene.add(tag)}
for(let [x,y,w] of [[-41,-33,1],[-33,-32,1],[8,-12,2],[15,-11,1],[21,-9,2],[58,0,2],[-33,3,1],[10,36,2]])for(let j=0;j<w;j++){let col=j?0x929b87:0x956f60;b(x,y,1.22+j*2.42,5.7,2.4,2.4,col);for(let k=-2.6;k<2.8;k+=.33)b(x+k,y-1.23,1.22+j*2.42,.07,.07,2.22,0x667778)}
for(let [x,y] of [[-34,-17],[-4,-29],[28,-30],[39,-4],[39,18],[5,31],[-32,30],[-48,0],[6,4]]){tube(x,y,.22,.75,.75,.44,0x88938b);tube(x,y,3.2,.15,.15,6.2,0x45565a);b(x+.62,y,6.16,1.4,.12,.12,0x45565a);b(x+1.25,y,6.12,.72,.38,.18,0xe5d6a4)}
for(let i=0;i<19;i++){b(-54+i*6,-44,1.1,.12,.12,2.2,0x4c6161);b(-51+i*6,-44,1.4,6,.09,.1,0x768b85);b(-51+i*6,-44,.58,6,.09,.1,0x768b85)}
// Continuous triangulated foothills behind the yard, not isolated cones.
for(let k=0;k<2;k++){let vs=[],cols=[],N=112;let at=(i,z)=>{let a=2*Math.PI*(i%N)/N,r=185+32*k+z*10+3*Math.sin(6*a+k);let ridge=11+6*Math.sin(a*4+.4)+4*Math.sin(a*9+k)+2*Math.sin(a*17+.8);let h=[-1,ridge*.46,ridge+5*k,ridge*.65][z];return [Math.cos(a)*r,h,Math.sin(a)*r]};for(let i=0;i<N;i++)for(let z=0;z<3;z++){let A=at(i,z),B=at(i+1,z),C=at(i+1,z+1),D=at(i,z+1);for(let v of [A,B,C,A,C,D]){vs.push(...v);let tint=new T.Color(k?0x9faeac:0x8b9f95).multiplyScalar(.90+.08*Math.sin(i*.71+z));cols.push(tint.r,tint.g,tint.b)}}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals();this.scene.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})))}
// Orchard and service tanks beyond the paved zone.
for(let i=0;i<32;i++){let a=i*1.97,x=60*Math.cos(a),y=41*Math.sin(a);if(Atlas.closest([x,y]).d<5)continue;tube(x,y,1.4,.34,.34,2.8,0x655849);this.part(null,'ball',x,y,3.9,2.8,2.7,3.4,i%2?0x627d66:0x728871);for(let j=0;j<3;j++){let a=i*1.2+j*2.09;this.part(null,'ball',x+Math.cos(a)*.87,y+Math.sin(a)*.87,3.1+.35*Math.sin(i+j),2.05,1.93,2.56,j===1?0x73866b:0x637b64)}}
for(let i=0;i<3;i++){tube(43+i*4,38,3,3.2,3.2,6,0xbac4bc);tube(43+i*4,38,5.8,3.4,3.4,.16,0x647b7d)}
}
shadow(group,x,y,w,l){let c=document.createElement('canvas');c.width=c.height=64;let a=c.getContext('2d'),q=a.createRadialGradient(32,32,5,32,32,32);q.addColorStop(0,'rgba(0,0,0,.55)');q.addColorStop(1,'rgba(0,0,0,0)');a.fillStyle=q;a.fillRect(0,0,64,64);let o=new THREE.Mesh(new THREE.PlaneGeometry(w,l),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));o.position.set(x,.063,-y);o.rotation.x=-Math.PI/2;group.add(o);o.userData.shadow=true}
buildBot(){let g=new THREE.Group();this.scene.add(g);let b=this.box.bind(this,g),t=this.tube.bind(this,g),steel=0x354349,light=0xd4dcd6,paint=0xd77b38;this.shadow(g,0,0,2.4,1.7);
b(0,0,.39,1.56,.9,.37,steel);b(-.03,0,.65,1.49,.91,.26,paint);b(-.12,0,.81,1.19,.84,.10,light);b(-.27,0,.9,.68,.66,.12,0x5b6b6b);
this.wheels=[];for(let x of [-.49,.49])for(let side of [-1,1]){let ax=new THREE.Group();g.add(ax);ax.position.set(x,.34,-side*.485);let wh=this.tube(ax,0,0,0,.61,.61,.205,0x1d282d,0,Math.PI/2);this.tube(ax,0,side*.112,0,.36,.36,.035,0x828e89,0,Math.PI/2);this.tube(ax,0,side*.138,0,.17,.17,.035,steel,0,Math.PI/2);
for(let i=0;i<14;i++){let a=i*Math.PI/7,o=this.box(ax,.29*Math.cos(a),0,.29*Math.sin(a),.086,.217,.055,0x313c3e);o.rotation.z=a-Math.PI/2}for(let j=0;j<6;j++){let a=j*Math.PI/3;this.tube(ax,.123*Math.cos(a),side*.138,.123*Math.sin(a),.036,.036,.013,0xc8ccc1,0,Math.PI/2)}this.wheels.push(ax)}
for(let s of [-1,1]){b(0,s*.52,.67,1.62,.11,.12,steel);b(.79,s*.32,.60,.06,.22,.095,0xffecc6);b(-.78,s*.33,.58,.065,.16,.09,0xc15743);b(0,s*.46,.68,.59,.025,.12,light);let label=this.label('MR  /  07',.49,.12);label.position.set(-.06,.69,-s*.481);label.rotation.y=s>0?Math.PI:0;g.add(label)}
for(let x of [-.82,.82])b(x,0,.37,.12,1.08,.12,0x252f32);
for(let i=0;i<7;i++)b(-.49+i*.065,0,.973,.027,.43,.016,steel);
b(.33,0,1.01,.17,.18,.43,steel);b(.42,0,1.30,.31,.55,.18,light);b(.585,0,1.30,.027,.51,.138,0x1c2b31);
for(let s of [-1,1]){let q=this.part(g,'ball',.61,s*.156,1.30,.054,.107,.107,0x468799);q.material.metalness=.48}
t(-.23,0,1.14,.20,.20,.31,light);t(-.23,0,1.36,.38,.38,.22,steel);t(-.23,0,1.39,.386,.386,.055,0x69bdb1);t(-.23,0,1.50,.34,.34,.055,light);t(-.55,-.22,1.10,.032,.032,.46,steel);return g}
cart(i){let g=new THREE.Group();this.scene.add(g);let b=this.box.bind(this,g),t=this.tube.bind(this,g),c=[0xca2974,0x234cd6,0xb52a56][i];this.shadow(g,0,0,2,1.3);b(0,0,.30,1.32,.78,.23,0x34444a);b(0,0,.73,1.16,.76,.72,c);b(0,0,1.10,1.19,.79,.056,0x9aa7a8);for(let x of [-.43,.43])for(let s of [-1,1])t(x,s*.37,.23,.35,.35,.14,0x232c30,0,Math.PI/2);return g}
sync(n,cars,closed){this.bot.position.set(n.x,0,-n.y);this.bot.rotation.y=n.yaw;for(let w of this.wheels)w.rotation.z=-n.distance/.30;cars.forEach((p,i)=>{this.cars[i].position.set(p.x,0,-p.y);this.cars[i].rotation.y=p.yaw});this.gate.visible=closed;
let f=new THREE.Vector3(Math.cos(n.yaw),0,-Math.sin(n.yaw)),side=new THREE.Vector3(Math.sin(n.yaw),0,Math.cos(n.yaw));this.lens.position.copy(this.bot.position).addScaledVector(f,.627).addScaledVector(side,-.156);this.lens.position.y=1.30;this.lens.lookAt(this.lens.position.clone().addScaledVector(f,10).add(new THREE.Vector3(0,-.85,0)));this.lens.updateMatrixWorld(true)}
orbitEvents(c){let last=null;c.addEventListener('pointerdown',e=>{if(this.state!=='orbit')return;last=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)});c.addEventListener('pointermove',e=>{if(!last)return;this.az-=(e.clientX-last[0])*.009;this.el=Math.max(.09,Math.min(1.48,this.el+(e.clientY-last[1])*.009));last=[e.clientX,e.clientY]});c.addEventListener('pointerup',()=>last=null);c.addEventListener('pointercancel',()=>last=null);c.addEventListener('wheel',e=>{if(this.state==='orbit'){e.preventDefault();this.radius=Math.max(2,Math.min(16,this.radius+e.deltaY*.008))}},{passive:false})}
draw(n){let c=this.r.domElement,w=c.clientWidth,h=c.clientHeight;if(w<=0||h<=0)return;if(this.prevW!==w||this.prevH!==h){this.r.setSize(w,h,false);this.prevW=w;this.prevH=h}
let a={chase:2.64,rear:Math.PI,left:Math.PI/2,right:-Math.PI/2,front:0,orbit:this.az,top:Math.PI}[this.state]??2.6,cam=this.cam;cam.aspect=w/h;cam.fov=this.state==='lens'?59:46;cam.updateProjectionMatrix();
if(this.state==='lens'){cam.position.copy(this.lens.position);cam.quaternion.copy(this.lens.quaternion)}else{let top=this.state==='top',r=this.state==='orbit'?this.radius:top?.06:this.state==='chase'?5.4:4.7,el=this.state==='orbit'?this.el:.35;
cam.position.set(n.x+r*Math.cos(a+n.yaw)*Math.cos(el),top?22:.62+r*Math.sin(el),-n.y-r*Math.sin(a+n.yaw)*Math.cos(el));cam.lookAt(n.x+(this.state==='chase'?1.2*Math.cos(n.yaw):0),top?0:.65,-n.y-(this.state==='chase'?1.2*Math.sin(n.yaw):0))}
this.r.setRenderTarget(null);
if(this.state==='lens'){let W=Math.min(w,h*this.lens.aspect),H=W/this.lens.aspect;this.r.setViewport(0,0,w,h);this.r.setClearColor(0x122128);this.r.clear();this.r.setViewport((w-W)/2,(h-H)/2,W,H);this.r.setScissor((w-W)/2,(h-H)/2,W,H);this.r.setScissorTest(true);this.bot.visible=false;this.r.render(this.scene,this.lens);this.bot.visible=true;this.r.setScissorTest(false);this.r.setViewport(0,0,w,h)}else this.r.render(this.scene,cam)}
makeSensor(){let T=THREE;this.W=192;this.H=120;this.rt=new T.WebGLRenderTarget(this.W,this.H,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});this.rt.texture.colorSpace=T.SRGBColorSpace;this.depthRT=new T.WebGLRenderTarget(this.W,this.H,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});this.dep=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});this.rgb=new Uint8Array(this.W*this.H*4);this.zbuf=new Uint8Array(this.rgb.length)}
sense(rgbOn=true,depthOn=true){let r=this.r,s=this.scene,cam=this.lens;this.bot.visible=false;if(rgbOn){r.setRenderTarget(this.rt);r.render(s,cam);r.readRenderTargetPixels(this.rt,0,0,this.W,this.H,this.rgb)}
let bg=s.background;if(depthOn){s.background=new THREE.Color(0xffffff);s.overrideMaterial=this.dep;r.setRenderTarget(this.depthRT);r.render(s,cam);r.readRenderTargetPixels(this.depthRT,0,0,this.W,this.H,this.zbuf)}this.rt.texture.colorSpace=THREE.SRGBColorSpace;s.overrideMaterial=null;s.background=bg;this.bot.visible=true;r.setRenderTarget(null);
return {rgb:this.rgb,depth:this.zbuf,W:this.W,H:this.H,cam}}
}






