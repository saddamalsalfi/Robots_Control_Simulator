'use strict';
const {root, outputs} = require('../scripts/paths.cjs');
// Optional browser integration test. Node >=22, Chromium/Edge locally installed.
const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const exe=process.env.CHROME_BIN||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
(async()=>{let dir=fs.mkdtempSync(path.join(os.tmpdir(),'motion-lab-test-')),p=spawn(exe,['--headless=new','--disable-gpu','--disable-extensions','--no-first-run','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:'ignore',windowsHide:true}),socket;
try{let port;for(let i=0;i<140;i++){await new Promise(r=>setTimeout(r,100));try{port=fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0];break}catch{}}assert(port,'debugging port');let tabs=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();socket=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{socket.onopen=r;socket.onerror=j});let id=0,pending=new Map(),faults=[];
socket.onmessage=e=>{let m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')faults.push(m.params.exceptionDetails.text);if(m.id&&pending.has(m.id)){let [r,j]=pending.get(m.id);pending.delete(m.id);m.error?j(Error(m.error.message)):r(m.result)}};
function send(method,params={}){return new Promise((r,j)=>{let n=++id;pending.set(n,[r,j]);socket.send(JSON.stringify({id:n,method,params}))})}
async function ev(expression){let v=await send('Runtime.evaluate',{expression,returnByValue:true});assert(!v.exceptionDetails,v.exceptionDetails?.text);return v.result.value}
await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url:pathToFileURL(path.join(root,'html','classic.html')).href});
for(let i=0;i<80;i++){await new Promise(r=>setTimeout(r,100));if(await ev("!!document.getElementById('demo')?.onclick"))break}
await ev("document.getElementById('demo').click()");assert.equal(await ev("document.getElementById('clock').textContent"),'3.0 s');assert((await ev("document.querySelectorAll('#paths tr').length"))>=2);
await ev("document.getElementById('pin').click();document.getElementById('advance').click()");assert.equal(await ev("document.getElementById('clock').textContent"),'5.0 s');assert((await ev("document.getElementById('score').textContent")).includes('FDE'));console.log('PASS freeze at 3.0 s; score revealed at 5.0 s');
await ev("let el=document.getElementById('time');el.value=42;el.dispatchEvent(new Event('input'))");assert(!(await ev("document.getElementById('score').textContent")).includes('FDE'));
let shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(outputs,'preview.png'),Buffer.from(shot.data,'base64'));
await ev("let el2=document.getElementById('scene');el2.value='cross';el2.dispatchEvent(new Event('change'));el.value=60;el.dispatchEvent(new Event('input'))");assert.equal(await ev("document.querySelectorAll('#target option').length"),2);
await ev("document.getElementById('step').click()");assert.equal(await ev("document.getElementById('clock').textContent"),'6.1 s');assert.deepEqual(faults,[]);console.log('PASS rewind without future disclosure, two-target selector, 0.1 s step; zero browser exceptions');
}finally{if(socket)socket.close();p.kill();/* This test disposes only its own newly created browser profile. */setTimeout(()=>{try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:3,retryDelay:150})}catch{}},500)}})().catch(e=>{console.error(e);process.exitCode=1});

