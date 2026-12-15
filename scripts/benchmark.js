'use strict';
const {root, outputs} = require('../scripts/paths.cjs');
const M=require('../js/math'),{world,scenes}=require('../js/world'),{Robot}=require('../js/robot'),{associate,errors,behavior}=require('../js/evaluation');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const dev=process.argv.includes('--dev'),seeds=dev?[17,21]:[617,684,729,803,916,987],labels=['continue','turn','stop'],hs=[5,10,20],times=[];
function bucket(){return {eligible:0,matched:0,ids:0,extra:0,switchAtCross:0,switchNearCover:0,rows:[],cm:{cv:Array.from({length:3},()=>[0,0,0]),map:Array.from({length:3},()=>[0,0,0])}}}
let all=bucket(),groups=Object.fromEntries(scenes.map(s=>[s,bucket()]));
for(let scene of scenes)for(let seed of seeds){
 let w=world(scene,seed),r=new Robot(),log=[],gt=[],last=new Map();
 for(let k=0;k<=90;k++){let pack=w.packet(k),tic=performance.now();r.feed('odom',pack.odom);r.feed('depth',pack.depth);let z=r.feed('rgb',pack.rgb);times.push(performance.now()-tic);log.push(z);gt.push(w.truth(k*M.dt))}
 for(let k=0;k<log.length;k++){let z=log[k],pairs=associate(z.tracks,gt[k]),eligible=k>=10&&k<=70;
 for(let b of [groups[scene],all]){b.extra+=z.tracks.length-pairs.length;if(eligible)b.eligible+=gt[k].length}
 for(let {obj,tr} of pairs){if(last.has(obj.id)&&last.get(obj.id)!==tr.id){for(let b of [groups[scene],all]){b.ids++;if(scene==='cross'&&M.D(gt[k][0],gt[k][1])<1.5)b.switchAtCross++;if(scene==='hide')b.switchNearCover++}}last.set(obj.id,tr.id);
 if(!eligible)continue;
 let y=gt.slice(k,k+21).map(frame=>frame.find(o=>o.id===obj.id)),truth=labels.indexOf(behavior(y,M.angle(gt[k-5].find(o=>o.id===obj.id),obj)));
 let row=hs.map(h=>{let e=tr.m.map(m=>errors(m.path,y,h)),best=e.reduce((a,b)=>a[0]<=b[0]?a:b);return {cv:errors(tr.base.path,y,h),map:e[0],oracle:best}});
 for(let b of [groups[scene],all]){b.matched++;b.rows.push(row);for(let [m,p] of [['cv',tr.base.path],['map',tr.m[0].path]])b.cm[m][truth][labels.indexOf(behavior(p,Math.atan2(tr.v.y,tr.v.x)))]++}
 }}
}
const round=n=>Number(n.toFixed(4));
function finish(b){let metrics={};for(let m of ['cv','map','oracle'])metrics[m]=hs.map((h,j)=>({h:h/10,ADE:round(b.rows.reduce((s,r)=>s+r[j][m][0],0)/b.matched),FDE:round(b.rows.reduce((s,r)=>s+r[j][m][1],0)/b.matched)}));
 let classes={};for(let m of ['cv','map']){let cm=b.cm[m],supported=[],f1={};for(let i=0;i<3;i++){let tp=cm[i][i],support=cm[i].reduce((a,v)=>a+v),pred=cm.reduce((a,row)=>a+row[i],0);let v=support+pred?2*tp/(support+pred):0;f1[labels[i]]={F1:round(v),support};if(support)supported.push(v)}classes[m]={f1,macro:round(supported.reduce((a,v)=>a+v,0)/supported.length),cm}}
 return {eligible:b.eligible,matched:b.matched,unmatchedTrackFrames:b.extra,ids:b.ids,switchAtCross:b.switchAtCross,switchInHideScene:b.switchNearCover,metrics,classes}}
times.sort((a,b)=>a-b);let report={split:dev?'development':'held-out',seeds,frames:times.length,hardware:os.cpus()[0].model,platform:os.platform()+' '+os.arch(),node:process.version,ms:{mean:round(times.reduce((a,b)=>a+b)/times.length),p50:round(times[Math.floor(times.length*.5)]),p95:round(times[Math.floor(times.length*.95)])},all:finish(all),scenes:Object.fromEntries(scenes.map(s=>[s,finish(groups[s])]))};
let dir=outputs;fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,dev?'dev.json':'held-out.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({split:report.split,frames:report.frames,ms:report.ms,coverage:[report.all.matched,report.all.eligible],cv:report.all.metrics.cv,map:report.all.metrics.map,oracle:report.all.metrics.oracle,ids:report.all.ids,f1:[report.all.classes.cv.macro,report.all.classes.map.macro]},null,2));

