(function () {
  "use strict";
  const C = window.APP_CONFIG;
  const DEMO = !C.SUPABASE_URL || !C.SUPABASE_ANON_KEY;
  const DRAFT_KEY = "ugei_vendor_draft_v1";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const toLatin = (s) => String(s ?? "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));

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
  $("#isoList").innerHTML = (co.iso || []).map((d) => `<div><b>${esc(d.code)}</b><span>${esc(d.ar)}</span></div>`).join("");
  $("#projectsGrid").innerHTML = (co.projects || []).map((d) => `<figure class="proj"><img src="${esc(d.img)}" alt="${esc(d.name)}" loading="lazy"><figcaption><b>${esc(d.name)}</b><span>${esc(d.loc)}</span></figcaption></figure>`).join("");
  $("#clientsLine").textContent = co.clientsLine || "";
  const names = (co.clientsLine || "").split("·").map((x) => x.trim()).filter(Boolean);
  $("#ticker").innerHTML = names.concat(names).map((n) => `<span>${esc(n)}</span>`).join("");

  /* opening sequence */
  const intro = $("#intro");
  let seen = false;
  try { seen = sessionStorage.getItem("ugei_intro") === "1"; sessionStorage.setItem("ugei_intro", "1"); } catch (e) {}
  if (co.welcomeImage) intro.style.setProperty("--wimg", `url("${new URL(co.welcomeImage, location.href).href}")`);
  if (co.welcomeImage2) intro.style.setProperty("--wimg2", `url("${new URL(co.welcomeImage2, location.href).href}")`);
  if (seen || matchMedia("(prefers-reduced-motion: reduce)").matches) intro.remove();
  else {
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
    const t = setTimeout(end, 3900);
    $(".skip", intro).addEventListener("click", () => { clearTimeout(t); end(); });
  }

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
  }), seen ? 900 : 4600);
  $("#fName").textContent = co.nameEn + " (" + co.short + ")";
  $("#fAbout").textContent = co.nameAr + " – " + co.division;
  $("#fContact").innerHTML = `<div><a class="ltr" href="tel:${esc(co.phone.replace(/\s/g, ""))}">${esc(co.phone)}</a></div><div><a href="mailto:${esc(co.email)}">${esc(co.email)}</a></div><div><a href="${esc(co.website)}" target="_blank" rel="noopener">${esc(co.website.replace(/^https?:\/\//, ""))}</a></div>`;
  $("#fAddress").innerHTML = `<div>${esc(co.address)}</div>${co.addressUnit ? `<div class="ltr" style="display:block;text-align:right">${esc(co.addressUnit)}</div>` : ""}<div style="margin-top:6px">${esc(co.hours)}</div>`;
  $("#fCopy").textContent = "© " + new Date().getFullYear() + " " + co.nameEn;
  if (DEMO) $("#demoBanner").hidden = false;

  /* ---------------- build form ---------------- */
  const STEPS = [
    { id: "company", title: "الشركة" },
    { id: "scope", title: "مجال العمل" },
    { id: "exp", title: "الخبرة والعملاء" },
    { id: "docs", title: "المستندات" },
    { id: "review", title: "المراجعة والإرسال" }
  ];

  const field = (name, label, opts = {}) => {
    const { type = "text", req = false, full = false, hint = "", en = "", ph = "", attrs = "" } = opts;
    let input;
    if (type === "select") {
      input = `<select id="f_${name}" name="${name}" ${req ? "required" : ""}><option value="">اختر…</option>${opts.options.map((o) => `<option>${esc(o)}</option>`).join("")}</select>`;
    } else if (type === "textarea") {
      input = `<textarea id="f_${name}" name="${name}" placeholder="${esc(ph)}" ${attrs}></textarea>`;
    } else {
      input = `<input id="f_${name}" name="${name}" type="${type}" placeholder="${esc(ph)}" ${req ? "required" : ""} ${attrs}>`;
    }
    return `<div class="field ${full ? "full" : ""}" data-f="${name}">
      <label for="f_${name}">${esc(label)}${req ? ' <span class="req">*</span>' : ""}${en ? `<span class="en">${esc(en)}</span>` : ""}</label>
      ${input}${hint ? `<div class="hint">${esc(hint)}</div>` : ""}<div class="err"></div></div>`;
  };

  const thisYear = new Date().getFullYear();
  const panes = [];

  panes.push(`<h3>بيانات الشركة ومسؤول التواصل</h3><p class="pane-sub">البيانات الأساسية للشركة ووسائل التواصل.</p>
  <div class="grid">
    ${field("company_name_ar", "اسم الشركة بالعربية", { req: true, en: "Company name (AR)", ph: "كما هو مدوّن في السجل التجاري" })}
    ${field("company_name_en", "اسم الشركة بالإنجليزية", { en: "Company name (EN)", attrs: 'dir="ltr"' })}
    ${field("legal_form", "الشكل القانوني", { type: "select", req: true, options: C.legalForms })}
    ${field("established_year", "سنة التأسيس", { type: "text", ph: "مثال: 2012", attrs: 'inputmode="numeric" maxlength="4"' })}
    ${field("governorate", "المحافظة (المقر الرئيسي)", { type: "select", req: true, options: C.governorates })}
    ${field("address", "العنوان", { ph: "المنطقة / الشارع" })}
    ${field("website", "الموقع الإلكتروني أو صفحة الشركة", { type: "url", full: true, ph: "https://" })}
  </div>
  <h3 style="margin-top:30px;font-size:1.05rem">مسؤول التواصل</h3>
  <div class="grid" style="margin-top:14px">
    ${field("contact_name", "الاسم", { req: true })}
    ${field("contact_title", "الوظيفة", { ph: "مدير عام / مهندس / مسؤول مبيعات" })}
    ${field("mobile", "رقم المحمول", { type: "tel", req: true, ph: "01xxxxxxxxx", attrs: 'inputmode="tel"' })}
    ${field("whatsapp", "رقم الواتساب", { type: "tel", ph: "إن كان مختلفًا عن رقم المحمول", attrs: 'inputmode="tel"' })}
    ${field("email", "البريد الإلكتروني", { type: "email", full: true, ph: "name@company.com" })}
  </div>`);

  const tradeGroupsHtml = C.tradeGroups.map((g, gi) => `
    <details class="trade-group" ${gi === 0 ? "open" : ""} data-group="${gi}">
      <summary><span>${esc(g.group)}<span class="count"></span></span></summary>
      <div class="chips">${g.items.map((t) => `<label class="chip" data-trade="${esc(t)}"><input type="checkbox" name="trades" value="${esc(t)}"><span>${esc(t)}</span></label>`).join("")}</div>
    </details>`).join("");

  panes.push(`<h3>مجال العمل</h3><p class="pane-sub">حدد نوع الشركة والبنود التي تعمل بها. يمكن اختيار أكثر من بند.</p>
  <div class="field" data-f="vendor_type" style="margin-bottom:22px"><span class="lbl">نوع الشركة <span class="req">*</span></span>
    <div class="radio-cards">${C.vendorTypes.map((v) => `<label><input type="radio" name="vendor_type" value="${v.value}"><div>${esc(v.label)}</div></label>`).join("")}</div>
    <div class="err"></div></div>
  <div class="field" data-f="trades"><span class="lbl">تصنيف الشركة (البنود) <span class="req">*</span></span>
    <div class="hint" style="margin:0 0 10px">اختر تصنيفًا واحدًا على الأقل. إن لم تجد تصنيفك، أضفه من الخانة أسفل القائمة.</div>
    <input class="input trade-search" id="tradeSearch" type="search" placeholder="ابحث عن بند… (مثال: جبسية، ألومنيوم، MEP)">
    <div class="selected-bar" id="selectedBar"></div>
    ${tradeGroupsHtml}
    <details class="trade-group" id="customGroup" hidden open><summary><span>تصنيفات مضافة<span class="count"></span></span></summary><div class="chips" id="customChips"></div></details>
    <div class="add-trade"><input class="input" id="newTrade" type="text" maxlength="60" placeholder="إضافة تصنيف غير موجود في القائمة"><button type="button" class="btn btn-ghost btn-sm" id="addTrade">+ إضافة تصنيف</button></div>
    <div class="err"></div></div>
  <div class="field" data-f="regions" style="margin-top:18px"><span class="lbl">نطاق العمل الجغرافي</span>
    <div class="chips">${C.regions.map((r) => `<label class="chip"><input type="checkbox" name="regions" value="${esc(r)}"><span>${esc(r)}</span></label>`).join("")}</div></div>`);

  const EXP_DOCS = ["profile", "photos"];
  const docHtml = (d) => `
    <div class="upload" data-doc="${d.key}">
      <div><b>${esc(d.label)}${d.required ? ' <span class="req">*</span>' : ""}</b><small>${esc(d.hint)} · PDF أو صورة · حد أقصى ${C.MAX_FILE_MB} ميجا</small></div>
      <label class="btn btn-ghost btn-sm">${d.multiple ? "إضافة صور" : "اختيار ملف"}<input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" ${d.multiple ? "multiple" : ""} data-key="${d.key}"></label>
      <div class="files"></div>
    </div>`;
  const docsHtml = C.documents.filter((d) => !EXP_DOCS.includes(d.key)).map(docHtml).join("");
  const expDocsHtml = C.documents.filter((d) => EXP_DOCS.includes(d.key)).map(docHtml).join("");
  panes.push(`<h3>الخبرة وسابقة الأعمال</h3><p class="pane-sub">تُعد سابقة الأعمال أساس تقييم الشركة.</p>
  <div class="grid">
    ${field("years_experience", "سنوات الخبرة", { ph: "مثال: 10", attrs: 'inputmode="numeric" maxlength="2"' })}
    ${field("staff_count", "عدد العمالة والفنيين", { ph: "عدد تقريبي", attrs: 'inputmode="numeric" maxlength="5"' })}
    ${field("max_project_value", "أكبر قيمة مشروع تم تنفيذه", { type: "select", options: C.projectRanges })}
    ${field("portfolio_link", "رابط سابقة الأعمال أو البروفايل", { type: "url", ph: "Google Drive / Dropbox / موقع الشركة", hint: "في حالة كبر حجم الملف، يمكن رفعه على Google Drive وإضافة الرابط هنا." })}
  </div>
  <div class="field" data-f="certifications" style="margin-top:20px"><span class="lbl">شهادات الجودة والسلامة</span>
    <div class="chips">${C.certifications.map((c) => `<label class="chip"><input type="checkbox" name="certifications" value="${esc(c)}"><span>${esc(c)}</span></label>`).join("")}</div></div>
  <div class="field" data-f="consultants" style="margin-top:22px"><span class="lbl">الاستشاريون وشركات إدارة المشروعات<span class="en">Consultants / Project managers</span></span>
    <div class="hint" style="margin:0 0 10px">اختر الجهات التي نفّذت الشركة مشروعات تحت إشرافها.</div>
    ${C.consultantGroups.map((g) => `<div style="font-size:.8rem;color:var(--muted);margin:10px 0 6px">${esc(g.group)}</div><div class="chips">${g.items.map((c) => `<label class="chip"><input type="checkbox" name="consultants" value="${esc(c)}"><span class="ltr">${esc(c)}</span></label>`).join("")}</div>`).join("")}
    <input class="input" style="margin-top:12px" type="text" name="other_consultants" id="f_other_consultants" placeholder="جهات أخرى غير مدرجة (افصل بينها بفاصلة)">
    <div class="err"></div></div>
  <div class="field pastwork" data-f="past_clients" style="margin-top:26px"><span class="lbl">سابقة الأعمال <span class="req">*</span><span class="en">Track record</span></span>
    <div class="hint" style="margin:0 0 12px">إلزامية: اكتب أهم المشروعات، أو ارفع ملف سابقة الأعمال، أو أضف رابطًا لها.</div>
    <div class="refs" id="refs"></div>
    <button type="button" class="btn btn-ghost btn-sm" id="addRef" style="margin-top:12px">+ إضافة مشروع</button>
    <div class="uploads" style="margin-top:16px">${expDocsHtml}</div>
    <div class="err"></div></div>`);


  panes.push(`<h3>المستندات الرسمية</h3><p class="pane-sub">يتم ضغط الصور تلقائيًا قبل الرفع. المستندات متاحة لإدارة التعاقدات فقط.</p>
  <div class="grid">
    ${field("cr_number", "رقم السجل التجاري", { req: true, attrs: 'inputmode="numeric"' })}
    ${field("cr_expiry", "تاريخ انتهاء السجل", { type: "date" })}
    ${field("tax_card_number", "رقم البطاقة الضريبية", { req: true, ph: "xxx-xxx-xxx", attrs: 'inputmode="numeric"' })}
    <div class="field" data-f="vat_registered"><span class="lbl">مسجل في ضريبة القيمة المضافة؟</span>
      <div class="chips"><label class="chip"><input type="radio" name="vat_registered" value="yes"><span>نعم</span></label><label class="chip"><input type="radio" name="vat_registered" value="no"><span>لا</span></label></div></div>
  </div>
  <div class="uploads" style="margin-top:22px">${docsHtml}</div>`);

  panes.push(`<h3>مراجعة البيانات قبل الإرسال</h3><p class="pane-sub">لتعديل أي جزء اضغط "تعديل".</p>
  <div class="review" id="review"></div>
  <div class="grid" style="margin-top:20px">${field("notes_from_vendor", "ملاحظات أو معلومات إضافية", { type: "textarea", full: true, ph: "اختياري" })}</div>
  <div class="field" data-f="consent" style="margin-top:16px">
    <label class="consent"><input type="checkbox" id="consent" name="consent"><span>أقر بصحة البيانات والمستندات المقدمة، وأوافق على احتفاظ ${esc(co.short)} بها واستخدامها في تقييم الشركة والتواصل بشأن المشروعات.</span></label>
    <div class="err"></div></div>`);

  $("#panes").innerHTML = panes.map((h, i) => `<div class="pane ${i === 0 ? "active" : ""}" data-step="${i}">${h}</div>`).join("");
  $("#progress").innerHTML = STEPS.map((s, i) => `<button type="button" data-go="${i}" class="${i === 0 ? "active" : ""}"><span>${i + 1}</span><em>${esc(s.title)}</em></button>`).join("");

  /* ---------------- past clients rows ---------------- */
  const refsBox = $("#refs");
  function addRefRow(v = {}) {
    if (refsBox.children.length >= 10) return toast("الحد الأقصى 10 مشروعات");
    const row = document.createElement("div");
    row.className = "ref-row";
    row.innerHTML = `
      <div class="field"><label>العميل</label><input type="text" data-r="client" value="${esc(v.client)}" placeholder="اسم العميل"></div>
      <div class="field"><label>المشروع</label><input type="text" data-r="project" value="${esc(v.project)}" placeholder="اسم المشروع وموقعه"></div>
      <div class="field"><label>نطاق الأعمال</label><input type="text" data-r="scope" value="${esc(v.scope)}" placeholder="جبسية، دهانات…"></div>
      <div class="field"><label>السنة</label><input type="text" data-r="year" value="${esc(v.year)}" inputmode="numeric" maxlength="4"></div>
      <button type="button" class="x" title="حذف" aria-label="حذف">×</button>`;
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
    bar.textContent = sel.length ? `تم اختيار ${sel.length}: ${sel.join("، ")}` : "";
  }
  function addCustomTrade(name) {
    name = String(name || "").replace(/\s+/g, " ").trim().slice(0, 60);
    if (name.length < 2) return false;
    const exist = $$('input[name="trades"]').find((i) => i.value.trim() === name);
    if (exist) { exist.checked = true; exist.closest(".trade-group").open = true; updateTradeCounts(); return true; }
    if ($$("#customChips .chip").length >= 10) { toast("الحد الأقصى 10 تصنيفات مضافة"); return false; }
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
    $(".files", box).innerHTML = files[key].map((f, i) => `<span class="file-pill"><span>${esc(f.name)}</span><small>${(f.size / 1048576).toFixed(1)}MB</small><button type="button" data-rm="${i}" aria-label="حذف">×</button></span>`).join("");
    $$("[data-rm]", box).forEach((b) => (b.onclick = () => { files[key].splice(+b.dataset.rm, 1); renderFiles(key); }));
  }

  $$('.upload input[type=file]').forEach((inp) => {
    inp.addEventListener("change", async () => {
      const key = inp.dataset.key;
      const def = C.documents.find((d) => d.key === key);
      const picked = Array.from(inp.files || []);
      inp.value = "";
      for (const f of picked) {
        if (!/^(application\/pdf|image\/(jpeg|png|webp))$/.test(f.type)) { toast("يجب أن يكون الملف PDF أو صورة"); continue; }
        const out = await compressImage(f);
        if (out.size > C.MAX_FILE_MB * 1048576) { toast(`حجم "${f.name}" أكبر من ${C.MAX_FILE_MB} ميجابايت`); continue; }
        if (def.multiple) {
          if (files[key].length >= (def.max || 6)) { toast(`الحد الأقصى ${def.max || 6}`); break; }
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
    const need = (n, msg) => { if (!d[n]) errs.push([n, msg || "مطلوب"]); };
    if (step === 0) {
      need("company_name_ar"); need("legal_form", "اختر الشكل القانوني"); need("governorate", "اختر المحافظة"); need("contact_name");
      if (!d.mobile) errs.push(["mobile", "مطلوب"]);
      else if (!/^01[0125]\d{8}$/.test(d.mobile)) errs.push(["mobile", "أدخل رقم محمول مصري صحيح (11 رقمًا يبدأ بـ 01)"]);
      if (d.whatsapp && !/^\+?\d{10,15}$/.test(d.whatsapp)) errs.push(["whatsapp", "رقم غير صحيح"]);
      if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) errs.push(["email", "بريد إلكتروني غير صحيح"]);
      if (d.established_year && !(+d.established_year >= 1950 && +d.established_year <= thisYear)) errs.push(["established_year", "سنة غير صحيحة"]);
    }
    if (step === 1) {
      need("vendor_type", "اختر نوع الشركة");
      if (!d.trades.length) errs.push(["trades", "اختر تصنيفًا واحدًا على الأقل أو أضف تصنيفك"]);
    }
    if (step === 2) {
      const hasWork = d.past_clients.some((r) => r.client && r.project) || files.profile.length || files.photos.length || /^https?:\/\/\S+\.\S+/.test(d.portfolio_link);
      if (!hasWork) errs.push(["past_clients", "سابقة الأعمال إلزامية: اكتب مشروعًا واحدًا على الأقل (العميل والمشروع)، أو ارفع ملف سابقة الأعمال، أو أضف رابطًا."]);
      if (d.portfolio_link && !/^https?:\/\/\S+\.\S+/.test(d.portfolio_link)) errs.push(["portfolio_link", "الرابط يجب أن يبدأ بـ https://"]);
    }
    if (step === 3) {
      need("cr_number"); need("tax_card_number");
      C.documents.filter((x) => x.required).forEach((x) => {
        if (!files[x.key].length) { errs.push(["doc:" + x.key, ""]); }
      });
    }
    if (step === 4) {
      if (!$("#consent").checked) errs.push(["consent", "يجب الموافقة على الإقرار"]);
    }
    errs.forEach(([n, m]) => {
      if (n.startsWith("doc:")) $(`.upload[data-doc="${n.slice(4)}"]`).classList.add("invalid");
      else setErr(n, m);
    });
    if (errs.some(([n]) => n.startsWith("doc:"))) toast("برجاء رفع المستندات الإلزامية");
    if (errs.length) {
      const first = $(".pane.active .invalid");
      if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return errs.length === 0;
  }

  /* ---------------- review ---------------- */
  const typeLabel = (v) => (C.vendorTypes.find((t) => t.value === v) || {}).label || "";
  function renderReview() {
    const d = collect();
    const row = (k, v) => (v ? `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>` : "");
    const docs = C.documents.map((x) => files[x.key].length ? `${x.label} (${files[x.key].length})` : "").filter(Boolean).join("، ");
    $("#review").innerHTML = `
      <div class="review-sec"><h4>الشركة <button type="button" data-go="0">تعديل</button></h4><dl>
        ${row("الاسم", d.company_name_ar + (d.company_name_en ? " – " + d.company_name_en : ""))}${row("الشكل القانوني", d.legal_form)}${row("المحافظة", d.governorate)}
        ${row("المسؤول", d.contact_name + (d.contact_title ? " – " + d.contact_title : ""))}${row("المحمول", d.mobile)}${row("البريد الإلكتروني", d.email)}</dl></div>
      <div class="review-sec"><h4>مجال العمل <button type="button" data-go="1">تعديل</button></h4><dl>
        ${row("النوع", typeLabel(d.vendor_type))}${row("التصنيف", d.trades.join("، "))}${row("المناطق", d.regions.join("، "))}</dl></div>
      <div class="review-sec"><h4>الخبرة <button type="button" data-go="2">تعديل</button></h4><dl>
        ${row("سنوات الخبرة", d.years_experience)}${row("العمالة", d.staff_count)}${row("أكبر مشروع", d.max_project_value)}${row("الشهادات", d.certifications.join("، "))}${row("تحت إشراف", d.consultants.concat(d.other_consultants ? [d.other_consultants] : []).join("، "))}
        ${row("سابقة الأعمال (ملفات)", [files.profile.length ? "بروفايل" : "", files.photos.length ? files.photos.length + " صور" : "", d.portfolio_link ? "رابط" : ""].filter(Boolean).join("، "))}${row("العملاء", d.past_clients.map((r) => r.client + (r.project ? " (" + r.project + ")" : "")).join("، "))}</dl></div>
      <div class="review-sec"><h4>المستندات <button type="button" data-go="3">تعديل</button></h4><dl>
        ${row("السجل التجاري", d.cr_number)}${row("البطاقة الضريبية", d.tax_card_number)}${row("الملفات", docs)}</dl></div>`;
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
    $("#nextBtn").textContent = i === STEPS.length - 1 ? "إرسال التسجيل" : "التالي";
    if (i === STEPS.length - 1) renderReview();
    $("#formShell").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  $$("#progress button").forEach((b) => (b.onclick = () => go(+b.dataset.go)));
  $("#prevBtn").onclick = () => show(Math.max(0, cur - 1));
  $("#nextBtn").onclick = () => { if (cur < STEPS.length - 1) go(cur + 1); else submit(); };
  $("#prevBtn").style.visibility = "hidden";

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
      overlay(true, "جارٍ رفع المستندات…", "برجاء عدم إغلاق الصفحة", 3);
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
        overlay(true, `جارٍ رفع المستندات (${done}/${all.length})…`, null, 5 + (done / Math.max(all.length, 1)) * 80);
      }
      overlay(true, "جارٍ حفظ البيانات…", null, 92);
      let ref;
      if (DEMO) { await new Promise((r) => setTimeout(r, 600)); ref = "UG-V-DEMO"; }
      else {
        const payload = Object.assign({}, d, { submission_id: sid, files: filePaths });
        const { data, error } = await sb.rpc("submit_vendor", { p: payload });
        if (error) throw new Error("save:" + error.message);
        ref = data && data.ref;
      }
      overlay(true, "تم", "", 100);
      try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
      setTimeout(() => { overlay(false); success(ref, d); }, 300);
    } catch (e) {
      console.error(e);
      overlay(false);
      sending = false;
      $("#nextBtn").disabled = false;
      const msg = /Payload too large|exceeded/i.test(e.message) ? "أحد الملفات حجمه كبير. برجاء تصغيره والمحاولة مرة أخرى." :
        /Failed to fetch|NetworkError|network/i.test(e.message) ? "انقطع الاتصال بالإنترنت. تأكد من الاتصال وأعد الإرسال، بياناتك ما زالت محفوظة." :
        "تعذّر إرسال البيانات. برجاء المحاولة لاحقًا، أو التواصل معنا على " + co.phone;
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
      <h3>تم استلام طلب تسجيل ${esc(d.company_name_ar)}</h3>
      <p>رقم التسجيل:</p>
      <div class="ref">${esc(ref || "")}</div>
      <p>برجاء الاحتفاظ بهذا الرقم. ستقوم إدارة التعاقدات بمراجعة البيانات والمستندات، وسيتم التواصل على ${esc(d.mobile)} عند الحاجة أو عند وجود مشروع مناسب.</p>
      ${DEMO ? '<p style="color:var(--warn)">(نسخة تجريبية: لم يتم حفظ أي بيانات)</p>' : ""}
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
})();
