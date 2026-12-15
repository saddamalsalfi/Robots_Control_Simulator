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
await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url:pathToFileURL(path.join(root,'html','index.html')).href+'?paused=1&seed=21&profile=low'});


for(let i=0;i<150;i++){await new Promise(r=>setTimeout(r,100));if(await ev("!!document.querySelector('#pause')?.onclick"))break}assert(await ev("!!document.querySelector('#pause').onclick"),JSON.stringify(faults));
let click=id=>ev("document.getElementById("+JSON.stringify(id)+").click()"),read=id=>ev("document.getElementById("+JSON.stringify(id)+").textContent"),sel=(id,val)=>ev("(()=>{let e=document.getElementById("+JSON.stringify(id)+");e.value="+JSON.stringify(val)+";e.dispatchEvent(new Event('change'))})()");
let shot=async n=>{let s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(outputs,n+'.png'),Buffer.from(s.data,'base64'))};
await click('fieldOpen');assert.equal(await ev("document.querySelector('#flSeed').value"),'21');assert.equal(await ev("document.querySelector('#flProfile').value"),'low');
await sel('language','en');assert.equal(await read('flTitle'),'Field experiments');
for(let i=0;i<5;i++)await click('plus');
let ledger=await read('flLedger'),metrics=await read('flMetrics');console.log('Low load / 10s:',ledger,metrics,await read('flDecisions'));assert(ledger.includes('Below the laser plane'));await shot('field-low');
await click('flReplay');for(let i=0;i<5;i++)await click('plus');assert.equal(await read('flLedger'),ledger);assert.equal(await read('flMetrics'),metrics);console.log('Rendered replay / same ledger and sensor metrics: PASS');
await sel('flProfile','incident');await ev("document.querySelector('#flSeed').value='71'");await click('flSame');for(let i=0;i<5;i++)await click('plus');console.log('Incident / 10s:',await read('flLedger'));assert((await read('flLedger')).includes('Contact'));
await sel('language','ar');await click('flClose');await click('telemetry');await click('sw-laser');await click('step');assert.equal(await read('mode'),'توقف احترازي');await click('sw-laser');await click('telemetry');await click('fieldOpen');await shot('field-lab-ar');
await click('flFresh');assert.notEqual(await ev("document.querySelector('#flSeed').value"),'71');assert.equal(await read('flLedger'),'—');await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});await new Promise(r=>setTimeout(r,200));assert(await ev("(()=>{let r=document.querySelector('#fieldLab').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1})()"));assert.deepEqual(faults,[]);console.log('PASS incident contact, fresh seed, Arabic/English, sensor fault stop, mobile bounds.');

}finally{if(socket?.readyState===1){socket.send(JSON.stringify({id:99999,method:"Browser.close"}));await new Promise(r=>setTimeout(r,450));socket.close()}if(p.exitCode===null)p.kill();setTimeout(()=>{try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:3,retryDelay:150})}catch{}},500)}})().catch(e=>{console.error(e);process.exitCode=1});

