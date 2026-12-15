'use strict';
(()=>{
const $=id=>document.getElementById(id),{dt,D,pt,angle}=LabMath,cv=$('map'),ctx=cv.getContext('2d'),cam=$('cam').getContext('2d');
const names={ahead:'استمرار',left:'انحناء لليسار',right:'انحناء لليمين',free:'امتداد حر',stop:'تباطؤ / توقف',cv:'سرعة ثابتة'},colors=['#77dfbd','#ffca72','#a8a6fb'],pct=x=>Math.round(x*100)+'٪',deg=x=>x*180/Math.PI,fmt=x=>x.toFixed(2),xy=p=>'<bdi>('+fmt(p.x)+', '+fmt(p.y)+')</bdi>';
let w,r,frames,truth,k,playing,pinned,selected=1;
function build(n){while(frames.length<=n){let i=frames.length,b=w.packet(i);r.feed('depth',b.depth);r.feed('odom',b.odom);let z=r.feed('rgb',b.rgb);frames.push({z,img:new ImageData(b.rgb.data,LabMath.W,LabMath.H)});truth.push(w.truth(i*dt))}}
function reset(){let seed=Math.max(1,Math.min(999999,Math.trunc(+$('seed').value)||17));$('seed').value=seed;w=LabWorld.world($('scene').value,seed);r=new LabRobot.Robot();frames=[];truth=[];k=0;selected=1;playing=true;pinned=null;go(0)}
function freeze(at){let z=frames[at].z,tr=z.tracks.find(a=>a.id===selected)||z.tracks[0];if(!tr)return;let pair=LabEval.associate(z.tracks,truth[at]).find(v=>v.tr.id===tr.id);pinned={k:at,tr,gt:pair?.obj.id}}
function go(n){let old=k;k=Math.max(0,Math.min(90,n));build(k);if(!pinned&&old<30&&k>=30)freeze(30);if(k===90)playing=false;render()}
function pos(p){return [cv.width*.49+25*p.x,cv.height*.46-25*p.y]}
function line(points,color,dash=[],width=2){if(!points.length)return;ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.moveTo(...pos(points[0]));for(let p of points.slice(1))ctx.lineTo(...pos(p));ctx.stroke();ctx.setLineDash([])}
function dot(p,c,r=3){ctx.fillStyle=c;ctx.beginPath();ctx.arc(...pos(p),r,0,Math.PI*2);ctx.fill()}
function txt(s,x,y,c='#d5e5e9',font='15px Segoe UI'){ctx.font=font;ctx.textAlign='left';ctx.direction='ltr';ctx.fillStyle=c;ctx.fillText(s,x,y)}
function arrow(p,dx,dy,c){let e=pt(p.x+dx,p.y+dy),a=angle(p,e),lng=.22;line([p,e],c,[],2);line([pt(e.x-lng*Math.cos(a-.52),e.y-lng*Math.sin(a-.52)),e,pt(e.x-lng*Math.cos(a+.52),e.y-lng*Math.sin(a+.52))],c)}
function draw(z){
 ctx.fillStyle='#10212a';ctx.fillRect(0,0,cv.width,cv.height);for(let x=-16;x<17;x++)line([pt(x,-10),pt(x,10)],x===0?'#38535d':'#22343c',[],1);for(let y=-10;y<=10;y++)line([pt(-16,y),pt(16,y)],y===0?'#38535d':'#22343c',[],1);
 for(let a of z.marks){for(let b of z.marks)if(b.x>a.x&&D(a,b)>.73&&D(a,b)<1.24)line([a,b],'#52666e',[],1);dot(a,'#829598',2)}
 txt('N ↑   E →',16,25);txt('1 m / grid',16,cv.height-12,'#94aeb2','13px Consolas');let [rx,ry]=pos(z.pose);dot(z.pose,'#b0c5d1',5);arrow(z.pose,.78*Math.cos(z.pose.yaw),.78*Math.sin(z.pose.yaw),'#b0c5d1');txt('R',rx-10,ry+20);
 if(pinned&&k>=pinned.k){line(pinned.tr.m[0].path,'#e2edf1',[2,5],3);if(pinned.gt){let p=truth.slice(pinned.k,Math.min(k,pinned.k+20)+1).map(f=>f.find(o=>o.id===pinned.gt));line(p,'#f792bd',[],3)}}
 for(let tr of z.tracks){let c=tr.id===selected?'#e9f6ef':'#b7c9da';for(let i=1;i<tr.h.length;i++)if(tr.h[i].t-tr.h[i-1].t<.15)line(tr.h.slice(i-1,i+1),c,[],3);
 tr.m.forEach((o,i)=>{line(o.path,colors[i],[7-i,4+i],2);for(let j of [5,10,20])dot(o.path[j],colors[i],j===20?4:2)});
 let [x,y]=pos(tr.p);if(tr.age>.01){let [u,v]=pos(tr.lastP);ctx.strokeStyle=c;ctx.lineWidth=2;ctx.strokeRect(u-5,v-5,10,10);ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);ctx.strokeRect(-5,-5,10,10);ctx.restore()}else dot(tr.p,c,5);
 if(Math.hypot(tr.v.x,tr.v.y)>.13)arrow(tr.p,tr.v.x*.65,tr.v.y*.65,c);
 txt('#'+tr.id+'  '+Math.hypot(tr.v.x,tr.v.y).toFixed(1)+' m/s  '+Math.round(tr.conf*100)+'%',x+5,y-(tr.id%2?10:-19),c,'bold 14px Consolas')}
}
function render(){let f=frames[k],z=f.z;cam.putImageData(f.img,0,0);$('time').value=k;$('clock').textContent=(k*dt).toFixed(1)+' s';$('play').textContent=playing?'إيقاف مؤقت':'تشغيل';
 if(!z.tracks.some(a=>a.id===selected))selected=z.tracks[0]?.id||1;$('target').innerHTML=z.tracks.map(a=>'<option value="'+a.id+'" '+(a.id===selected?'selected':'')+'>#'+a.id+'</option>').join('');draw(z);
 let tr=z.tracks.find(a=>a.id===selected);$('state').textContent=tr?'':'بانتظار قياسات حركة كافية…';$('paths').innerHTML='';$('note').textContent='';
 if(tr){let n=Math.hypot(tr.v.x,tr.v.y),dir=n<.17?'ساكن':Math.round((deg(Math.atan2(tr.v.y,tr.v.x))+360)%360)+'° من الشرق عكس الساعة';$('state').innerHTML='<strong>'+fmt(n)+' م/ث</strong> · '+dir+' · ثقة التتبّع '+pct(tr.conf)+' · '+(tr.age>.01?'غياب '+tr.age.toFixed(1)+' ث':'رصد مؤكّد');
 $('paths').innerHTML=tr.m.map((o,i)=>'<tr><td style="color:'+colors[i]+'">'+names[o.name]+'</td><td>'+pct(o.w)+'</td>'+[5,10,20].map(j=>'<td>'+xy(o.path[j])+'</td>').join('')+'</tr>').join('');
 let geom=tr.m[0].name!=='free'&&tr.m[0].name!=='stop';$('note').innerHTML='تغيّر اتجاه السرعة بين نافذتي القياس: <bdi>'+deg(tr.dyaw).toFixed(1)+'°</bdi>؛ التسارع التقريبي: <bdi>'+fmt(tr.accel)+' م/ث²</bdi>. '+(geom?'خطأ مطابقة سجل الحركة لكل مسار: '+tr.m.map(o=>fmt(o.err)+' م').join(' / ')+'.':'')+' الأوزان نسبية بين الفرضيات المعروضة.'}
 let info='لم يُثبّت توقّع بعد.';if(pinned){let a=pinned.k,b=a+20,elapsed=k-a;info='الجسم #'+pinned.tr.id+' · تثبيت عند '+(a/10).toFixed(1)+' ث. ';if(elapsed<0)info+='لم يصل العرض إلى لحظة التثبيت.';else if(!pinned.gt)info+='لا توجد مطابقة مرجعية موثوقة لهذه اللقطة.';else if(elapsed<20)info+='انقضى '+(elapsed/10).toFixed(1)+' من 2.0 ث.';else{let y=truth.slice(a,b+1).map(f=>f.find(o=>o.id===pinned.gt)),top=LabEval.errors(pinned.tr.m[0].path,y,20),cvErr=LabEval.errors(pinned.tr.base.path,y,20),oracle=pinned.tr.m.map(o=>LabEval.errors(o.path,y,20)).sort((u,v)=>u[0]-v[0])[0];info+='بعد ثانيتين (ADE / FDE، م): الأعلى وزنًا '+top.map(fmt).join(' / ')+'؛ السرعة الثابتة '+cvErr.map(fmt).join(' / ')+'؛ الأفضل بأثر رجعي '+oracle.map(fmt).join(' / ')+'.'}}$('score').textContent=info}
$('play').onclick=()=>{if(k===90){go(0);pinned=null}playing=!playing;render()};$('time').oninput=()=>{playing=false;go(+$('time').value)};$('step').onclick=()=>{playing=false;go(k+1)};$('advance').onclick=()=>{playing=false;go(k+20)};$('pin').onclick=()=>{if(k<=70){freeze(k);render()}else $('score').textContent='اختر لحظة عند 7.0 ث أو قبلها لتكتمل نافذة المقارنة.'};$('target').onchange=()=>{selected=+$('target').value;render()};$('demo').onclick=()=>{$('scene').value='turn';$('seed').value=17;reset();playing=false;go(30)};$('scene').onchange=reset;$('reset').onclick=reset;reset();setInterval(()=>{if(playing)go(k+1)},100);
})();
