(function () {
  "use strict";
  const C = window.APP_CONFIG;
  const DEMO = !C.SUPABASE_URL || !C.SUPABASE_ANON_KEY;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const DOMAIN = (C.ADMIN_EMAIL_DOMAIN || "ugei.com.eg").toLowerCase();
  const allowed = (e) => String(e || "").trim().toLowerCase().endsWith("@" + DOMAIN);
  const RECOVERY = /type=recovery/.test(location.hash + location.search);
  const sb = DEMO ? null : window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);

  const STATUS = {
    new: "New", review: "Under Review", approved: "Approved", rejected: "Rejected", blacklist: "Blacklisted"
  };
  const typeLabel = (v) => (C.vendorTypes.find((t) => t.value === v) || {}).label || (C.extraTypeLabels || {})[v] || v || "";
  const typeShort = (v) => ({ subcontractor: "مقاول باطن", supply_install: "توريد وتركيب", supplier: "مورد", manufacturer: "مصنع", unclassified: "غير محدد" }[v] || v || "");
  const fmtDate = (d) => d ? new Date(d).toLocaleDateString("ar-EG", { year: "numeric", month: "short", day: "numeric" }) : "";
  const wa = (m) => { const d = String(m || "").replace(/\D/g, ""); return d.startsWith("0") ? "https://wa.me/2" + d : "https://wa.me/" + d; };
  const stars = (n) => n ? "★".repeat(n) + "☆".repeat(5 - n) : "—";

  // identity
  ["l", "a"].forEach((p) => {
    const img = $("#" + p + "Logo");
    img.src = C.company.logo || "";
    img.onerror = () => $("#" + p + "Brand").classList.add("no-img");
  });

  let rows = [];
  let user = null;
  const state = { q: "", trade: "", type: "", gov: "", status: "", sort: "new", source: "" };

  /* ---------------- auth ---------------- */
  async function init() {
    if (DEMO) { $("#demoBanner").hidden = false; return; }
    let recShown = false;
    const showRecover = (u) => {
      if (recShown) return; recShown = true;
      $("#loginForm").hidden = true; $("#recoverForm").hidden = false;
      $("#recEmail").textContent = (u && u.email) || ""; $("#rPass").focus();
    };
    sb.auth.onAuthStateChange((ev, session) => { if (ev === "PASSWORD_RECOVERY") showRecover(session && session.user); });
    const { data } = await sb.auth.getSession();
    if (RECOVERY) {
      if (data.session) showRecover(data.session.user);
      else if (/error/.test(location.hash)) showErr("لينك استرجاع كلمة المرور انتهى أو اتستخدم قبل كده. اطلب لينك جديد.");
      return;
    }
    if (data.session) {
      if (!allowed(data.session.user.email)) { await sb.auth.signOut(); return; }
      user = data.session.user; await enter();
    }
    sb.auth.onAuthStateChange((ev, session) => { if (ev === "SIGNED_OUT") location.reload(); });
  }

  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = $("#lEmail").value.trim().toLowerCase();
    $("#loginErr").hidden = true;
    if (!allowed(email)) { $("#loginErr").innerHTML = 'الدخول متاح لموظفي UGEI فقط، بالبريد الإلكتروني <bdi dir="ltr">@' + esc(DOMAIN) + "</bdi>"; $("#loginErr").hidden = false; return; }
    if (DEMO) { user = { email }; rows = demoRows(); return enter(); }
    const btn = $("#loginBtn"); btn.disabled = true;
    if (signupMode) {
      const pw = $("#lPass").value, pw2 = $("#lPass2").value;
      if (pw.length < 8) { btn.disabled = false; return showErr("كلمة المرور لازم تكون 8 حروف أو أرقام على الأقل."); }
      if (pw !== pw2) { btn.disabled = false; return showErr("كلمتا المرور غير متطابقتين."); }
      const { data: su, error: se } = await sb.auth.signUp({ email, password: pw });
      btn.disabled = false;
      if (se) {
        const m = String(se.message || "");
        if (/not allowed|disabled/i.test(m) && /signup/i.test(m)) return showErr("إنشاء الحسابات غير مفعّل حاليًا. تواصل مع مسؤول النظام.");
        if (/already|registered|exists/i.test(m)) return showErr("الإيميل ده عنده حساب بالفعل. ادخل بكلمة المرور.");
        if (/database error|signup_not_allowed/i.test(m)) return showErr("الإيميل ده مش متضاف في قائمة الإدارة. اطلب إضافته أولًا.");
        return showErr("تعذّر إنشاء الحساب: " + m);
      }
      if (!su.session) return showErr("تم إنشاء الحساب. افتح الإيميل لتفعيله ثم ادخل.", true);
      user = su.user; return enter();
    }
    const { data, error } = await sb.auth.signInWithPassword({ email: email, password: $("#lPass").value });
    btn.disabled = false;
    if (error) { $("#loginErr").textContent = "الإيميل أو الباسورد غلط."; $("#loginErr").hidden = false; return; }
    user = data.user;
    await enter();
  });
  let signupMode = false;
  function showErr(t, ok) { const e = $("#loginErr"); e.textContent = t; e.hidden = false; e.className = ok ? "alert alert-info" : "alert alert-err"; }
  $("#modeBtn").onclick = () => {
    signupMode = !signupMode;
    $("#pass2Wrap").hidden = !signupMode;
    $("#loginBtn").textContent = signupMode ? "إنشاء الحساب" : "دخول";
    $("#modeBtn").textContent = signupMode ? "عندي حساب بالفعل؟ دخول" : "أول مرة؟ إنشاء حساب وتعيين كلمة مرور";
    $("#lPass").autocomplete = signupMode ? "new-password" : "current-password";
    $("#loginErr").hidden = true;
  };
  /* ---------------- password ---------------- */
  const pwMsg = (m) => {
    m = String(m || "");
    if (/should be different|same/i.test(m)) return "كلمة المرور الجديدة لازم تكون مختلفة عن القديمة.";
    if (/too short|at least|weak/i.test(m)) return "كلمة المرور ضعيفة أو قصيرة. استخدم 8 حروف وأرقام على الأقل.";
    if (/not in team/i.test(m)) return "الإيميل ده مش متضاف في الفريق.";
    if (/not allowed/i.test(m)) return "مش مسموحلك تعمل العملية دي.";
    if (/rate|seconds/i.test(m)) return "استنى شوية قبل ما تطلب تاني.";
    return "حصلت مشكلة: " + m;
  };
  function checkPw(a, b) {
    if (a.length < 8) return "كلمة المرور لازم تكون 8 حروف أو أرقام على الأقل.";
    if (a !== b) return "كلمتا المرور غير متطابقتين.";
    return "";
  }
  $("#forgotBtn").onclick = async () => {
    const email = $("#lEmail").value.trim().toLowerCase();
    if (!email) { $("#lEmail").focus(); return showErr("اكتب إيميلك الأول، وبعدين دوس \"نسيت كلمة المرور؟\""); }
    if (!allowed(email)) return showErr("الدخول متاح لإيميلات @" + DOMAIN + " بس.");
    if (DEMO) return showErr("في النسخة التجريبية مفيش إيميلات بتتبعت.", true);
    const b = $("#forgotBtn"); b.disabled = true;
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: (C.PUBLIC_URL || location.origin + location.pathname.replace(/[^/]*$/, "")) + "admin.html" });
    b.disabled = false;
    if (error) return showErr(pwMsg(error.message));
    showErr("لو الإيميل ده عنده حساب، هيوصله لينك لتعيين كلمة مرور جديدة خلال دقايق (بص في Spam كمان). لو ما وصلش، أي حد من فريق الإدارة يقدر يعيّنلك كلمة مرور من تاب \"الفريق\".", true);
  };
  $("#recoverForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("#recErr"); err.hidden = true;
    const bad = checkPw($("#rPass").value, $("#rPass2").value);
    if (bad) { err.textContent = bad; err.hidden = false; return; }
    const btn = $("#recBtn"); btn.disabled = true;
    const { data, error } = await sb.auth.updateUser({ password: $("#rPass").value });
    btn.disabled = false;
    if (error) { err.textContent = pwMsg(error.message); err.hidden = false; return; }
    history.replaceState(null, "", location.pathname);
    if (!allowed(data.user.email)) { await sb.auth.signOut(); return; }
    user = data.user; toast("اتحفظت كلمة المرور الجديدة"); await enter();
  });

  let pwTarget = null; // null = حسابي، أو إيميل عضو في الفريق
  function openPw(target) {
    pwTarget = target || null;
    $("#pwTitle").textContent = target ? "تعيين كلمة مرور لعضو في الفريق" : "تغيير كلمة المرور";
    $("#pwSub").textContent = target || (user && user.email) || "";
    $("#pwErr").hidden = true; $("#pwNew").value = ""; $("#pwNew2").value = "";
    $("#pwModal").hidden = false; $("#pwNew").focus();
  }
  const closePw = () => { $("#pwModal").hidden = true; $("#pwNew").value = ""; $("#pwNew2").value = ""; };
  $("#pwClose").onclick = closePw;
  $("#pwModal").addEventListener("click", (e) => { if (e.target.id === "pwModal") closePw(); });
  $("#myPw").onclick = () => openPw(null);
  $("#pwForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("#pwErr"); err.hidden = true;
    const pw = $("#pwNew").value, bad = checkPw(pw, $("#pwNew2").value);
    if (bad) { err.textContent = bad; err.hidden = false; return; }
    if (DEMO) { closePw(); return toast("عرض تجريبي: متحفظش حاجة"); }
    const btn = $("#pwSave"); btn.disabled = true;
    let res;
    if (pwTarget) res = await sb.rpc("admin_set_password", { target_email: pwTarget, new_password: pw });
    else res = await sb.auth.updateUser({ password: pw });
    btn.disabled = false;
    if (res.error) { err.textContent = pwMsg(res.error.message); err.hidden = false; return; }
    const who = pwTarget; closePw();
    toast(who ? (res.data === "created" ? "اتعمل حساب لـ " + who + " بكلمة المرور دي" : "اتغيرت كلمة المرور لـ " + who) : "اتغيرت كلمة المرور بتاعتك");
  });

  $("#logout").onclick = async () => { if (DEMO) return toast("عرض تجريبي"); await sb.auth.signOut(); location.reload(); };

  async function enter() {
    if (!DEMO) {
      const ok = await load();
      if (!ok) return;
    }
    $("#login").style.display = "none";
    $("#app").classList.add("show");
    $("#whoEmail").textContent = user.email;
    fillFilters();
    render();
  }

  async function load() {
    // Supabase بيرجّع 1000 صف بحد أقصى في الطلب، فبنحمّل على دفعات
    let data = [], from = 0, error = null;
    for (;;) {
      const res = await sb.from("contractors").select("*").order("created_at", { ascending: false }).order("id").range(from, from + 999);
      if (res.error) { error = res.error; break; }
      data = data.concat(res.data);
      if (res.data.length < 1000) break;
      from += 1000;
    }
    if (error) { toast("مشكلة في تحميل البيانات"); console.error(error); return false; }
    if (!data.length) {
      // ممكن يكون مش ضمن admins
      const { data: me } = await sb.from("admins").select("email").limit(1);
      if (!me || !me.length) {
        $("#loginErr").textContent = "الحساب ده مش متضاف في فريق التعاقدات (جدول admins).";
        $("#loginErr").hidden = false;
        await sb.auth.signOut();
        return false;
      }
    }
    rows = data;
    return true;
  }

  /* ---------------- filters ---------------- */
  function allTrades() {
    const s = new Set();
    C.tradeGroups.forEach((g) => g.items.forEach((t) => s.add(t)));
    rows.forEach((r) => (r.trades || []).forEach((t) => s.add(t)));
    return Array.from(s);
  }
  function fillFilters() {
    $("#fTrade").innerHTML = '<option value="">كل البنود</option>' + C.tradeGroups.map((g) => `<optgroup label="${esc(g.group)}">${g.items.map((t) => `<option>${esc(t)}</option>`).join("")}</optgroup>`).join("");
    const extra = allTrades().filter((t) => !C.tradeGroups.some((g) => g.items.includes(t)));
    if (extra.length) $("#fTrade").innerHTML += `<optgroup label="أخرى">${extra.map((t) => `<option>${esc(t)}</option>`).join("")}</optgroup>`;
    $("#fType").innerHTML = '<option value="">كل الأنواع</option>' + C.vendorTypes.map((t) => `<option value="${t.value}">${esc(typeShort(t.value))}</option>`).join("");
    $("#fGov").innerHTML = '<option value="">كل المحافظات</option>' + C.governorates.map((g) => `<option>${esc(g)}</option>`).join("");
  }
  $("#q").addEventListener("input", (e) => { state.q = e.target.value.trim(); render(); });
  $("#fTrade").onchange = (e) => { state.trade = e.target.value; render(); };
  $("#fType").onchange = (e) => { state.type = e.target.value; render(); };
  $("#fGov").onchange = (e) => { state.gov = e.target.value; render(); };
  $("#fSource").onchange = (e) => { state.source = e.target.value; render(); };
  $("#fSort").onchange = (e) => { state.sort = e.target.value; render(); };
  $("#refresh").onclick = async () => { if (DEMO) return toast("عرض تجريبي"); if (await load()) { render(); toast("اتحدّث"); } };

  function filtered() {
    const q = state.q.toLowerCase();
    let out = rows.filter((r) => {
      if (state.status && r.status !== state.status) return false;
      if (state.trade && !(r.trades || []).includes(state.trade)) return false;
      if (state.type && r.vendor_type !== state.type) return false;
      if (state.gov && r.governorate !== state.gov) return false;
      if (state.source && (r.source || "web") !== state.source) return false;
      if (q) {
        const hay = [r.ref_no, r.company_name_ar, r.company_name_en, r.contact_name, r.mobile, r.whatsapp, r.email, r.cr_number, r.tax_card_number, r.other_trades,
          ...(r.trades || []), ...((r.past_clients || []).map((p) => (p.client || "") + " " + (p.project || "")))].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const by = {
      new: (a, b) => new Date(b.created_at) - new Date(a.created_at),
      old: (a, b) => new Date(a.created_at) - new Date(b.created_at),
      rating: (a, b) => (b.rating || 0) - (a.rating || 0),
      name: (a, b) => a.company_name_ar.localeCompare(b.company_name_ar, "ar")
    }[state.sort];
    return out.sort(by);
  }

  /* ---------------- render list ---------------- */
  function render() {
    const weekAgo = Date.now() - 7 * 864e5;
    const k = [
      ["", "All", rows.length],
      ["new", STATUS.new, rows.filter((r) => r.status === "new").length],
      ["review", STATUS.review, rows.filter((r) => r.status === "review").length],
      ["approved", STATUS.approved, rows.filter((r) => r.status === "approved").length],
      ["_week", "آخر 7 أيام", rows.filter((r) => new Date(r.created_at) > weekAgo).length]
    ];
    $("#kpis").innerHTML = k.map(([s, l, n]) => `<div class="kpi ${s === state.status && s !== "_week" ? "on" : ""}" data-s="${s}"><b>${n}</b><span>${l}</span></div>`).join("");
    $$("#kpis .kpi").forEach((el) => (el.onclick = () => {
      const s = el.dataset.s;
      if (s === "_week") { state.sort = "new"; $("#fSort").value = "new"; state.status = ""; }
      else state.status = s;
      render();
    }));

    const list = filtered();
    $("#countLine").textContent = `${list.length} شركة${state.status ? " · " + STATUS[state.status] : ""}${state.trade ? " · " + state.trade : ""}`;
    $("#empty").hidden = list.length > 0;
    $("#rows").innerHTML = list.map((r) => `
      <tr data-id="${r.id}">
        <td class="ltr" style="white-space:nowrap;font-weight:600">${esc(r.ref_no)}</td>
        <td class="co"><b>${esc(r.company_name_ar)}</b><small>${esc(r.company_name_en || "")}</small>${r.source === "internal_list" ? '<div class="dup" style="color:var(--warn)">من شيت الشركة</div>' : ""}${r.possible_duplicate_of ? '<div class="dup">⚠ مكرر محتمل</div>' : ""}</td>
        <td style="white-space:nowrap">${esc(typeShort(r.vendor_type))}</td>
        <td><div class="tchips">${(r.trades || []).slice(0, 4).map((t) => `<span class="tchip">${esc(t)}</span>`).join("")}${(r.trades || []).length > 4 ? `<span class="tchip">+${r.trades.length - 4}</span>` : ""}</div></td>
        <td>${esc(r.governorate || "")}</td>
        <td style="white-space:nowrap">${esc(r.contact_name)}<br>${r.mobile ? `<a class="ltr" href="tel:${esc(r.mobile)}" onclick="event.stopPropagation()">${esc(r.mobile)}</a>` : '<span style="color:var(--muted)">—</span>'}</td>
        <td class="stars">${stars(r.rating)}</td>
        <td><span class="badge st-${r.status}">${STATUS[r.status]}</span></td>
        <td style="white-space:nowrap;color:var(--muted)">${fmtDate(r.created_at)}</td>
      </tr>`).join("");
    $$("#rows tr").forEach((tr) => (tr.onclick = () => openDrawer(tr.dataset.id)));
    renderCoverage();
  }

  /* ---------------- drawer ---------------- */
  let openId = null;
  function openDrawer(id) {
    const r = rows.find((x) => x.id === id);
    if (!r) return;
    openId = id;
    $("#dTitle").textContent = r.company_name_ar;
    $("#dSub").textContent = `${r.ref_no} · سجّل ${fmtDate(r.created_at)}`;
    const kv = (k, v) => (v || v === 0 ? `<dt>${esc(k)}</dt><dd>${v}</dd>` : "");
    const dup = r.possible_duplicate_of ? rows.find((x) => x.id === r.possible_duplicate_of) : null;
    const docs = [];
    C.documents.forEach((d) => ((r.files || {})[d.key] || []).forEach((f, i) => docs.push({ label: d.label + ((r.files[d.key].length > 1) ? " " + (i + 1) : ""), f })));
    Object.keys(r.files || {}).filter((k) => !C.documents.some((d) => d.key === k)).forEach((k) => (r.files[k] || []).forEach((f) => docs.push({ label: k, f })));

    $("#dBody").innerHTML = `
      ${dup ? `<div class="alert alert-err">⚠ نفس الموبايل أو السجل التجاري متسجل قبل كده: <a href="#" data-open="${dup.id}">${esc(dup.company_name_ar)} (${esc(dup.ref_no)})</a></div>` : ""}
      <div class="d-sec review-box">
        <h4>المراجعة</h4>
        <div class="seg" id="segStatus">${Object.entries(STATUS).map(([k, l]) => `<button type="button" data-st="${k}" class="${r.status === k ? "on" : ""}">${l}</button>`).join("")}</div>
        <div class="rate" id="rate">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-r="${n}" class="${(r.rating || 0) >= n ? "on" : ""}" aria-label="${n}">★</button>`).join("")}</div>
        <div class="field"><textarea id="dNotes" placeholder="ملاحظات الفريق (زيارة، أسعار، جودة الشغل…)">${esc(r.admin_notes || "")}</textarea></div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:10px">
          <button class="btn btn-primary btn-sm" id="dSave">حفظ</button>
          <span class="hist">${r.reviewed_by ? `آخر تعديل: ${esc(r.reviewed_by)} · ${fmtDate(r.reviewed_at)}` : ""}</span>
        </div>
        ${(r.status_history || []).length ? `<div class="hist">${r.status_history.slice(-4).reverse().map((h) => `<span class="ltr">${STATUS[h.from] || esc(h.from)} → ${STATUS[h.to] || esc(h.to)}</span> · ${esc(h.by)} · ${fmtDate(h.at)}`).join("<br>")}</div>` : ""}
      </div>

      <div class="d-sec"><h4>التواصل</h4><dl class="kv">
        ${kv("المسؤول", esc(r.contact_name) + (r.contact_title ? " – " + esc(r.contact_title) : ""))}
        ${kv("الموبايل", `<span class="ltr">${esc(r.mobile)}</span>`)}
        ${kv("واتساب", r.whatsapp ? `<span class="ltr">${esc(r.whatsapp)}</span>` : "")}
        ${kv("الإيميل", r.email ? `<a href="mailto:${esc(r.email)}">${esc(r.email)}</a>` : "")}
        ${kv("الموقع", r.website ? `<a href="${esc(r.website)}" target="_blank" rel="noopener" class="ltr">${esc(r.website)}</a>` : "")}
      </dl>
      <div class="contact-btns">
        <a class="btn btn-ghost btn-sm" href="tel:${esc(r.mobile)}">اتصال</a>
        <a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="${wa(r.whatsapp || r.mobile)}">واتساب</a>
        ${r.email ? `<a class="btn btn-ghost btn-sm" href="mailto:${esc(r.email)}">إيميل</a>` : ""}
      </div></div>

      <div class="d-sec"><h4>الشركة</h4><dl class="kv">
        ${kv("الاسم بالإنجليزي", esc(r.company_name_en))}
        ${kv("النوع", esc(typeLabel(r.vendor_type)))}
        ${kv("الشكل القانوني", esc(r.legal_form))}
        ${kv("سنة التأسيس", esc(r.established_year))}
        ${kv("المحافظة", esc(r.governorate))}
        ${kv("العنوان", esc(r.address))}
        ${kv("المناطق", esc((r.regions || []).join("، ")))}
      </dl></div>

      <div class="d-sec"><h4>البنود</h4>
        <div class="tchips" style="max-width:none">${(r.trades || []).map((t) => `<span class="tchip">${esc(t)}</span>`).join("")}</div>
        ${r.other_trades ? `<p style="font-size:.9rem;margin:10px 0 0"><b>أخرى:</b> ${esc(r.other_trades)}</p>` : ""}
      </div>

      <div class="d-sec"><h4>الخبرة</h4><dl class="kv">
        ${kv("سنين الخبرة", esc(r.years_experience))}
        ${kv("العمالة", esc(r.staff_count))}
        ${kv("أكبر مشروع", esc(r.max_project_value))}
        ${kv("الشهادات", esc((r.certifications || []).join("، ")))}
        ${kv("تحت إشراف", esc((r.consultants || []).concat(r.other_consultants ? [r.other_consultants] : []).join("، ")))}
        ${kv("سابقة الأعمال", r.portfolio_link ? `<a href="${esc(r.portfolio_link)}" target="_blank" rel="noopener">فتح اللينك</a>` : "")}
      </dl>
      ${(r.past_clients || []).length ? `<table class="mini" style="margin-top:12px"><tr><th>العميل</th><th>المشروع</th><th>الشغل</th><th>السنة</th></tr>
        ${r.past_clients.map((p) => `<tr><td>${esc(p.client)}</td><td>${esc(p.project)}</td><td>${esc(p.scope)}</td><td>${esc(p.year)}</td></tr>`).join("")}</table>` : ""}
      </div>

      <div class="d-sec"><h4>المستندات</h4><dl class="kv">
        ${kv("السجل التجاري", esc(r.cr_number) + (r.cr_expiry ? ` · ينتهي ${fmtDate(r.cr_expiry)}${new Date(r.cr_expiry) < new Date() ? ' <b style="color:var(--brand)">(منتهي)</b>' : ""}` : ""))}
        ${kv("البطاقة الضريبية", esc(r.tax_card_number))}
        ${kv("القيمة المضافة", r.vat_registered == null ? "" : r.vat_registered ? "مسجل" : "غير مسجل")}
      </dl>
      <div class="docs" style="margin-top:12px">${docs.length ? docs.map((d, i) => `<div class="doc"><span>${esc(d.label)} <small style="color:var(--muted)">${d.f.size ? (d.f.size / 1048576).toFixed(1) + "MB" : ""}</small></span><button class="btn btn-ghost btn-sm" data-doc="${i}">فتح</button></div>`).join("") : '<span style="color:var(--muted);font-size:.9rem">مفيش ملفات</span>'}</div>
      </div>

      ${internalHtml(r)}
      ${r.notes_from_vendor ? `<div class="d-sec"><h4>ملاحظات المقاول</h4><p style="margin:0;font-size:.92rem">${esc(r.notes_from_vendor)}</p></div>` : ""}
    `;

    let pick = { status: r.status, rating: r.rating || null };
    $$("#segStatus button").forEach((b) => (b.onclick = () => { pick.status = b.dataset.st; $$("#segStatus button").forEach((x) => x.classList.toggle("on", x === b)); }));
    $$("#rate button").forEach((b) => (b.onclick = () => {
      const n = +b.dataset.r;
      pick.rating = pick.rating === n ? null : n;
      $$("#rate button").forEach((x) => x.classList.toggle("on", pick.rating && +x.dataset.r <= pick.rating));
    }));
    $("#dSave").onclick = async () => {
      const patch = { status: pick.status, rating: pick.rating, admin_notes: $("#dNotes").value.trim() || null };
      if (DEMO) { Object.assign(r, patch); toast("اتحفظ (تجريبي)"); render(); return openDrawer(r.id); }
      const btn = $("#dSave"); btn.disabled = true;
      const { data, error } = await sb.from("contractors").update(patch).eq("id", r.id).select().single();
      btn.disabled = false;
      if (error) { toast("محصلش حفظ: " + error.message); return; }
      Object.assign(r, data);
      toast("اتحفظ");
      render();
      openDrawer(r.id);
    };
    $$("[data-doc]", $("#dBody")).forEach((b) => (b.onclick = async () => {
      const d = docs[+b.dataset.doc];
      if (DEMO) return toast("في العرض التجريبي مفيش ملفات حقيقية");
      const w = window.open("", "_blank");
      const { data, error } = await sb.storage.from("vendor-docs").createSignedUrl(d.f.path, 600);
      if (error) { if (w) w.close(); return toast("مقدرتش أفتح الملف"); }
      if (w) w.location = data.signedUrl; else location.href = data.signedUrl;
    }));
    $$("[data-open]", $("#dBody")).forEach((a) => (a.onclick = (e) => { e.preventDefault(); openDrawer(a.dataset.open); }));

    $("#drawer").classList.add("show");
    $("#drawerBg").classList.add("show");
    $("#drawer").setAttribute("aria-hidden", "false");
  }
  function internalHtml(r) {
    const i = r.internal || {};
    if (!Object.keys(i).length) return "";
    const kv = (k, v) => (v ? `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>` : "");
    const contacts = (i.contacts || []).filter((c) => c.name || c.mobile || c.tel || c.email);
    return `<div class="d-sec" style="background:var(--warn-soft);border:1px solid #f1dcb5;border-radius:12px;padding:14px 16px">
      <h4 style="color:var(--warn)">بيانات داخلية · من شيت المقاولين بتاع الشركة</h4>
      <dl class="kv">${kv("القسم في الشيت", (i.list_section || []).map((x) => ({ ugei: "تعامل سابق مع UGEI", suggested: "مورد مقترح", none: "بدون تصنيف" }[x] || x)).join("، "))}
      ${kv("المشاريع", i.project_history)}${kv("حجم التعامل", i.business_volume)}${kv("شروط الدفع", i.payment_terms)}${kv("ملاحظات", i.notes)}</dl>
      ${contacts.length ? `<table class="mini" style="margin-top:10px"><tr><th>الاسم</th><th>موبايل</th><th>تليفون</th><th>إيميل</th></tr>${contacts.map((c) => `<tr><td>${esc(c.name)}</td><td class="ltr">${esc(c.mobile)}</td><td class="ltr">${esc(c.tel)}</td><td class="ltr" style="word-break:break-all">${esc(c.email)}</td></tr>`).join("")}</table>` : ""}
    </div>`;
  }
  function closeDrawer() { $("#drawer").classList.remove("show"); $("#drawerBg").classList.remove("show"); $("#drawer").setAttribute("aria-hidden", "true"); openId = null; }
  $("#dClose").onclick = closeDrawer;
  $("#drawerBg").onclick = closeDrawer;
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });

  /* ---------------- coverage ---------------- */
  function renderCoverage() {
    const count = (t, onlyApproved) => rows.filter((r) => (r.trades || []).includes(t) && (!onlyApproved || r.status === "approved")).length;
    const max = Math.max(1, ...allTrades().map((t) => count(t)));
    const groups = C.tradeGroups.map((g) => ({ group: g.group, items: g.items }));
    const extra = allTrades().filter((t) => !C.tradeGroups.some((g) => g.items.includes(t)));
    if (extra.length) groups.push({ group: "بنود أخرى", items: extra });
    $("#coverage").innerHTML = groups.map((g) => `<div class="cov-group"><h3>${esc(g.group)}</h3>${g.items.map((t) => {
      const all = count(t), ap = count(t, true);
      return `<div class="cov-row" data-t="${esc(t)}"><span>${esc(t)}</span>
        <div class="cov-bar"><i class="a" style="width:${(ap / max) * 100}%"></i><i class="o" style="width:${((all - ap) / max) * 100}%"></i></div>
        <span class="cov-n">${ap < 3 ? `<span class="low">${ap} Approved</span>` : `${ap} Approved`} · ${all} Total</span></div>`;
    }).join("")}</div>`).join("");
    $$(".cov-row").forEach((el) => (el.onclick = () => {
      state.trade = el.dataset.t; $("#fTrade").value = state.trade; state.status = "";
      switchTab("list"); render();
    }));
  }

  /* ---------------- tabs ---------------- */
  function switchTab(t) {
    $$("#tabs button[data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === t));
    $("#tab-list").hidden = t !== "list";
    $("#tab-coverage").hidden = t !== "coverage";
    $("#tab-team").hidden = t !== "team";
    if (t === "team") loadTeam();
  }

  /* ---------------- team ---------------- */
  let team = DEMO ? [{ email: "hossam.eldeen@ugei.com.eg", name: "Hossam Zayed", created_at: new Date().toISOString() }] : [];
  async function loadTeam() {
    if (!DEMO) {
      const { data, error } = await sb.from("admins").select("*").order("created_at");
      if (error) { toast("مقدرتش أحمّل الفريق"); return; }
      team = data;
    }
    const me = (user && user.email || "").toLowerCase();
    $("#teamRows").innerHTML = team.map((a) => `<tr><td class="ltr">${esc(a.email)}</td><td>${esc(a.name || "")}</td><td>${fmtDate(a.created_at)}</td>
      <td style="white-space:nowrap"><button class="btn btn-ghost btn-sm" data-setpw="${esc(a.email)}">تعيين كلمة مرور</button> ${a.email.toLowerCase() === me ? '<span style="color:var(--muted);font-size:.8rem">إنت</span>' : `<button class="btn btn-ghost btn-sm" data-del="${esc(a.email)}">حذف</button>`}</td></tr>`).join("");
    $$("[data-setpw]").forEach((b) => (b.onclick = () => (b.dataset.setpw.toLowerCase() === me ? openPw(null) : openPw(b.dataset.setpw))));
    $$("[data-del]").forEach((b) => (b.onclick = async () => {
      if (!window.confirm || !confirm("حذف " + b.dataset.del + " من الفريق؟")) return;
      if (DEMO) { team = team.filter((x) => x.email !== b.dataset.del); return loadTeam(); }
      const { error } = await sb.from("admins").delete().eq("email", b.dataset.del);
      if (error) return toast("محصلش حذف: " + error.message);
      toast("اتشال من الفريق"); loadTeam();
    }));
  }
  $("#teamForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = $("#tEmail").value.trim().toLowerCase(), name = $("#tName").value.trim();
    const err = $("#teamErr"); err.hidden = true;
    if (!allowed(email)) { err.innerHTML = 'الإيميل لازم يكون على <bdi dir="ltr">@' + esc(DOMAIN) + "</bdi>"; err.hidden = false; return; }
    if (DEMO) team.push({ email, name, created_at: new Date().toISOString() });
    else {
      const { error } = await sb.from("admins").insert({ email, name: name || null });
      if (error) { err.textContent = /duplicate/i.test(error.message) ? "الإيميل ده موجود بالفعل في الفريق." : "محصلش إضافة: " + error.message; err.hidden = false; return; }
    }
    $("#tEmail").value = ""; $("#tName").value = "";
    toast("اتضاف للفريق. دوس \"تعيين كلمة مرور\" جنبه عشان يقدر يدخل.");
    loadTeam();
  });
  $$("#tabs button[data-tab]").forEach((b) => { if (b.dataset.tab !== "qr") b.onclick = () => switchTab(b.dataset.tab); });

  /* ---------------- export ---------------- */
  $("#export").onclick = () => {
    const list = filtered();
    if (!list.length) return toast("مفيش بيانات للتصدير");
    const data = list.map((r) => ({
      "رقم التسجيل": r.ref_no,
      "تاريخ التسجيل": r.created_at ? new Date(r.created_at).toISOString().slice(0, 10) : "",
      "اسم الشركة": r.company_name_ar,
      "Company Name": r.company_name_en || "",
      "النوع": typeShort(r.vendor_type),
      "البنود": (r.trades || []).join("، "),
      "بنود أخرى": r.other_trades || "",
      "المحافظة": r.governorate || "",
      "المناطق": (r.regions || []).join("، "),
      "المسؤول": r.contact_name,
      "الوظيفة": r.contact_title || "",
      "الموبايل": r.mobile,
      "واتساب": r.whatsapp || "",
      "الإيميل": r.email || "",
      "الشكل القانوني": r.legal_form || "",
      "سنة التأسيس": r.established_year || "",
      "سنين الخبرة": r.years_experience || "",
      "العمالة": r.staff_count || "",
      "أكبر مشروع": r.max_project_value || "",
      "الشهادات": (r.certifications || []).join("، "),
      "الاستشاريين": (r.consultants || []).concat(r.other_consultants ? [r.other_consultants] : []).join("، "),
      "المصدر": r.source === "internal_list" ? "شيت الشركة" : "تسجيل من الموقع",
      "المشاريع (داخلي)": (r.internal || {}).project_history || "",
      "حجم التعامل (داخلي)": (r.internal || {}).business_volume || "",
      "شروط الدفع (داخلي)": (r.internal || {}).payment_terms || "",
      "ملاحظات الشيت": (r.internal || {}).notes || "",
      "جهات اتصال إضافية": ((r.internal || {}).contacts || []).map((c) => [c.name, c.mobile, c.tel, c.email].filter(Boolean).join(" - ")).join(" | "),
      "اشتغل مع": (r.past_clients || []).map((p) => [p.client, p.project].filter(Boolean).join(" - ")).join(" | "),
      "السجل التجاري": r.cr_number || "",
      "انتهاء السجل": r.cr_expiry || "",
      "البطاقة الضريبية": r.tax_card_number || "",
      "القيمة المضافة": r.vat_registered == null ? "" : r.vat_registered ? "مسجل" : "غير مسجل",
      "لينك سابقة الأعمال": r.portfolio_link || "",
      "الحالة": STATUS[r.status],
      "التقييم": r.rating || "",
      "ملاحظات الفريق": r.admin_notes || ""
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    ws["!cols"] = Object.keys(data[0]).map((k) => ({ wch: Math.min(40, Math.max(10, k.length + 4, ...data.slice(0, 50).map((d) => String(d[k]).length * 0.9))) }));
    ws["!autofilter"] = { ref: ws["!ref"] };
    const wb = XLSX.utils.book_new();
    wb.Workbook = { Views: [{ RTL: true }] };
    XLSX.utils.book_append_sheet(wb, ws, "Vendors");
    XLSX.writeFile(wb, `UGEI_Vendors_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  /* ---------------- toast ---------------- */
  function toast(t) {
    const el = $("#toast");
    el.textContent = t; el.classList.add("show");
    clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 3000);
  }

  /* ---------------- demo data (أسماء وهمية) ---------------- */
  function demoRows() {
    const now = Date.now(), d = (n) => new Date(now - n * 864e5).toISOString();
    const base = [
      ["شركة الأفق للتشطيبات", "Al Ofok Finishing", "subcontractor", ["أعمال الجبسية", "أعمال الدهانات", "أعمال قواطيع"], "القاهرة", "approved", 5, 1],
      ["مؤسسة النور للألوميتال", "Al Nour Aluminium", "supply_install", ["أعمال الالمونيوم", "أعمال السيكوريت"], "الجيزة", "approved", 4, 3],
      ["الصفوة للأعمال الكهروميكانيكية", "Elite MEP", "supply_install", ["MEP", "أعمال الإضاءة (Lighting)"], "القاهرة", "review", null, 2],
      ["ورشة المستقبل للنجارة", "", "manufacturer", ["أعمال الخشبية", "أعمال الفرش", "أعمال تجهيزات المطابخ"], "القليوبية", "new", null, 0.5],
      ["الدلتا لتوريد السيراميك", "Delta Ceramics Trading", "supplier", ["أعمال التوريدات - مبانى - سيراميك - قراميط", "أعمال الرخام"], "الدقهلية", "new", null, 1.2],
      ["الهرم للتكييف", "Haram HVAC", "supply_install", ["MEP"], "الجيزة", "approved", 3, 12],
      ["الشروق للعزل", "", "subcontractor", ["أعمال العزل"], "الشرقية", "rejected", 2, 20],
      ["تكنو فلور", "Techno Floor", "supply_install", ["أعمال موكيت", "أرضيات خشبية باركية - HPL - HDF"], "القاهرة", "review", 4, 5]
    ];
    return base.map((b, i) => ({
      id: "demo-" + i, ref_no: "UG-V-" + String(i + 1).padStart(4, "0"), created_at: d(b[7]),
      company_name_ar: b[0], company_name_en: b[1], vendor_type: b[2], trades: b[3], governorate: b[4], status: b[5], rating: b[6],
      legal_form: "شركة ذات مسؤولية محدودة", established_year: 2010 + i, address: "", website: "",
      contact_name: ["م. أحمد سالم", "أ. محمود علي", "م. كريم حسن", "أ. سامح فؤاد", "أ. هاني رزق", "م. وليد عادل", "أ. ياسر نبيل", "م. شريف مراد"][i],
      contact_title: "مدير الشركة", mobile: "0100000000" + i, whatsapp: "", email: "",
      regions: ["القاهرة الكبرى"], certifications: i % 3 === 0 ? ["ISO 9001"] : [], years_experience: 5 + i, staff_count: 15 + i * 7, max_project_value: C.projectRanges[i % 5], portfolio_link: "",
      past_clients: [{ client: "شركة مقاولات (مثال)", project: "مبنى إداري – القاهرة الجديدة", scope: b[3][0], year: "2024" }],
      consultants: i % 2 ? ["JLL", "Savills"] : ["CBRE / CBRE Excellerate"], other_consultants: "",
      source: i === 1 || i === 5 ? "internal_list" : "web",
      internal: i === 1 || i === 5 ? { list_section: ["ugei"], project_history: "مشروع (مثال) ، مشروع (مثال)", business_volume: "1,000,000 LE (مثال)", payment_terms: "30% مقدم (مثال)", notes: "", contacts: [{ name: "مسؤول (مثال)", mobile: "01000000000", tel: "", email: "" }] } : {},
      cr_number: "12345" + i, cr_expiry: i === 6 ? "2025-05-01" : "2027-12-31", tax_card_number: "123-456-78" + i, vat_registered: i % 2 === 0,
      files: { cr: [{ path: "", name: "cr.pdf", size: 820000 }], tax: [{ path: "", name: "tax.jpg", size: 540000 }] },
      notes_from_vendor: "", admin_notes: "", possible_duplicate_of: i === 7 ? "demo-4" : null,
      status_history: [], reviewed_by: null, reviewed_at: null
    }));
  }

  init();
})();
