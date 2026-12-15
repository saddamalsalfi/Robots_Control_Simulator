'use strict';
// Operator-only mission graphics. Never attached to the scene during RGB/depth acquisition.
(()=>{const draw=YardView.prototype.draw;YardView.prototype.draw=function(n){if(!n.userGoal||this.state==='lens')return draw.call(this,n);
const T=THREE;if(!this.marker){let group=new T.Group(),mat=new T.MeshBasicMaterial({color:0x7ce8b8,side:T.DoubleSide,transparent:true,opacity:.83,depthWrite:false});let ring=new T.Mesh(new T.RingGeometry(.78,.94,40),mat);ring.rotation.x=-Math.PI/2;group.add(ring);let flag=new T.Mesh(new T.ConeGeometry(.22,.46,6),mat);flag.rotation.z=Math.PI;flag.position.y=1.4;group.add(flag);this.marker=group;this.routeInk=new T.Line(new T.BufferGeometry(),new T.LineDashedMaterial({color:0x91e6ca,dashSize:.65,gapSize:.45,transparent:true,opacity:.66}))}
if(this.lastInk!==n.route){this.routeInk.geometry.dispose();this.routeInk.geometry=new T.BufferGeometry().setFromPoints(n.route.pts.map(p=>new T.Vector3(p[0],.085,-p[1])));this.routeInk.computeLineDistances();this.lastInk=n.route}
this.marker.position.set(n.userGoal.p[0],.1,-n.userGoal.p[1]);this.scene.add(this.marker,this.routeInk);try{return draw.call(this,n)}finally{this.scene.remove(this.marker,this.routeInk)}}})();

