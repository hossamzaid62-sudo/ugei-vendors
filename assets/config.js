/* =========================================================
   UGEI Vendor Registration — الإعدادات
   ده الملف الوحيد اللي محتاج تعدّل فيه غالبًا.
   ========================================================= */

window.APP_CONFIG = {
  /* 1) بيانات Supabase — من Project Settings > API
        لو فاضيين، الموقع بيشتغل "عرض تجريبي" من غير ما يحفظ حاجة. */
  SUPABASE_URL: "https://qdobcwbmqrcdhimucdad.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_5d16ELPmDxS3Tgvotx4ZhQ_QZ518d0R",

  /* الدخول للوحة الإدارة مسموح فقط لإيميلات الدومين ده (ومتحقق منه كمان في قاعدة البيانات) */
  ADMIN_EMAIL_DOMAIN: "ugei.com.eg",

  /* 2) لينك صفحة التسجيل بعد الرفع (للـ QR). لو فاضي بياخد لينك الصفحة الحالية. */
  PUBLIC_URL: "https://hossamzaid62-sudo.github.io/ugei-vendors/",

  /* 3) بيانات الشركة */
  company: {
    short: "UGEI",
    nameEn: "United Group for Engineering & Investments",
    nameAr: "المجموعة المتحدة للهندسة والاستثمار",
    division: "Fit-Out Division",
    tagline: "Investing in Trust",
    motto: "Built on Expertise. Driven by Values.",
    logo: "assets/logo.png",
    /* صورة شاشة الترحيب (الافتتاحية). حط الصورة في assets/img وغيّر الاسم هنا */
    welcomeImage: "assets/img/welcome-1.jpg",
    welcomeImage2: "assets/img/welcome-2.jpg",
    website: "https://www.ugei.com.eg",
    phone: "+20 26 110 2213",
    email: "info@ugei.com.eg",
    address: "كايرو بيزنس بارك، مبنى K25، شارع النصر، القاهرة الجديدة",
    addressUnit: "Cairo Business Park, Building K25, Units 36A & 36B",
    hours: "الأحد – الخميس، 8:00 ص – 5:30 م",
    years: "+20",
    about:
      "We do not just provide services; we build long-lasting partnerships through resourceful engineering and professional credibility. " +
      "Backed by more than two decades in the field, UGEI stands at the forefront of the commercial and industrial office fit-out sector in Egypt.",
    about2:
      "Guided by a veteran management team, we act as a single point of accountability for our clients, from design through delivery to facility management. " +
      "Our standards are only as strong as the contractors and suppliers who build with us.",
    values: [
      { en: "Integrity", icon: "shield" },
      { en: "Reliability", icon: "hand" },
      { en: "Excellence", icon: "star" },
      { en: "Tailored Solutions", icon: "city" }
    ],
    lifecycle: [
      { en: "Design Consultancy", text: "Translating the client's vision into a technically precise design: operational and budget alignment, architectural zoning, detailed specifications, material sampling and bespoke lighting plans." },
      { en: "Fit-Out Projects", text: "End-to-end delivery under one roof: construction management of programme, site progress and payment certificates, full MEP and light-current works, and high-standard finishing for partitions, walls, floors and ceilings." },
      { en: "Office Furniture & Joinery", text: "Bespoke joinery, doors, cladding and wooden partitions engineered to match the fit-out, alongside custom-made and imported furniture sourced from premium local and international manufacturers." },
      { en: "Facility Management", text: "Lifecycle asset protection and operational support after handover, keeping every space performing the way it was designed to." }
    ],
    iso: [
      { code: "ISO 9001:2015", ar: "الجودة" },
      { code: "ISO 45001:2018", ar: "السلامة والصحة المهنية" },
      { code: "ISO 14001:2015", ar: "البيئة" }
    ],
    projects: [
      { img: "assets/img/visa.jpg", name: "VISA HQ", loc: "Cairo Festival City" },
      { img: "assets/img/honeywell.jpg", name: "Honeywell HQ", loc: "Cairo Festival City" },
      { img: "assets/img/astellas.jpg", name: "Astellas HQ", loc: "Mivida, New Cairo" },
      { img: "assets/img/gsk.jpg", name: "GSK Egypt HQ", loc: "New Cairo" },
      { img: "assets/img/acud.jpg", name: "ACUD HQ", loc: "New Administrative Capital" },
      { img: "assets/img/mars.jpg", name: "MARS HQ", loc: "Cairo Festival City" },
      { img: "assets/img/uc.jpg", name: "UC Developments HQ", loc: "Maxim Mall, New Cairo" },
      { img: "assets/img/mediterraneo.jpg", name: "Mediterraneo HQ", loc: "Cairo Festival City" },
      { img: "assets/img/philips.jpg", name: "Philips HQ", loc: "Cairo Festival City" },
      { img: "assets/img/edge.jpg", name: "Edge Innovation Center", loc: "New Cairo" },
      { img: "assets/img/informa.jpg", name: "Informa Cairo II", loc: "Cairo Festival City" },
      { img: "assets/img/coffee.jpg", name: "Coffee Fellows", loc: "West Mark, Zayed" }
    ],
    clientsLine: "UC Developments · MARS · ACUD · Visa · Astellas · Halawani Ekhwan · I-Score · Honeywell · GSK · Johnson Controls · APACHE · Philips · Saipem · Informa"
  },

  /* 4) البنود — نفس أسماء البنود في شيت المقاولين بتاع الشركة (47 بند).
        التقسيم لمجموعات للعرض بس. اسم البند هو اللي بيتحفظ، فلو غيرته غيّره في الشيت كمان. */
  tradeGroups: [
    { group: "توريدات", items: ["توريدات عمومية", "أعمال التوريدات - مبانى - سيراميك - قراميط"] },
    { group: "أعمال مدنية وتشطيبات", items: ["اعمال خرسانات", "أعمال العزل", "أعمال الدهانات", "اعمال ورق حائط", "أعمال الكرنيش و GRC", "أعمال تجاليد الموزاييك", "اعمال اسفلت", "اعمال الجراجات"] },
    { group: "أرضيات ورخام", items: ["أعمال الرخام", "أرضيات خشبية باركية - HPL - HDF", "أعمال موكيت", "شركات ارضيات ملاعب"] },
    { group: "جبس وقواطيع وزجاج", items: ["أعمال الجبسية", "أعمال قواطيع", "أعمال قواطيع الحمامات", "أعمال السيكوريت", "أعمال فيلم الحماية"] },
    { group: "نجارة وأثاث", items: ["أعمال الخشبية", "أعمال الفرش", "أعمال Lockers", "أعمال الكوريان", "أعمال تجهيزات المطابخ", "اعمال الستائر"] },
    { group: "ألومنيوم ومعادن", items: ["أعمال الالمونيوم", "Aluminum Clading", "أعمال الاستنليس ستيل", "أعمال الحديد", "أعمال الابواب الحديد", "أبواب حماية منزلقة", "أعمال فواصل الاكسسوارات وكاسرات الشمس"] },
    { group: "كهروميكانيكال (MEP)", items: ["MEP", "أعمال الإضاءة (Lighting)", "أعمال الاسنسير", "اعمال الغلايات والمغسلة"] },
    { group: "أعمال خارجية ومتخصصة", items: ["Landscape", "أعمال الزرع", "أعمال حمام السباحة", "Tent Works", "GYM & SPA Equipment", "اعمال عزل رصاص لغرف الاشعة", "اعمال متخصصة سفارات"] },
    { group: "متنوعة", items: ["أعمال الاكريليك واللافتات", "أعمال اكسسوارات", "أعمال المتنوعة"] }
  ],

  /* 5) الاستشاريين ومديري المشروعات اللي المقاول ممكن يكون اشتغل تحت إشرافهم */
  consultantGroups: [
    { group: "إدارة مشروعات واستشارات عقارية", items: ["JLL", "CBRE / CBRE Excellerate", "Savills", "Knight Frank", "Cushman & Wakefield Core", "Turner & Townsend", "Hill International"] },
    { group: "مكاتب تصميم واستشاريين", items: ["Design Point", "The Studio", "MB Design", "Al Sadeem", "ECG", "Dar Al-Handasah", "ACE Moharram-Bakhoum", "Hamza Associates", "Sabbour"] }
  ],

  vendorTypes: [
    { value: "subcontractor", label: "مقاول باطن (مصنعية / تنفيذ)" },
    { value: "supply_install", label: "مقاول توريد وتركيب" },
    { value: "supplier", label: "مورد خامات / معدات" },
    { value: "manufacturer", label: "مصنع / ورشة تصنيع" }
  ],
  /* لأنواع مش بتظهر في الفورم (زي الشركات المستوردة من الشيت) */
  extraTypeLabels: { unclassified: "غير محدد" },

  legalForms: ["منشأة فردية", "شركة أشخاص (تضامن / توصية)", "شركة ذات مسؤولية محدودة", "شركة مساهمة", "أخرى"],

  regions: ["القاهرة الكبرى", "الإسكندرية والساحل الشمالي", "الدلتا", "مدن القناة وسيناء", "الصعيد", "البحر الأحمر", "كل الجمهورية"],

  projectRanges: ["أقل من مليون جنيه", "1 – 5 مليون", "5 – 20 مليون", "20 – 50 مليون", "أكثر من 50 مليون"],

  governorates: [
    "القاهرة", "الجيزة", "القليوبية", "الإسكندرية", "البحيرة", "مطروح", "دمياط", "الدقهلية",
    "كفر الشيخ", "الغربية", "المنوفية", "الشرقية", "بورسعيد", "الإسماعيلية", "السويس",
    "شمال سيناء", "جنوب سيناء", "الفيوم", "بني سويف", "المنيا", "أسيوط", "سوهاج",
    "قنا", "الأقصر", "أسوان", "البحر الأحمر", "الوادي الجديد"
  ],

  /* المستندات المطلوبة. required = إجباري */
  documents: [
    { key: "cr",      label: "السجل التجاري",          hint: "صورة واضحة للوجهين",          required: true,  multiple: false },
    { key: "tax",     label: "البطاقة الضريبية",        hint: "صورة واضحة للوجهين",             required: true,  multiple: false },
    { key: "vat",     label: "شهادة القيمة المضافة",    hint: "في حالة التسجيل",                    required: false, multiple: false },
    { key: "profile", label: "ملف سابقة الأعمال / بروفايل الشركة", hint: "إن تجاوز 10 ميجابايت أضف رابطًا في الخانة أعلاه", required: false, multiple: false },
    { key: "photos",  label: "صور من شغل سابق",         hint: "لحد 6 صور",                  required: false, multiple: true, max: 6 }
  ],

  certifications: ["ISO 9001", "ISO 45001", "ISO 14001", "لا يوجد"],

  MAX_FILE_MB: 10
};
