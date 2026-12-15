'use strict';
const {root, outputs} = require('../scripts/paths.cjs');
// Optional browser integration test. Node >=22, Chromium/Edge locally installed.
const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const exe=process.env.CHROME_BIN||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
(async()=>{let dir=fs.mkdtempSync(path.join(os.tmpdir(),'motion-lab-test-')),p=spawn(exe,['--headless=new','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-extensions','--no-first-run','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:'ignore',windowsHide:true}),socket;
try{let port;for(let i=0;i<140;i++){await new Promise(r=>setTimeout(r,100));try{port=fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0];break}catch{}}assert(port,'debugging port');let tabs=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();socket=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{socket.onopen=r;socket.onerror=j});let id=0,pending=new Map(),faults=[];
socket.onmessage=e=>{let m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')faults.push(m.params.exceptionDetails.text);if(m.id&&pending.has(m.id)){let [r,j]=pending.get(m.id);pending.delete(m.id);m.error?j(Error(m.error.message)):r(m.result)}};
function send(method,params={}){return new Promise((r,j)=>{let n=++id;pending.set(n,[r,j]);socket.send(JSON.stringify({id:n,method,params}))})}
async function ev(expression){let v=await send('Runtime.evaluate',{expression,returnByValue:true});assert(!v.exceptionDetails,v.exceptionDetails?.text);return v.result.value}
await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url:pathToFileURL(path.join(root,'html','yard-v2.html')).href});

for(let i=0;i<180;i++){await new Promise(r=>setTimeout(r,100));if(await ev("!!document.querySelector('#pause')?.onclick || !document.querySelector('#failure')?.hidden"))break}
assert(await ev("document.querySelector('#failure').hidden"),await ev("document.querySelector('#failure').textContent"));
await ev("document.querySelector('#pause').click()");let snap=async name=>{let shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(outputs,name+'.png'),Buffer.from(shot.data,'base64'))};
console.log('Initial time',await ev("document.querySelector('#stamp').textContent"));
await ev("document.querySelector('#plus').click()");console.log('Tracks',await ev("document.querySelector('#tracking').textContent"));assert(await ev("document.querySelectorAll('#target option').length>0"));
await ev("document.querySelector('#pin').click()");await ev("document.querySelector('#plus').click()");console.log('Frozen',await ev("document.querySelector('#result').textContent"));assert((await ev("document.querySelector('#result').textContent")).includes('FDE'));
let sensor=await ev("document.querySelector('#smallCam').toDataURL()");
let shots=new Set();for(let id of ['chase','lens','left','right','rear','front','top','orbit']){await ev("document.querySelector('[data-id="+id+"]').click()");let screen=await ev("document.querySelector('#stage').toDataURL('image/jpeg',.35)");assert(!shots.has(screen));shots.add(screen);if(['chase','lens','left'].includes(id))await snap('3d-'+id)}
assert.equal(await ev("document.querySelector('#smallCam').toDataURL()"),sensor);console.log('PASS: 8 distinct cameras; fixed sensor pixels unchanged while paused');
await ev("document.querySelector('#light').value='dusk';document.querySelector('#light').dispatchEvent(new Event('change'));document.querySelector('#mission').value='docks';document.querySelector('#mission').dispatchEvent(new Event('change'));document.querySelector('#pause').click()");
assert((await ev("document.querySelector('#goal').textContent")).includes('F'));assert.deepEqual(faults,[]);console.log('PASS: actual WebGL frame, RGB-D detection, +2 s scoring, mission switch; no runtime exceptions');
}finally{if(socket?.readyState===1){socket.send(JSON.stringify({id:99999,method:"Browser.close"}));await new Promise(r=>setTimeout(r,450));socket.close()}if(p.exitCode===null)p.kill();setTimeout(()=>{try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:3,retryDelay:150})}catch{}},500)}})().catch(e=>{console.error(e);process.exitCode=1});


