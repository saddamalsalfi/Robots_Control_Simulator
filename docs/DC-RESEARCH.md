# DC Research Lab | مختبر تجارب فحص مركز البيانات

**[Unreleased / نسخة العمل](../CHANGELOG.md#unreleased)** · **Start / البدء:** افتح [html/datacenter.html](../html/datacenter.html) واختر التجربة في أعلى لوحة الأوامر. لا يحتاج العرض أو أي سيناريو إلى مفتاح أو إنترنت. لطلب خطة بصياغة حرّة من Gemini استخدم الخادم المحلي الموضّح أدناه.

| الميدان | طلب يمكن تجربته | ما الذي يتغير فعلًا؟ |
|---|---|---|
| 01 · جولة الجرد | «افحص جميع غرف مركز البيانات» | يمر الروبوت بالرفوف في ثلاث غرف (48، 38، 8 أجهزة)، ويطوي الذراع قبل العودة إلى ممر الربط ثم دخول الغرفة التالية. خيار «أكبر عدد خوادم» يقتصر على 48 جهازًا. |
| 02 · سجل الزيارات | «افحص مؤشرات الخوادم في الغرفة الأقل زيارة» | عند ضبط زيارات الوسطى على 4 تُفحص الوسطى (12 جهازًا). عند ضبطها على 9 تُفحص الغربية (8 أجهزة). القيمة 6 تعادلٌ لا ينطلق معه الروبوت. |
| 03 · هوية الخادم | «تحقق من الخادم B8» | غرفتان فيهما 36 جهازًا لكل منهما. توزّع A1–F12 على الغرفتين حسب اللاحقة: 1–6 شمالًا، و7–12 جنوبًا. ينتقي المخطط رفًا وموضعًا واحدًا ثم تُقارَن الهوية المطلوبة بالوسم المرصود في نموذج المستشعر. |
| 04 · تشخيص الحرارة | «أكد الخوادم مرتفعة الحرارة في غرفة التبريد» | مسح أول لـ16 جهازًا. تُنشأ قائمة الجولة الثانية **من القياسات الفعلية للمحاكاة** عند 48°C أو أعلى، لا من قائمة الأعطال المخفية. الواجهات المحجوبة بلا قراءة، ولا تتحول لمؤشر سلامة. افتراضيًا يعود الروبوت إلى T-06 وT-14. |

التجارب الثلاث الأولى مستوحاة من بيانات السيناريوهات في **الجدول 2** من [Cheng et al.](https://doi.org/10.1177/17298806261450661)؛ الرابعة إضافة من Robots Control Simulator. التخطيطات والأبعاد والمهمات التفصيلية تنفيذ محلي، وليست إعادة إنتاج لنتائج نشر الروبوت الحقيقي. درجات الحرارة والعوائق حتمية لتسهيل المقارنة بين التشغيلات. تنزيل JSON يحفظ الميدان، والأمر، ومصدر التخطيط، والغرف التي وصل إليها الروبوت، وأدلة كل مرور (survey/confirm).

## مستكشف المكونات | Robot workbench

اضغط **مستكشف مكوّنات الروبوت** قبل المهمة أو أثناءها. تختار القطعة بالنقر على المجسّم أو من القائمة للوصول إلى مكوّن صغير أو محجوب. اسحب لتدوير المشهد واستعمل منزلق التقريب. جرّب اختيار الليدارين ثم فصل الطبقات؛ تُعرض حزمة أشعة توضيحية. تتضمن اللوحة أيضًا الدفع، والحاسوب والشاشة، وعدسة القيادة، والذراع، ورأس الفحص، والتوقف الطارئ وشريط التلامس.

أسفل اسم الجزء تجد مدخلاته ومخرجاته ولقطة من القياسات. فتح المستكشف يجمّد زمن المهمة. **التحريك التوضيحي** يدير العجلات ويحرّك الذراع في نسخة عرض مستقلة؛ ليس أمر قيادة ولا قراءة من مهمة جارية. عند الإغلاق تستأنف المهمة حالتها السابقة، بما فيها الإيقاف المؤقت أو الطارئ.

## تشغيل Gemini | Optional Gemini planner

1. على Windows شغّل [OPEN-DC-GEMINI.cmd](../OPEN-DC-GEMINI.cmd). أو، من مجلد المشروع وبوجود Python 3، نفّذ:
   ```sh
   python geo-serve.py 8765 --gemini
   ```
2. افتح **مفاتيح المشروع** لحفظ مفتاح Gemini في ملف `.env` في جذر المشروع افتراضيًا. يستخدمه الخادم مباشرةً ويستعيده عند إعادة التشغيل دون إعادته إلى الواجهة. الملف نصّي؛ استبعده من أي نسخة تشاركها. [إعداد المفاتيح المشتركة](BRIDGE-AR.md).
3. اختر **Google Gemini ← جلب النماذج**. يطلب الخادم قائمة Google الفعلية لهذا المفتاح ويتبع صفحاتها. تُعرض النماذج التي تعلن دعم `generateContent`؛ ظهور النموذج لا يضمن توافقه مع مخرجات التخطيط المنظمة أو حصة الحساب.
4. اختر نموذجًا ثم اضغط **اختبار الاتصال**. يرسل الخادم طلب تخطيط تجريبيًا ثابتًا للخادم B8 ويتحقق من الجواب المنظم ويعرض زمن الاستجابة. قد يُحتسب الاختبار من حصة الحساب؛ لا يحرك الروبوت. بعد نجاحه اختر **اعتماد للعمل**. يُحفظ الاختيار وتستخدمه طلبات التخطيط اللاحقة، ويستعاد عند إعادة التشغيل. اختبار نموذج مختلف أو فشله لا يستبدل النموذج النشط. حدّث الاختبار إذا مضت عشر دقائق قبل الاعتماد.
5. اكتب أمر المهمة، اضغط **طلب مقترح Gemini** ثم **اعتماد الخطة والتنفيذ**. هذا اعتماد منفصل عن اختيار النموذج. الفشل لا يطلق حركة ولا يبدل النموذج تلقائيًا. لتبديل المفتاح استخدم «مفاتيح المشروع» ثم اختبر نموذجًا واعتمده من جديد.

**English:** Launch `OPEN-DC-GEMINI.cmd` or `python geo-serve.py 8765 --gemini`. Open Project keys. The helper stores credentials in a plaintext `.env` in the project root by default. It uses the new key immediately and reloads it on restart. [Settings and directory override](LOCAL-API.md#settings-and-data-flow). In Gemini mode choose **Load models → select → Test connection → Use this model**. The probe uses a small real structured generation, not a ping; only a successful candidate can replace the active planner. No model switch is necessary after restart. The helper does not return the saved Gemini key to the browser. No Python packages are required. [Model catalog](https://ai.google.dev/api/models) · [Generation API](https://ai.google.dev/api/generate-content).

**التحقق من التشغيل:** عند ظهور `DC-01` تكون واجهة الفحص قد بدأت. افتح `html/datacenter.html` مباشرة للتجربة دون خادم، أو استخدم المشغّل المشترك أعلاه للتخطيط عبر Gemini.

**Startup check:** look for `DC-01` in the camera feed. The shared helper serves all fields; the standalone planner serves the two indoor pages and their assets.

**Tests:** `node tests/dc-scenarios-test.js` (mission semantics); `python -I -B tests/dc_gemini_test.py` (HTTP and provider contract, fakes); `node tests/dc-research-browser-test.js` (real interface with a mocked provider). Also run `python -I -B tests/dc_model_settings_test.py` for persistence, discovery, testing and model activation. These tests do not authenticate a live Google account.

[لقطة فعلية لمستكشف المكوّنات أثناء عرض الليدار](images/dc-component-explorer.png)


## Deployment scale

Cheng et al., [DOI 10.1177/17298806261450661](https://doi.org/10.1177/17298806261450661), p. 10: one deployment had three server rooms of approximately 200 cabinets each. Page 9 reports more than 12,000 **devices** and 50,000 m² **across several data centers**. The actual per-site dimension, CAD layout, aisles per room and equipment per cabinet are not given. The [deployment view](../html/dc-campus.html) models exactly 200 cabinets per room as a representative value, separately from the small planning examples of Table 2.

Reconstruction in meters: three 36 × 36 m rooms in a 108 × 36 m envelope; ten rows of twenty cabinets per room; eleven longitudinal lanes per room; three through-crossways with aligned wall openings. Each cabinet has 4, 8 or 16 independently addressable simulated server positions (not a paper specification). The 3D renderer, top-down map, route solver and simulated inspection all use the same addresses and metric coordinates. A closed segment is excluded during routing; inspection requires arriving at the service position and aligning with the correct face. Temperatures and LEDs are synthetic. The large-site scenario runs offline without an API key.

Test: `node tests/dc-facility-test.js`; optional offline Edge/Chromium rendering and dispatch test: `node tests/dc-campus-browser-test.js`.

## Server patrols

In [Deployment halls](../html/dc-campus.html?lang=en), select a full sweep or filter halls, row, slot and history. **Inspected before** excludes never-seen servers; **overdue** includes them. A run checks individual slots and can drive back to base, including on early recall with **Return now**. Use 256× or 1024× for long patrols. Schedule once, hourly, daily or weekly. The local device clock triggers work, not the simulation speed. Filters are evaluated at dispatch.

The final report opens after inspection and optional docking. Print it or save as PDF via the print dialog. Reopen a snapshot from **View latest report** or **Schedules → Recent rounds**. The priority list shows up to five flagged servers. Unchecked servers never count as healthy.

Keep one visible tab open in the same browser profile and origin. Local files and localhost can have separate storage. The page does not run when closed. Missed occurrences coalesce to one per schedule at the next idle opportunity. Closing the page interrupts a running patrol. Browser storage keeps separate slot histories per rack density and the latest 30 runs. Search or export the filtered CSV (UTC timestamps); click a server address to select it. A red LED or simulated temperature ≥ 48 °C flags attention. This is a simulator extension, not a reported research result.

### جولات فحص الخوادم

افتح [موقع النشر](../html/dc-campus.html?lang=ar) وحدّد «فحص شامل» أو «مجموعة حسب شروط الفحص». اختر الغرف والصف وموضع الخادم وآخر فحص (قبل تاريخ، أو متأخر بعدد أيام، أو لم يفحص، أو عليه تنبيه). تاريخ «قبل» لا يشمل الأجهزة التي لم تفحص. «متأخرة» تشملها. أجرِ الفحص فورًا أو احفظ موعدًا لمرة واحدة، كل ساعة، يوميًا أو أسبوعيًا. تعاد مطابقة الشروط عند بدء الجولة، لا عند حفظها. يزور الروبوت الخزائن عبر الممرات ويفحص كل موضع على حدة ثم يعود إلى القاعدة عند تفعيل خيار العودة. يمكن إنهاء الجولة مبكرًا بزر «عودة الآن» مع الاحتفاظ بالقراءات. تسريع 256× أو 1024× مناسب لمشاهدة جولة طويلة.

يعرض النظام تقريرًا نهائيًا تلقائيًا بعد انتهاء الفحص والعودة إذا فُعّلت. يمكنك طباعته أو حفظه بصيغة PDF من نافذة الطباعة، أو فتحه لاحقًا من «عرض آخر تقرير فحص» أو «جدولة الفحص ← آخر الجولات». يعرض التقرير أولوية المراجعة لأهم خمسة تنبيهات، ولا يَعُدّ الخوادم غير المفحوصة سليمة.

المواعيد بتوقيت الجهاز وليست بتوقيت المحاكاة؛ افتح الصفحة نفسها في تبويب واحد من المتصفح نفسه. يعمل المؤقت عندما تكون الصفحة ظاهرة، ويؤجَّل الإطلاق أثناء مهمة أو عند فتح حوار إعداد. عند العودة يُنفَّذ موعد فائت واحد لكل جدول، وليس كل التكرارات الفائتة. إغلاق الصفحة يقطع الجولة الجارية. تُحفظ آخر قراءة لكل خادم وعدد الفحوص بحسب كثافة الخزانة، وآخر 30 جولة محليًا. قد يكون تخزين ملف محلي منفصلًا عن تخزين خادم localhost. يمكنك البحث في السجل، اختيار عنوان لإعادة فحصه، أو تصدير نتائج المرشح بصيغة CSV (UTC). التنبيه لحرارة محاكاة ≥ 48 °C أو مؤشر أحمر. هذه إضافة تدريبية وليست نتيجة منشورة في الورقة.

**Tests / التحقق:** `node tests/dc-patrol-test.js` · `node tests/dc-patrol-browser-test.js`.
