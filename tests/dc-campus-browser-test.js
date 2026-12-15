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
const wait=async(expr,ms=70000)=>{const start=Date.now();while(Date.now()-start<ms){if(await ev(expr))return;await delay(80)}throw Error('Timed out: '+expr)};
const open=file=>send('Page.navigate',{url:pathToFileURL(path.join(root,'html',file)).href});
const click=id=>ev("document.getElementById("+JSON.stringify(id)+").click()");
const set=(id,val)=>ev("(()=>{const el=document.getElementById("+JSON.stringify(id)+");el.value="+JSON.stringify(val)+";el.dispatchEvent(new Event('change'))})()");
const shot=async name=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(outputs,name+'.png'),Buffer.from(r.data,'base64'))};

 await open('index.html');await wait("document.querySelector('#enterCampus')?.textContent.length>8");await click('enterCampus');
 await wait("document.querySelector('#view')?.dataset.servers==='4800'");assert.equal(await ev("document.querySelector('#view').dataset.cabinets"),'600');
 if(await ev("document.documentElement.lang!=='ar'"))await click('lang');await delay(400);await shot('dc-campus-overview');
 await click('lang');assert.equal(await ev("document.documentElement.lang"),'en');
 await set('room','C');await set('row','10');await set('cab','20');await set('fill','16');await set('unit','16');await click('block');await click('tour');await set('camera','room');await delay(300);
 assert.equal(await ev("document.querySelector('#view').dataset.servers"),'9600');
 await set('rate','64');await click('start');await wait("document.querySelector('#room').disabled");await click('start');await wait("document.querySelector('#status').textContent.includes('Paused')");await click('start');
 await wait("document.querySelector('#evidence').textContent.includes('B-10-20/U16')",95000);await set('camera','wrist');await delay(250);await shot('dc-campus-inspection');
 await click('reset');await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});await wait("innerWidth===390");
 assert(await ev("document.documentElement.scrollWidth===innerWidth && document.querySelector('#map').clientHeight>40"));await click('lab');await wait("document.querySelector('#deploymentSite')?.href.includes('dc-campus.html?lang=en')");
 assert.deepEqual(faults,[]);console.log('PASS: launcher navigation, 600 WebGL rack instances and 4800/9600 server faceplates, Arabic/English, blocked 3-room mission, pause/resume, exact C/A/B evidence, mobile fit and original lab link.');
}finally{if(socket?.readyState===1){socket.send(JSON.stringify({id:99999,method:"Browser.close"}));await new Promise(r=>setTimeout(r,450));socket.close()}if(p.exitCode===null)p.kill();setTimeout(()=>{try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:3,retryDelay:150})}catch{}},500)}})().catch(e=>{console.error(e);process.exitCode=1});

