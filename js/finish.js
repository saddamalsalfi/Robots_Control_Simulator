'use strict';
// Procedural surfaces and workshop details; no network textures/models.
(function(){
const V=YardView.prototype,T=THREE;
function surface(mat,ground){let c=document.createElement('canvas');c.width=c.height=256;let x=c.getContext('2d'),img=x.createImageData(256,256),s=11639;const rand=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
for(let i=0;i<img.data.length;i+=4){let n=174+Math.floor(72*rand())+(rand()<.04?-64:0);img.data[i]=img.data[i+1]=img.data[i+2]=n;img.data[i+3]=255}x.putImageData(img,0,0);
for(let j=0;j<65;j++){let pos=rand()*256;x.beginPath();x.moveTo(pos,rand()*256);x.lineTo(pos+rand()*10,rand()*250);x.strokeStyle=ground?'rgba(124,133,100,.09)':'rgba(81,82,83,.12)';x.stroke()}
let tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;mat.onBeforeCompile=sh=>{sh.uniforms.grain={value:tex};sh.vertexShader='varying vec2 vGrain;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 gp=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\ngp=instanceMatrix*gp;\n#endif\nvGrain=(modelMatrix*gp).xz*0.42;');sh.fragmentShader='uniform sampler2D grain; varying vec2 vGrain;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb *= mix(vec3(.60), vec3(1.16), texture2D(grain,vGrain).rgb);')};mat.customProgramCacheKey=()=>ground?'meadow':'asphalt';mat.needsUpdate=true}
const orig=V.paintWorld;V.paintWorld=function(){orig.call(this);surface(this.matl(0x414b50),false);surface(this.matl(0x949781),true);
// Bollards, fenced loading aprons, roadside drains, corner markings and warehouse roof vents.
let b=this.box.bind(this,null),t=this.tube.bind(this,null);
for(let [x,y] of [[-36,-16],[-16,-18],[22,-17],[37,-16],[6,4],[7,18],[-36,19]]){t(x,y,.11,.55,.55,.22,0x626c66);t(x,y,.66,.21,.21,1.1,0xc29a53);t(x,y,.72,.22,.22,.19,0x404d50);t(x,y,1.03,.22,.22,.11,0xeee3b7)}
for(let i=0;i<7;i++){let x=-39+i*11;b(x,-26.12,.055,.85,.3,.02,0x29383b);for(let j=0;j<6;j++)b(x-.35+j*.13,-26.12,.069,.032,.28,.024,0x6f7b76)}
for(let x of [-41,-29,15])for(let j=0;j<3;j++){let y=-33-j*.32;b(x,y,.015,3.4,.08,.03,0xc1b893)}
for(let [x,y] of [[-32,-34],[6,-15],[57,6],[-34,6]]){for(let k=0;k<3;k++){let ox=x+k*1.19;b(ox,y,.11,1.13,.96,.20,0x77634b);b(ox,y,.62,1.04,.87,.85,0xa89365);b(ox,y,.98,1.08,.9,.14,0xb19f78);for(let z of [-.31,.31])b(ox+z,y,.65,.055,.91,.89,0x64665a)}}
const sky=new T.Mesh(new T.SphereGeometry(210,44,14),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{warm:{value:0}},vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 dir; uniform float warm; float hash(vec2 p){return fract(sin(dot(p,vec2(42.3,95.7)))*43758.5453);} float noise(vec2 p){vec2 k=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(k),hash(k+vec2(1,0)),f.x),mix(hash(k+vec2(0,1)),hash(k+vec2(1)),f.x),f.y);}void main(){vec3 d=normalize(dir);float h=clamp(d.y,0.,1.);vec3 a=mix(vec3(.80,.86,.85),vec3(.32,.58,.76),sqrt(h));a=mix(a,mix(vec3(.93,.75,.60),vec3(.46,.57,.71),sqrt(h)),warm);vec2 p=d.xz/max(.12,h)*1.3; float c=noise(p)*.55+noise(p*2.)*.3+noise(p*4.)*.15;a=mix(a,vec3(.96,.94,.87),smoothstep(.52,.76,c)*smoothstep(.04,.23,h)*.7);gl_FragColor=vec4(a,1.);}' }));sky.renderOrder=-20;this.sky=sky;this.scene.add(sky);this.r.shadowMap.enabled=true;this.r.shadowMap.type=T.PCFSoftShadowMap;this.r.shadowMap.autoUpdate=false;this.sun.castShadow=true;this.sun.shadow.mapSize.set(1536,1536);Object.assign(this.sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:.4,far:140});this.sun.shadow.camera.updateProjectionMatrix();this.sun.shadow.bias=-.00032;this.sun.shadow.normalBias=.024;this.scene.add(this.sun.target)
};
const bake=V.bake;V.bake=function(){bake.call(this);this.scene.traverse(o=>{if(o.isInstancedMesh){o.receiveShadow=true;o.castShadow=true}})};
function hull(parent,cx,cy,h,L,W,D,trim,color){let s=new T.Shape(),a=L/2,b=W/2,t=trim;let pts=[[-a+t,-b],[a-t,-b],[a,-b+t],[a,b-t],[a-t,b],[-a+t,b],[-a,b-t],[-a,-b+t]];pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();let geo=new T.ExtrudeGeometry(s,{depth:D,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.034,bevelThickness:.034});let o=new T.Mesh(geo,color);o.rotation.x=-Math.PI/2;o.position.set(cx,h,-cy);parent.add(o);return o}
const bot=V.buildBot;V.buildBot=function(){let g=bot.call(this),b=this.box.bind(this,g),t=this.tube.bind(this,g);
hull(g,-.015,0,.56,1.56,.97,.16,.14,this.matl(0xce7b3c));hull(g,-.04,0,.74,1.38,.93,.06,.13,this.matl(0xe2ddcd));
for(let side of [-1,1]){for(let x of [-.56,.56])b(x,side*.505,.61,.30,.10,.16,0x324147);for(let j=0;j<4;j++){let z=b(-.53+j*.078,side*.496,.70,.05,.017,.085,0x303a3b);z.rotation.z=-.45}}
let rear=this.label('MR–07',.46,.135,'#f5ede1','#314248');rear.position.set(-.806,.62,0);rear.rotation.y=-Math.PI/2;g.add(rear);
b(-.834,0,.45,.075,.52,.155,0x1d2c30);for(let j=0;j<7;j++)b(-.88,-.209+j*.069,.45,.018,.031,.112,0x757f7a);
for(let side of [-1,1]){b(-.797,side*.33,.61,.08,.16,.13,0x303d42);b(-.845,side*.33,.61,.023,.12,.061,0xed6348);t(-.59,side*.33,.858,.07,.07,.026,0x52656a)}
g.traverse(o=>{if(o.isMesh&&!o.userData.shadow){o.castShadow=true;o.receiveShadow=true}});return g};
const cart=V.cart;V.cart=function(i){let g=cart.call(this,i),b=this.box.bind(this,g);
for(let s of [-1,1]){b(-.45,s*.394,.7,.04,.04,.63,0x58696a);b(.45,s*.394,.7,.04,.04,.63,0x58696a);b(0,s*.396,.48,.89,.032,.04,0x83928b)}b(-.59,0,.77,.04,.60,.09,0x38484b);b(0,0,1.15,.80,.48,.06,0xb9bfaf);
g.traverse(o=>{if(o.isMesh&&!o.userData.shadow){o.castShadow=true;o.receiveShadow=true}});return g};
const sync=V.sync;V.sync=function(n,c,k){sync.call(this,n,c,k);this.sky.material.uniforms.warm.value=document.getElementById('light').value==='dusk'?1:0;
if(!this.anchor||Math.hypot(this.anchor.x-n.x,this.anchor.y-n.y)>.16||Math.abs(this.anchor.yaw-n.yaw)>.045){this.anchor={x:n.x,y:n.y,yaw:n.yaw};this.sun.target.position.set(n.x,0,-n.y);this.sun.position.set(n.x-25,48,-n.y+20);this.r.shadowMap.needsUpdate=true}}
})();

