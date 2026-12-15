'use strict';
(function(g){
const configs={
 history:{code:'02',names:['أولوية سجل الزيارات','Visit-history dispatch'],desc:['قارن سجل الغرف قبل التحرك. غيّر زيارات الوسطى من 4 إلى 9 واختبر القرار.','Change Central visits from 4 to 9 and see whether dispatch changes.'],intents:['visits','count']},
 batch:{code:'01',names:['جولة جرد متعددة الغرف','Multi-room inventory'],desc:['افحص ثلاث غرف بالتتابع، أو اختر الأكبر. يُطوى الذراع قبل الانتقال عبر ممر الربط.','Inspect three rooms in sequence, or only the largest. The arm stows before crossing the connecting aisle.'],intents:['all','largest']},
 asset:{code:'03',names:['العثور على خادم بالهوية','Locate an asset by ID'],desc:['ابحث عن طراز A1 إلى F12 ثم طابق وسم الخادم مع طلبك في الغرفة الشمالية أو الجنوبية.','Resolve model A1–F12 to the North or South room and verify its tag at the panel.'],intents:['asset']},
 thermal:{code:'04',names:['تشخيص بقعة ساخنة','Thermal confirmation'],desc:['امسح غرفة التبريد ثم أعد قياس الأجهزة التي تجاوزت 48°C فقط. هذه تجربة إضافية من Robots Control Simulator.','Survey the cooling bay, then remeasure only observed surfaces at or above 48°C. A Robots Control Simulator extension.'],intents:['thermal']}
};
const templates={visits:['افحص مؤشرات الخوادم في الغرفة الأقل زيارة','Inspect server indicators in the least visited room'],count:['افحص مؤشرات الخوادم في الغرفة الأقل عددا للخوادم','Inspect server indicators in the room with the fewest servers'],all:['افحص جميع غرف مركز البيانات','Inspect all data center rooms'],largest:['افحص الغرفة الأكثر خوادم','Inspect the room with the most servers'],asset:['تحقق من الخادم B8','Verify server B8'],thermal:['أكد الخوادم مرتفعة الحرارة في غرفة التبريد','Confirm hot servers in the cooling bay']};
function rooms(key,h){const layouts={history:[['west','W',-5,8,6],['center','C',0,12,h],['east','E',5,48,7]],batch:[['one','R1',-5,48,4],['two','R2',0,38,5],['three','R3',5,8,8]],asset:[['north','N',-3,36,7],['south','S',3,36,5]],thermal:[['cool','T',0,16,3]]};return layouts[key].map(([key,abbr,x,count,visits])=>({key,abbr,x,count,visits}))}
function model(room,i){return ['north','south'].includes(room.key)?String.fromCharCode(65+Math.floor(i/6))+(i%6+(room.key==='north'?1:7)):null}
const norm=s=>s.trim().toLowerCase().replace(/[أآإ]/g,'ا').replace(/[َ-ْ؟?!.،]/g,'').replace(/\s+/g,' ');
function local(key,text){let s=norm(text);
 for(const i of configs[key].intents){if(i==='asset'){let m=s.match(/^(?:تحقق من الخادم|verify server) ([a-f](?:1[0-2]|[1-9]))$/i);if(m)return {intent:i,asset:m[1].toUpperCase()}}
 else if(templates[i].some(t=>norm(t)===s))return {intent:i,asset:''}}
 return null}
function validate(key,p){return p&&Object.keys(p).sort().join(',')==='asset,intent'&&configs[key]?.intents.includes(p.intent)&&(p.intent==='asset'?typeof p.asset==='string'&&/^[A-F](?:1[0-2]|[1-9])$/.test(p.asset):p.asset==='')}
const api={configs,templates,rooms,model,local,validate};if(typeof module!=='undefined')module.exports=api;else g.Missions=api;
})(globalThis);
