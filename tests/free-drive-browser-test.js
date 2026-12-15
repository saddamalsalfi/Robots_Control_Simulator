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
const delay=ms=>new Promise(r=>setTimeout(r,ms)),ready=async(expr,timeout=35000)=>{let end=Date.now()+timeout;while(Date.now()<end){try{if(await ev(expr))return}catch{}await delay(100)}throw Error('Timed out: '+expr+' | '+JSON.stringify(faults.slice(-2))+' / '+await ev("document.getElementById('pdState')?.textContent+' / '+document.activeElement.id+' / '+document.getElementById('stamp')?.textContent"))};
const load=async(name,query)=>{await send('Page.navigate',{url:pathToFileURL(path.join(root,'html',name)).href+query});await ready("!!document.querySelector('#pilotOpen')?.onclick && !!document.querySelector('#pause')?.onclick")};
const click=id=>ev("document.getElementById("+JSON.stringify(id)+").click()"),key=(code,down)=>send('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',key:code.startsWith('Key')?code.slice(-1).toLowerCase():code,code}),read=expr=>ev(expr),focus=()=>ev("document.getElementById('pilotDeck').focus()"),g=k=>"parseFloat(document.querySelector('[data-gauge="+k+"] output').textContent)",on=()=>read("!document.querySelector('#pilotDeck').hidden"),state="document.getElementById('pdState').dataset.code";
const shot=async name=>{let s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(outputs,name+'.png'),Buffer.from(s.data,'base64'))};
await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:980,height:680,deviceScaleFactor:1,mobile:false});
const mobile=async(width,height)=>send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
const nav=async(file,q='')=>{
 await send('Page.navigate',{url:pathToFileURL(path.join(root,'html',file)).href+q});
 await ready("!!document.getElementById('pilotOpen')?.onclick");assert.deepEqual(faults,[])
};
const tap=async code=>{await key(code,true);await key(code,false)};
const checkDock=async()=>assert(await ev("(()=>{const e=document.querySelector('#pilotDeck'),b=e.getBoundingClientRect();return e.parentElement===document.body&&getComputedStyle(e).position==='fixed'&&b.top>=0&&innerHeight-b.bottom<=12&&b.left>=0&&b.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1})()"));
await mobile(1320,840);await nav('survey.html','?platform=air&lang=ar');await ready("Number(document.querySelector('#feed')?.dataset.rx)>1");await tap('KeyM');await ready("!document.querySelector('#pilotDeck').hidden");await checkDock();
await tap('KeyC');assert.equal(await ev("document.querySelector('#observer').value"),'side');await click('pdCam');await click('pdCam');await click('pdCam');await ready("document.querySelector('#observerFrame').dataset.camera==='chase'");
const pose=await ev("(()=>{const b=document.querySelector('#pdStick').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,b.width]})()");
const mouse=(type,x,y)=>send('Input.dispatchMouseEvent',{type,button:'left',buttons:type==='mouseReleased'?0:1,x:pose[0]+x*pose[2],y:pose[1]+y*pose[2],clickCount:1});
await mouse('mousePressed',0,0);await mouse('mouseMoved',.18,-.38);await ready(g('speed')+'>2 && '+g('heading')+'>93');
await mouse('mouseReleased',.5,-.6);await ready(g('speed')+'===0');await click('pdFold');assert(!await on());await click('pdRestore');assert(await on());
await ev("document.getElementById('pilotDeck').blur()");await key('KeyJ',true);await key('ShiftLeft',true);await ready(g('speed')+'>11');await shot('free-drive-air');
await click('pdMini');await checkDock();assert(await ev("document.querySelector('#pdStick').getBoundingClientRect().width===0"));await click('pdMini');
await key('Space',true);await ready(g('speed')+'===0');await key('Space',false);await key('ShiftLeft',false);await key('KeyJ',false);
await tap('KeyM');assert(!await on());await ready("document.getElementById('go').textContent.includes('إيقاف')");
await nav('survey.html','?platform=sea&lang=en');await mobile(390,844);await click('pilotOpen');await checkDock();
await ev("window.virtual={buttons:Array.from({length:12},()=>({pressed:false})),axes:[0,0,0,0],connected:true,index:0,mapping:'standard'};Object.defineProperty(navigator,'getGamepads',{value:()=>[virtual]})");
await ready("!document.getElementById('pdPad').hidden");await delay(250);await ev("virtual.axes[1]=-1");await ready(g('speed')+'>1');await ev("virtual.buttons[1].pressed=true");await ready(g('speed')+'===0');
await ev("virtual.buttons[1].pressed=false");await delay(300);assert.equal(await ev(g('speed')),0);
await ev("virtual.axes[1]=0");await delay(320);await ev("virtual.axes[2]=-.85");await ready(g('speed')+'>.5');await ev("virtual.connected=false");await ready(g('speed')+'===0');await shot('free-drive-sea');await click('pdAuto');
await mobile(1200,800);
for(const f of ['datacenter.html','dc-campus.html']){
 await nav(f,'?lang=en');await ready("!document.getElementById('start').disabled");await click('start');
 await ready("!document.getElementById('pilotOpen').disabled");await click('pilotOpen');await checkDock();
 await key('KeyS',true);await ready(g('trip')+'>0.1');await key('KeyS',false);await click('pdAuto');assert(!await on())
}
for(const k of ['factory','farm','air','sea']){
 await nav('fleet.html','?paused=1&platform='+k+'&lang=en');await click('pilotOpen');await checkDock();
 const code=k==='air'||k==='sea'?'KeyJ':'KeyW';if(k==='farm'){
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:3});
  const pt=await ev("(()=>{const b=document.querySelector('[data-move=fwd]').getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2}})()");
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]});await ready(g('trip')+'>0.1');
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await ready(g('speed')+'===0');
  await send('Emulation.setTouchEmulationEnabled',{enabled:false})
 }
 await key(code,true);await ready(g('trip')+'>0.1');await key(code,false);
 await click('pdAuto');assert(!await on())
}
await nav('geo.html','?lang=en');await ev("document.getElementById('preset').value='aden';document.getElementById('preset').dispatchEvent(new Event('change'))");await click('load');await ready("!document.getElementById('suggest').disabled");await click('suggest');await click('start');await click('pilotOpen');await checkDock();
await key('KeyS',true);await ready(g('trip')+'>0.1');await key('KeyS',false);await click('pdAuto');assert(!await on());
assert.deepEqual(faults,[]);console.log('PASS: floating/compact deck, camera switching, touch, mouse stick steering, keyboard takeover, strafe + boost, brake, fold/restore, simulated standard gamepad + disconnect, mobile, survey, inspection labs, four fleet platforms and mapped roads.');
}finally{if(socket?.readyState===1){socket.send(JSON.stringify({id:99999,method:"Browser.close"}));await new Promise(r=>setTimeout(r,450));socket.close()}if(p.exitCode===null)p.kill();setTimeout(()=>{try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:3,retryDelay:150})}catch{}},500)}})().catch(e=>{console.error(e);process.exitCode=1});

