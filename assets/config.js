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
  PUBLIC_URL: "https://ugei-eg.github.io/vendors/",

  /* 3) بيانات الشركة */
  company: {
    short: "UGEI",
    nameEn: "United Group for Engineering & Investments",
    nameAr: "المجموعة المتحدة للهندسة والاستثمار",
    division: "All Construction Works · Fit-Out",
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
    projectsCount: 170,
    isoCount: 4,
    grade: { en: "First-Grade Classified Contractor", ar: "مقاول مصنّف فئة أولى" },
    about:
      "We do not just provide services; we build long-lasting partnerships through resourceful engineering and professional credibility. " +
      "Backed by more than two decades in the field and over 170 completed projects, UGEI is a First-Grade classified contractor delivering construction and fit-out works across Egypt, from structure and facades to finishes, MEP and furniture.",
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
      { en: "Construction & Fit-Out", text: "End-to-end delivery under one roof: concrete and civil works, facades and glazing, full MEP and light-current works, and high-standard finishing for partitions, walls, floors and ceilings, managed through programme, site progress and payment certificates." },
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
    { group: "أعمال إنشائية ومدنية", items: ["اعمال خرسانات", "أعمال الحفر والردم", "أعمال المباني (طوب وبلوك)", "أعمال المحارة", "أعمال الهياكل المعدنية (Steel Structure)", "أعمال الهدم والإزالة", "أعمال العزل", "اعمال اسفلت", "اعمال الجراجات"] },
    { group: "أرضيات ورخام", items: ["أعمال الرخام", "أعمال السيراميك والبورسلين", "أرضيات خشبية باركية - HPL - HDF", "أعمال موكيت", "أعمال الأرضيات الإيبوكسي", "أعمال الأرضيات المرفوعة (Raised Floor)", "شركات ارضيات ملاعب"] },
    { group: "تشطيبات", items: ["أعمال الدهانات", "اعمال ورق حائط", "أعمال الكرنيش و GRC", "أعمال تجاليد الموزاييك"] },
    { group: "زجاج وواجهات", items: ["أعمال الواجهات الزجاجية (Curtain Wall)", "أعمال الواجهات الحجرية", "Aluminum Clading", "أعمال الالمونيوم", "أعمال السيكوريت", "أعمال فيلم الحماية", "أعمال فواصل الاكسسوارات وكاسرات الشمس"] },
    { group: "جبس وقواطيع", items: ["أعمال الجبسية", "أعمال قواطيع", "أعمال قواطيع الحمامات"] },
    { group: "نجارة وأثاث", items: ["أعمال الخشبية", "أعمال الفرش", "أعمال Lockers", "أعمال الكوريان", "أعمال تجهيزات المطابخ", "اعمال الستائر"] },
    { group: "معادن وأبواب", items: ["أعمال الاستنليس ستيل", "أعمال الحديد", "أعمال الابواب الحديد", "أبواب حماية منزلقة"] },
    { group: "كهروميكانيكال (MEP)", items: ["MEP", "أعمال الكهرباء", "أعمال التكييف والتهوية (HVAC)", "أعمال الصحي والصرف", "أعمال مكافحة الحريق", "أعمال التيار الخفيف", "أعمال الإضاءة (Lighting)", "أعمال الاسنسير", "اعمال الغلايات والمغسلة"] },
    { group: "توريدات", items: ["توريدات عمومية", "أعمال التوريدات - مبانى - سيراميك - قراميط"] },
    { group: "أعمال خارجية ومتخصصة", items: ["Landscape", "أعمال الزرع", "أعمال حمام السباحة", "Tent Works", "GYM & SPA Equipment", "اعمال عزل رصاص لغرف الاشعة", "اعمال متخصصة سفارات"] },
    { group: "متنوعة", items: ["أعمال الاكريليك واللافتات", "أعمال اكسسوارات", "أعمال المتنوعة"] }
  ],

  /* 5) الاستشاريين ومديري المشروعات اللي المقاول ممكن يكون اشتغل تحت إشرافهم */
  consultantGroups: [
    { group: "إدارة مشروعات واستشارات عقارية", items: ["JLL", "CBRE / CBRE Excellerate", "Savills", "Knight Frank", "Cushman & Wakefield Core", "Turner & Townsend", "Hill International"] },
    { group: "مكاتب تصميم واستشاريين", items: ["Design Point", "The Studio", "MB Design", "Al Sadeem", "ECG", "Dar Al-Handasah", "ACE Moharram-Bakhoum", "Hamza Associates", "Sabbour"] }
  ],

  vendorTypes: [
    { value: "subcontractor", label: "مقاول باطن (مصنعية / تنفيذ)", en: "Subcontractor (labour / execution)" },
    { value: "supply_install", label: "مقاول توريد وتركيب", en: "Supply & install contractor" },
    { value: "supplier", label: "مورد خامات / معدات", en: "Materials / equipment supplier" },
    { value: "manufacturer", label: "مصنع / ورشة تصنيع", en: "Factory / workshop" }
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
    { key: "cr",      label: "السجل التجاري",          hint: "صورة واضحة للوجهين",          en: "Commercial Register", hint_en: "Clear copy of both sides", required: true,  multiple: false },
    { key: "tax",     label: "البطاقة الضريبية",        hint: "صورة واضحة للوجهين",             en: "Tax Card", hint_en: "Clear copy of both sides", required: true,  multiple: false },
    { key: "vat",     label: "شهادة القيمة المضافة",    hint: "في حالة التسجيل",                    en: "VAT Certificate", hint_en: "If registered", required: false, multiple: false },
    { key: "profile", label: "ملف سابقة الأعمال / بروفايل الشركة", hint: "إن تجاوز 10 ميجابايت أضف رابطًا في الخانة أعلاه", en: "Company profile / track record", hint_en: "If over 10 MB, add a link in the field above", required: false, multiple: false },
    { key: "photos",  label: "صور من شغل سابق",         hint: "لحد 6 صور",                  en: "Photos of past work", hint_en: "Up to 6 photos", required: false, multiple: true, max: 6 }
  ],

  certifications: ["ISO 9001", "ISO 45001", "ISO 14001", "لا يوجد"],

  /* الترجمة الإنجليزية للقوائم (القيمة اللي بتتحفظ بتفضل بالعربي) */
  EN: {
    "أعمال إنشائية ومدنية": "Civil & Structural Works", "أرضيات ورخام": "Flooring & Marble", "تشطيبات": "Finishes",
    "زجاج وواجهات": "Glass & Facades", "جبس وقواطيع": "Gypsum & Partitions", "نجارة وأثاث": "Joinery & Furniture",
    "معادن وأبواب": "Metal Works & Doors", "كهروميكانيكال (MEP)": "MEP", "توريدات": "Supplies",
    "أعمال خارجية ومتخصصة": "External & Specialist Works", "متنوعة": "Miscellaneous",
    "اعمال خرسانات": "Concrete Works", "أعمال الحفر والردم": "Excavation & Backfilling", "أعمال المباني (طوب وبلوك)": "Masonry (Brick & Block)",
    "أعمال المحارة": "Plastering", "أعمال الهياكل المعدنية (Steel Structure)": "Steel Structure", "أعمال الهدم والإزالة": "Demolition & Removal",
    "أعمال العزل": "Insulation & Waterproofing", "اعمال اسفلت": "Asphalt Works", "اعمال الجراجات": "Car Park Works",
    "أعمال الرخام": "Marble Works", "أعمال السيراميك والبورسلين": "Ceramic & Porcelain Tiling", "أرضيات خشبية باركية - HPL - HDF": "Wooden Flooring (Parquet / HPL / HDF)",
    "أعمال موكيت": "Carpet Works", "أعمال الأرضيات الإيبوكسي": "Epoxy Flooring", "أعمال الأرضيات المرفوعة (Raised Floor)": "Raised Access Flooring",
    "شركات ارضيات ملاعب": "Sports Flooring", "أعمال الدهانات": "Painting Works", "اعمال ورق حائط": "Wallpaper Works",
    "أعمال الكرنيش و GRC": "Cornices & GRC", "أعمال تجاليد الموزاييك": "Mosaic Cladding",
    "أعمال الواجهات الزجاجية (Curtain Wall)": "Glass Facades (Curtain Wall)", "أعمال الواجهات الحجرية": "Stone Facades", "Aluminum Clading": "Aluminium Cladding",
    "أعمال الالمونيوم": "Aluminium Works", "أعمال السيكوريت": "Tempered Glass (Securit)", "أعمال فيلم الحماية": "Glass Films",
    "أعمال فواصل الاكسسوارات وكاسرات الشمس": "Louvres & Sun Breakers", "أعمال الجبسية": "Gypsum & Ceilings", "أعمال قواطيع": "Partitions",
    "أعمال قواطيع الحمامات": "Toilet Cubicles", "أعمال الخشبية": "Wooden Works & Joinery", "أعمال الفرش": "Furniture",
    "أعمال Lockers": "Lockers", "أعمال الكوريان": "Corian Works", "أعمال تجهيزات المطابخ": "Kitchen Equipment", "اعمال الستائر": "Curtains & Blinds",
    "أعمال الاستنليس ستيل": "Stainless Steel Works", "أعمال الحديد": "Steel / Metal Works", "أعمال الابواب الحديد": "Steel Doors",
    "أبواب حماية منزلقة": "Sliding Security Doors", "MEP": "MEP (General)", "أعمال الكهرباء": "Electrical Works",
    "أعمال التكييف والتهوية (HVAC)": "HVAC", "أعمال الصحي والصرف": "Plumbing & Drainage", "أعمال مكافحة الحريق": "Fire Fighting",
    "أعمال التيار الخفيف": "Light Current / ELV", "أعمال الإضاءة (Lighting)": "Lighting", "أعمال الاسنسير": "Elevators",
    "اعمال الغلايات والمغسلة": "Boilers & Laundry", "توريدات عمومية": "General Supplies", "أعمال التوريدات - مبانى - سيراميك - قراميط": "Building Materials Supply",
    "Landscape": "Landscape", "أعمال الزرع": "Planting", "أعمال حمام السباحة": "Swimming Pools", "Tent Works": "Tent Works",
    "GYM & SPA Equipment": "Gym & Spa Equipment", "اعمال عزل رصاص لغرف الاشعة": "Lead Shielding for X-Ray Rooms", "اعمال متخصصة سفارات": "Embassy Specialist Works",
    "أعمال الاكريليك واللافتات": "Acrylic & Signage", "أعمال اكسسوارات": "Accessories", "أعمال المتنوعة": "Other Works",
    "إدارة مشروعات واستشارات عقارية": "Project managers & real-estate advisors", "مكاتب تصميم واستشاريين": "Design consultants",
    "منشأة فردية": "Sole proprietorship", "شركة أشخاص (تضامن / توصية)": "Partnership", "شركة ذات مسؤولية محدودة": "LLC",
    "شركة مساهمة": "Joint-stock company", "أخرى": "Other",
    "القاهرة الكبرى": "Greater Cairo", "الإسكندرية والساحل الشمالي": "Alexandria & North Coast", "الدلتا": "Delta",
    "مدن القناة وسيناء": "Canal cities & Sinai", "الصعيد": "Upper Egypt", "البحر الأحمر": "Red Sea", "كل الجمهورية": "All Egypt",
    "أقل من مليون جنيه": "Under EGP 1M", "1 – 5 مليون": "EGP 1 – 5M", "5 – 20 مليون": "EGP 5 – 20M", "20 – 50 مليون": "EGP 20 – 50M", "أكثر من 50 مليون": "Over EGP 50M",
    "القاهرة": "Cairo", "الجيزة": "Giza", "القليوبية": "Qalyubia", "الإسكندرية": "Alexandria", "البحيرة": "Beheira", "مطروح": "Matrouh",
    "دمياط": "Damietta", "الدقهلية": "Dakahlia", "كفر الشيخ": "Kafr El Sheikh", "الغربية": "Gharbia", "المنوفية": "Monufia",
    "الشرقية": "Sharqia", "بورسعيد": "Port Said", "الإسماعيلية": "Ismailia", "السويس": "Suez", "شمال سيناء": "North Sinai",
    "جنوب سيناء": "South Sinai", "الفيوم": "Faiyum", "بني سويف": "Beni Suef", "المنيا": "Minya", "أسيوط": "Assiut", "سوهاج": "Sohag",
    "قنا": "Qena", "الأقصر": "Luxor", "أسوان": "Aswan", "الوادي الجديد": "New Valley", "لا يوجد": "None",
    "الجودة": "Quality", "السلامة والصحة المهنية": "Occupational Health & Safety", "البيئة": "Environment"
  },

  MAX_FILE_MB: 10
};
