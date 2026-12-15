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
await open('index.html');await wait("document.querySelector('#geoEntry')?.open");await click('enterDC');
await wait("document.querySelector('#feed')?.textContent.includes('DC-01')");assert(await ev("document.querySelector('#glFail').hidden"));
await shot('dc-robot');await click('lang');await set('rate','12');await click('start');
await wait("document.querySelector('#decision').textContent.includes('Central')");await click('laser1');await wait("document.querySelector('#phase').textContent.includes('LiDAR')");await click('laser1');
await wait("document.querySelector('#feed').textContent.includes('Wrist')");await click('estop');let pos=await ev("document.querySelector('#arm').title");await delay(450);assert.equal(await ev("document.querySelector('#arm').title"),pos);await click('estop');
await wait("document.querySelector('#thermText').textContent.includes('°C') && document.querySelector('#feed').textContent.includes('Wrist')");await click('pause');await shot('dc-wrist');await click('pause');
await wait("document.querySelector('#phase').textContent.includes('complete')");assert(await ev("document.querySelector('#evidence').textContent.includes('occluded')"));assert(await ev("document.querySelector('#evidence').textContent.includes('54')"));
await ev("window.saved=null;window.u=URL.createObjectURL;URL.createObjectURL=b=>{b.text().then(s=>window.saved=JSON.parse(s));return u.call(URL,b)};HTMLAnchorElement.prototype.click=()=>{}");await click('download');await wait("window.saved?.completed");assert(await ev("saved.room==='center' && saved.records.length===12"));
await set('history','9');await click('start');await wait("document.querySelector('#decision').textContent.includes('West')");await click('lang');
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});await wait("document.documentElement.dir==='rtl' && innerWidth===390");assert(await ev("document.documentElement.scrollWidth<=innerWidth+1 && document.querySelector('main').getBoundingClientRect().bottom<=innerHeight+1"));assert.deepEqual(faults,[]);
console.log('PASS launcher, WebGL, bilingual history change, automatic wrist feed, LiDAR and E-stop, per-server evidence, JSON download and mobile bounds.');

}finally{if(socket?.readyState===1){socket.send(JSON.stringify({id:99999,method:"Browser.close"}));await new Promise(r=>setTimeout(r,450));socket.close()}if(p.exitCode===null)p.kill();setTimeout(()=>{try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:3,retryDelay:150})}catch{}},500)}})().catch(e=>{console.error(e);process.exitCode=1});

