// Measurement contract; AR/EN descriptions match the simulator implementation.
(function(g){let rows=`rgb|قيم تحاكي متوسط اللون؛ المعاينة إطار من عدسة المنصة.|Three modeled mean colour channels; the preview is rendered from the platform lens.
mono|سطوع أحادي يتغيّر مع الموضع والإضاءة.|Single-channel brightness varies with position and lighting.
event|معدل أحداث مستنتج من تغيّر لوغاريتم السطوع بين عينتين.|Event-rate proxy from log-brightness change between samples.
stereo|ثلاث مسافات تحاكي خرج عمق زوج كاميرات؛ بلا مطابقة صور.|Three simulated stereo depth ranges; no image matching.
tof|مسافة أمامية محدودة المدى تحاكي خرج زمن الرحلة.|A short axial range models the output of time of flight.
structured|ثلاث مسافات قصيرة؛ ينخفض المدى مع تدهور الرؤية.|Three short ranges approximate projected-pattern depth.
rgbd|ثلاث مسافات ولون متزامن؛ تعرض المعاينة اللون والعمق جنبًا إلى جنب.|Three depth returns plus synchronized RGB; preview shows colour and depth side by side.
laser|مسافة أول تقاطع لشعاع أمامي واحد.|Range to first intersection of one forward ray.
lidar2|خمسة أشعة أفقية تكشف العوائق على ارتفاع الحساس.|Five horizontal rays intersect obstacles at sensor height.
lidar3|تسعة أشعة في ثلاث طبقات ارتفاع لتمثيل مسح حجمي مصغّر.|Nine rays at three elevations approximate a volume scan.
doppler|تغيّر مدى الصدى بمرور الزمن؛ السالب يعني اقترابًا.|Range rate between echoes; negative indicates closing.
mmwave|ثلاث حزم مدى أمامية؛ خرْج راداري مبسّط.|Three forward range beams approximate radar returns.
sonic|أقرب صدى داخل مخروط قصير من ثلاث حزم.|Nearest echo in a short three-beam cone.
ir|قرب أمامي حتى 1.8 م؛ الحد الأقصى يعني لا رجوع أقرب.|Short forward proximity range, capped at 1.8 m.
line|انعكاس السطح تحت المركبة يزداد عند خط الخدمة.|Surface reflectance peaks on the service line.
cliff|مسافة الأرض تحت العجلة؛ زيادتها عند حافة الميدان تطلب التوقف.|Ground clearance rises at the field edge and triggers a stop.
induct|يتفعّل قرب وحدات الميدان المعدنية الممثّلة في النموذج.|Binary response in proximity to modeled metal fixtures.
cap|إشارة قرب نسبية تتأثر بالمسافة ورطوبة الوسط.|Relative proximity response varies with range and moisture.
bump|تماس ثنائي على غلاف الروبوت يطلب التوقف.|Binary hull contact interlocks motion.
tactile|عدد خلايا لمس نشطة مقدّر من تماس الغلاف.|Estimated active touch-cell count on hull contact.
skin|نسبة تنشيط جلد الروبوت عند التماس.|Simulated skin activation fraction during contact.
press|ضغط مقدّر عند التلامس، لا ضغط الهواء المحيط.|Contact pressure estimate, not ambient air pressure.
load|قوة حمل الأداة تتغير مع تمدّدها لأخذ العيّنة.|Modeled tool load increases as the sampler extends.
force|قوة الأداة وعزمها المقدّران أثناء التمدّد أو التماس.|Modeled tool force and torque during extension or contact.
mic|شدة إشارة PCM المحاكاة بوحدة dBFS؛ يمكن سماعها في المحطة.|Digital level of simulated PCM in dBFS; listen at the receiving station.
array|زاوية وصول الصوت بالنسبة إلى مقدمة الروبوت.|Sound-source bearing relative to the robot nose.
hydro|مستوى صوت مائي نسبي يتغير مع حركة المركبة وقرب المصدر.|Synthetic underwater PCM, analyzed in dBFS rather than calibrated underwater SPL.
accel|تسارع طولي وجانبي ومركبة الجاذبية في نموذج الحركة.|Longitudinal/lateral acceleration and modeled gravity.
gyro|معدل تغيّر زاوية الانعراج بالدرجة في الثانية.|Yaw rate in degrees per second.
imu|انعراج مقدّر وسرعة زاوية؛ يستخدمه توجيه المنصة.|Estimated yaw and yaw rate used by steering.
mag|متجه مجال مغناطيسي في إطار الجسم؛ بديل اتجاه لوحدة IMU.|Body-frame magnetic vector; alternative heading source.
tilt|ميل طولي وعرضي تقريبيان من الصعود والانعطاف.|Pitch and roll proxies from climb and turn.
rotary|لفات العجلة في الثانية مشتقة من سرعتها ونصف قطرها.|Wheel revolutions per second from speed and wheel radius.
linear|مشوار أداة أخذ العينة بالمليمتر.|Linear sampler extension in millimetres.
joint|زاوية مفصل الأداة تزداد مع التمدد.|Simulated tool joint angle grows with extension.
limit|مفتاح رقمي يغلق عند نهاية تمدّد الأداة.|Switch closes at full sampler travel.
gnss|إحداثيان محليان بالمتر؛ لا تثبيت تحت الماء.|Two local metre coordinates; no fix when submerged.
beacon|تموضع محلي من شبكة منارات مفترضة في ساحة التجربة.|Local position from modeled site beacon coverage.
current|تيار تقديري يتبع جهد الحركة والصعود والظرف البيئي.|Current follows drive effort, climb and disturbance.
volts|جهد طرفي يتأثر بحالة الشحن والحمل.|Terminal voltage varies with charge and load.
motorTemp|استجابة حرارية تدريجية لحمل المحرك.|Lagged motor-temperature response to drive load.
batTemp|تقدير حراري لحزمة البطارية مرتبط بحمل المنصة.|Battery-pack thermal proxy related to platform load.
vibration|شدة اهتزاز نسبية تتبع السرعة والالتفاف والاضطراب.|Vibration estimate follows speed, turning and disturbance.
airTemp|درجة حرارة الهواء قرب وحدة المعالجة.|Local air temperature near the process unit.
humidity|رطوبة نسبية تتأثر بالموقع والظرف البيئي.|Relative humidity varies with site and disturbance.
airPress|ضغط الجو المحيط، مختلف عن خرج مقياس الارتفاع.|Ambient air pressure, distinct from altitude output.
gas|حقل تركيز اصطناعي يشتد قرب المصدر؛ استعماله يخفض السرعة عند الارتفاع.|Synthetic concentration rises near source; high readings limit speed.
smoke|مؤشر كثافة دخان اصطناعي يزداد قرب المصدر.|Synthetic smoke-density index increases near source.
pm|تركيز جسيمات مقدّر من حقل الملوث الموضعي.|Particulate concentration from a local plume model.
thermal|أعلى حرارة موضعية تقريبية؛ لا صورة حرارية كاملة.|Peak-temperature proxy, not a full thermal image.
rad|عدّ نبضات محاكى مع تغيّر مكاني وتذبذب رقمي.|Simulated counts per second with spatial variation.
soilWet|محتوى مائي حجمي تقديري يتطلب إدخال المجس عند محطة.|Modeled volumetric water content; requires probe insertion.
soilTemp|حرارة التربة بعد ملامسة المجس، وليست حرارة الهواء.|Soil temperature only with the probe inserted.
soilPH|حموضة القطعة المزروعة؛ لا عينة أثناء السير والمجس مرفوع.|Plot pH; no reading with the probe retracted.
multi|مؤشر NDVI اصطناعي من الأحمر وتحت الأحمر القريب.|Synthetic NDVI from modeled red and near-infrared reflectances.
baro|ارتفاع نسبي مقدّر بالبارومتر فوق مرجع الإقلاع.|Barometric relative altitude above launch datum.
down|ارتفاع فوق سطح الأرض المستوي؛ بديل محلي للبارومتر.|Height above flat ground; local barometer fallback.
flow|سرعة زاوية للصورة من نسبة سرعة الحركة إلى الارتفاع.|Angular optical flow from ground speed divided by height.
imageSonar|تسع مسافات في مروحة صوتية؛ ليست صورة سونار خام.|Nine range bins in an acoustic fan, not a raw sonar image.
sonar|ثلاث حزم صوتية تقدّر المسافة أمام المركبة الغاطسة.|Three forward acoustic ranges for obstacle avoidance.
waterPress|ضغط مطلق يزداد مع العمق؛ منه يستنتج المتحكم عمق الغوص.|Absolute hydrostatic pressure is converted to dive depth.
dvl|سرعة طولية وجانبية ورأسية نسبةً للقاع، بشرط وجود صدى.|Bottom-referenced velocity components require a bottom return.
conduct|موصلية الماء تتغيّر مع العمق والموقع في الحقل المائي.|Water conductivity varies with depth and position.
waterTemp|حرارة الماء تتناقص مع العمق في عمود الماء المحاكى.|Water temperature decreases with depth in the modeled column.`;g.FleetNotes=Object.fromEntries(rows.split('\n').map(l=>{let [k,...v]=l.split('|');return [k,v]}));Object.assign(g.FleetNotes,g.FleetExp.notes)})(globalThis);
