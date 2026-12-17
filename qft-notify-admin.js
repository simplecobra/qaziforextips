/* QFT Notifications admin (owner only, 17 Dec 2026): write a notice from a ready template, preview it,
   send a test to your own devices, then send it to everyone (push + bell inbox + app/chart banner).
   Data: Supabase RPCs qft_notice_* (each checks lq_is_owner). Sending: queue drained by edge function qa-push?mode=bcast.
   Needs academy-core.js (window.QA) and qft-notify.js (window.QFTN, loaded by app-shell). */
(function () {
  var sb = QA.sb, esc = QA.esc, $ = function (id) { return document.getElementById(id); };
  var PUSH = "https://ndnusskcokveqemgtlml.supabase.co/functions/v1/qa-push?mode=bcast";
  var root = $("adApp"), ST = null, LIST = [], CUR = null;
  var CATS = {
    video: ["\ud83c\udfac", "Nayi video", "\ud83c\udfac Nayi video: ", "Is video mein seekhein: ", "https://www.youtube.com/watch?v="],
    tool: ["\ud83d\udee0\ufe0f", "Naya tool / feature", "\ud83d\udee0\ufe0f Naya free tool: ", "Qazi Forex Tips par naya tool aa gaya hai. Abhi try karein.", "/free-mt5-tools.html"],
    lesson: ["\ud83d\udcd8", "Naya lesson / article", "\ud83d\udcd8 Naya lesson: ", "Naya lesson website par aa gaya hai. Abhi parhein.", "/smc-course.html"],
    batch: ["\ud83c\udf93", "Batch admission", "\ud83c\udf93 Batch admission open: ", "Price Action Mastery ke naye batch ki admission shuru ho gayi hai. Seats mehdood hain.", "/academy.html"],
    offer: ["\ud83c\udf81", "Free offer / giveaway", "\ud83c\udf81 Free offer: ", "Sirf kuch din ke liye. Details dekhein.", "/"],
    update: ["\ud83d\udce2", "Zaroori elaan / app update", "\ud83d\udce2 Zaroori elaan: ", "", "/"],
    live: ["\ud83d\udd34", "Live class / session", "\ud83d\udd34 Live class aaj ", "Waqt par join karein. Link yahan hai.", "/"],
    outlook: ["\ud83d\udcca", "Weekly market outlook", "\ud83d\udcca Is hafte ka market outlook", "Gold aur major pairs ka is hafte ka plan dekhein.", "/"],
    news: ["\ud83d\udcf0", "High-impact news reminder", "\ud83d\udcf0 Aaj high-impact news: ", "News ke waqt trade mein ehtiyat karein.", "/forex-calendar-en.html"],
    gold: ["\ud83e\udd47", "Gold rate bari move", "\ud83e\udd47 Gold mein bari move: ", "Live chart par dekhein.", "/xauusd-live-chart.html"]
  };
  var STATUS = { draft: ["Draft", ""], test: ["Test bheja", "b"], held: ["Auto, aap ki OK ka intezar", "w"], sending: ["Ja raha hai", "b"], sent: ["Sab ko chala gaya", "g"], hidden: ["Chupa diya", ""] };

  function toast(t, bad) { var el = document.createElement("div"); el.className = "nt-toast" + (bad ? " bad" : ""); el.textContent = t; document.body.appendChild(el); setTimeout(function () { el.remove(); }, 4800); }
  function kick() { try { fetch(PUSH, { method: "POST", mode: "no-cors" }); } catch (e) {} }
  function rpc(fn, a) { return sb.rpc(fn, a || {}).then(function (r) { if (r.error) throw new Error(r.error.message); return r.data; }); }
  function when(iso) { if (!iso) return "\u2014"; var d = new Date(iso); return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + ", " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); }
  function ytId(u) { var m = String(u || "").match(/(?:youtu\.be\/|v=|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/); return m ? m[1] : null; }
  function gate(t, p, btn) { root.innerHTML = '<div class="adm"><div class="ad-gate"><img src="/logo-128.webp" alt="" width="72" height="72"><p class="ad-kicker">QFT</p><h1>' + t + "</h1><p>" + p + "</p>" + (btn || "") + "</div></div>"; }

  function start() {
    sb.auth.getSession().then(function (s) {
      if (!s.data || !s.data.session) return gate("Notifications", "Pehle Teacher Panel par sign in karein, phir yeh page kholein.", '<a class="ad-btn pri lg" href="academy-admin.html">Teacher Panel kholein</a>');
      sb.rpc("lq_my_role").then(function (r) {
        if (r.data !== "owner") return gate("Owner only", "Yeh page sirf owner ke liye hai.", '<a class="ad-btn lg" href="index.html">Home</a>');
        refresh();
      });
    });
  }
  function refresh() {
    Promise.all([rpc("qft_notify_stats"), rpc("qft_notice_list")]).then(function (a) { ST = a[0] || {}; LIST = a[1] || []; draw(); })
      .catch(function (e) { gate("Load nahi hua", esc(e.message) + "<br><br>Agar likha hai ke function nahi mila, to database ka hissa (30_broadcast.sql) abhi Supabase par nahi laga.", '<button class="ad-btn pri lg" type="button" onclick="location.reload()">Dobara</button>'); });
  }

  function kpi(l, v, s) { return '<div class="ad-kpi"><div><p class="ad-kl">' + l + '</p><p class="ad-kv">' + v + '</p><p class="ad-ks">' + s + "</p></div></div>"; }
  function draw() {
    var set = ST.settings || {};
    root.innerHTML = '<div class="adm nt">' +
      '<header class="ad-top"><div class="ad-brand"><img src="/logo-128.webp" alt="" width="40" height="40"><div><p class="ad-kicker">Qazi Forex Tips</p><h1>Notifications</h1></div></div>' +
      '<div class="ad-tools"><a class="ad-btn" href="qft-admin.html">Admin Panel</a><button class="ad-btn" type="button" id="ntRe">Refresh</button></div></header>' +
      '<div class="ad-kpis">' + kpi("Kul subscribers", ST.total || 0, "phone + PC devices") + kpi("Baghair login", ST.guests || 0, "guests") + kpi("Members", ST.members || 0, "login wale") +
        kpi("Naye (7 din)", ST.d7 || 0, "is hafte") + kpi("Aap ke devices", ST.mine || 0, ST.mine ? "test yahan aayega" : "abhi koi nahi") + "</div>" +
      '<div class="nt-grid"><section class="ac-card nt-form"><h2>Naya notification</h2><p class="nt-s">Template chunein, apni baat likhein, preview dekhein. Pehle test sirf aap ko jayega.</p>' +
        '<div class="nt-chips">' + Object.keys(CATS).map(function (k) { return '<button type="button" class="nt-chip" data-cat="' + k + '">' + CATS[k][0] + " " + CATS[k][1] + "</button>"; }).join("") + "</div>" +
        '<label>Category<select id="ntCat">' + Object.keys(CATS).map(function (k) { return '<option value="' + k + '">' + CATS[k][0] + " " + CATS[k][1] + " (" + ((ST.topics || {})[k] || 0) + " log)</option>"; }).join("") + "</select></label>" +
        '<label>Title <small id="ntTc"></small><input id="ntTitle" maxlength="90" placeholder="Mukhtasar aur saaf, jaisay: Naya free tool: Lot Size Calculator"></label>' +
        '<label>Message <small id="ntBc"></small><textarea id="ntBody" maxlength="240" rows="3" placeholder="1 ya 2 lines: kya naya hai aur kyun dekhein"></textarea></label>' +
        '<label>Link (click par kya khule)<input id="ntUrl" placeholder="/free-mt5-tools.html ya YouTube link"></label>' +
        '<label>Picture (optional, link)<input id="ntImg" placeholder="YouTube link par thumbnail khud lag jata hai"></label>' +
        '<label class="nt-ck"><input type="checkbox" id="ntBan" checked> App, website aur live chart par banner bhi dikhayein (48 ghante)</label>' +
        '<div class="nt-act"><button class="ad-btn" type="button" id="ntSave">Draft save</button><button class="ad-btn" type="button" id="ntTest">Mujhe test bhejein</button><button class="ad-btn pri" type="button" id="ntAll">Sab ko bhejein</button><button class="ad-btn ghost" type="button" id="ntNew">Naya</button></div>' +
        '<p class="nt-s" id="ntMsg"></p>' +
        '<h3>WhatsApp / Facebook ke liye</h3><textarea id="ntShare" rows="4" readonly></textarea><button class="ad-btn" type="button" id="ntCopy">Copy</button>' +
      '</section><section class="ac-card"><h2>Preview</h2><p class="nt-s">Phone par aisa dikhega:</p>' +
        '<div class="nt-push"><img src="/img/pwa-192.png" alt=""><div><p class="nt-app">Qazi Forex Tips \u00b7 abhi</p><b id="pvT"></b><span id="pvB"></span></div></div><img id="pvI" class="nt-pvi" alt="" hidden>' +
        '<p class="nt-s">Ghanti (inbox) mein:</p><div class="nt-inbox"><span id="pvE"></span><div><b id="pvT2"></b><span id="pvB2"></span></div></div>' +
        '<p class="nt-s">App aur chart ka banner:</p><div class="nt-ban"><span id="pvE2"></span><p><b id="pvT3"></b></p><em>Dekhein</em></div>' +
        '<h2 style="margin-top:22px">Is device par</h2><p class="nt-s" id="ntDev">Check ho raha hai\u2026</p>' +
        '<h2 style="margin-top:22px">Automatic</h2>' +
        '<label class="nt-ck"><input type="checkbox" id="ntYt"' + (set.yt_auto ? " checked" : "") + '> Nayi YouTube video par khud notification (Shorts nahi), har 15 minute check</label>' +
        '<label class="nt-ck"><input type="checkbox" id="ntAuto"' + (set.auto_all ? " checked" : "") + '> Automatic notification seedha sab ko jaye</label>' +
        '<p class="nt-s">' + (set.auto_all ? "On hai: nayi video ka notification khud sab ko chala jata hai." : "Off hai: nayi video ka notification pehle sirf aap ko aata hai, neeche list mein \"Sab ko bhejein\" dabane par sab ko jata hai.") +
          (set.yt_channel ? " Channel: " + esc(set.yt_channel) : " Channel id pehli check par khud mil jayegi (" + esc(set.yt_handle || "@QaziForexTips") + ").") + "</p>" +
      "</section></div>" +
      '<section class="ac-card"><h2>Bheje gaye aur drafts</h2><div id="ntList"></div></section></div>';
    $("ntRe").onclick = refresh;
    document.querySelectorAll(".nt-chip").forEach(function (b) { b.onclick = function () { tpl(b.dataset.cat); }; });
    ["ntTitle", "ntBody", "ntUrl", "ntImg", "ntCat"].forEach(function (id) { $(id).addEventListener("input", preview); });
    $("ntCat").addEventListener("change", preview);
    $("ntSave").onclick = function () { save().then(function () { toast("Draft save ho gaya"); refreshList(); }).catch(err); };
    $("ntTest").onclick = test; $("ntAll").onclick = function () { save().then(sendAll).catch(err); };
    $("ntNew").onclick = function () { CUR = null; ["ntTitle", "ntBody", "ntUrl", "ntImg"].forEach(function (i) { $(i).value = ""; }); preview(); };
    $("ntCopy").onclick = function () { var t = $("ntShare"); t.select(); try { navigator.clipboard.writeText(t.value); } catch (e) { document.execCommand("copy"); } toast("Copy ho gaya"); };
    $("ntYt").onchange = function () { rpc("qft_notify_settings_set", { p: { yt_auto: this.checked } }).then(function () { toast("Save ho gaya"); }).catch(err); };
    $("ntAuto").onchange = function () { var c = this;
      if (c.checked && !confirm("Is ke baad nayi YouTube video ka notification aap se poochay bagair sab subscribers ko chala jayega. On karein?")) { c.checked = false; return; }
      rpc("qft_notify_settings_set", { p: { auto_all: c.checked } }).then(function () { toast("Save ho gaya"); refresh(); }).catch(err); };
    list(); preview(); device();
  }
  function err(e) { toast(e.message || String(e), true); }
  function tpl(k) { var c = CATS[k]; $("ntCat").value = k; $("ntTitle").value = c[2]; $("ntBody").value = c[3]; $("ntUrl").value = c[4]; $("ntImg").value = ""; CUR = null; $("ntTitle").focus(); preview(); }
  function val() {
    var url = $("ntUrl").value.trim(), img = $("ntImg").value.trim(), id = ytId(url);
    if (!img && id) img = "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
    if (url && !/^(\/|https:\/\/)/.test(url)) url = "/" + url;
    return { id: CUR, cat: $("ntCat").value, title: $("ntTitle").value.trim(), body: $("ntBody").value.trim(), url: url || "/", image: img, banner: $("ntBan").checked };
  }
  function preview() {
    var v = val(), e = CATS[v.cat][0];
    $("ntTc").textContent = v.title.length + "/90"; $("ntBc").textContent = v.body.length + "/240";
    $("pvT").textContent = $("pvT2").textContent = $("pvT3").textContent = v.title || "Title";
    $("pvB").textContent = $("pvB2").textContent = v.body || "Message";
    $("pvE").textContent = $("pvE2").textContent = e;
    var pi = $("pvI"); if (v.image) { pi.src = v.image; pi.hidden = false; } else pi.hidden = true;
    var full = /^https:/.test(v.url) ? v.url : "https://qaziforextips.com" + v.url;
    $("ntShare").value = v.title + (v.body ? "\n\n" + v.body : "") + "\n\n\ud83d\udc49 " + full + "\n\n#QaziForexTips";
  }
  function save() { var v = val(); if (v.title.length < 3) return Promise.reject(new Error("Title likhein")); return rpc("qft_notice_save", { p: v }).then(function (id) { CUR = id; return id; }); }
  function test() {
    save().then(function (id) { return rpc("qft_notice_send", { p_id: id, p_to: "test" }); })
      .then(function (r) { kick(); $("ntMsg").textContent = "Test " + r.queued + " device(s) par bheja. 1 minute mein aap ke phone/PC par aa jana chahiye."; toast("Test bhej diya"); refreshList(); }).catch(err);
  }
  function sendAll(id) {
    var n = ((ST.topics || {})[$("ntCat").value]) || 0;
    if (!confirm("Ye notification \"" + $("ntTitle").value.trim() + "\" ab " + n + " subscribers ko jayega (jo is category ko chahte hain), aur ghanti/banner mein sab ko dikhega. Bhejne ke baad wapas nahi ho sakta. Bhejein?")) return;
    rpc("qft_notice_send", { p_id: id, p_to: "all" }).then(function (r) { kick(); toast(r.queued + " devices ke liye line mein lag gaya"); $("ntMsg").textContent = "Bheja ja raha hai: " + r.queued + " devices. 100 har minute."; CUR = null; refresh(); }).catch(err);
  }
  function refreshList() { rpc("qft_notice_list").then(function (l) { LIST = l || []; list(); }).catch(function () {}); }
  function list() {
    var box = $("ntList"); if (!box) return;
    if (!LIST.length) { box.innerHTML = '<p class="nt-s">Abhi koi notification nahi bana.</p>'; return; }
    box.innerHTML = '<div class="nt-tw"><table class="nt-t"><thead><tr><th>Notification</th><th>Halat</th><th>Pohncha</th><th></th></tr></thead><tbody>' + LIST.map(function (n) {
      var s = STATUS[n.status] || [n.status, ""], c = CATS[n.cat] || ["\ud83d\udce2"];
      var act = (n.status === "draft" || n.status === "test" || n.status === "held") ? '<button class="ad-btn sm" data-edit="' + n.id + '">Kholein</button> <button class="ad-btn sm pri" data-all="' + n.id + '">Sab ko bhejein</button> <button class="ad-btn sm ghost" data-del="' + n.id + '">Delete</button>'
        : (n.status === "sending" || n.status === "sent") ? '<button class="ad-btn sm ghost" data-hide="' + n.id + '" title="Ghanti aur banner se hata dein">Chupayein</button>' : "";
      return "<tr><td><b>" + c[0] + " " + esc(n.title) + "</b><small>" + esc(n.body || "") + "</small><small>" + when(n.sent_at || n.created_at) + (n.auto ? " \u00b7 auto (YouTube)" : "") + "</small></td>" +
        '<td><span class="nt-st ' + s[1] + '">' + s[0] + "</span></td><td>" + (n.status === "sending" || n.status === "sent" || n.status === "hidden" ? n.sent + " / " + n.queued + (n.waiting ? " (" + n.waiting + " baqi)" : "") + (n.gone ? "<small>" + n.gone + " band devices hataye</small>" : "") : "\u2014") + (n.test_sent ? "<small>test: " + n.test_sent + "</small>" : "") + "</td><td>" + act + "</td></tr>";
    }).join("") + "</tbody></table></div>";
    box.querySelectorAll("[data-edit]").forEach(function (b) { b.onclick = function () { var n = LIST.filter(function (x) { return x.id == b.dataset.edit; })[0]; if (!n) return;
      CUR = n.id; $("ntCat").value = n.cat; $("ntTitle").value = n.title; $("ntBody").value = n.body || ""; $("ntUrl").value = n.url || ""; $("ntImg").value = n.image || ""; $("ntBan").checked = n.banner !== false; preview(); window.scrollTo({ top: 0, behavior: "smooth" }); }; });
    box.querySelectorAll("[data-all]").forEach(function (b) { b.onclick = function () { var n = LIST.filter(function (x) { return x.id == b.dataset.all; })[0]; if (!n) return;
      CUR = n.id; $("ntCat").value = n.cat; $("ntTitle").value = n.title; $("ntBody").value = n.body || ""; $("ntUrl").value = n.url || ""; $("ntImg").value = n.image || ""; preview(); sendAll(n.id); }; });
    box.querySelectorAll("[data-del]").forEach(function (b) { b.onclick = function () { if (confirm("Ye draft delete karein?")) rpc("qft_notice_delete", { p_id: +b.dataset.del }).then(refreshList).catch(err); }; });
    box.querySelectorAll("[data-hide]").forEach(function (b) { b.onclick = function () { if (confirm("Ghanti aur banner se hata dein? (Jo push ja chuka woh wapas nahi hota.)")) rpc("qft_notice_hide", { p_id: +b.dataset.hide }).then(refreshList).catch(err); }; });
  }
  function device() {
    var box = $("ntDev"), Q = window.QFTN;
    if (!Q) { setTimeout(device, 500); return; }
    Q.current().then(function (s) {
      if (s && window.Notification && Notification.permission === "granted") {
        box.innerHTML = "\u2713 Is device par notification on hai. Test yahan aayega. <button class=\"ad-btn sm\" type=\"button\" id=\"ntRelink\">Dobara jorein</button>";
      } else box.innerHTML = 'Is device par abhi on nahi. <button class="ad-btn sm pri" type="button" id="ntRelink">Is device par on karein</button>';
      $("ntRelink").onclick = function () { this.disabled = true; Q.subscribe("admin").then(function () { toast("On ho gaya, ab test bhej sakte hain"); refresh(); }).catch(err); };
    });
  }
  start();
})();
