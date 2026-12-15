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
const py=spawn(process.env.PYTHON||'python',['-B',path.join(root,'dc-gemini.py'),'--no-browser','--port','0'],{env:{...process.env,GEMINI_API_KEY:'',RCS_SETTINGS_DIR:dir,LOCALAPPDATA:dir,XDG_CONFIG_HOME:dir},stdio:['ignore','pipe','pipe'],windowsHide:true});
try{
 const url=await new Promise((resolve,reject)=>{const id=setTimeout(()=>reject(Error('Local helper did not start')),14000);py.stdout.on('data',b=>{const m=String(b).match(/http:\/\/127\.0\.0\.1:\d+\/datacenter.html/);if(m){clearTimeout(id);resolve(m[0])}});py.on('error',reject)});
 await send('Page.navigate',{url:url+'?lang=en'});await wait("document.querySelector('#feed')?.textContent.includes('DC-01')");
 await click('inspectRobot');await wait("document.querySelector('#bench').open && document.querySelector('#partList').children.length===7");
 await ev("document.querySelectorAll('#partList button')[2].click()");await click('split');await click('demo');await wait("document.querySelector('#partTitle').textContent.includes('LiDAR')");await delay(300);await shot('dc-component-explorer');
 await click('benchClose');await set('scenario','batch');await set('rate','12');await click('start');await wait("document.querySelector('#checked').textContent.includes('/ 94')");await click('reset');
 await set('scenario','asset');await set('assetPick','F12');await click('lang');assert(await ev("document.querySelector('#cmd').value.endsWith('F12')"));await click('lang');await set('assetPick','B8');await set('provider','gemini');await wait("document.querySelector('#planLine').textContent.includes('key')");assert(await ev("document.querySelector('#start').disabled"));
 // Deterministic browser contract only. No Google access or credentials in this test.
 await ev(`window.fakeActive='';window.origFetch=window.fetch;window.fetch=(u,o)=>{
 const ok=d=>Promise.resolve(new Response(JSON.stringify(d)));if(u==='/api/dc/status')return ok({model:fakeActive,ready:true});
 if(u==='/api/dc/models')return ok({active:fakeActive,models:[{id:'fixture',name:'Test Model'}]});
 if(u==='/api/dc/test-model')return ok({tested:'fixture',ms:32});
 if(u==='/api/dc/use-model'){fakeActive='fixture';return ok({active:fakeActive})}
 if(u==='/api/dc/plan')return ok({model:'fixture',plan:{intent:'asset',asset:'B8'}});return origFetch(u,o)}`);
 await set('provider','offline');await set('provider','gemini');await wait("!document.querySelector('#loadModels').disabled");
 assert(await ev("document.querySelector('#propose').disabled"));await click('loadModels');await wait("document.querySelector('#modelPick').value==='fixture'");
 assert(await ev("document.querySelector('#useModel').disabled"));await click('testModel');await wait("!document.querySelector('#useModel').disabled");
 assert(await ev("document.querySelector('#propose').disabled"));await click('useModel');await wait("!document.querySelector('#propose').disabled");
 assert(await ev("document.querySelector('#activeModel').textContent.includes('fixture')"));await click('propose');await wait("document.querySelector('#planLine').textContent.includes('B8')");assert(await ev("document.querySelector('#time').textContent.includes('0.0')"));
 await ev("document.querySelector('#cmd').value='Check server B8 please'; document.querySelector('#cmd').dispatchEvent(new Event('input'))");await wait("document.querySelector('#start').disabled");await click('propose');await wait("!document.querySelector('#start').disabled");await click('start');
 await wait("document.querySelector('#phase').textContent.includes('complete')");assert(await ev("document.querySelector('#evidence').textContent.includes('B8') && document.querySelector('#evidence').textContent.includes('S-')"));
 await set('provider','offline');await set('scenario','thermal');await click('start');await wait("document.querySelector('#phase').textContent.includes('complete')");assert(await ev("document.querySelector('#checked').textContent.includes('18 / 18')"));
 await click('lang');await click('inspectRobot');await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});await wait("document.documentElement.dir==='rtl' && innerWidth===390");assert(await ev("document.querySelector('#bench').getBoundingClientRect().width<=innerWidth && document.querySelector('#benchStage canvas').clientHeight>60"));await click('benchClose');assert.deepEqual(faults,[]);console.log('PASS multi-room dispatch, service model selection/explosion/demo and mobile, missing key, Gemini preview and stale-plan invalidation (mock), verified B8 and second-pass thermal.'); 
}finally{py.kill()}

}finally{if(socket?.readyState===1){socket.send(JSON.stringify({id:99999,method:"Browser.close"}));await new Promise(r=>setTimeout(r,450));socket.close()}if(p.exitCode===null)p.kill();setTimeout(()=>{try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:3,retryDelay:150})}catch{}},500)}})().catch(e=>{console.error(e);process.exitCode=1});

