'use strict';
class SurveyStream{
 constructor(output){this.out=output;this.w=640;this.h=360;output.width=this.w;output.height=this.h;this.ctx=output.getContext('2d');let c=document.createElement('canvas');
 this.view=new GeoScene(c);this.view.r.setPixelRatio(1);this.view.r.setSize(this.w,this.h,false);
 this.mini=document.createElement('canvas');this.mini.width=192;this.mini.height=108;this.mc=this.mini.getContext('2d',{willReadFrequently:true});this.queue=[];this.tracks=new SurveyVision.Tracks()}
 build(m,net){const T=THREE,sea=m.kind==='sea';this.view.build(net||{site:m.site,edges:[],buildings:[]});let s=this.view.sc;this.view.bot.visible=false;if(sea)s.children.find(o=>o.isMesh).visible=false;
 let palette=sea?['#205866','#31686f']:['#99cfe5','#abc5ae'];s.background.set(palette[0]);s.fog=new T.FogExp2(palette[0],sea?.008:.0008);
 if(!sea){
 let r=m.site.r,ground=new T.Mesh(new T.PlaneGeometry(r*36,r*36),new T.MeshStandardMaterial({color:0xa7ac8f}));ground.rotation.x=-Math.PI/2;ground.position.y=-1;s.add(ground);
 // Scenic horizon outside the mission boundary, not surveyed terrain.
 const horizon=new T.BufferGeometry(),pts=[],idx=[];for(let j=0;j<5;j++)for(let i=0;i<=120;i++){
 let a=i*Math.PI/60,dst=r*1.9+340+j*240,mass=70+115*(.5+.5*Math.cos(3*a))**2+70*(.5+.5*Math.sin(7*a))**3+18*Math.sin(19*a);
 pts.push(dst*Math.cos(a),-3+mass*[0,.45,1,.82,.40][j],dst*Math.sin(a));if(i&&j){let u=j*121+i;idx.push(u-122,u-121,u,u-122,u,u-1)}}
 horizon.setAttribute('position',new T.Float32BufferAttribute(pts,3));horizon.setIndex(idx);horizon.computeVertexNormals();s.add(new T.Mesh(horizon,new T.MeshStandardMaterial({color:0x9f9e94,side:T.DoubleSide})));
 if(net?.buildings.length){let d=new T.Object3D(),bs=net.buildings.filter(b=>b.p.length>2),units=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0xc7c9bf}),bs.length);bs.forEach((b,i)=>{let n=b.p.length,c=b.p.reduce((q,v)=>[q[0]+v[0]/n,q[1]+v[1]/n],[0,0]);d.position.set(c[0],b.h+.35,-c[1]);d.rotation.y=i;d.scale.set(1.2,.7,1.6);d.updateMatrix();units.setMatrixAt(i,d.matrix)});s.add(units)}
 }
 if(sea||!net){let r=m.site.r,n=64,geom=new T.PlaneGeometry(2*r,2*r,n,n);geom.rotateX(-Math.PI/2);let v=geom.attributes.position,col=[],color=new T.Color();
 for(let i=0;i<v.count;i++){let x=v.getX(i),z=v.getZ(i),y=Survey.floor(m.site,m.kind,[x,-z],m.grid);v.setY(i,y);color.set(sea?0x629693:0x81966a);color.multiplyScalar(.85+.12*Math.cos(x/51+z/36)+.10*Math.sin(z/61));col.push(color.r,color.g,color.b)}
 geom.setAttribute('color',new T.Float32BufferAttribute(col,3));geom.computeVertexNormals();s.add(new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true})));
 if(sea){let rocks=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0x496d65}),460),o=new T.Object3D();
 for(let i=0;i<rocks.count;i++){let a=m.path[i%(m.path.length-1)],b=m.path[i%(m.path.length-1)+1],f=(i*.618)%1,x=a[0]+(b[0]-a[0])*f+15*Math.cos(i),z=a[1]+(b[1]-a[1])*f+23*Math.sin(i*1.1);o.position.set(x,Survey.floor(m.site,'sea',[x,z],m.grid),-z);o.scale.set(1+i%4,1+i%2,1+i%3);o.rotation.y=i;o.updateMatrix();rocks.setMatrixAt(i,o.matrix)}s.add(rocks)}}
 for(let o of m.world){let c=o.type?0x15f5e4:0xff36df,g=new T.Group();g.position.set(o.p[0],o.y,-o.p[1]);s.add(g);
 let mat=new T.MeshStandardMaterial({color:sea?0xc5a664:0xe9dfc7}),mark=new T.MeshBasicMaterial({color:c});
 let body=new T.Mesh(o.type?new T.CylinderGeometry(.68*o.r,.8*o.r,o.r*1.65,12):sea?new T.DodecahedronGeometry(o.r,0):new T.SphereGeometry(o.r,24,16),mark);g.add(body);
 let cage=new T.LineSegments(new T.EdgesGeometry(body.geometry,sea?8:24),new T.LineBasicMaterial({color:sea?0x365958:0xefb3b8}));body.add(cage);
 let band=new T.Mesh(new T.CylinderGeometry(o.r*1.01,o.r*1.01,o.r*.095,24),mat);band.position.y=-o.r*.89;g.add(band);
 let stem=new T.Mesh(new T.CylinderGeometry(.12,.12,2.6*o.r,8),mat);stem.position.y=-o.r;g.add(stem);
 if(sea){let base=new T.Mesh(new T.BoxGeometry(o.r*1.4,.42,o.r*1.1),mat),depth=m.y-Survey.floor(m.site,'sea',o.p,m.grid);base.position.y=Survey.floor(m.site,'sea',o.p,m.grid)-o.y+.2;g.add(base);let strut=new T.Mesh(new T.CylinderGeometry(.075,.075,Math.abs(base.position.y),8),mat);strut.position.y=base.position.y/2;g.add(strut)}
 else if(!o.type){let basket=new T.Mesh(new T.BoxGeometry(1.6,1.2,1.45),mat);basket.position.y=-1.45*o.r;g.add(basket)}}
 this.rig=new SurveyRig(s,m.kind);if(m.scenario!=='sweep'){
 s.fog.density*=m.scenario==='weather'?2.8:1.12;
 const n=sea?230:55,geom=sea?new T.ConeGeometry(.19,2.1,5):new T.IcosahedronGeometry(1,1),field=new T.InstancedMesh(geom,new T.MeshStandardMaterial({color:sea?0x477d6e:0xcbd4d5,flatShading:true}),n),d=new T.Object3D();
 for(let i=0;i<n;i++){let j=i%(m.path.length-1),p=m.path[j],b=m.path[j+1],f=i*.618%1,x=p[0]+(b[0]-p[0])*f+Math.sin(i*1.45)*14,z=p[1]+(b[1]-p[1])*f+Math.cos(i*2)*19;d.position.set(x,sea?Survey.floor(m.site,m.kind,[x,z],m.grid)+.7:190+(i%5)*4,-z);d.scale.set(sea?2:40,sea?1.9:9,sea?2:20);d.rotation.z=.12*Math.sin(i);d.updateMatrix();field.setMatrixAt(i,d.matrix)}s.add(field)}
 this.out.dataset.rx='warming';this.out.dataset.contacts='0';this.queue=[];this.last=null;this.seq=0;this.pool=[];this.tracks=new SurveyVision.Tracks();this.cap=-Infinity}
 frame(m,now,tilt,en,lens='forward'){if(lens!==this.lens){this.queue=[];this.last=null;this.tracks=new SurveyVision.Tracks();this.cap=-Infinity;this.lens=lens}if(!m.cam||!m.uplink){this.queue=[];this.last=null;this.cap=-Infinity;this.ctx.fillStyle='#09232b';this.ctx.fillRect(0,0,this.w,this.h);this.out.dataset.rx='offline';this.out.dataset.contacts='0';return}
 if(now-this.cap>=125){this.cap=now;let v=this.view,cam=v.cam;let a=m.yaw+(lens==='rear'?Math.PI:0),p=(lens==='down'?87:tilt)*Math.PI/180;cam.position.set(m.p[0],m.y,-m.p[1]);cam.aspect=16/9;cam.fov=56;cam.near=.2;cam.far=16000;cam.updateProjectionMatrix();cam.lookAt(m.p[0]+Math.cos(a)*Math.cos(p),m.y-Math.sin(p),-m.p[1]-Math.sin(a)*Math.cos(p));v.r.render(v.sc,cam);
 let cv=this.pool.pop();if(!cv){cv=document.createElement('canvas');cv.width=this.w;cv.height=this.h;}cv.getContext('2d').drawImage(v.c,0,0);this.mc.drawImage(cv,0,0,192,108);
 let boxes=this.tracks.update(SurveyVision.blobs(this.mc.getImageData(0,0,192,108).data,192,108),now/1000);
 for(let b of boxes){let ang=-Math.atan((2*(b.x+b.w/2)-1)*Math.tan(28*Math.PI/180)*16/9),j=Math.round(ang/(Math.PI/36))+12,range=m.fan[j];let optical=(b.k===1?10:5.1)/(2*Math.tan(28*Math.PI/180)*(16/9)*b.w);b.range=lens==='forward'&&m.ranging&&range<99.95&&Math.abs((range+(b.k===1?5:3))-optical)<Math.max(5,.28*optical)?range:null}
 this.queue.push({cv,boxes,at:now,id:++this.seq,due:now+(m.kind==='sea'?360:160)})}
 while(this.queue.length&&this.queue[0].due<=now){if(this.last)this.pool.push(this.last.cv);this.last=this.queue.shift()}if(!this.last){this.ctx.clearRect(0,0,this.w,this.h);return}
 let f=this.last,c=this.ctx;c.direction='ltr';c.drawImage(f.cv,0,0);c.font='bold 13px monospace';c.textAlign='left';
 let placed=[];for(let b of [...f.boxes].sort((a,b)=>b.n-a.n)){let x=b.x*this.w,y=b.y*this.h,w=b.w*this.w,h=b.h*this.h,d=b.range?Math.min(8,w*.23):0;c.strokeStyle=b.k===1?'#ffd280':'#81ffee';c.lineWidth=1.8;c.strokeRect(x,y,w,h);if(d){c.strokeRect(x+d,y-d,w,h);c.beginPath();for(let [u,v] of [[x,y],[x+w,y],[x,y+h],[x+w,y+h]]){c.moveTo(u,v);c.lineTo(u+d,v-d)}c.stroke()}
 const label=(b.k===1?(en?'OBSTACLE':'عائق'):(en?'BEACON':'منارة'))+' '+b.id+(b.range?' · '+Math.round(b.range)+' m':'');let tw=c.measureText(label).width+8,tx=Math.min(x,this.w-tw),ty=Math.max(0,y-18-d);if(b.n<10||placed.some(([x,y,w])=>tx<x+w&&tx+tw>x&&Math.abs(y-ty)<17))continue;placed.push([tx,ty,tw]);c.fillStyle='#0b242ce6';c.fillRect(tx,ty,tw,17);c.fillStyle=c.strokeStyle;c.fillText(label,tx+4,ty+13)}
 this.out.dataset.rx=String(f.id);this.out.dataset.contacts=f.boxes.length}
}
