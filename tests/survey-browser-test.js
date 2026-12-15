'use strict';
const {root, outputs} = require('../scripts/paths.cjs');
// Optional browser integration test. Node >=22, Chromium/Edge locally installed.
const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const exe=process.env.CHROME_BIN||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
(async()=>{let dir=fs.mkdtempSync(path.join(os.tmpdir(),'motion-lab-test-')),p=spawn(exe,['--headless=new','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-extensions','--no-first-run','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:'ignore',windowsHide:true}),socket;
try{let port;for(let i=0;i<140;i++){await new Promise(r=>setTimeout(r,100));try{port=fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0];break}catch{}}assert(port,'debugging port');let tabs=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();socket=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{socket.onopen=r;socket.onerror=j});let id=0,pending=new Map(),faults=[];
socket.onmessage=e=>{let m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')faults.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);if(m.id&&pending.has(m.id)){let [r,j]=pending.get(m.id);pending.delete(m.id);m.error?j(Error(m.error.message)):r(m.result)}};
function send(method,params={}){return new Promise((r,j)=>{let n=++id;pending.set(n,[r,j]);socket.send(JSON.stringify({id:n,method,params}))})}
async function ev(expression){let v=await send('Runtime.evaluate',{expression,returnByValue:true});assert(!v.exceptionDetails,v.exceptionDetails?.text);return v.result.value}
await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const wait=async(expr,ms=70000)=>{const start=Date.now();while(Date.now()-start<ms){if(faults.length)throw Error(faults[0]);if(await ev(expr))return;await delay(80)}throw Error('Timed out: '+expr)};
const open=file=>send('Page.navigate',{url:pathToFileURL(path.join(root,'html',file)).href});
const click=id=>ev("document.getElementById("+JSON.stringify(id)+").click()");
const set=(id,val)=>ev("(()=>{const el=document.getElementById("+JSON.stringify(id)+");el.value="+JSON.stringify(val)+";el.dispatchEvent(new Event('change'))})()");
const shot=async name=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(outputs,name+'.png'),Buffer.from(r.data,'base64'))};


 await open('index.html');await wait("document.querySelector('#enterAir')?.onclick");await click('enterAir');
 await wait("document.querySelector('#feed')?.dataset.contacts>0",25000);await shot('survey-air');
 await click('range');await click('go');await wait("document.querySelector('#state').textContent.includes('تثبيت')||document.querySelector('#state').textContent.includes('Holding')");await click('range');await click('go');
 await click('link');await wait("document.querySelector('#feed').dataset.rx==='offline'");await click('link');await wait("Number(document.querySelector('#feed').dataset.rx)>0");
 await click('setup');await set('kind','sea');await click('apply');await wait("document.querySelector('#source').textContent.includes('NOAA')");await wait("document.querySelector('#feed').dataset.contacts>0");await shot('survey-sea');
 if(await ev("document.documentElement.lang!=='en'"))await click('lang');await set('rate','64');await click('go');await wait("document.querySelector('#state').textContent.includes('detour')");await click('go');await click('edit');
 const chartClick=(u,v)=>ev("(()=>{let c=document.querySelector('#chart'),b=c.getBoundingClientRect(),s=Math.min(b.width-25,b.height-16);c.dispatchEvent(new MouseEvent('click',{clientX:b.left+b.width/2+s*"+u+",clientY:b.top+b.height/2+s*"+v+"}))})()");
 await chartClick(-.2,.1);await chartClick(.2,.15);await click('edit');await wait("document.querySelector('#state').textContent.includes('2 / 2')");
 await click('setup');await set('radius','19');await click('apply');assert(await ev("document.querySelector('#config').open&&document.querySelector('#msg').textContent.length>4"));await click('dismiss');

 await ev(`(()=>{window.mock={pins:0,plans:[],bounds:[],click:null};const m=mock;class Map{constructor(el,o){this.c=o.center}fitBounds(b){m.bounds.push(b)}getCenter(){return {lat:()=>this.c.lat,lng:()=>this.c.lng}}addListener(e,cb){m.click=cb}} class Polyline{constructor(){this.p=[]}setPath(p){this.p=p;m.plans.push(p)}getPath(){return {getLength:()=>this.p.length}}}class Rectangle{setBounds(b){m.bounds.push(b)}}class Circle{setCenter(){m.pins++}setMap(v){this.m=v}getMap(){return this.m}}window.google={maps:{Map,Polyline,Rectangle,Circle}}})()`);
 await click('base');await ev("document.querySelector('#key').value='fixture-only'");await click('connect');await wait("document.querySelector('#google').style.visibility==='visible' && !document.querySelector('#config').open");await click('edit');await ev("for(let lng of [-156.735,-156.725]) mock.click({latLng:{lat:()=>20.83,lng:()=>lng}})");await click('edit');assert(await ev("mock.plans.some(p=>p.length===2)&&mock.pins>0&&mock.bounds.length>0&&document.querySelector('#key').value===''"));await click('base');
 await click('setup');await ev(`(()=>{let dt=new DataTransfer();dt.items.add(new File(['<gpx><trk><trkseg><trkpt lat="20.83" lon="-156.739"/><trkpt lat="20.832" lon="-156.736"/><trkpt lat="20.834" lon="-156.737"/></trkseg></trk></gpx>'],'recording.gpx'));let e=document.querySelector('#file');e.files=dt.files;e.dispatchEvent(new Event('change'))})()`);await wait("!document.querySelector('#config').open && document.querySelector('#state').textContent.includes('2 / 3')");
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});await wait("innerWidth===390");assert(await ev("document.documentElement.scrollWidth<=innerWidth && document.querySelector('#feed').clientHeight>50"));assert.deepEqual(faults,[]);
 console.log('PASS two geo missions: tagged onboard detections, video loss/recovery, range hold, subsea detour, editable two-point route, invalid area, bilingual controls and mobile layout. Mock Google SDK: bounds, clicks, overlay and robot marker (not live service).');
}finally{if(socket?.readyState===1){socket.send(JSON.stringify({id:99999,method:"Browser.close"}));await new Promise(r=>setTimeout(r,450));socket.close()}if(p.exitCode===null)p.kill();setTimeout(()=>{try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:3,retryDelay:150})}catch{}},500)}})().catch(e=>{console.error(e);process.exitCode=1});

