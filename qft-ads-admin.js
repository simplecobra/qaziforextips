/* QFT Ads admin (owner only, 20 Dec 2026): make, schedule and measure our own promo cards
   (YouTube subscribe, FB group join, WhatsApp, Telegram, admission ...). Everything the visitor sees is set here.
   Data: Supabase RPCs qft_ads_admin / qft_ad_save / qft_ad_toggle / qft_ad_delete / qft_ad_reset / qft_ads_settings_set,
   pictures in storage bucket "qft-ads". Needs academy-core.js (window.QA) and qft-ads.js (window.QFTAD, preview). */
(function () {
  var sb = QA.sb, esc = QA.esc, $ = function (id) { return document.getElementById(id); };
  var root = $("adApp"), DATA = { settings: {}, ads: [] }, CUR = null;
  var DEF = { kind: "card", design: "split", side: "", sideBg: "#7a1426", note: "", icon: "yt", title: "", body: "", btn: "", link: "", newTab: true, tag: "Ad", bg: "#7a1426", fg: "#ffffff", btnBg: "#f3d27a", btnFg: "#2a1a02",
    where: { chart: true, app: true, home: false, site: false }, paths: "", skip: "", who: "all", dev: "all", pos: "bl", size: "m", mpos: "bottom", dy: 0,
    first: 60, every: 5, maxSession: 3, maxDay: 0, autoClose: 0, clickDays: 7, closeHours: 0, anim: "slide", wD: 330, hD: 120, hM: 96 };
  var TPL = {
    yt: ["YouTube subscribe", { icon: "yt", side: "FREE|CLASSES", sideBg: "#ff0033", note: "@QaziForexTips", title: "Forex Urdu mein seekhein", body: "SMC, price action, gold analysis", btn: "Subscribe", link: "https://www.youtube.com/@QaziForexTips?sub_confirmation=1", bg: "#1a1a1a", fg: "#ffffff", btnBg: "#ff0033", btnFg: "#ffffff" }],
    fb: ["FB group join", { icon: "fb", side: "JOIN|GROUP", sideBg: "#1877f2", note: "Free · Urdu", title: "Pakistan ka best forex group", body: "Sawal poochein, charts share karein", btn: "Join", link: "https://www.facebook.com/groups/qaziforextips", bg: "#0d2a52", fg: "#ffffff", btnBg: "#1877f2", btnFg: "#ffffff" }],
    wa: ["WhatsApp", { icon: "wa", side: "CHAT|NOW", sideBg: "#1fa855", note: "+92 323 6700010", title: "WhatsApp par rabta karein", body: "Admission, courses aur tools ke baare mein seedha poochein.", btn: "Chat now", link: "https://wa.me/923236700010", bg: "#073b2a", fg: "#ffffff", btnBg: "#25d366", btnFg: "#06311a" }],
    tg: ["Telegram", { icon: "tg", side: "JOIN|CHANNEL", sideBg: "#229ed9", title: "Telegram channel join karein", body: "Updates, naye lessons aur tools sab se pehle.", btn: "Join now", link: "https://t.me/", bg: "#0b3c5d", fg: "#ffffff", btnBg: "#29a9eb", btnFg: "#ffffff" }],
    pam: ["Batch admission", { icon: "logo", side: "ADMISSION|OPEN", sideBg: "#7a1426", title: "Price Action Mastery: admission open", body: "Naya batch shuru ho raha hai. Seats mehdood hain.", btn: "Details", link: "/academy.html", bg: "#7a1426", fg: "#ffffff", btnBg: "#f3d27a", btnFg: "#2a1a02" }],
    app: ["App install", { icon: "logo", side: "FREE|APP", sideBg: "#7a1426", title: "Qazi Forex Tips app", body: "Live chart, gold rate aur alerts aap ke phone par. Free.", btn: "Get app", link: "/forex-app.html", newTab: false, bg: "#ffffff", fg: "#1a1a1a", btnBg: "#7a1426", btnFg: "#ffffff" }],
    img: ["Apni picture (banner)", { kind: "image", title: "", link: "", img: "" }]
  };
  var ICONS = [["yt", "YouTube"], ["fb", "Facebook"], ["wa", "WhatsApp"], ["tg", "Telegram"], ["bell", "Bell"], ["gift", "Gift"], ["logo", "Hamara logo"], ["", "Koi icon nahi"], ["custom", "Apni picture"]];

  function toast(t, bad) { var el = document.createElement("div"); el.className = "nt-toast" + (bad ? " bad" : ""); el.textContent = t; document.body.appendChild(el); setTimeout(function () { el.remove(); }, 4800); }
  function rpc(fn, a) { return sb.rpc(fn, a || {}).then(function (r) { if (r.error) throw new Error(r.error.message); return r.data; }); }
  function gate(h, p, b) { root.innerHTML = '<div class="ad-gate"><img src="/logo-128.webp" alt="" width="64" height="64"><h1>' + h + "</h1><p>" + p + "</p>" + (b || "") + "</div>"; }
  function n(v) { return (+v || 0).toLocaleString("en-US"); }
  function ctr(a) { return a.views ? (a.clicks / a.views * 100).toFixed(1) + "%" : "\u2014"; }
  function dt(iso) { if (!iso) return ""; var x = new Date(iso); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 16); }
  function state(a) {
    var now = Date.now();
    if (!a.active) return ["OFF", "gray"];
    if (a.start_at && new Date(a.start_at) > now) return ["Scheduled", "blue"];
    if (a.end_at && new Date(a.end_at) <= now) return ["Khatam", "red"];
    return ["Chal raha hai", "green"];
  }
  function whereTxt(x) { var w = x.where || {}, o = []; if (w.chart) o.push("Chart"); if (w.app) o.push("App"); if (w.home) o.push("Home"); if (w.site) o.push("Website"); if (x.paths) o.push("+pages"); return o.join(", ") || "Sirf chune pages"; }

  function boot() {
    sb.auth.getSession().then(function (s) {
      if (!s.data || !s.data.session) return gate("Ads", "Pehle Teacher Panel par sign in karein, phir yeh page kholein.", '<a class="ad-btn pri lg" href="academy-admin.html">Teacher Panel kholein</a>');
      sb.rpc("lq_my_role").then(function (r) {
        if (r.data !== "owner") return gate("Owner only", "Yeh page sirf owner ke liye hai.", '<a class="ad-btn lg" href="index.html">Home</a>');
        refresh();
      });
    });
  }
  function refresh() {
    rpc("qft_ads_admin").then(function (v) { DATA = v || { settings: {}, ads: [] }; DATA.settings = DATA.settings || {}; DATA.ads = DATA.ads || []; draw(); })
      .catch(function (e) { gate("Load nahi hua", esc(e.message) + "<br><br>Agar likha hai ke function nahi mila, to database ka hissa (31_ads.sql) abhi Supabase par nahi laga.", '<button class="ad-btn pri lg" type="button" onclick="location.reload()">Dobara</button>'); });
  }

  function kpi(l, v, s) { return '<div class="ad-kpi"><div><p class="ad-kl">' + l + '</p><p class="ad-kv">' + v + '</p><p class="ad-ks">' + s + "</p></div></div>"; }
  function draw() {
    var g = DATA.settings, ads = DATA.ads, live = ads.filter(function (a) { return state(a)[1] === "green"; }).length;
    var tv = 0, tc = 0, tx = 0; ads.forEach(function (a) { tv += +a.views || 0; tc += +a.clicks || 0; tx += +a.closes || 0; });
    root.innerHTML = '<div class="adm nt">' +
      '<header class="ad-top"><div class="ad-brand"><img src="/logo-128.webp" alt="" width="40" height="40"><div><p class="ad-kicker">Qazi Forex Tips</p><h1>Ads</h1></div></div>' +
      '<div class="ad-tools"><a class="ad-btn" href="qft-admin.html">Admin Panel</a><a class="ad-btn" href="qft-notify-admin.html">Notifications</a><button class="ad-btn" type="button" id="aNew">+ Naya ad</button></div></header>' +
      '<div class="ad-kpis">' + kpi("Chal rahe ads", live, ads.length + " total") + kpi("Dikhaye gaye", n(tv), "views") + kpi("Clicks", n(tc), "CTR " + (tv ? (tc / tv * 100).toFixed(1) + "%" : "\u2014")) + kpi("Band kiye", n(tx), "✕ dabaya") + "</div>" +
      '<section class="ad-card"><h3>Sab ads ke liye qawaid</h3><p class="nt-s">Yeh har ad ke apne qawaid ke upar lagte hain. 0 = koi had nahi.</p><div class="nt-form qa-ed">' +
      '<label class="nt-ck"><input type="checkbox" id="gOn"' + (g.on !== false ? " checked" : "") + '> Ads ON (yahan se sab ads aik saath band ho jate hain)</label>' +
      '<label>Do ads ke darmiyan kam se kam (minute)<input type="number" id="gGap" min="0" max="240" value="' + (g.gap == null ? 3 : g.gap) + '"></label>' +
      '<label>Aik session mein kul ads (zyada se zyada)<input type="number" id="gSes" min="0" max="50" value="' + (g.maxSession == null ? 3 : g.maxSession) + '"></label>' +
      '<label>Aik din mein kul ads (aik user)<input type="number" id="gDay" min="0" max="100" value="' + (g.maxDay == null ? 6 : g.maxDay) + '"></label>' +
      '</div><div class="nt-act"><button class="ad-btn pri" type="button" id="gSave">Save</button></div></section>' +
      '<section class="ad-card"><h3>Ads</h3>' + (ads.length ? '<div class="nt-tw"><table class="nt-t"><thead><tr><th>Ad</th><th>Haal</th><th>Kahan / kab</th><th>Views</th><th>Clicks</th><th>CTR</th><th>Band</th><th></th></tr></thead><tbody>' +
        ads.map(function (a) {
          var x = a.ad || {}, s = state(a);
          return "<tr><td><b>" + esc(a.name) + "</b><small>" + esc(x.kind === "image" ? "Picture" : (x.title || "")) + "</small></td>" +
            '<td><span class="ad-pill ' + s[1] + '">' + s[0] + "</span>" + (a.end_at ? "<small>" + esc(new Date(a.end_at).toLocaleDateString("en-GB")) + " tak</small>" : "") + "</td>" +
            "<td>" + esc(whereTxt(x)) + "<small>" + (x.first == null ? 60 : x.first) + "s baad, har " + (x.every == null ? 5 : x.every) + " min, session mein " + (x.maxSession == null ? 3 : x.maxSession) + " dafa</small></td>" +
            "<td>" + n(a.views) + "</td><td>" + n(a.clicks) + "</td><td>" + ctr(a) + "</td><td>" + n(a.closes) + "</td>" +
            '<td><button class="ad-btn sm" data-tg="' + a.id + '">' + (a.active ? "OFF karein" : "ON karein") + '</button> <button class="ad-btn sm" data-ed="' + a.id + '">Edit</button> <button class="ad-btn sm" data-cp="' + a.id + '">Copy</button> <button class="ad-btn sm" data-ts="' + a.id + '">Test</button> <button class="ad-btn sm" data-rs="' + a.id + '">Stats 0</button> <button class="ad-btn sm danger" data-dl="' + a.id + '">Delete</button></td></tr>';
        }).join("") + "</tbody></table></div>" : '<div class="ad-empty"><h3>Abhi koi ad nahi</h3><p>"+ Naya ad" dabayein aur YouTube, FB group ya WhatsApp ka tayyar template chunein.</p></div>') + "</section>" +
      '<div id="aEd"></div></div>';
    $("aNew").onclick = function () { edit(null); };
    $("gSave").onclick = function () {
      rpc("qft_ads_settings_set", { p_s: { on: $("gOn").checked, gap: +$("gGap").value || 0, maxSession: +$("gSes").value || 0, maxDay: +$("gDay").value || 0 } })
        .then(function () { toast("Save ho gaya. Visitors ko 5 minute ke andar naye qawaid mil jayenge."); refresh(); }).catch(function (e) { toast(e.message, 1); });
    };
    root.querySelectorAll("[data-tg]").forEach(function (b) { b.onclick = function () { var a = find(b.dataset.tg); rpc("qft_ad_toggle", { p_id: a.id, p_active: !a.active }).then(refresh).catch(function (e) { toast(e.message, 1); }); }; });
    root.querySelectorAll("[data-ed]").forEach(function (b) { b.onclick = function () { edit(find(b.dataset.ed)); }; });
    root.querySelectorAll("[data-cp]").forEach(function (b) { b.onclick = function () { var a = JSON.parse(JSON.stringify(find(b.dataset.cp))); a.id = null; a.name += " (copy)"; a.active = false; edit(a); }; });
    root.querySelectorAll("[data-ts]").forEach(function (b) { b.onclick = function () { test(find(b.dataset.ts).ad, "chart.html"); }; });
    root.querySelectorAll("[data-rs]").forEach(function (b) { b.onclick = function () { if (confirm("Is ad ke views, clicks aur band ke numbers 0 kar dein?")) rpc("qft_ad_reset", { p_id: +b.dataset.rs }).then(refresh).catch(function (e) { toast(e.message, 1); }); }; });
    root.querySelectorAll("[data-dl]").forEach(function (b) { b.onclick = function () { var a = find(b.dataset.dl); if (confirm('"' + a.name + '" hamesha ke liye delete ho jayega. Pakka?')) rpc("qft_ad_delete", { p_id: a.id }).then(function () { toast("Delete ho gaya."); refresh(); }).catch(function (e) { toast(e.message, 1); }); }; });
  }
  function find(id) { return DATA.ads.filter(function (a) { return String(a.id) === String(id); })[0]; }
  function test(ad, page) { try { localStorage.setItem("qad-test", JSON.stringify(ad)); } catch (e) {} window.open("/" + page + "?qadtest=1", "_blank"); }

  /* ---------- editor ---------- */
  function f(id, label, html, help) { return '<label>' + label + (help ? " <small>" + help + "</small>" : "") + html + "</label>"; }
  function inp(id, v, type, extra) { return '<input id="' + id + '" type="' + (type || "text") + '" value="' + esc(v == null ? "" : v) + '"' + (extra || "") + ">"; }
  function sel(id, v, opts) { return '<select id="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(v) === String(o[0]) ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>"; }
  function ck(id, v, label) { return '<label class="nt-ck"><input type="checkbox" id="' + id + '"' + (v ? " checked" : "") + "> " + label + "</label>"; }
  function edit(a) {
    CUR = a ? JSON.parse(JSON.stringify(a)) : { id: null, name: "", active: false, weight: 1, ad: JSON.parse(JSON.stringify(DEF)) };
    var x = CUR.ad = Object.assign({}, DEF, CUR.ad || {}); x.where = Object.assign({}, DEF.where, x.where || {});
    var icon = x.iconUrl ? "custom" : (x.icon == null ? "" : x.icon);
    $("aEd").innerHTML = '<section class="ad-card" id="aEdC"><h3>' + (CUR.id ? "Ad badlein: " + esc(CUR.name) : "Naya ad") + '</h3>' +
      '<p class="nt-s">Tayyar template chunein, phir jo chahein badlein. Daayein taraf preview foran badalta hai.</p><div class="nt-chips">' +
      Object.keys(TPL).map(function (k) { return '<button class="nt-chip" type="button" data-tp="' + k + '">' + TPL[k][0] + "</button>"; }).join("") + "</div>" +
      '<div class="nt-grid"><div class="nt-form">' +
      "<h3>1. Ad ka maal</h3>" +
      f("", "Naam (sirf aap ke liye)", inp("eName", CUR.name, "text", ' maxlength="80" placeholder="Misal: YouTube subscribe Dec"')) +
      f("", "Qisam", sel("eKind", x.kind, [["card", "Card (icon + text + button)"], ["image", "Apni picture / banner"]])) +
      '<div id="eCardF">' +
      f("", "Design", sel("eDesign", x.design || "split", [["strip", "Strip (patli patti + play button)"], ["glow", "Glow card (roshan border + thumbnail)"], ["thumb", "Video thumbnail (YouTube video ke liye)"], ["split", "Split banner (rangeen hissa + safaid)"], ["card", "Simple card"]])) +
      '<div id="eSplitF">' + f("", "Baayein bara text", inp("eSide", x.side, "text", ' maxlength="24" placeholder="FREE|CLASSES"'), "| = nayi line, 2 chhote lafz behtar") +
      f("", "Baayein hisse ka rang", inp("eSideBg", x.sideBg || "#7a1426", "color")) +
      f("", "Button ke saath chhota text (ikhtiyari)", inp("eNote", x.note, "text", ' maxlength="30" placeholder="@QaziForexTips"')) + "</div>" +
      f("", "Icon", sel("eIcon", icon, ICONS)) +
      '<div id="eIconUp"' + (icon === "custom" ? "" : ' hidden') + '>' + f("", "Icon ki picture", '<input type="file" id="eIconF" accept="image/*">', "chokor, 96×96 behtar") + (x.iconUrl ? '<img class="nt-pvi" src="' + esc(x.iconUrl) + '" alt="" style="width:48px">' : "") + "</div>" +
      f("", "Heading", inp("eTitle", x.title, "text", ' maxlength="60"'), "60 harf tak") +
      f("", "Chhoti line", inp("eBody", x.body, "text", ' maxlength="120"'), "120 harf tak, 2 lines dikhti hain") +
      f("", "Button ka text", inp("eBtn", x.btn, "text", ' maxlength="20"'), "khali chhorein to button nahi") +
      '<div class="qa-ed">' + f("", "Card ka rang", inp("eBg", x.bg, "color")) + f("", "Text ka rang", inp("eFg", x.fg, "color")) + f("", "Button ka rang", inp("eBb", x.btnBg, "color")) + f("", "Button text rang", inp("eBf", x.btnFg, "color")) + "</div></div>" +
      '<div id="eImgF">' +
      f("", "Desktop picture", '<input type="file" id="eImgD" accept="image/*">', "behtareen size 660×200 (WebP/JPG/PNG/GIF, khud chhoti ho jayegi)") + '<div id="eImgDp">' + (x.img ? '<img class="nt-pvi" src="' + esc(x.img) + '" alt="">' : "") + "</div>" +
      f("", "Mobile picture (ikhtiyari)", '<input type="file" id="eImgM" accept="image/*">', "behtareen 720×180; na ho to desktop wali chalegi") + '<div id="eImgMp">' + (x.imgM ? '<img class="nt-pvi" src="' + esc(x.imgM) + '" alt="">' : "") + "</div>" +
      f("", "Picture ka matlab (alt text)", inp("eAlt", x.alt, "text", ' maxlength="100"')) +
      '<div class="qa-ed">' + f("", "Desktop chaurai (px)", inp("eWd", x.wD, "number", ' min="220" max="520"')) + f("", "Desktop max unchai (px)", inp("eHd", x.hD, "number", ' min="60" max="260"')) + f("", "Mobile max unchai (px)", inp("eHm", x.hM, "number", ' min="50" max="200"')) + "</div></div>" +
      f("", "Link", inp("eLink", x.link, "url", ' placeholder="https://..."'), "YouTube, FB group, WhatsApp ya website ka page (/academy.html)") +
      ck("eNew", x.newTab !== false, "Link nayi tab mein khule (chart band na ho)") +
      f("", "Label", sel("eTag", x.tag == null ? "Ad" : x.tag, [["Ad", "Ad"], ["Sponsored", "Sponsored"], ["New", "New"], ["Free", "Free"], ["", "Koi label nahi"]])) +
      "<h3>2. Kahan dikhe</h3>" +
      ck("wChart", x.where.chart, "Live chart (chart.html)") + ck("wApp", x.where.app, "App ki screens (Home, News, Learn, Portal)") + ck("wHome", x.where.home, "Website ka Home page") + ck("wSite", x.where.site, "Baqi poori website (articles, courses, tools)") +
      f("", "In pages par bhi", inp("ePaths", x.paths, "text", ' placeholder="gold-rate-pakistan.html, smc-*"'), "comma se alag, * = sab milte julte") +
      f("", "In pages par kabhi nahi", inp("eSkip", x.skip, "text", ' placeholder="academy.html, lesson-*"')) +
      '<div class="qa-ed">' + f("", "Kis ko", sel("eWho", x.who, [["all", "Sab ko"], ["guest", "Sirf jo login nahi"], ["user", "Sirf login wale"]])) +
      f("", "Device", sel("eDev", x.dev, [["all", "Mobile + desktop"], ["mobile", "Sirf mobile"], ["desktop", "Sirf desktop"]])) +
      f("", "Desktop par jagah", sel("ePos", x.pos, [["bl", "Neeche left"], ["br", "Neeche right"], ["bc", "Neeche beech mein"]])) +
      f("", "Card size (desktop)", sel("eSize", x.size, [["s", "Chhota"], ["m", "Darmiyana"], ["l", "Bara"]])) +
      f("", "Mobile par jagah", sel("eMpos", x.mpos, [["bottom", "Neeche (tabs ke upar)"], ["top", "Upar"]])) +
      f("", "Thora upar/neeche (px)", inp("eDy", x.dy, "number", ' min="-60" max="300"')) + "</div>" +
      "<h3>3. Kab aur kitni dafa</h3>" +
      '<div class="qa-ed">' + f("", "Pehli dafa (second baad)", inp("eFirst", x.first, "number", ' min="0" max="3600"')) +
      f("", "Phir har (minute)", inp("eEvery", x.every, "number", ' min="0" max="1440" step="0.5"')) +
      f("", "Aik session mein (dafa)", inp("eMs", x.maxSession, "number", ' min="0" max="50"'), "0 = had nahi") +
      f("", "Aik din mein (dafa)", inp("eMd", x.maxDay, "number", ' min="0" max="100"'), "0 = had nahi") +
      f("", "Khud band ho (second)", inp("eAc", x.autoClose, "number", ' min="0" max="600"'), "0 = jab tak user band na kare") +
      f("", "Click ke baad itne din na dikhe", inp("eCd", x.clickDays, "number", ' min="0" max="365"')) +
      f("", "✕ ke baad itne ghante na dikhe", inp("eCh", x.closeHours, "number", ' min="0" max="720"'), "0 = agli baari phir") +
      f("", "Animation", sel("eAnim", x.anim, [["slide", "Neeche se aaye"], ["fade", "Dheere se ubhre"]])) +
      f("", "Shuru (ikhtiyari)", inp("eStart", dt(CUR.start_at), "datetime-local")) +
      f("", "Khatam (ikhtiyari)", inp("eEnd", dt(CUR.end_at), "datetime-local")) +
      f("", "Ahmiyat (1-10)", inp("eW", CUR.weight || 1, "number", ' min="1" max="10"'), "kai ads hon to zyada number wala zyada dafa") + "</div>" +
      ck("eAct", CUR.active, "<b>ON</b>: save hote hi chalna shuru") +
      '<div class="nt-act"><button class="ad-btn pri" type="button" id="eSave">Save</button><button class="ad-btn" type="button" id="eTc">Chart par test</button><button class="ad-btn" type="button" id="eTh">Home par test</button><button class="ad-btn ghost" type="button" id="eX">Cancel</button></div>' +
      '</div><div><h3>Preview: desktop</h3><div id="pvD" style="position:relative;padding:22px 16px 16px;border-radius:14px;background:#131722;min-height:150px"></div>' +
      '<h3>Preview: mobile</h3><div style="width:360px;max-width:100%;padding:26px 12px 14px;border-radius:22px;background:#131722;border:6px solid #2b2f3a"><div id="pvM" style="position:relative"></div></div>' +
      '<p class="nt-s" style="margin-top:12px">Test button aap ki apni screen par ad 2 second mein dikhata hai (save karna zaroori nahi, aur ginti mein nahi aata).</p></div></div></section>';
    wire(); pv();
    $("aEdC").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function read() {
    var x = CUR.ad, v = function (id) { return $(id).value; }, num = function (id) { return +$(id).value || 0; };
    CUR.name = v("eName"); x.kind = v("eKind");
    var ic = v("eIcon"); if (ic === "custom") { x.icon = ""; } else { x.icon = ic; x.iconUrl = ""; }
    x.design = v("eDesign"); x.side = v("eSide"); x.sideBg = v("eSideBg"); x.note = v("eNote");
    x.title = v("eTitle"); x.body = v("eBody"); x.btn = v("eBtn"); x.bg = v("eBg"); x.fg = v("eFg"); x.btnBg = v("eBb"); x.btnFg = v("eBf");
    x.alt = v("eAlt"); x.wD = num("eWd") || 330; x.hD = num("eHd") || 120; x.hM = num("eHm") || 96;
    x.link = v("eLink").trim(); x.newTab = $("eNew").checked; x.tag = v("eTag");
    x.where = { chart: $("wChart").checked, app: $("wApp").checked, home: $("wHome").checked, site: $("wSite").checked };
    x.paths = v("ePaths"); x.skip = v("eSkip"); x.who = v("eWho"); x.dev = v("eDev"); x.pos = v("ePos"); x.size = v("eSize"); x.mpos = v("eMpos"); x.dy = num("eDy");
    x.first = num("eFirst"); x.every = +$("eEvery").value || 0; x.maxSession = num("eMs"); x.maxDay = num("eMd"); x.autoClose = num("eAc"); x.clickDays = num("eCd"); x.closeHours = num("eCh"); x.anim = v("eAnim");
    CUR.start_at = v("eStart") ? new Date(v("eStart")).toISOString() : null; CUR.end_at = v("eEnd") ? new Date(v("eEnd")).toISOString() : null;
    CUR.weight = Math.max(1, Math.min(10, num("eW") || 1)); CUR.active = $("eAct").checked;
  }
  function pv() {
    read(); var x = CUR.ad; QFTAD.css();
    $("eCardF").hidden = x.kind === "image"; $("eImgF").hidden = x.kind !== "image";
    $("eIconUp").hidden = $("eIcon").value !== "custom";
    $("eSplitF").hidden = x.design !== "split" && x.design !== "thumb" && x.design !== "glow" && x.design !== "strip";
    ["eBg", "eFg"].forEach(function (id) { var l = $(id).closest("label"); if (l) l.hidden = x.design === "split" || x.design === "thumb" || x.design === "glow" || x.design === "strip"; });
    var w = x.kind === "image" ? x.wD : (x.design === "split" || x.design === "thumb" || x.design === "glow" || x.design === "strip") ? (x.size === "l" ? 480 : x.size === "s" ? 380 : 420) : (x.size === "l" ? 400 : x.size === "s" ? 300 : 350);
    var empty = x.kind === "image" && !x.img && !x.imgM;
    $("pvD").innerHTML = empty ? '<p style="color:#9aa">Picture upload karein</p>' : '<aside class="qad" style="position:relative;width:' + w + 'px;max-width:100%">' + QFTAD.card(x, false) + "</aside>";
    $("pvM").innerHTML = empty ? "" : '<aside class="qad" style="position:relative;width:100%">' + QFTAD.card(x, true) + "</aside>";
    [$("pvD"), $("pvM")].forEach(function (p) { p.querySelectorAll("a,button").forEach(function (el) { el.addEventListener("click", function (e) { e.preventDefault(); }); }); });
  }
  function upload(file, kind) {
    return new Promise(function (res, rej) {
      if (!file) return rej(new Error("File nahi chuni"));
      var name = "ad-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
      var put = function (blob, ext, type) { sb.storage.from("qft-ads").upload(name + "." + ext, blob, { contentType: type, cacheControl: "31536000", upsert: false }).then(function (r) { if (r.error) return rej(r.error); res(sb.storage.from("qft-ads").getPublicUrl(name + "." + ext).data.publicUrl); }); };
      if (file.type === "image/gif") { if (file.size > 300000) return rej(new Error("GIF 300KB se bari hai")); return put(file, "gif", "image/gif"); }
      var img = new Image(); img.onload = function () {
        var max = kind === "icon" ? 192 : 1000, s = Math.min(1, max / img.width), c = document.createElement("canvas");
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (b) { if (!b) return rej(new Error("Picture convert nahi hui")); put(b, "webp", "image/webp"); }, "image/webp", 0.86);
      }; img.onerror = function () { rej(new Error("Picture parhi nahi gayi")); }; img.src = URL.createObjectURL(file);
    });
  }
  function wire() {
    var box = $("aEdC");
    box.addEventListener("input", function (e) { if (e.target.type !== "file") pv(); });
    box.addEventListener("change", function (e) { if (e.target.type !== "file") pv(); });
    box.querySelectorAll("[data-tp]").forEach(function (b) { b.onclick = function () {
      read(); var t = TPL[b.dataset.tp][1];
      CUR.ad = Object.assign({}, DEF, { where: CUR.ad.where, first: CUR.ad.first, every: CUR.ad.every, maxSession: CUR.ad.maxSession }, JSON.parse(JSON.stringify(t)));
      if (!CUR.name) CUR.name = TPL[b.dataset.tp][0];
      var keep = CUR; edit(keep);
    }; });
    var up = function (inpId, key, kind, pvId) { $(inpId).onchange = function () {
      var fl = this.files[0]; if (!fl) return; toast("Upload ho raha hai...");
      upload(fl, kind).then(function (u) { read(); CUR.ad[key] = u; if (key === "iconUrl") CUR.ad.icon = ""; if (pvId) $(pvId).innerHTML = '<img class="nt-pvi" src="' + esc(u) + '" alt="">'; pv(); toast("Picture lag gayi."); })
        .catch(function (e) { toast("Upload nahi hua: " + (e.message || e), 1); });
    }; };
    up("eImgD", "img", "img", "eImgDp"); up("eImgM", "imgM", "img", "eImgMp"); up("eIconF", "iconUrl", "icon", null);
    $("eX").onclick = function () { $("aEd").innerHTML = ""; CUR = null; };
    $("eTc").onclick = function () { read(); test(CUR.ad, "chart.html"); };
    $("eTh").onclick = function () { read(); test(CUR.ad, "index.html"); };
    $("eSave").onclick = function () {
      read(); var x = CUR.ad;
      if (!x.link) return toast("Link likhein: ad dabane par kahan jaye?", 1);
      if (x.kind === "image" && !x.img && !x.imgM) return toast("Picture upload karein.", 1);
      if (x.kind !== "image" && !x.title) return toast("Heading likhein.", 1);
      if (!x.where.chart && !x.where.app && !x.where.home && !x.where.site && !x.paths) return toast("Kam az kam aik jagah chunein (Kahan dikhe).", 1);
      if ($("eIcon").value === "custom" && !x.iconUrl) x.icon = "logo";
      this.disabled = true; var me = this;
      rpc("qft_ad_save", { p_id: CUR.id, p_name: CUR.name || x.title || "Ad", p_active: CUR.active, p_ad: x, p_start: CUR.start_at, p_end: CUR.end_at, p_weight: CUR.weight })
        .then(function () { toast(CUR.active ? "Save ho gaya aur ON hai. Visitors ko 5 minute ke andar dikhna shuru." : "Save ho gaya (OFF). List se ON karein."); $("aEd").innerHTML = ""; CUR = null; refresh(); })
        .catch(function (e) { me.disabled = false; toast(e.message, 1); });
    };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
