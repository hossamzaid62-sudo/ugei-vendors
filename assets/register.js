(function () {
  "use strict";
  const C = window.APP_CONFIG;
  const DEMO = !C.SUPABASE_URL || !C.SUPABASE_ANON_KEY;
  const DRAFT_KEY = "ugei_vendor_draft_v1";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const toLatin = (s) => String(s ?? "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));

  /* ---------------- language ---------------- */
  const LANG_KEY = "ugei_lang";
  let savedLang = null;
  try { savedLang = localStorage.getItem(LANG_KEY); } catch (e) {}
  const qLang = (new URLSearchParams(location.search).get("lang") || "").toLowerCase();
  const setLang = (l) => { try { localStorage.setItem(LANG_KEY, l); } catch (e) {} };

  /* opening sequence: الافتتاحية بتنتهي باختيار اللغة */
  const co0 = C.company;
  const intro = $("#intro");
  let seen = false;
  try { seen = sessionStorage.getItem("ugei_intro") === "1"; } catch (e) {}
  if (co0.welcomeImage) intro.style.setProperty("--wimg", `url("${new URL(co0.welcomeImage, location.href).href}")`);
  if (co0.welcomeImage2) intro.style.setProperty("--wimg2", `url("${new URL(co0.welcomeImage2, location.href).href}")`);
  if (qLang === "en" || qLang === "ar") { setLang(qLang); seen = true; }
  if (seen || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    intro.remove();
    start(qLang || savedLang || "ar", true);
  } else {
    document.documentElement.style.overflow = "hidden";
    document.body.classList.add("intro-on");
    let ended = false;
    const end = () => {
      if (ended) return; ended = true;
      intro.classList.add("out");
      document.documentElement.style.overflow = "";
      setTimeout(() => document.body.classList.remove("intro-on"), 350);
      setTimeout(() => intro.classList.add("done"), 1200);
    };
    $$("#langs [data-lang]").forEach((b) => b.addEventListener("click", () => {
      const l = b.dataset.lang;
      setLang(l);
      try { sessionStorage.setItem("ugei_intro", "1"); } catch (e) {}
      start(l, false);
      end();
    }));
  }

  function start(LANG, quick) {
  const EN = LANG === "en";
  const L = (ar, en) => (EN ? en : ar);
  const T = (s) => (EN ? (C.EN && C.EN[s]) || s : s);
  const SEP = EN ? ", " : "، ";
  if (EN) {
    document.documentElement.lang = "en"; document.documentElement.dir = "ltr";
    document.title = "Contractors & Suppliers Registration | UGEI";
    $$("[data-en]").forEach((el) => { el.innerHTML = el.dataset.en; });
  }
  $("#langBtn").textContent = EN ? "العربية" : "English";
  $("#langBtn").onclick = (e) => { e.preventDefault(); setLang(EN ? "ar" : "en"); try { sessionStorage.setItem("ugei_intro", "1"); } catch (x) {} location.href = location.pathname + "?lang=" + (EN ? "ar" : "en"); };

  /* ---------------- company identity ---------------- */
  const co = C.company;
  const logo = $("#logo");
  logo.src = co.logo || "";
  logo.onerror = () => $("#brand").classList.add("no-img");
  if (!co.logo) $("#brand").classList.add("no-img");
  $("#brandName").textContent = co.nameEn;
  $("#brandDiv").textContent = co.division;
  $("#aboutText").textContent = co.about;
  $("#aboutText2").textContent = co.about2 || "";
  const ICONS = {
    shield: '<path d="M12 3l7 3v5c0 4.4-3 8.3-7 9.5C8 19.3 5 15.4 5 11V6l7-3z"/><path d="M9 11.5l2 2 4-4"/>',
    hand: '<path d="M3 12l4-4 3 2 3-2 4 1 4 3"/><path d="M7 8l-1 6 4 4 2-1 2 1 3-3"/><path d="M10 14l2 2M12 12l2.5 2.5"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5z"/>',
    city: '<path d="M4 21V10h5v11M9 21V5h6v16M15 21v-8h5v8M3 21h18"/><path d="M11 8h2M11 11h2M11 14h2M6 13h1M17 16h1"/>'
  };
  $("#values").innerHTML = (co.values || []).map((v) => `<div class="val"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[v.icon] || ""}</svg><span>${esc(v.en)}</span></div>`).join("");
  $("#lifecycle").innerHTML = (co.lifecycle || []).map((d, i) => `<div class="card en-card" dir="ltr"><span class="n">0${i + 1}</span><small>Phase ${i + 1}</small><h3>${esc(d.en)}</h3><p>${esc(d.text)}</p></div>`).join("");
  $("#isoList").innerHTML = (co.iso || []).map((d) => `<div><b>${esc(d.code)}</b><span>${esc(T(d.ar))}</span></div>`).join("");
  $("#projectsGrid").innerHTML = (co.projects || []).map((d) => `<figure class="proj"><img src="${esc(d.img)}" alt="${esc(d.name)}" loading="lazy"><figcaption><b>${esc(d.name)}</b><span>${esc(d.loc)}</span></figcaption></figure>`).join("");
  $("#clientsLine").textContent = co.clientsLine || "";
  const names = (co.clientsLine || "").split("·").map((x) => x.trim()).filter(Boolean);
  $("#ticker").innerHTML = names.concat(names).map((n) => `<span>${esc(n)}</span>`).join("");

  /* header over hero */
  const tb = $("#topbar");
  const onScroll = () => tb.classList.toggle("over", window.scrollY < window.innerHeight * 0.75 - 70);
  onScroll(); window.addEventListener("scroll", onScroll, { passive: true });

  /* reveal + counters */
  const io = "IntersectionObserver" in window ? new IntersectionObserver((ents) => ents.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add("in"); io.unobserve(en.target);
  }), { threshold: 0.12 }) : null;
  $$(".reveal").forEach((el) => io ? io.observe(el) : el.classList.add("in"));
  setTimeout(() => $$("[data-count]").forEach((el) => {
    const to = +el.dataset.count, suf = el.dataset.suffix || "", t0 = performance.now(), dur = 1400;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + suf; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), quick ? 900 : 1300);
  $("#fName").textContent = co.nameEn + " (" + co.short + ")";
  $("#fAbout").textContent = (EN ? co.nameEn : co.nameAr) + " – " + co.division;
  $("#fContact").innerHTML = `<div><a class="ltr" href="tel:${esc(co.phone.replace(/\s/g, ""))}">${esc(co.phone)}</a></div><div><a href="mailto:${esc(co.email)}">${esc(co.email)}</a></div><div><a href="${esc(co.website)}" target="_blank" rel="noopener">${esc(co.website.replace(/^https?:\/\//, ""))}</a></div>`;
  $("#fAddress").innerHTML = EN ? `<div>${esc(co.addressUnit || "")}</div><div>New Cairo, Egypt</div><div style="margin-top:6px">Sunday – Thursday, 8:00 AM – 5:30 PM</div>` : `<div>${esc(co.address)}</div>${co.addressUnit ? `<div class="ltr" style="display:block;text-align:right">${esc(co.addressUnit)}</div>` : ""}<div style="margin-top:6px">${esc(co.hours)}</div>`;
  $("#fCopy").textContent = "© " + new Date().getFullYear() + " " + co.nameEn;
  if (DEMO) $("#demoBanner").hidden = false;

  /* ---------------- build form ---------------- */
  const STEPS = [
    { id: "company", title: L("الشركة", "Company") },
    { id: "scope", title: L("مجال العمل", "Scope") },
    { id: "exp", title: L("الخبرة والعملاء", "Experience") },
    { id: "docs", title: L("المستندات", "Documents") },
    { id: "review", title: L("المراجعة والإرسال", "Review & submit") }
  ];

  const field = (name, label, opts = {}) => {
    const { type = "text", req = false, full = false, hint = "", en = "", ph = "", attrs = "" } = opts;
    let input;
    if (type === "select") {
      input = `<select id="f_${name}" name="${name}" ${req ? "required" : ""}><option value="">${L("اختر…", "Select…")}</option>${opts.options.map((o) => `<option value="${esc(o)}">${esc(T(o))}</option>`).join("")}</select>`;
    } else if (type === "textarea") {
      input = `<textarea id="f_${name}" name="${name}" placeholder="${esc(ph)}" ${attrs}></textarea>`;
    } else {
      input = `<input id="f_${name}" name="${name}" type="${type}" placeholder="${esc(ph)}" ${req ? "required" : ""} ${attrs}>`;
    }
    return `<div class="field ${full ? "full" : ""}" data-f="${name}">
      <label for="f_${name}">${esc(label)}${req ? ' <span class="req">*</span>' : ""}${en && !EN ? `<span class="en">${esc(en)}</span>` : ""}</label>
      ${input}${hint ? `<div class="hint">${esc(hint)}</div>` : ""}<div class="err"></div></div>`;
  };

  const thisYear = new Date().getFullYear();
  const panes = [];

  panes.push(`<h3>${L("بيانات الشركة ومسؤول التواصل", "Company & contact person")}</h3><p class="pane-sub">${L("البيانات الأساسية للشركة ووسائل التواصل.", "Basic company details and how to reach you.")}</p>
  <div class="grid">
    ${field("company_name_ar", L("اسم الشركة بالعربية", "Company name"), { req: true, en: "Company name (AR)", ph: L("كما هو مدوّن في السجل التجاري", "As shown on the Commercial Register") })}
    ${field("company_name_en", L("اسم الشركة بالإنجليزية", "Company name in English (if different)"), { en: "Company name (EN)", attrs: 'dir="ltr"' })}
    ${field("legal_form", L("الشكل القانوني", "Legal form"), { type: "select", req: true, options: C.legalForms })}
    ${field("established_year", L("سنة التأسيس", "Year established"), { type: "text", ph: L("مثال: 2012", "e.g. 2012"), attrs: 'inputmode="numeric" maxlength="4"' })}
    ${field("governorate", L("المحافظة (المقر الرئيسي)", "Governorate (head office)"), { type: "select", req: true, options: C.governorates })}
    ${field("address", L("العنوان", "Address"), { ph: L("المنطقة / الشارع", "Area / street") })}
    ${field("website", L("الموقع الإلكتروني أو صفحة الشركة", "Website or company page"), { type: "url", full: true, ph: "https://" })}
  </div>
  <h3 style="margin-top:30px;font-size:1.05rem">${L("مسؤول التواصل", "Contact person")}</h3>
  <div class="grid" style="margin-top:14px">
    ${field("contact_name", L("الاسم", "Name"), { req: true })}
    ${field("contact_title", L("الوظيفة", "Job title"), { ph: L("مدير عام / مهندس / مسؤول مبيعات", "General manager / engineer / sales") })}
    ${field("mobile", L("رقم المحمول", "Mobile number"), { type: "tel", req: true, ph: "01xxxxxxxxx", attrs: 'inputmode="tel"' })}
    ${field("whatsapp", L("رقم الواتساب", "WhatsApp number"), { type: "tel", ph: L("إن كان مختلفًا عن رقم المحمول", "If different from mobile"), attrs: 'inputmode="tel"' })}
    ${field("email", L("البريد الإلكتروني", "Email"), { type: "email", full: true, ph: "name@company.com" })}
  </div>`);

  const tradeGroupsHtml = C.tradeGroups.map((g, gi) => `
    <details class="trade-group" ${gi === 0 ? "open" : ""} data-group="${gi}">
      <summary><span>${esc(T(g.group))}<span class="count"></span></span></summary>
      <div class="chips">${g.items.map((t) => `<label class="chip" data-trade="${esc(t + " " + T(t))}"><input type="checkbox" name="trades" value="${esc(t)}"><span>${esc(T(t))}</span></label>`).join("")}</div>
    </details>`).join("");

  panes.push(`<h3>${L("مجال العمل", "Scope of work")}</h3><p class="pane-sub">${L("حدد نوع الشركة والبنود التي تعمل بها. يمكن اختيار أكثر من بند.", "Select your company type and the trades you work in. You can pick more than one.")}</p>
  <div class="field" data-f="vendor_type" style="margin-bottom:22px"><span class="lbl">${L("نوع الشركة", "Company type")} <span class="req">*</span></span>
    <div class="radio-cards">${C.vendorTypes.map((v) => `<label><input type="radio" name="vendor_type" value="${v.value}"><div>${esc(EN ? v.en || v.label : v.label)}</div></label>`).join("")}</div>
    <div class="err"></div></div>
  <div class="field" data-f="trades"><span class="lbl">${L("تصنيف الشركة (البنود)", "Trades / classification")} <span class="req">*</span></span>
    <div class="hint" style="margin:0 0 10px">${L("اختر تصنيفًا واحدًا على الأقل. إن لم تجد تصنيفك، أضفه من الخانة أسفل القائمة.", "Select at least one trade. If yours is not listed, add it in the box below the list.")}</div>
    <input class="input trade-search" id="tradeSearch" type="search" placeholder="${L("ابحث عن بند… (مثال: جبسية، ألومنيوم، MEP)", "Search trades… (e.g. gypsum, aluminium, MEP)")}">
    <div class="selected-bar" id="selectedBar"></div>
    ${tradeGroupsHtml}
    <details class="trade-group" id="customGroup" hidden open><summary><span>${L("تصنيفات مضافة", "Added trades")}<span class="count"></span></span></summary><div class="chips" id="customChips"></div></details>
    <div class="add-trade"><input class="input" id="newTrade" type="text" maxlength="60" placeholder="${L("إضافة تصنيف غير موجود في القائمة", "Add a trade that is not listed")}"><button type="button" class="btn btn-ghost btn-sm" id="addTrade">${L("+ إضافة تصنيف", "+ Add trade")}</button></div>
    <div class="err"></div></div>
  <div class="field" data-f="regions" style="margin-top:18px"><span class="lbl">${L("نطاق العمل الجغرافي", "Areas you cover")}</span>
    <div class="chips">${C.regions.map((r) => `<label class="chip"><input type="checkbox" name="regions" value="${esc(r)}"><span>${esc(T(r))}</span></label>`).join("")}</div></div>`);

  const EXP_DOCS = ["profile", "photos"];
  const docHtml = (d) => `
    <div class="upload" data-doc="${d.key}">
      <div><b>${esc(EN ? d.en || d.label : d.label)}${d.required ? ' <span class="req">*</span>' : ""}</b><small>${esc(EN ? d.hint_en || d.hint : d.hint)} · ${L("PDF أو صورة · حد أقصى " + C.MAX_FILE_MB + " ميجا", "PDF or image · max " + C.MAX_FILE_MB + " MB")}</small></div>
      <label class="btn btn-ghost btn-sm">${d.multiple ? L("إضافة صور", "Add photos") : L("اختيار ملف", "Choose file")}<input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" ${d.multiple ? "multiple" : ""} data-key="${d.key}"></label>
      <div class="files"></div>
    </div>`;
  const docsHtml = C.documents.filter((d) => !EXP_DOCS.includes(d.key)).map(docHtml).join("");
  const expDocsHtml = C.documents.filter((d) => EXP_DOCS.includes(d.key)).map(docHtml).join("");
  panes.push(`<h3>${L("الخبرة وسابقة الأعمال", "Experience & track record")}</h3><p class="pane-sub">${L("تُعد سابقة الأعمال أساس تقييم الشركة.", "Your track record is the basis of our evaluation.")}</p>
  <div class="grid">
    ${field("years_experience", L("سنوات الخبرة", "Years of experience"), { ph: L("مثال: 10", "e.g. 10"), attrs: 'inputmode="numeric" maxlength="2"' })}
    ${field("staff_count", L("عدد العمالة والفنيين", "Workforce (labour & technicians)"), { ph: L("عدد تقريبي", "Approximate number"), attrs: 'inputmode="numeric" maxlength="5"' })}
    ${field("max_project_value", L("أكبر قيمة مشروع تم تنفيذه", "Largest project value delivered"), { type: "select", options: C.projectRanges })}
    ${field("portfolio_link", L("رابط سابقة الأعمال أو البروفايل", "Link to profile / track record"), { type: "url", ph: L("Google Drive / Dropbox / موقع الشركة", "Google Drive / Dropbox / website"), hint: L("في حالة كبر حجم الملف، يمكن رفعه على Google Drive وإضافة الرابط هنا.", "For large files, upload to Google Drive and paste the link here.") })}
  </div>
  <div class="field" data-f="certifications" style="margin-top:20px"><span class="lbl">${L("شهادات الجودة والسلامة", "Quality & safety certificates")}</span>
    <div class="chips">${C.certifications.map((c) => `<label class="chip"><input type="checkbox" name="certifications" value="${esc(c)}"><span>${esc(T(c))}</span></label>`).join("")}</div></div>
  <div class="field" data-f="consultants" style="margin-top:22px"><span class="lbl">${L("الاستشاريون وشركات إدارة المشروعات", "Consultants & project managers")}${EN ? "" : '<span class="en">Consultants / Project managers</span>'}</span>
    <div class="hint" style="margin:0 0 10px">${L("اختر الجهات التي نفّذت الشركة مشروعات تحت إشرافها.", "Select the firms you have delivered projects under.")}</div>
    ${C.consultantGroups.map((g) => `<div style="font-size:.8rem;color:var(--muted);margin:10px 0 6px">${esc(T(g.group))}</div><div class="chips">${g.items.map((c) => `<label class="chip"><input type="checkbox" name="consultants" value="${esc(c)}"><span class="ltr">${esc(c)}</span></label>`).join("")}</div>`).join("")}
    <input class="input" style="margin-top:12px" type="text" name="other_consultants" id="f_other_consultants" placeholder="${L("جهات أخرى غير مدرجة (افصل بينها بفاصلة)", "Others not listed (comma-separated)")}">
    <div class="err"></div></div>
  <div class="field pastwork" data-f="past_clients" style="margin-top:26px"><span class="lbl">${L("سابقة الأعمال", "Track record")} <span class="req">*</span>${EN ? "" : '<span class="en">Track record</span>'}</span>
    <div class="hint" style="margin:0 0 12px">${L("إلزامية: اكتب أهم المشروعات، أو ارفع ملف سابقة الأعمال، أو أضف رابطًا لها.", "Required: list your key projects, upload a track-record file, or add a link.")}</div>
    <div class="refs" id="refs"></div>
    <button type="button" class="btn btn-ghost btn-sm" id="addRef" style="margin-top:12px">${L("+ إضافة مشروع", "+ Add project")}</button>
    <div class="uploads" style="margin-top:16px">${expDocsHtml}</div>
    <div class="err"></div></div>`);


  panes.push(`<h3>${L("المستندات الرسمية", "Official documents")}</h3><p class="pane-sub">${L("يتم ضغط الصور تلقائيًا قبل الرفع. المستندات متاحة لإدارة التعاقدات فقط.", "Images are compressed automatically before upload. Documents are visible to our Contracts team only.")}</p>
  <div class="grid">
    ${field("cr_number", L("رقم السجل التجاري", "Commercial Register no."), { req: true, attrs: 'inputmode="numeric"' })}
    ${field("cr_expiry", L("تاريخ انتهاء السجل", "Register expiry date"), { type: "date" })}
    ${field("tax_card_number", L("رقم البطاقة الضريبية", "Tax Card no."), { req: true, ph: "xxx-xxx-xxx", attrs: 'inputmode="numeric"' })}
    <div class="field" data-f="vat_registered"><span class="lbl">${L("مسجل في ضريبة القيمة المضافة؟", "VAT registered?")}</span>
      <div class="chips"><label class="chip"><input type="radio" name="vat_registered" value="yes"><span>${L("نعم", "Yes")}</span></label><label class="chip"><input type="radio" name="vat_registered" value="no"><span>${L("لا", "No")}</span></label></div></div>
  </div>
  <div class="uploads" style="margin-top:22px">${docsHtml}</div>`);

  panes.push(`<h3>${L("مراجعة البيانات قبل الإرسال", "Review before submitting")}</h3><p class="pane-sub">${L('لتعديل أي جزء اضغط "تعديل".', 'Press "Edit" to change any section.')}</p>
  <div class="review" id="review"></div>
  <div class="grid" style="margin-top:20px">${field("notes_from_vendor", L("ملاحظات أو معلومات إضافية", "Notes or additional information"), { type: "textarea", full: true, ph: L("اختياري", "Optional") })}</div>
  <div class="field" data-f="consent" style="margin-top:16px">
    <label class="consent"><input type="checkbox" id="consent" name="consent"><span>${EN ? `I confirm that the information and documents provided are accurate, and I agree that ${esc(co.short)} may keep and use them to evaluate the company and contact us about projects.` : `أقر بصحة البيانات والمستندات المقدمة، وأوافق على احتفاظ ${esc(co.short)} بها واستخدامها في تقييم الشركة والتواصل بشأن المشروعات.`}</span></label>
    <div class="err"></div></div>`);

  $("#panes").innerHTML = panes.map((h, i) => `<div class="pane ${i === 0 ? "active" : ""}" data-step="${i}">${h}</div>`).join("");
  $("#progress").innerHTML = STEPS.map((s, i) => `<button type="button" data-go="${i}" class="${i === 0 ? "active" : ""}"><span>${i + 1}</span><em>${esc(s.title)}</em></button>`).join("");

  /* ---------------- past clients rows ---------------- */
  const refsBox = $("#refs");
  function addRefRow(v = {}) {
    if (refsBox.children.length >= 10) return toast(L("الحد الأقصى 10 مشروعات", "Maximum 10 projects"));
    const row = document.createElement("div");
    row.className = "ref-row";
    row.innerHTML = `
      <div class="field"><label>${L("العميل", "Client")}</label><input type="text" data-r="client" value="${esc(v.client)}" placeholder="${L("اسم العميل", "Client name")}"></div>
      <div class="field"><label>${L("المشروع", "Project")}</label><input type="text" data-r="project" value="${esc(v.project)}" placeholder="${L("اسم المشروع وموقعه", "Project name & location")}"></div>
      <div class="field"><label>${L("نطاق الأعمال", "Scope")}</label><input type="text" data-r="scope" value="${esc(v.scope)}" placeholder="${L("جبسية، دهانات…", "Gypsum, painting…")}"></div>
      <div class="field"><label>${L("السنة", "Year")}</label><input type="text" data-r="year" value="${esc(v.year)}" inputmode="numeric" maxlength="4"></div>
      <button type="button" class="x" title="${L("حذف", "Remove")}" aria-label="${L("حذف", "Remove")}">×</button>`;
    row.querySelector(".x").onclick = () => { row.remove(); if (!refsBox.children.length) addRefRow(); saveDraft(); };
    refsBox.appendChild(row);
  }
  $("#addRef").onclick = () => addRefRow();

  /* ---------------- trades search & counts ---------------- */
  function updateTradeCounts() {
    $$(".trade-group").forEach((g) => {
      const n = $$("input:checked", g).length;
      $(".count", g).textContent = n ? String(n) : "";
    });
    const sel = $$('input[name="trades"]:checked').map((i) => i.value);
    const bar = $("#selectedBar");
    bar.classList.toggle("show", sel.length > 0);
    bar.textContent = sel.length ? `${L("تم اختيار", "Selected")} ${sel.length}: ${sel.map(T).join(SEP)}` : "";
  }
  function addCustomTrade(name) {
    name = String(name || "").replace(/\s+/g, " ").trim().slice(0, 60);
    if (name.length < 2) return false;
    const exist = $$('input[name="trades"]').find((i) => i.value.trim() === name);
    if (exist) { exist.checked = true; exist.closest(".trade-group").open = true; updateTradeCounts(); return true; }
    if ($$("#customChips .chip").length >= 10) { toast(L("الحد الأقصى 10 تصنيفات مضافة", "Maximum 10 added trades")); return false; }
    const lab = document.createElement("label");
    lab.className = "chip"; lab.dataset.trade = name;
    lab.innerHTML = `<input type="checkbox" name="trades" value="${esc(name)}" checked><span>${esc(name)}</span>`;
    $("#customChips").appendChild(lab);
    $("#customGroup").hidden = false;
    updateTradeCounts();
    return true;
  }
  $("#addTrade").onclick = () => { if (addCustomTrade($("#newTrade").value)) { $("#newTrade").value = ""; $('.field[data-f="trades"]').classList.remove("invalid"); saveDraft(); } };
  $("#newTrade").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("#addTrade").click(); } });
  $("#tradeSearch").addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    $$(".trade-group").forEach((g) => {
      let any = false;
      $$(".chip", g).forEach((c) => {
        const ok = !q || c.dataset.trade.toLowerCase().includes(q);
        c.style.display = ok ? "" : "none";
        if (ok) any = true;
      });
      g.style.display = any ? "" : "none";
      if (q && any) g.open = true;
    });
  });

  /* ---------------- files ---------------- */
  const files = {}; // key -> [{name, blob, type, size}]
  C.documents.forEach((d) => (files[d.key] = []));

  async function compressImage(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 900 * 1024) return file;
    try {
      const bmp = await createImageBitmap(file);
      const max = 2000;
      const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
      const cv = document.createElement("canvas");
      cv.width = Math.round(bmp.width * scale);
      cv.height = Math.round(bmp.height * scale);
      cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
      const blob = await new Promise((r) => cv.toBlob(r, "image/jpeg", 0.82));
      if (!blob || blob.size >= file.size) return file;
      return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
    } catch (e) { return file; }
  }

  function renderFiles(key) {
    const box = $(`.upload[data-doc="${key}"]`);
    box.classList.toggle("has", files[key].length > 0);
    box.classList.remove("invalid");
    $(".files", box).innerHTML = files[key].map((f, i) => `<span class="file-pill"><span>${esc(f.name)}</span><small>${(f.size / 1048576).toFixed(1)}MB</small><button type="button" data-rm="${i}" aria-label="${L("حذف", "Remove")}">×</button></span>`).join("");
    $$("[data-rm]", box).forEach((b) => (b.onclick = () => { files[key].splice(+b.dataset.rm, 1); renderFiles(key); }));
  }

  $$('.upload input[type=file]').forEach((inp) => {
    inp.addEventListener("change", async () => {
      const key = inp.dataset.key;
      const def = C.documents.find((d) => d.key === key);
      const picked = Array.from(inp.files || []);
      inp.value = "";
      for (const f of picked) {
        if (!/^(application\/pdf|image\/(jpeg|png|webp))$/.test(f.type)) { toast(L("يجب أن يكون الملف PDF أو صورة", "File must be a PDF or an image")); continue; }
        const out = await compressImage(f);
        if (out.size > C.MAX_FILE_MB * 1048576) { toast(L(`حجم "${f.name}" أكبر من ${C.MAX_FILE_MB} ميجابايت`, `"${f.name}" is larger than ${C.MAX_FILE_MB} MB`)); continue; }
        if (def.multiple) {
          if (files[key].length >= (def.max || 6)) { toast(L(`الحد الأقصى ${def.max || 6}`, `Maximum ${def.max || 6}`)); break; }
          files[key].push(out);
        } else files[key] = [out];
      }
      renderFiles(key);
      if (EXP_DOCS.includes(key)) $('.field[data-f="past_clients"]').classList.remove("invalid");
    });
  });

  /* ---------------- data collect / draft ---------------- */
  const form = $("#regForm");
  const val = (n) => { const el = form.elements[n]; return el ? toLatin(el.value).trim() : ""; };

  function collect() {
    const refs = $$(".ref-row", refsBox).map((r) => {
      const o = {};
      $$("[data-r]", r).forEach((i) => (o[i.dataset.r] = toLatin(i.value).trim()));
      return o;
    }).filter((o) => o.client || o.project);
    const vt = $('input[name="vendor_type"]:checked');
    const vat = $('input[name="vat_registered"]:checked');
    return {
      company_name_ar: val("company_name_ar"), company_name_en: val("company_name_en"),
      legal_form: val("legal_form"), established_year: val("established_year"),
      governorate: val("governorate"), address: val("address"), website: val("website"),
      contact_name: val("contact_name"), contact_title: val("contact_title"),
      mobile: normPhone(val("mobile")), whatsapp: normPhone(val("whatsapp")), email: val("email").toLowerCase(),
      vendor_type: vt ? vt.value : "",
      trades: $$('input[name="trades"]:checked').map((i) => i.value),
      other_trades: $$('#customChips input:checked').map((i) => i.value).join("، "),
      lang: LANG,
      regions: $$('input[name="regions"]:checked').map((i) => i.value),
      certifications: $$('input[name="certifications"]:checked').map((i) => i.value),
      consultants: $$('input[name="consultants"]:checked').map((i) => i.value),
      other_consultants: val("other_consultants"),
      years_experience: val("years_experience"), staff_count: val("staff_count"),
      max_project_value: val("max_project_value"), portfolio_link: val("portfolio_link"),
      past_clients: refs,
      cr_number: val("cr_number"), cr_expiry: val("cr_expiry"), tax_card_number: val("tax_card_number"),
      vat_registered: vat ? vat.value === "yes" : null,
      notes_from_vendor: val("notes_from_vendor")
    };
  }

  function normPhone(p) {
    let d = toLatin(p).replace(/[^\d+]/g, "");
    if (d.startsWith("+20")) d = "0" + d.slice(3);
    else if (d.startsWith("0020")) d = "0" + d.slice(4);
    else if (d.startsWith("20") && d.length === 12) d = "0" + d.slice(2);
    return d;
  }

  function saveDraft() {
    try {
      const d = collect();
      d.consent = false;
      localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
    } catch (e) {}
  }
  function loadDraft() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null"); } catch (e) {}
    if (!d) { addRefRow(); return; }
    ["company_name_ar","company_name_en","legal_form","established_year","governorate","address","website","contact_name","contact_title","mobile","whatsapp","email","years_experience","staff_count","max_project_value","portfolio_link","other_consultants","cr_number","cr_expiry","tax_card_number","notes_from_vendor"]
      .forEach((n) => { if (form.elements[n] && d[n] != null) form.elements[n].value = d[n]; });
    if (d.vendor_type) { const r = $(`input[name="vendor_type"][value="${d.vendor_type}"]`); if (r) r.checked = true; }
    (d.trades || []).forEach((t) => { const hit = $$('input[name="trades"]').find((i) => i.value === t); if (hit) hit.checked = true; else addCustomTrade(t); });
    (d.regions || []).forEach((t) => $$('input[name="regions"]').forEach((i) => { if (i.value === t) i.checked = true; }));
    (d.consultants || []).forEach((t) => $$('input[name="consultants"]').forEach((i) => { if (i.value === t) i.checked = true; }));
    (d.certifications || []).forEach((t) => $$('input[name="certifications"]').forEach((i) => { if (i.value === t) i.checked = true; }));
    if (d.vat_registered != null) { const r = $(`input[name="vat_registered"][value="${d.vat_registered ? "yes" : "no"}"]`); if (r) r.checked = true; }
    (d.past_clients && d.past_clients.length ? d.past_clients : [{}]).forEach(addRefRow);
    updateTradeCounts();
  }
  form.addEventListener("input", (e) => {
    const f = e.target.closest(".field");
    if (f) f.classList.remove("invalid");
    if (e.target.name === "trades") updateTradeCounts();
    clearTimeout(saveDraft.t); saveDraft.t = setTimeout(saveDraft, 400);
  });
  form.addEventListener("change", (e) => {
    if (e.target.name === "trades") updateTradeCounts();
    const f = e.target.closest(".field"); if (f) f.classList.remove("invalid");
    saveDraft();
  });

  /* ---------------- validation ---------------- */
  function setErr(name, msg) {
    const f = $(`.field[data-f="${name}"]`);
    if (!f) return;
    f.classList.add("invalid");
    $(".err", f).textContent = msg;
  }
  function validate(step) {
    const d = collect();
    const errs = [];
    const REQ = L("مطلوب", "Required");
    const need = (n, msg) => { if (!d[n]) errs.push([n, msg || REQ]); };
    if (step === 0) {
      need("company_name_ar"); need("legal_form", L("اختر الشكل القانوني", "Select the legal form")); need("governorate", L("اختر المحافظة", "Select the governorate")); need("contact_name");
      if (!d.mobile) errs.push(["mobile", REQ]);
      else if (!/^01[0125]\d{8}$/.test(d.mobile)) errs.push(["mobile", L("أدخل رقم محمول مصري صحيح (11 رقمًا يبدأ بـ 01)", "Enter a valid Egyptian mobile number (11 digits starting with 01)")]);
      if (d.whatsapp && !/^\+?\d{10,15}$/.test(d.whatsapp)) errs.push(["whatsapp", L("رقم غير صحيح", "Invalid number")]);
      if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) errs.push(["email", L("بريد إلكتروني غير صحيح", "Invalid email")]);
      if (d.established_year && !(+d.established_year >= 1950 && +d.established_year <= thisYear)) errs.push(["established_year", L("سنة غير صحيحة", "Invalid year")]);
    }
    if (step === 1) {
      need("vendor_type", L("اختر نوع الشركة", "Select the company type"));
      if (!d.trades.length) errs.push(["trades", L("اختر تصنيفًا واحدًا على الأقل أو أضف تصنيفك", "Select at least one trade or add yours")]);
    }
    if (step === 2) {
      const hasWork = d.past_clients.some((r) => r.client && r.project) || files.profile.length || files.photos.length || /^https?:\/\/\S+\.\S+/.test(d.portfolio_link);
      if (!hasWork) errs.push(["past_clients", L("سابقة الأعمال إلزامية: اكتب مشروعًا واحدًا على الأقل (العميل والمشروع)، أو ارفع ملف سابقة الأعمال، أو أضف رابطًا.", "Track record is required: add at least one project (client and project), upload a file, or add a link.")]);
      if (d.portfolio_link && !/^https?:\/\/\S+\.\S+/.test(d.portfolio_link)) errs.push(["portfolio_link", L("الرابط يجب أن يبدأ بـ https://", "The link must start with https://")]);
    }
    if (step === 3) {
      need("cr_number"); need("tax_card_number");
      C.documents.filter((x) => x.required).forEach((x) => {
        if (!files[x.key].length) { errs.push(["doc:" + x.key, ""]); }
      });
    }
    if (step === 4) {
      if (!$("#consent").checked) errs.push(["consent", L("يجب الموافقة على الإقرار", "Please confirm the declaration")]);
    }
    errs.forEach(([n, m]) => {
      if (n.startsWith("doc:")) $(`.upload[data-doc="${n.slice(4)}"]`).classList.add("invalid");
      else setErr(n, m);
    });
    if (errs.some(([n]) => n.startsWith("doc:"))) toast(L("برجاء رفع المستندات الإلزامية", "Please upload the required documents"));
    if (errs.length) {
      const first = $(".pane.active .invalid");
      if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return errs.length === 0;
  }

  /* ---------------- review ---------------- */
  const typeLabel = (v) => { const t = C.vendorTypes.find((x) => x.value === v) || {}; return (EN ? t.en : t.label) || ""; };
  function renderReview() {
    const d = collect();
    const row = (k, v) => (v ? `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>` : "");
    const docs = C.documents.map((x) => files[x.key].length ? `${EN ? x.en : x.label} (${files[x.key].length})` : "").filter(Boolean).join(SEP);
    const ED = L("تعديل", "Edit"), J = (arr) => arr.map(T).join(SEP);
    $("#review").innerHTML = `
      <div class="review-sec"><h4>${L("الشركة", "Company")} <button type="button" data-go="0">${ED}</button></h4><dl>
        ${row(L("الاسم", "Name"), d.company_name_ar + (d.company_name_en ? " – " + d.company_name_en : ""))}${row(L("الشكل القانوني", "Legal form"), T(d.legal_form))}${row(L("المحافظة", "Governorate"), T(d.governorate))}
        ${row(L("المسؤول", "Contact"), d.contact_name + (d.contact_title ? " – " + d.contact_title : ""))}${row(L("المحمول", "Mobile"), d.mobile)}${row(L("البريد الإلكتروني", "Email"), d.email)}</dl></div>
      <div class="review-sec"><h4>${L("مجال العمل", "Scope")} <button type="button" data-go="1">${ED}</button></h4><dl>
        ${row(L("النوع", "Type"), typeLabel(d.vendor_type))}${row(L("التصنيف", "Trades"), J(d.trades))}${row(L("المناطق", "Areas"), J(d.regions))}</dl></div>
      <div class="review-sec"><h4>${L("الخبرة", "Experience")} <button type="button" data-go="2">${ED}</button></h4><dl>
        ${row(L("سنوات الخبرة", "Years"), d.years_experience)}${row(L("العمالة", "Workforce"), d.staff_count)}${row(L("أكبر مشروع", "Largest project"), T(d.max_project_value))}${row(L("الشهادات", "Certificates"), J(d.certifications))}${row(L("تحت إشراف", "Consultants"), d.consultants.concat(d.other_consultants ? [d.other_consultants] : []).join(SEP))}
        ${row(L("سابقة الأعمال (ملفات)", "Track record files"), [files.profile.length ? L("بروفايل", "Profile") : "", files.photos.length ? files.photos.length + L(" صور", " photos") : "", d.portfolio_link ? L("رابط", "Link") : ""].filter(Boolean).join(SEP))}${row(L("العملاء", "Clients"), d.past_clients.map((r) => r.client + (r.project ? " (" + r.project + ")" : "")).join(SEP))}</dl></div>
      <div class="review-sec"><h4>${L("المستندات", "Documents")} <button type="button" data-go="3">${ED}</button></h4><dl>
        ${row(L("السجل التجاري", "Commercial Register"), d.cr_number)}${row(L("البطاقة الضريبية", "Tax Card"), d.tax_card_number)}${row(L("الملفات", "Files"), docs)}</dl></div>`;
    $$("#review [data-go]").forEach((b) => (b.onclick = () => go(+b.dataset.go)));
  }

  /* ---------------- navigation ---------------- */
  let cur = 0;
  const maxReached = { v: 0 };
  function go(i) {
    if (i > cur) { for (let s = cur; s < i; s++) if (!validate(s)) { if (s !== cur) show(s); return; } }
    show(i);
  }
  function show(i) {
    cur = i;
    maxReached.v = Math.max(maxReached.v, i);
    $$(".pane").forEach((p) => p.classList.toggle("active", +p.dataset.step === i));
    $$("#progress button").forEach((b) => {
      const n = +b.dataset.go;
      b.classList.toggle("active", n === i);
      b.classList.toggle("done", n < i);
    });
    $("#prevBtn").style.visibility = i === 0 ? "hidden" : "visible";
    $("#nextBtn").textContent = i === STEPS.length - 1 ? L("إرسال التسجيل", "Submit registration") : L("التالي", "Next");
    if (i === STEPS.length - 1) renderReview();
    $("#formShell").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  $$("#progress button").forEach((b) => (b.onclick = () => go(+b.dataset.go)));
  $("#prevBtn").onclick = () => show(Math.max(0, cur - 1));
  $("#nextBtn").onclick = () => { if (cur < STEPS.length - 1) go(cur + 1); else submit(); };
  $("#prevBtn").style.visibility = "hidden";
  $("#nextBtn").textContent = L("التالي", "Next");

  /* ---------------- submit ---------------- */
  const sb = DEMO ? null : window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, { auth: { persistSession: false } });

  function overlay(on, title, sub, pct) {
    $("#overlay").classList.toggle("show", on);
    if (title) $("#ovTitle").textContent = title;
    if (sub != null) $("#ovSub").textContent = sub;
    if (pct != null) $("#ovBar").style.width = pct + "%";
  }

  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === "x" ? r : (r & 3) | 8).toString(16); }));

  let sending = false;
  async function submit() {
    if (sending) return;
    for (let s = 0; s < STEPS.length; s++) if (!validate(s)) { show(s); validate(s); return; }
    if (form.elements.website_url_confirm.value) return; // bot
    sending = true;
    $("#nextBtn").disabled = true;
    const d = collect();
    const all = [];
    C.documents.forEach((x) => files[x.key].forEach((f, i) => all.push({ key: x.key, i, f })));
    const sid = uuid();
    const filePaths = {};
    try {
      overlay(true, L("جارٍ رفع المستندات…", "Uploading documents…"), L("برجاء عدم إغلاق الصفحة", "Please keep this page open"), 3);
      let done = 0;
      for (const it of all) {
        const ext = it.f.type === "application/pdf" ? "pdf" : it.f.type === "image/png" ? "png" : it.f.type === "image/webp" ? "webp" : "jpg";
        const path = `${sid}/${it.key}-${it.i + 1}.${ext}`;
        if (DEMO) await new Promise((r) => setTimeout(r, 350));
        else {
          const { error } = await sb.storage.from("vendor-docs").upload(path, it.f, { contentType: it.f.type, upsert: false });
          if (error) throw new Error("upload:" + error.message);
        }
        (filePaths[it.key] = filePaths[it.key] || []).push({ path, name: it.f.name, size: it.f.size, type: it.f.type });
        done++;
        overlay(true, L(`جارٍ رفع المستندات (${done}/${all.length})…`, `Uploading documents (${done}/${all.length})…`), null, 5 + (done / Math.max(all.length, 1)) * 80);
      }
      overlay(true, L("جارٍ حفظ البيانات…", "Saving…"), null, 92);
      let ref;
      if (DEMO) { await new Promise((r) => setTimeout(r, 600)); ref = "UG-V-DEMO"; }
      else {
        const payload = Object.assign({}, d, { submission_id: sid, files: filePaths });
        const { data, error } = await sb.rpc("submit_vendor", { p: payload });
        if (error) throw new Error("save:" + error.message);
        ref = data && data.ref;
      }
      overlay(true, L("تم", "Done"), "", 100);
      try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
      setTimeout(() => { overlay(false); success(ref, d); }, 300);
    } catch (e) {
      console.error(e);
      overlay(false);
      sending = false;
      $("#nextBtn").disabled = false;
      const msg = /Payload too large|exceeded/i.test(e.message) ? L("أحد الملفات حجمه كبير. برجاء تصغيره والمحاولة مرة أخرى.", "One of the files is too large. Please reduce it and try again.") :
        /Failed to fetch|NetworkError|network/i.test(e.message) ? L("انقطع الاتصال بالإنترنت. تأكد من الاتصال وأعد الإرسال، بياناتك ما زالت محفوظة.", "Connection lost. Check your internet and submit again; your entries are still saved.") :
        L("تعذّر إرسال البيانات. برجاء المحاولة لاحقًا، أو التواصل معنا على ", "Submission failed. Please try again later or call us on ") + co.phone;
      const p = $('.pane[data-step="4"]');
      let a = $(".alert", p);
      if (!a) { a = document.createElement("div"); a.className = "alert alert-err"; p.prepend(a); }
      a.textContent = msg;
      a.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  function success(ref, d) {
    $("#formFoot").remove();
    $("#progress").remove();
    form.innerHTML = `<div class="success">
      <div class="tick">✓</div>
      <h3>${EN ? "Registration received for " + esc(d.company_name_en || d.company_name_ar) : "تم استلام طلب تسجيل " + esc(d.company_name_ar)}</h3>
      <p>${L("رقم التسجيل:", "Reference number:")}</p>
      <div class="ref">${esc(ref || "")}</div>
      <p>${EN ? `Please keep this number. Our Contracts team will review your details and documents, and will contact you on ${esc(d.mobile)} when needed or when a suitable project comes up.` : `برجاء الاحتفاظ بهذا الرقم. ستقوم إدارة التعاقدات بمراجعة البيانات والمستندات، وسيتم التواصل على ${esc(d.mobile)} عند الحاجة أو عند وجود مشروع مناسب.`}</p>
      ${DEMO ? `<p style="color:var(--warn)">${L("(نسخة تجريبية: لم يتم حفظ أي بيانات)", "(Demo version: nothing was saved)")}</p>` : ""}
    </div>`;
    $("#formShell").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------------- toast ---------------- */
  function toast(t) {
    const el = $("#toast");
    el.textContent = t;
    el.classList.add("show");
    clearTimeout(toast.t);
    toast.t = setTimeout(() => el.classList.remove("show"), 3200);
  }

  loadDraft();
  }
})();
