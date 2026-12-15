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
const at=(file,query='')=>pathToFileURL(path.join(root,'html',file)).href+query;await send('Page.navigate',{url:at('index.html','?paused=1')});
let delay=ms=>new Promise(r=>setTimeout(r,ms)),ready=async expr=>{for(let i=0;i<150;i++){try{if(await ev(expr))return}catch{}await delay(100)}throw Error('Not ready: '+expr+' '+JSON.stringify(faults))};
const expected='Robots Control Simulator';
for(const [file,selector] of [['index.html','language'],['fleet.html','lang']]){
 await send('Page.navigate',{url:at(file,'?paused=1&lang=ar')});await ready("!!document.querySelector('#pause')?.onclick");
 for(const lang of ['ar','en','ar']){
  await ev("(()=>{let e=document.getElementById('"+selector+"');e.value='"+lang+"';e.dispatchEvent(new Event('change'))})()");
  assert.equal(await ev('document.documentElement.lang'),lang);
  assert.equal(await ev("document.querySelector('h1').textContent"),expected);
  assert((await ev("document.title")).startsWith(expected));
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
  await delay(80);assert(await ev("(()=>{let a=document.querySelector('header h1').getBoundingClientRect(),b=document.querySelector('header select').getBoundingClientRect();return a.width>20&&a.left>=0&&a.right<=innerWidth+1&&(a.right<=b.left+1||b.right<=a.left+1)&&document.documentElement.scrollWidth<=innerWidth+1})()"),file+' mobile '+lang);
 }console.log(file+' / heading and tab / AR > EN > AR / mobile: OK')
}
for(const f of ['classic.html','yard-v2.html']){let s=fs.readFileSync(path.join(root,'html',f),'utf8');assert(s.includes('<h1>'+expected+'</h1>')&&s.includes('<title>'+expected));}assert.deepEqual(faults,[]);console.log('Legacy viewers: branded; runtime errors: 0');
}finally{if(socket?.readyState===1){socket.send(JSON.stringify({id:99999,method:"Browser.close"}));await new Promise(r=>setTimeout(r,450));socket.close()}if(p.exitCode===null)p.kill();setTimeout(()=>{try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:3,retryDelay:150})}catch{}},500)}})().catch(e=>{console.error(e);process.exitCode=1});

