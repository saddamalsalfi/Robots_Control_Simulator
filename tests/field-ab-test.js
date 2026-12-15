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
await click('fieldOpen');await sel('language','en');
let run=async()=>{for(let i=0;i<5;i++)await click('plus');return {ledger:await read('flLedger'),metrics:await read('flMetrics'),decisions:await read('flDecisions'),speed:await read('vel')}};
let a=await run();await click('flReplay');await click('flClose');await click('telemetry');await click('sw-depth');await click('telemetry');await click('fieldOpen');let b=await run();assert.equal(a.ledger,b.ledger);assert(Number(a.metrics.match(/Low frames nearer than LiDAR: (\d+)/)?.[1])>0);assert(b.metrics.includes('Low frames nearer than LiDAR: 0'));console.log('A/B: same recorded low-load scene, 10.0 simulated seconds');
for(let [k,v] of [['DEPTH ON',a],['DEPTH OFF',b]])console.log(k+' | '+v.metrics.replaceAll('\n',' | ')+' | Speed '+v.speed+' | '+v.decisions.replaceAll('\n','; '));
assert.deepEqual(faults,[]);console.log('PASS matched tape and actual rendered sensor ablation.');

}finally{if(socket?.readyState===1){socket.send(JSON.stringify({id:99999,method:"Browser.close"}));await new Promise(r=>setTimeout(r,450));socket.close()}if(p.exitCode===null)p.kill();setTimeout(()=>{try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:3,retryDelay:150})}catch{}},500)}})().catch(e=>{console.error(e);process.exitCode=1});

