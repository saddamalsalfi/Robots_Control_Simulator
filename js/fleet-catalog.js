;(function(g){const c=[
 {
  "id": "rgb",
  "name": [
   "كاميرا ملوّنة (RGB)",
   "RGB color camera"
  ],
  "group": [
   "الرؤية",
   "Vision"
  ]
 },
 {
  "id": "mono",
  "name": [
   "كاميرا أحادية اللون",
   "Monochrome camera"
  ],
  "group": [
   "الرؤية",
   "Vision"
  ]
 },
 {
  "id": "event",
  "name": [
   "كاميرا أحداث (Event Camera)",
   "Event camera"
  ],
  "group": [
   "الرؤية",
   "Vision"
  ]
 },
 {
  "id": "stereo",
  "name": [
   "كاميرا مجسّمة (Stereo)",
   "Stereo camera"
  ],
  "group": [
   "الرؤية ثلاثية الأبعاد",
   "3D vision"
  ]
 },
 {
  "id": "tof",
  "name": [
   "كاميرا زمن الرحلة (ToF)",
   "Time-of-flight (ToF) camera"
  ],
  "group": [
   "الرؤية ثلاثية الأبعاد",
   "3D vision"
  ]
 },
 {
  "id": "structured",
  "name": [
   "كاميرا عمق بالضوء المنظّم",
   "Structured-light depth camera"
  ],
  "group": [
   "الرؤية ثلاثية الأبعاد",
   "3D vision"
  ]
 },
 {
  "id": "rgbd",
  "name": [
   "كاميرا ألوان وعمق (RGB-D)",
   "RGB-D camera"
  ],
  "group": [
   "الرؤية ثلاثية الأبعاد",
   "3D vision"
  ]
 },
 {
  "id": "laser",
  "name": [
   "مقياس مسافة ليزري",
   "Laser rangefinder"
  ],
  "group": [
   "قياس المسافة والمسح بالليزر",
   "Laser ranging and scanning"
  ]
 },
 {
  "id": "lidar2",
  "name": [
   "ليدار ثنائي الأبعاد (2D LiDAR)",
   "2D LiDAR"
  ],
  "group": [
   "قياس المسافة والمسح بالليزر",
   "Laser ranging and scanning"
  ]
 },
 {
  "id": "lidar3",
  "name": [
   "ليدار ثلاثي الأبعاد (3D LiDAR)",
   "3D LiDAR"
  ],
  "group": [
   "قياس المسافة والمسح بالليزر",
   "Laser ranging and scanning"
  ]
 },
 {
  "id": "doppler",
  "name": [
   "رادار دوبلر",
   "Doppler radar"
  ],
  "group": [
   "الرادار",
   "Radar"
  ]
 },
 {
  "id": "mmwave",
  "name": [
   "رادار الموجات المليمترية (mmWave)",
   "Millimeter-wave (mmWave) radar"
  ],
  "group": [
   "الرادار",
   "Radar"
  ]
 },
 {
  "id": "sonic",
  "name": [
   "مستشعر مسافة بالموجات فوق الصوتية",
   "Ultrasonic distance sensor"
  ],
  "group": [
   "استشعار القرب وكشف الخطوط والحواف",
   "Proximity, line, and edge detection"
  ]
 },
 {
  "id": "ir",
  "name": [
   "مستشعر قرب بالأشعة تحت الحمراء (IR)",
   "Infrared (IR) proximity sensor"
  ],
  "group": [
   "استشعار القرب وكشف الخطوط والحواف",
   "Proximity, line, and edge detection"
  ]
 },
 {
  "id": "line",
  "name": [
   "مستشعر انعكاس ضوئي لتتبّع الخطوط",
   "Optical reflectance sensor for line following"
  ],
  "group": [
   "استشعار القرب وكشف الخطوط والحواف",
   "Proximity, line, and edge detection"
  ]
 },
 {
  "id": "cliff",
  "name": [
   "مستشعر حافة لكشف الدرج وفروق الارتفاع",
   "Cliff sensor for detecting steps and drop-offs"
  ],
  "group": [
   "استشعار القرب وكشف الخطوط والحواف",
   "Proximity, line, and edge detection"
  ]
 },
 {
  "id": "induct",
  "name": [
   "مستشعر قرب حثّي",
   "Inductive proximity sensor"
  ],
  "group": [
   "استشعار القرب وكشف الخطوط والحواف",
   "Proximity, line, and edge detection"
  ]
 },
 {
  "id": "cap",
  "name": [
   "مستشعر قرب سعوي",
   "Capacitive proximity sensor"
  ],
  "group": [
   "استشعار القرب وكشف الخطوط والحواف",
   "Proximity, line, and edge detection"
  ]
 },
 {
  "id": "bump",
  "name": [
   "مفتاح اصطدام",
   "Bumper switch"
  ],
  "group": [
   "اللمس والقوة",
   "Touch and force"
  ]
 },
 {
  "id": "tactile",
  "name": [
   "مصفوفة مستشعرات لمس",
   "Tactile sensor array"
  ],
  "group": [
   "اللمس والقوة",
   "Touch and force"
  ]
 },
 {
  "id": "skin",
  "name": [
   "جلد إلكتروني حسّاس للمس",
   "Tactile electronic skin"
  ],
  "group": [
   "اللمس والقوة",
   "Touch and force"
  ]
 },
 {
  "id": "press",
  "name": [
   "مستشعر ضغط تلامسي",
   "Contact pressure sensor"
  ],
  "group": [
   "اللمس والقوة",
   "Touch and force"
  ]
 },
 {
  "id": "load",
  "name": [
   "خلية حمل (Load Cell)",
   "Load cell"
  ],
  "group": [
   "اللمس والقوة",
   "Touch and force"
  ]
 },
 {
  "id": "force",
  "name": [
   "مستشعر قوة وعزم دوران",
   "Force and torque sensor"
  ],
  "group": [
   "اللمس والقوة",
   "Touch and force"
  ]
 },
 {
  "id": "mic",
  "name": [
   "ميكروفون",
   "Microphone"
  ],
  "group": [
   "الصوت",
   "Sound"
  ]
 },
 {
  "id": "array",
  "name": [
   "مصفوفة ميكروفونات",
   "Microphone array"
  ],
  "group": [
   "الصوت",
   "Sound"
  ]
 },
 {
  "id": "hydro",
  "name": [
   "ميكروفون مائي (Hydrophone)",
   "Hydrophone"
  ],
  "group": [
   "الصوت",
   "Sound"
  ]
 },
 {
  "id": "accel",
  "name": [
   "مقياس تسارع",
   "Accelerometer"
  ],
  "group": [
   "الحركة والاتزان",
   "Motion and balance"
  ]
 },
 {
  "id": "gyro",
  "name": [
   "جيروسكوب لقياس السرعة الزاوية",
   "Gyroscope for measuring angular velocity"
  ],
  "group": [
   "الحركة والاتزان",
   "Motion and balance"
  ]
 },
 {
  "id": "imu",
  "name": [
   "وحدة قياس القصور الذاتي (IMU)",
   "Inertial measurement unit (IMU)"
  ],
  "group": [
   "الحركة والاتزان",
   "Motion and balance"
  ]
 },
 {
  "id": "mag",
  "name": [
   "مقياس المجال المغناطيسي",
   "Magnetometer"
  ],
  "group": [
   "الاتجاه والميل",
   "Heading and tilt"
  ]
 },
 {
  "id": "tilt",
  "name": [
   "مقياس الميل",
   "Inclinometer"
  ],
  "group": [
   "الاتجاه والميل",
   "Heading and tilt"
  ]
 },
 {
  "id": "rotary",
  "name": [
   "مشفّر دوراني",
   "Rotary encoder"
  ],
  "group": [
   "العجلات والمفاصل",
   "Wheels and joints"
  ]
 },
 {
  "id": "linear",
  "name": [
   "مشفّر خطي",
   "Linear encoder"
  ],
  "group": [
   "العجلات والمفاصل",
   "Wheels and joints"
  ]
 },
 {
  "id": "joint",
  "name": [
   "مستشعر زاوية المفصل",
   "Joint angle sensor"
  ],
  "group": [
   "العجلات والمفاصل",
   "Wheels and joints"
  ]
 },
 {
  "id": "limit",
  "name": [
   "مفتاح نهاية الشوط",
   "Limit switch"
  ],
  "group": [
   "العجلات والمفاصل",
   "Wheels and joints"
  ]
 },
 {
  "id": "gnss",
  "name": [
   "مستقبل ملاحة بالأقمار الصناعية (GNSS)، مثل مستقبل GPS",
   "Global navigation satellite system (GNSS) receiver, such as a GPS receiver"
  ],
  "group": [
   "تحديد الموقع",
   "Positioning"
  ]
 },
 {
  "id": "beacon",
  "name": [
   "مستقبل إشارات منارات محلية لتحديد الموقع",
   "Receiver for local positioning beacons"
  ],
  "group": [
   "تحديد الموقع",
   "Positioning"
  ]
 },
 {
  "id": "current",
  "name": [
   "مستشعر تيار كهربائي",
   "Current sensor"
  ],
  "group": [
   "المحركات والطاقة",
   "Motors and power"
  ]
 },
 {
  "id": "volts",
  "name": [
   "مستشعر جهد كهربائي",
   "Voltage sensor"
  ],
  "group": [
   "المحركات والطاقة",
   "Motors and power"
  ]
 },
 {
  "id": "motorTemp",
  "name": [
   "مستشعر درجة حرارة المحرك",
   "Motor temperature sensor"
  ],
  "group": [
   "المحركات والطاقة",
   "Motors and power"
  ]
 },
 {
  "id": "batTemp",
  "name": [
   "مستشعر درجة حرارة البطارية",
   "Battery temperature sensor"
  ],
  "group": [
   "المحركات والطاقة",
   "Motors and power"
  ]
 },
 {
  "id": "vibration",
  "name": [
   "مستشعر اهتزاز",
   "Vibration sensor"
  ],
  "group": [
   "المحركات والطاقة",
   "Motors and power"
  ]
 },
 {
  "id": "airTemp",
  "name": [
   "مستشعر درجة حرارة الهواء",
   "Air temperature sensor"
  ],
  "group": [
   "الروبوتات البيئية والصناعية",
   "Environmental and industrial robots"
  ]
 },
 {
  "id": "humidity",
  "name": [
   "مستشعر رطوبة الهواء",
   "Humidity sensor"
  ],
  "group": [
   "الروبوتات البيئية والصناعية",
   "Environmental and industrial robots"
  ]
 },
 {
  "id": "airPress",
  "name": [
   "مستشعر الضغط الجوي",
   "Atmospheric pressure sensor"
  ],
  "group": [
   "الروبوتات البيئية والصناعية",
   "Environmental and industrial robots"
  ]
 },
 {
  "id": "gas",
  "name": [
   "مستشعر غازات",
   "Gas sensor"
  ],
  "group": [
   "الروبوتات البيئية والصناعية",
   "Environmental and industrial robots"
  ]
 },
 {
  "id": "smoke",
  "name": [
   "مستشعر دخان",
   "Smoke sensor"
  ],
  "group": [
   "الروبوتات البيئية والصناعية",
   "Environmental and industrial robots"
  ]
 },
 {
  "id": "pm",
  "name": [
   "مستشعر الجسيمات العالقة في الهواء",
   "Airborne particulate matter sensor"
  ],
  "group": [
   "الروبوتات البيئية والصناعية",
   "Environmental and industrial robots"
  ]
 },
 {
  "id": "thermal",
  "name": [
   "كاميرا حرارية",
   "Thermal camera"
  ],
  "group": [
   "الروبوتات البيئية والصناعية",
   "Environmental and industrial robots"
  ]
 },
 {
  "id": "rad",
  "name": [
   "كاشف إشعاع مؤيّن",
   "Ionizing radiation detector"
  ],
  "group": [
   "الروبوتات البيئية والصناعية",
   "Environmental and industrial robots"
  ]
 },
 {
  "id": "soilWet",
  "name": [
   "مجسّ رطوبة التربة",
   "Soil moisture probe"
  ],
  "group": [
   "الروبوتات الزراعية",
   "Agricultural robots"
  ]
 },
 {
  "id": "soilTemp",
  "name": [
   "مجسّ درجة حرارة التربة",
   "Soil temperature probe"
  ],
  "group": [
   "الروبوتات الزراعية",
   "Agricultural robots"
  ]
 },
 {
  "id": "soilPH",
  "name": [
   "مجسّ حموضة التربة (pH)",
   "Soil pH probe"
  ],
  "group": [
   "الروبوتات الزراعية",
   "Agricultural robots"
  ]
 },
 {
  "id": "multi",
  "name": [
   "كاميرا متعددة الأطياف",
   "Multispectral camera"
  ],
  "group": [
   "الروبوتات الزراعية",
   "Agricultural robots"
  ]
 },
 {
  "id": "baro",
  "name": [
   "بارومتر لتقدير الارتفاع النسبي",
   "Barometer for estimating relative altitude"
  ],
  "group": [
   "الروبوتات الطائرة",
   "Aerial robots"
  ]
 },
 {
  "id": "down",
  "name": [
   "مستشعر مسافة موجّه نحو الأرض",
   "Downward-facing rangefinder"
  ],
  "group": [
   "الروبوتات الطائرة",
   "Aerial robots"
  ]
 },
 {
  "id": "flow",
  "name": [
   "مستشعر تدفّق بصري (Optical Flow)",
   "Optical flow sensor"
  ],
  "group": [
   "الروبوتات الطائرة",
   "Aerial robots"
  ]
 },
 {
  "id": "imageSonar",
  "name": [
   "سونار تصويري",
   "Imaging sonar"
  ],
  "group": [
   "الروبوتات تحت الماء",
   "Underwater robots"
  ]
 },
 {
  "id": "sonar",
  "name": [
   "سونار لكشف العوائق",
   "Obstacle-detection sonar"
  ],
  "group": [
   "الروبوتات تحت الماء",
   "Underwater robots"
  ]
 },
 {
  "id": "waterPress",
  "name": [
   "مستشعر ضغط الماء لتقدير العمق",
   "Water pressure sensor for estimating depth"
  ],
  "group": [
   "الروبوتات تحت الماء",
   "Underwater robots"
  ]
 },
 {
  "id": "dvl",
  "name": [
   "مقياس سرعة دوبلر (DVL)",
   "Doppler velocity log (DVL)"
  ],
  "group": [
   "الروبوتات تحت الماء",
   "Underwater robots"
  ]
 },
 {
  "id": "conduct",
  "name": [
   "مجسّ الموصلية الكهربائية للماء",
   "Water conductivity probe"
  ],
  "group": [
   "الروبوتات تحت الماء",
   "Underwater robots"
  ]
 },
 {
  "id": "waterTemp",
  "name": [
   "مجسّ درجة حرارة الماء",
   "Water temperature probe"
  ],
  "group": [
   "الروبوتات تحت الماء",
   "Underwater robots"
  ]
 }
];const ext=g.FleetExp||(typeof require==='function'?require('./fleet-expedition'):null);
for(const [id,ar,en] of ext.devices)c.push({id,name:[ar,en],group:ext.group,extension:true});g.FleetCatalog=c;if(typeof module!=="undefined")module.exports=c})(globalThis);
