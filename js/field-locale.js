'use strict';
(function(g){
const entries=`Robots Control Simulator • برج الميدان|Robots Control Simulator • Field Control
بُرج الميدان|Field Control
اتصال حي|Live link
المستشعرات|Sensors
ملء الشاشة|Full screen
خروج من ملء الشاشة|Exit full screen
إعداد المحاكاة|Simulation settings
المشهد|Scene
عبور المشاة والدراجات|Pedestrian & motorcycle crossing
طابور ساعة الذروة|Rush-hour queue
حادث عند المعبر|Crossing incident
ممر الخدمة|Service lane
الطقس|Weather
صافٍ|Clear
أمطار|Rain
عاصفة|Storm
الكاميرا|Camera
من عدسة الروبوت|Robot lens
خلفي مائل|Rear chase
من الخلف|Rear
الجانب الأيسر|Left side
الجانب الأيمن|Right side
من الأمام|Front
من الأعلى|Overhead
مدار حر|Free orbit
المهمة|Mission
دورية|Patrol
الرصيف|Dock
تفتيش|Inspection
إعادة|Restart
الخريطة|Map
مسرح العمليات|Field view
انقطع بث العدسة|Lens feed offline
إيقاف|Pause
استئناف|Resume
معدل الزمن|Simulation speed
فحص التوقع|Inspect forecast
خريطة الحركة|Traffic map
الخطة|Plan
التوقع|Forecast
رصد|Observation
المسح الأمامي|Forward scan
العدسة المثبّتة|Onboard lens
سرعة المركبة|Ground speed
حالة الملاحة|Navigation
حصيلة التتبّع|Object tracks
زمن المعالجة|Processing time
تقدير الموقف|Traffic advisory
بانتظار القياس|Awaiting sample
نظام محاكاة محلي|Local simulation
تشخيص المستشعرات والمعالجة|Sensor and processing diagnostics
نبض المستشعرات|Sensor telemetry
طي نافذة المستشعرات|Collapse telemetry
فتح نافذة المستشعرات|Expand telemetry
إغلاق|Close
مصدر ← عيّنة ← دمج ← قرار|Source → sample → fusion → decision
تدفق عينات القياس بين الوحدات|Sample flow through processing stages
حقن عطل|Inject fault
اختر عطلًا…|Select fault…
فقد الرؤية RGB-D|RGB-D outage
فقد التموضع|Localization loss
انقطاع الليدار|LiDAR outage
استعادة الكل|Restore all
اختبار تماس|Test contact
مراحل المعالجة|Processing stages
زمن التنفيذ الفعلي / ms|Measured wall time / ms
سجل تغيّر الحالة|Event log
فحص المسار والتوقع|Track and forecast inspector
الجسم|Object
المسار|Path
الوزن|Weight
المواضع (شرق، شمال) بالمتر؛ اتجاه الانعطاف نسبةً للجسم.|Positions are (east, north) in metres. Turns are relative to the object.
تثبيت توقع|Pin forecast
تقدّم ثانيتين|Advance two seconds
توقعات المرور|Traffic forecasts
حاجز الممر الجنوبي|Southern lane barrier
كاميرا اللون|Colour camera
مصفوفة العمق|Depth array
الماسح الليزري|Laser scanner
عداد العجلات والموضع|Wheel odometry
وحدة القصور الذاتي|Inertial unit
مصدّ التماس|Contact bumper
استلام RGB / العمق|RGB / depth capture
تجزئة الصورة والتعرّف|Image segmentation
إسقاط العمق ودمج الموضع|Depth and position fusion
ربط الهويات وتنبؤ المسار|Tracking and prediction
تقدير العبور والتقارب|Crossing and conflict estimates
المسح وحساب أمر القيادة|Scan and drive control
رسم منظور العرض|Viewport rendering
تتبّع الممر|Following lane
محاذاة|Aligning
إفساح الطريق|Yielding
وصل|Arrived
لا طريق|No route
توقف احترازي|Safety stop
انتظار الضوء|Waiting for signal
توقف تماس|Contact stop
تبديل|Toggle
المتصفح لم يفعّل ملء الشاشة؛ جرّب F11|Full screen unavailable; try F11
افتح المحاكاة في تبويب مستقل أو اضغط F11 لملء الشاشة.|Open in a separate tab or press F11 for full screen.
تعذّر تشغيل العرض. فعّل WebGL في المتصفح.|Could not start the renderer. Enable WebGL in your browser.
بدء حلقة جديدة|New run
حدث ميداني: تماس مركبتين عند المعبر|Scene event: two vehicles collided at the crossing
شعاعًا · مدى|beams · range
م/ث²|m/s²
م/ث|m/s
°/ث|°/s
لا تماس|No contact
تماس|Contact
ضمن|within
كشف|detections
لا عينات|No samples
استعادة|Restored:
انقطاع|Offline:
اختبار: نبضة مصدّ 0.8 ث|Test: 0.8 s bumper pulse
لا مسح صالح|No valid scan
أقرب عائق أمامي:|Nearest forward obstacle:
معطّل · لا عينات|Offline · no samples
جسم|object
السرعة|Speed
اتجاه|heading
من الشرق|from east
آخر رصد منذ|last seen
رصد مؤكّد|confirmed observation
لا مسار متري مؤكّد.|No confirmed metric track.
حر|Free
استمرار|Straight
يسار|Left
يمين|Right
توقف|Stop
ثبّت توقعًا ثم افحص النتيجة بعد ثانيتين.|Pin a forecast, then inspect it after two seconds.
لا مطابقة مرجعية موثوقة.|No reliable reference match.
مثبّت|Pinned
مضى|elapsed
الأعلى:|top-ranked:
السرعة الثابتة:|constant velocity:
الأفضل لاحقًا:|best in hindsight:
لا إنذار مستدلّ عليه حاليًا.|No observed traffic warning.
المسافة|Distance
إعادة التخطيط|replans
مسار|tracks
لا تقارب وشيك مرصود|No imminent conflict observed
بانتظار دليل بصري|Awaiting visual evidence
قنوات متاحة|channels online
صورة متوقّفة|Paused
تشغيل منقوص|Degraded
عطل:|Offline:
حادث ميداني عند المعبر|Incident at crossing
عاصفة · مدى المسح المخفّض 6 م|Storm · scan range reduced to 6 m
تغيّر حالة الجو|Weather changed
شخص|pedestrian
دراجة نارية|motorcycle
مركبة|vehicle
إشارة حمراء|red light
إشارة خضراء|green light
إشارة صفراء|amber light
تقارب مع|Closing on
احتمال تماس بين|Possible contact between
عبور|Crossing:
خلال|in
ازدحام مرجّح:|Likely queue:
مركبات بطيئة أمامية|slow vehicles ahead
يُتوقع انتظار|expect to wait
التوقف مرجّح|stop likely
مرور متاح|clear to proceed
التالي|next:
بعد نحو|in about
صندوق تقديري|Estimated box
العمق غير كافٍ|Insufficient depth
أبعاد الصندوق التقديرية (طول × عرض × ارتفاع):|Estimated box (length × width × height):
لا تتوفر أبعاد ثلاثية لهذه المشاهدة.|No 3D dimensions for this observation.
حواف أمامية متصلة، وخلفية متقطعة. عند غياب العمق يظهر إطار ثنائي فقط.|Solid front edges, dashed rear edges. Without usable depth, only a 2D outline is shown.
وجهة على الخريطة|Map destination
في انتظار مهمة|Awaiting mission
ينتظر مسارًا|Awaiting route
إفساح لعبور|Yielding to crossing
تمرين ميداني عشوائي|Random field exercise
رافعة شوكية|Forklift
روبوت توصيل|Courier AMR
اللغة|Language`;
const dict=Object.assign({'محطة التحكّم بالروبوت':'Robot control station'},Object.fromEntries(entries.split('\n').map(row=>row.split('|')))),esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),re=new RegExp(Object.keys(dict).sort((a,b)=>b.length-a.length).map(esc).join('|'),'gu');
let lang='ar',nodes=[],attrs=[];try{if(localStorage.getItem('rcs.language')==='en')lang='en'}catch{}
function text(s){if(lang!=='en'||typeof s!=='string')return s;return s.replace(re,m=>dict[m]).replace(/(^|[\s(])م(?=$|[\s):؛·])/gu,'$1m').replace(/(^|\s)ث(?=$|[\s؛·])/gu,'$1s').replace(/ و #/g,' and #').replaceAll('٪','%').replaceAll('؛',';').replaceAll('،',',')}
function bind(root){let w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(w.nextNode()){let n=w.currentNode;if(/[\u0600-\u06ff]/u.test(n.data)&&!n.parentElement.closest('script,style,#language'))nodes.push([n,n.data])}for(let e of root.querySelectorAll('[aria-label],[title]'))for(let k of ['aria-label','title'])if(e.hasAttribute(k)&&/[\u0600-\u06ff]/u.test(e.getAttribute(k)))attrs.push([e,k,e.getAttribute(k)])}
function apply(l){lang=l==='en'?'en':'ar';document.documentElement.lang=lang;document.documentElement.dir=lang==='en'?'ltr':'rtl';for(let [n,v] of nodes)if(n.isConnected)n.data=text(v);for(let [e,k,v] of attrs)e.setAttribute(k,text(v));let select=document.getElementById('language');select.value=lang;try{localStorage.setItem('rcs.language',lang)}catch{}}
g.Locale={text,bind,apply,get lang(){return lang}};
})(globalThis);
