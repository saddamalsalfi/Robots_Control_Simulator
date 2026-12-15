'use strict';
const eq=require('node:assert/strict').strictEqual,F=require('../js/fleet-core'),A=require('../js/robot-acoustics');
const go=(s,n)=>{while(n-->0)s.step(.05)};
for(const kind of ['air','sea']){
 let s=new F.Sim(kind);let dry=kind==='air',abs=dry?'gnss':'beacon';
 s.environment='rough';go(s,6);eq(s.on.has('link'),true);eq(s.cmd.state,'caution');
 if(dry){eq(s.packets.thermal.pixels.length,240);let v=s.packets.airTemp.v[0];s.climate='arid';go(s,10);eq(s.packets.airTemp.v[0]>v+8,true);eq(s.packets.rain.v[0]>0,true)}
 else{eq(s.packets.imageSonar.v.length,9);eq(s.packets.bottom.v[0]>0,true);s.toggle('gnss',true);eq(s.packets.gnss.reason,'submerged')}
 s.toggle(abs,false);go(s,10);eq(s.est.mode,dry?'FLOW + IMU':'DVL + IMU');eq(s.cmd.speed<=1.4,true);go(s,85);eq(s.cmd.state,'noFix');s.toggle(abs,true);eq(s.est.mode,'fix');
 if(!dry){s.leak=true;let y=s.body.y;go(s,30);eq(s.cmd.state,'leakAscent');eq(s.body.y>y,true);eq(s.cmd.speed,0);s.leak=false;go(s,5);eq(s.cmd.state!=='leakAscent',true)}
}
let p=A.capture('sea',1,1,.2,true),q=A.analyze(p);eq(q.dominant,1000);eq(q.alarm,true);eq(A.analyze(new Float32Array(256)).dominant,0);
let wave=Buffer.from(A.wav(p));eq(wave.toString('ascii',8,12),'WAVE');eq(wave.readUInt32LE(24),8000);eq(wave.readUInt32LE(40),512);eq(wave.readInt16LE(46),Math.round(32767*p[1]));
let b=new A.Link(),ln={delay:.25};b.tick(0,'sea',0,0,true,true,ln,p);eq(b.latest,null);b.tick(.26,'sea',0,0,true,true,ln,p);eq(b.latest.data.dominant,1000);eq(b.alerts.length,1);b.tick(.52,'sea',0,0,true,true,ln,p);eq(b.alerts.length,1);
b.put(.52,'alarm','operator',ln);b.tick(.55,'sea',0,0,false,true,null);eq(b.latest,null);eq(b.queue.length,0);eq(b.drops>0,true);
b.tick(.9,'sea',0,0,false,false,ln);eq(b.latest,null);eq(b.alerts.length,1);b.put(1,'alarm','operator',ln);b.tick(1.25,'sea',0,0,false,false,ln);eq(b.alerts.at(-1).source,'operator');
for(let kind of Object.keys(F.P)){let s=new F.Sim(kind),id=kind==='sea'?'hydro':'mic';s.testTone=true;go(s,5);eq(s.packets[id].dominant,1000);eq(s.packets[id].pcm.length,256);s.toggle(id,false);eq(s.packets[id],undefined)}
console.log('PASS: air weather/climate + thermal grid; subsea sonar/clearance/leak ascent; bounded FLOW/DVL navigation loss and recovery; digital PCM/1 kHz detection on four platforms; downlink delay, single alarm, packet loss, mute and receipt.');
