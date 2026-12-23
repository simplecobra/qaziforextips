/* QFT Community for the live chart (23 Dec 2026).
   Members ask questions, share their chart (picture + drawings) and learn together, per symbol.
   Backend: Supabase RPCs cm_* (.github/academy/32_community.sql). Loaded by qft-live-chart.js on first open. */
(function () {
  "use strict";
  var A = null, SB = null, ME = null, ROLE = "", EL = null, booted = false;
  var S = { scope: "sym", kind: "", posts: [], more: true, busy: false, open: {}, tab: "feed", draft: "", dkind: "q", attach: true, sym: "" };
  var KINDS = { q: ["Question", "سوال", "?"], a: ["Analysis", "تجزیہ", "📈"], l: ["Lesson", "سبق", "📘"] };
  var T = {
    en: { title: "Community", all: "All pairs", ask: "Ask a question or share your chart…", post: "Post", attach: "Attach my chart (picture + drawings)", login: "Log in to post", free: "Free account", more: "Load more", none: "No posts yet for", first: "Be the first to ask or share.", reply: "Reply", replies: "replies", write: "Write a reply…", send: "Send", open: "Open on my chart", report: "Report", del: "Delete", hide: "Hide", show: "Show", approve: "Approve (public page)", unapprove: "Remove approval", verify: "Mark as teacher answer", unverify: "Remove teacher mark", ban7: "Ban 7 days", ban30: "Ban 30 days", unban: "Remove ban", review: "Review", mods: "Moderators", held: "Waiting for review", heldMsg: "Thanks! Your post is waiting for a teacher to check it.", posted: "Posted.", note: "Learning community. Posts are members' own views, not trading advice. No signals, phone numbers or outside links.", teacher: "Teacher answer", sure: "Delete this? It cannot be undone.", reported: "Reported. Thank you, a moderator will check it.", addMod: "Add moderator (Gmail)", add: "Add", remove: "Remove", staff: "Teacher Panel staff are moderators too.", all2: "All", by: "", loading: "Loading…", err: "Could not load. Check your internet.", hidden: "Hidden", why: { auto: "held by the spam filter", reports: "hidden after reports", mod: "hidden by a moderator", ban: "user banned" } },
    ur: { title: "کمیونٹی", all: "تمام پیئرز", ask: "سوال پوچھیں یا اپنا چارٹ شیئر کریں…", post: "پوسٹ", attach: "میرا چارٹ ساتھ لگائیں (تصویر اور ڈرائنگز)", login: "پوسٹ کے لیے لاگ اِن کریں", free: "فری اکاؤنٹ", more: "مزید دیکھیں", none: "ابھی کوئی پوسٹ نہیں:", first: "سب سے پہلے آپ سوال پوچھیں یا چارٹ شیئر کریں۔", reply: "جواب", replies: "جوابات", write: "جواب لکھیں…", send: "بھیجیں", open: "میرے چارٹ پر کھولیں", report: "رپورٹ", del: "ڈیلیٹ", hide: "چھپائیں", show: "دکھائیں", approve: "منظور (پبلک پیج)", unapprove: "منظوری ختم", verify: "استاد کا جواب", unverify: "استاد کا نشان ہٹائیں", ban7: "7 دن بین", ban30: "30 دن بین", unban: "بین ختم", review: "ریویو", mods: "ماڈریٹرز", held: "ریویو کا انتظار", heldMsg: "شکریہ! آپ کی پوسٹ استاد کے چیک کرنے کا انتظار کر رہی ہے۔", posted: "پوسٹ ہو گئی۔", note: "یہ سیکھنے کی کمیونٹی ہے۔ پوسٹس ممبرز کی اپنی رائے ہیں، ٹریڈنگ ایڈوائس نہیں۔ سگنل، فون نمبر اور باہر کے لنک کی اجازت نہیں۔", teacher: "استاد کا جواب", sure: "ڈیلیٹ کریں؟ یہ واپس نہیں ہو گا۔", reported: "رپورٹ ہو گئی۔ شکریہ، ماڈریٹر چیک کرے گا۔", addMod: "ماڈریٹر شامل کریں (Gmail)", add: "شامل", remove: "ہٹائیں", staff: "ٹیچر پینل کے اساتذہ بھی ماڈریٹر ہیں۔", all2: "سب", by: "", loading: "لوڈ ہو رہا ہے…", err: "لوڈ نہیں ہو سکا۔ انٹرنیٹ چیک کریں۔", hidden: "چھپی ہوئی", why: { auto: "سپیم فلٹر نے روکی", reports: "رپورٹس کے بعد چھپی", mod: "ماڈریٹر نے چھپائی", ban: "یوزر بین" } }
  };
  function L() { return T[A && A.lang() === "ur" ? "ur" : "en"]; }
  function ur() { return A && A.lang() === "ur"; }
  function E(x) { return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function isRtl(t) { return /[\u0600-\u06FF]/.test(String(t).slice(0, 80)); }
  function body(t) { var h = E(t).replace(/(https?:\/\/(?:www\.)?(?:qaziforextips\.com|youtube\.com|youtu\.be|tradingview\.com|forexfactory\.com|investing\.com)[^\s<]*)/g, '<a href="$1" target="_blank" rel="noopener nofollow ugc">$1</a>'); return h.replace(/\n/g, "<br>"); }
  function ago(iso) { var s = (Date.now() - new Date(iso).getTime()) / 1000; if (s < 60) return ur() ? "ابھی" : "now"; if (s < 3600) return Math.floor(s / 60) + (ur() ? " منٹ" : "m"); if (s < 86400) return Math.floor(s / 3600) + (ur() ? " گھنٹے" : "h"); if (s < 604800) return Math.floor(s / 86400) + (ur() ? " دن" : "d"); return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); }
  function badge(r) { if (r === "owner") return '<em class="b o" title="Dr. Qazi Abdul Basit">✓ Dr. Qazi</em>'; if (r === "staff") return '<em class="b t">' + (ur() ? "استاد" : "Teacher") + "</em>"; if (r === "mod") return '<em class="b m">' + (ur() ? "ماڈریٹر" : "Moderator") + "</em>"; return ""; }
  function av(url, name) { var n = String(name || "?").trim().charAt(0).toUpperCase() || "?"; if (url && /^https:\/\//.test(url)) return '<span class="av"><img src="' + E(url) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()"><i>' + E(n) + "</i></span>"; return '<span class="av"><i>' + E(n) + "</i></span>"; }
  /* pictures live in Cloudflare R2 (media-worker/): read and written through the qft-media Worker; Supabase storage is the fallback */
  var MW = "https://qft-media.qazi-basit1.workers.dev/";
  function img(path) { return MW + path; }
  function img0(path) { return A.sbUrl + "/storage/v1/object/public/community/" + path; }
  function media(method, path, blob) { return SB.auth.getSession().then(function (r) { var k = r && r.data && r.data.session && r.data.session.access_token; if (!k) throw 0; var c = window.AbortController ? new AbortController() : null, t = c && setTimeout(function () { c.abort(); }, 20000);
    return fetch(MW + path, { method: method, headers: blob ? { Authorization: "Bearer " + k, "Content-Type": "image/webp" } : { Authorization: "Bearer " + k }, body: blob || undefined, signal: c ? c.signal : undefined }).then(function (x) { clearTimeout(t); return x.status; }, function (e) { clearTimeout(t); throw e; }); }); }
  /* a picture that did not arrive (weak internet, a blocked moment): old storage, then again after 1.5, 5 and 15 s, then a "tap to load" box; also when the internet comes back */
  var RW = [0, 1500, 5000, 15000];
  function picUrl(im) { return img(im.getAttribute("data-p")) + "?r=" + Date.now(); }
  function picGo(im, src) { if (im.isConnected) { im.src = src; } }
  window.__qcyImg = function (im) { var n = +im.getAttribute("data-r"); im.setAttribute("data-r", n + 1); im.classList.add("wt");
    if (!im.onload) im.onload = function () { if (im.src.slice(0, 5) === "data:") return; im.classList.remove("wt", "bad"); im.setAttribute("data-r", 0); };
    if (n === 0) { im.src = img0(im.getAttribute("data-p")); return; }
    if (n < RW.length) { setTimeout(function () { picGo(im, picUrl(im)); }, RW[n]); return; }
    im.classList.remove("wt"); im.classList.add("bad"); im.src = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><g fill="none" stroke="#c9a227" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M352 118a48 48 0 1 0 14 40"/><path d="M356 84v36h-36"/></g><text x="320" y="262" font-family="sans-serif" font-size="24" fill="#888" text-anchor="middle">' + (ur() ? "تصویر لوڈ نہیں ہوئی، دوبارہ لوڈ کرنے کے لیے دبائیں" : "Picture did not load. Tap to try again") + "</text></svg>"); };
  function picAgain(im) { im.setAttribute("data-r", 1); im.classList.remove("bad"); im.classList.add("wt"); im.src = picUrl(im); }
  window.addEventListener("online", function () { document.querySelectorAll(".qlc-qcy img.im.bad").forEach(picAgain); });
  function upPic(path, b) { function old() { return SB.storage.from("community").upload(path, b, { contentType: "image/webp", upsert: false, cacheControl: "31536000" }).then(function (r) { return r.error ? null : path; }, function () { return null; }); }
    return media("PUT", path, b).then(function (st) { return st === 200 ? path : st === 429 || st === 413 ? null : old(); }, old); }
  function rmPic(path) { media("DELETE", path).then(function () {}, function () {}); if (ME && path.indexOf(ME.id + "/") === 0) SB.storage.from("community").remove([path]).then(function () {}, function () {}); }
  function errMsg(e) { var m = String((e && (e.message || e.error_description)) || e || ""); var u = ur();
    if (/reject:phone/.test(m)) return u ? "فون نمبر لکھنے کی اجازت نہیں۔ رابطہ کمیونٹی میں ہی کریں۔" : "Phone numbers are not allowed. Please talk inside the community.";
    if (/reject:link/.test(m)) return u ? "باہر کے لنک کی اجازت نہیں (صرف qaziforextips.com، YouTube، TradingView)۔" : "Outside links are not allowed (only qaziforextips.com, YouTube, TradingView).";
    if (/slow down/.test(m)) return u ? "تھوڑا رک کر دوبارہ پوسٹ کریں۔" : "Please wait a moment before posting again.";
    if (/daily limit/.test(m)) return u ? "آج کی حد پوری ہو گئی، کل دوبارہ پوسٹ کریں۔" : "Daily limit reached. Please post again tomorrow.";
    if (/name reserved/.test(m)) return u ? "Qazi / QFT / Admin والے نام صرف ٹیم کے لیے ہیں۔ پروفائل میں اپنا نام بدلیں۔" : "Names with Qazi, QFT or Admin are reserved for the team. Please change your profile name.";
    if (/banned until (.*)/.test(m)) return (u ? "آپ کمیونٹی میں اس تاریخ تک پوسٹ نہیں کر سکتے: " : "You cannot post in the community until ") + m.match(/banned until (.*)/)[1];
    if (/too short/.test(m)) return u ? "تھوڑا اور لکھیں۔" : "Please write a little more.";
    if (/too long/.test(m)) return u ? "پوسٹ بہت لمبی ہے۔" : "The post is too long.";
    if (/login required/.test(m)) return L().login;
    return u ? "ابھی نہیں ہو سکا، دوبارہ کوشش کریں۔" : "Could not do that right now. Please try again."; }
  function nxt() { return encodeURIComponent(location.pathname + location.search + "#community"); }

  function css() { if (document.getElementById("qcy-css")) return; var st = document.createElement("style"); st.id = "qcy-css";
    st.textContent = "#qlc .qlc-qcy .qh{display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid var(--line)}#qlc .qlc-qcy .qh b{flex:1;font-size:14px}#qlc .qlc-qcy .qh button{border:0;background:none;color:var(--ink);cursor:pointer;font-size:17px;width:28px;height:28px;border-radius:6px}#qlc .qlc-qcy .qh button:hover{background:color-mix(in srgb,var(--ink) 8%,transparent)}" +
      "#qlc .qlc-qcy .qt{display:flex;flex-wrap:wrap;gap:4px;padding:7px 6px;border-bottom:1px solid var(--line)}#qlc .qlc-qcy .qt i{flex-basis:100%;height:0}#qlc .qlc-qcy .qt button{flex:none;border:1px solid var(--line);background:none;color:var(--ink);border-radius:999px;padding:3px 8px;font:500 12px var(--f-body);cursor:pointer;white-space:nowrap}#qlc .qlc-qcy .qt button.on{background:var(--ink);border-color:var(--ink);color:var(--surface)}#qlc .qlc-qcy .qt button.rv{border-color:#f23645;color:#f23645}" +
      "#qlc .qlc-qcy .qb{flex:1;overflow:auto;min-height:0;padding:0 0 12px}#qlc .qlc-qcy .qc{padding:10px;border-bottom:1px solid var(--line)}#qlc .qlc-qcy textarea{width:100%;box-sizing:border-box;min-height:44px;max-height:220px;resize:vertical;border:1px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--bg,transparent);color:var(--ink);font:400 13.5px/1.5 var(--f-body)}#qlc .qlc-qcy textarea:focus{outline:none;border-color:var(--gold)}" +
      "#qlc .qlc-qcy .qk{display:flex;gap:4px;margin:6px 0}#qlc .qlc-qcy .qk button{border:1px solid var(--line);background:none;color:var(--ink);border-radius:7px;padding:3px 8px;font:500 12px var(--f-body);cursor:pointer}#qlc .qlc-qcy .qk button.on{border-color:var(--gold);background:color-mix(in srgb,var(--gold) 18%,transparent)}" +
      "#qlc .qlc-qcy .qr{display:flex;align-items:center;gap:8px;justify-content:space-between;font-size:12px;color:var(--muted)}#qlc .qlc-qcy .qr label{display:flex;align-items:center;gap:5px;cursor:pointer}#qlc .qlc-qcy .pb{border:0;background:var(--gold);color:#1a1214;border-radius:8px;padding:6px 14px;font:700 13px var(--f-body);cursor:pointer}#qlc .qlc-qcy .pb[disabled]{opacity:.5;cursor:default}" +
      "#qlc .qlc-qcy .lg{display:block;text-align:center;padding:9px;border-radius:10px;background:color-mix(in srgb,var(--gold) 16%,transparent);color:var(--ink);font-weight:600;text-decoration:none}" +
      "#qlc .qlc-qcy .p{padding:10px;border-bottom:1px solid var(--line)}#qlc .qlc-qcy .p.hd{opacity:.65;background:repeating-linear-gradient(135deg,transparent 0 8px,color-mix(in srgb,#f23645 5%,transparent) 8px 16px)}#qlc .qlc-qcy .pa{display:flex;align-items:center;gap:8px}#qlc .qlc-qcy .pa .nm{min-width:0;flex:1;line-height:1.2}#qlc .qlc-qcy .pa .nm b{font-size:13px;font-weight:600}#qlc .qlc-qcy .pa .nm small{display:block;color:var(--muted);font-size:11.5px}" +
      "#qlc .qlc-qcy .av{position:relative;flex:none;width:30px;height:30px;border-radius:50%;overflow:hidden;background:color-mix(in srgb,var(--gold) 30%,transparent);display:grid;place-items:center}#qlc .qlc-qcy .av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#qlc .qlc-qcy .av i{font-style:normal;font-weight:700;font-size:13px}" +
      "#qlc .qlc-qcy .b{font-style:normal;font-size:10.5px;font-weight:700;border-radius:5px;padding:1px 5px;margin-left:5px;vertical-align:1px}#qlc .qlc-qcy .b.o{background:#7a1426;color:#fff}#qlc .qlc-qcy .b.t{background:#089981;color:#fff}#qlc .qlc-qcy .b.m{background:#2962ff;color:#fff}" +
      "#qlc .qlc-qcy .kd{font-size:11px;font-weight:600;border-radius:5px;padding:1px 6px;background:color-mix(in srgb,var(--ink) 8%,transparent);white-space:nowrap}#qlc .qlc-qcy .kd.q{background:color-mix(in srgb,#2962ff 15%,transparent)}#qlc .qlc-qcy .kd.a{background:color-mix(in srgb,#089981 16%,transparent)}#qlc .qlc-qcy .kd.l{background:color-mix(in srgb,var(--gold) 22%,transparent)}" +
      "#qlc .qlc-qcy .tx{margin:6px 0 0;font-size:13.5px;line-height:1.55;word-wrap:break-word;overflow-wrap:anywhere}#qlc .qlc-qcy .tx[dir=rtl]{font-size:15px;line-height:1.9}#qlc .qlc-qcy .tx a{color:var(--gold)}#qlc .qlc-qcy .im{display:block;margin-top:8px;width:100%;border-radius:8px;border:1px solid var(--line);cursor:zoom-in;background:color-mix(in srgb,var(--ink) 5%,transparent);aspect-ratio:16/9;object-fit:cover}#qlc .qlc-qcy .im.wt{color:transparent;cursor:default;animation:qcyw 1.2s ease-in-out infinite alternate}#qlc .qlc-qcy .im.bad{cursor:pointer}@keyframes qcyw{from{opacity:.45}to{opacity:.9}}" +
      "#qlc .qlc-qcy .ac{display:flex;align-items:center;gap:2px;margin-top:6px;flex-wrap:wrap}#qlc .qlc-qcy .ac button{border:0;background:none;color:var(--muted);cursor:pointer;border-radius:6px;padding:4px 7px;font:500 12px var(--f-body);display:inline-flex;align-items:center;gap:4px}#qlc .qlc-qcy .ac button:hover{background:color-mix(in srgb,var(--ink) 7%,transparent);color:var(--ink)}#qlc .qlc-qcy .ac button.lk{color:#f23645}#qlc .qlc-qcy .ac button.op{color:var(--gold);font-weight:700}#qlc .qlc-qcy .ac .sp{flex:1}" +
      "#qlc .qlc-qcy .th{margin:8px 0 0 14px;padding-left:10px;border-left:2px solid var(--line)}#qlc .qlc-qcy .rp{padding:6px 0}#qlc .qlc-qcy .rp.vf{background:color-mix(in srgb,#089981 9%,transparent);border-radius:8px;padding:6px 8px;margin:2px 0}#qlc .qlc-qcy .rp .tx{margin-top:3px;font-size:13px}#qlc .qlc-qcy .vfl{display:inline-block;font-size:11px;font-weight:700;color:#089981;margin-bottom:2px}" +
      "#qlc .qlc-qcy .rb{display:flex;gap:6px;margin-top:6px}#qlc .qlc-qcy .rb textarea{min-height:36px;font-size:13px}#qlc .qlc-qcy .rb button{flex:none;align-self:flex-end}" +
      "#qlc .qlc-qcy .nt{margin:8px 10px 0;font-size:11.5px;color:var(--muted);line-height:1.45}#qlc .qlc-qcy .em{padding:28px 16px;text-align:center;color:var(--muted)}#qlc .qlc-qcy .ld{display:block;margin:10px auto;border:1px solid var(--line);background:none;color:var(--ink);border-radius:8px;padding:6px 16px;cursor:pointer}" +
      "#qlc .qlc-qcy .mn{position:absolute;z-index:50;background:var(--surface);border:1px solid var(--line);border-radius:8px;box-shadow:0 8px 28px rgba(0,0,0,.18);padding:4px 0;display:grid;min-width:190px}#qlc .qlc-qcy .mn button{border:0;background:none;text-align:left;padding:7px 12px;font:400 13px var(--f-body);color:var(--ink);cursor:pointer}#qlc .qlc-qcy .mn button:hover{background:color-mix(in srgb,var(--ink) 7%,transparent)}#qlc .qlc-qcy .mn button.r{color:#f23645}" +
      "#qlc .qlc-qcy .hw{font-size:11px;color:#f23645;font-weight:600;margin-top:4px}#qlc .qlc-qcy .md{padding:12px}#qlc .qlc-qcy .md input{width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:8px;padding:7px 9px;background:transparent;color:var(--ink);margin:4px 0}#qlc .qlc-qcy .md li{display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px solid var(--line)}#qlc .qlc-qcy .md ul{list-style:none;margin:8px 0;padding:0}" +
      ".qcy-lb{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.85);display:grid;place-items:center;cursor:zoom-out}.qcy-lb img{max-width:96vw;max-height:94vh;border-radius:6px}";
    document.head.appendChild(st); }

  function rpc(fn, args) { return SB.rpc(fn, args || {}).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function who() { return SB.auth.getSession().then(function (r) { ME = r && r.data && r.data.session ? r.data.session.user : null; return ME; }, function () { ME = null; return null; }); }

  function shell() { var l = L(); EL.dir = ur() ? "rtl" : "ltr";
    var sy = A.symLbl(A.sym());
    EL.innerHTML = '<div class="qh"><b>💬 ' + l.title + '</b><button type="button" data-q="re" title="Refresh" aria-label="Refresh">↻</button><button type="button" data-q="x" aria-label="Close">×</button></div>' +
      '<div class="qt"><button type="button" data-q="sc:sym" class="' + (S.scope === "sym" ? "on" : "") + '">' + E(sy) + '</button><button type="button" data-q="sc:all" class="' + (S.scope === "all" ? "on" : "") + '">' + l.all + "</button>" +
      (ROLE ? '<button type="button" data-q="tab:rv" class="rv' + (S.tab === "rv" ? " on" : "") + '">⚑ ' + l.review + "</button>" : "") + (ROLE === "owner" ? '<button type="button" data-q="tab:md" class="' + (S.tab === "md" ? "on" : "") + '" title="' + l.mods + '">👥 ' + (ur() ? "ٹیم" : "Mods") + "</button>" : "") + "<i></i>" +
      ["", "q", "a", "l"].map(function (k) { return '<button type="button" data-q="k:' + k + '" class="' + (S.tab === "feed" && S.kind === k ? "on" : "") + '">' + (k ? KINDS[k][2] + " " + KINDS[k][ur() ? 1 : 0] : l.all2) + "</button>"; }).join("") + "</div>" +
      '<div class="qb"></div>'; }
  function composer() { var l = L();
    if (!ME) return '<div class="qc"><a class="lg" href="/academy.html?next=' + nxt() + '" data-auth="1">🔒 ' + l.login + " · " + l.free + "</a></div>";
    return '<div class="qc"><textarea data-q="ta" maxlength="3000" placeholder="' + E(l.ask) + '" dir="auto">' + E(S.draft) + '</textarea>' +
      '<div class="qk">' + ["q", "a", "l"].map(function (k) { return '<button type="button" data-q="dk:' + k + '" class="' + (S.dkind === k ? "on" : "") + '">' + KINDS[k][2] + " " + KINDS[k][ur() ? 1 : 0] + "</button>"; }).join("") + "</div>" +
      '<div class="qr"><label><input type="checkbox" data-q="at"' + (S.attach ? " checked" : "") + "> " + l.attach + '</label><button type="button" class="pb" data-q="post">' + l.post + "</button></div></div>"; }
  function postHTML(p) { var l = L(), k = KINDS[p.kind] || KINDS.q, o = S.open[p.id];
    var h = '<article class="p' + (p.hidden ? " hd" : "") + '" data-id="' + p.id + '"><div class="pa">' + av(p.avatar, p.name) + '<div class="nm"><b>' + E(p.name) + "</b>" + badge(p.role) + "<small>" + E(A.symLbl(p.sym)) + (p.tf ? " · " + E(p.tf) : "") + " · " + ago(p.at) + "</small></div><span class=\"kd " + p.kind + '">' + k[2] + " " + k[ur() ? 1 : 0] + "</span></div>";
    if (p.hidden) h += '<div class="hw">' + l.hidden + (p.why && l.why[p.why] ? " · " + l.why[p.why] : "") + (p.reports ? " · ⚑ " + p.reports : "") + "</div>";
    else if (ROLE && p.reports) h += '<div class="hw">⚑ ' + p.reports + "</div>";
    h += '<div class="tx" dir="' + (isRtl(p.body) ? "rtl" : "ltr") + '">' + body(p.body) + "</div>";
    if (p.img) h += '<img class="im" src="' + E(img(p.img)) + '" data-p="' + E(p.img) + '" data-r="0" onerror="window.__qcyImg&&window.__qcyImg(this)" alt="' + E(A.symLbl(p.sym) + " " + (p.tf || "") + " chart shared by " + p.name) + '" loading="lazy" data-q="lb">';
    h += '<div class="ac"><button type="button" data-q="lk" class="' + (p.liked ? "lk" : "") + '">' + (p.liked ? "♥" : "♡") + " " + (p.likes || "") + '</button><button type="button" data-q="th">💬 ' + (p.replies ? p.replies + " " : "") + (p.replies ? l.replies : l.reply) + "</button>" +
      (p.snap ? '<button type="button" class="op" data-q="op">' + l.open + "</button>" : "") + (p.approved && ROLE ? '<span title="Approved">✅</span>' : "") + '<span class="sp"></span>' + (p.mine || ROLE ? '<button type="button" data-q="dl" title="' + l.del + '" aria-label="' + l.del + '">🗑</button>' : "") + '<button type="button" data-q="mn" aria-label="More">⋯</button></div>';
    if (o) h += '<div class="th">' + (o.loading ? '<p class="em" style="padding:8px">' + l.loading + "</p>" : (o.replies || []).map(replyHTML).join("")) +
      (ME ? '<div class="rb"><textarea data-q="rta" maxlength="1500" placeholder="' + E(l.write) + '" dir="auto"></textarea><button type="button" class="pb" data-q="rs">' + l.send + "</button></div>" : '<p style="margin:6px 0"><a href="/academy.html?next=' + nxt() + '" data-auth="1">' + l.login + "</a></p>") + "</div>";
    return h + "</article>"; }
  function replyHTML(r) { var l = L();
    return '<div class="rp' + (r.verified ? " vf" : "") + (r.hidden ? " hd" : "") + '" data-rid="' + r.id + '">' + (r.verified ? '<span class="vfl">✅ ' + l.teacher + "</span>" : "") +
      '<div class="pa">' + av(r.avatar, r.name) + '<div class="nm"><b>' + E(r.name) + "</b>" + badge(r.role) + "<small>" + ago(r.at) + "</small></div>" + (r.mine || ROLE ? '<button type="button" data-q="rdl" title="' + l.del + '" aria-label="' + l.del + '" style="border:0;background:none;color:var(--muted);cursor:pointer">🗑</button>' : "") + '<button type="button" data-q="rmn" aria-label="More" style="border:0;background:none;color:var(--muted);cursor:pointer">⋯</button></div>' +
      (r.hidden ? '<div class="hw">' + l.hidden + (r.why && l.why[r.why] ? " · " + l.why[r.why] : "") + (r.reports ? " · ⚑ " + r.reports : "") + "</div>" : "") +
      '<div class="tx" dir="' + (isRtl(r.body) ? "rtl" : "ltr") + '">' + body(r.body) + "</div></div>"; }
  function feedHTML() { var l = L(), h = composer();
    if (!S.posts.length) h += S.busy ? '<p class="em">' + l.loading + "</p>" : '<p class="em">' + (S.scope === "sym" ? l.none + " " + E(A.symLbl(A.sym())) + ". " : "") + l.first + "</p>";
    h += S.posts.map(postHTML).join(""); if (S.posts.length && S.more) h += '<button type="button" class="ld" data-q="more">' + l.more + "</button>";
    return h + '<p class="nt">' + l.note + "</p>"; }
  function render() { if (!EL) return; var qb = EL.querySelector(".qb"); if (!qb) { shell(); qb = EL.querySelector(".qb"); } var sc = qb.scrollTop, ta = qb.querySelector('[data-q="ta"]'); if (ta) S.draft = ta.value;
    if (S.tab === "rv") qb.innerHTML = S.rv ? reviewHTML() : '<p class="em">' + L().loading + "</p>"; else if (S.tab === "md") qb.innerHTML = modsHTML(); else qb.innerHTML = feedHTML(); qb.scrollTop = sc; }
  function reviewHTML() { var l = L(), r = S.rv; var h = "<div>" + (r.posts || []).map(postHTML).join("");
    h += (r.replies || []).map(function (x) { return '<article class="p hd" data-rpost="' + x.post_id + '" data-rid="' + x.id + '"><div class="pa"><div class="nm"><b>' + E(x.name) + "</b><small>" + l.reply + " · #" + x.post_id + " · " + ago(x.at) + '</small></div><button type="button" data-q="rmn" style="border:0;background:none;cursor:pointer;color:var(--muted)">⋯</button></div><div class="hw">' + (x.hidden ? l.hidden + " · " : "") + (l.why[x.why] || "") + (x.reports ? " · ⚑ " + x.reports : "") + '</div><div class="tx" dir="auto">' + body(x.body) + "</div></article>"; }).join("");
    if (!(r.posts || []).length && !(r.replies || []).length) h += '<p class="em">✓ ' + (ur() ? "ریویو کے لیے کچھ نہیں۔" : "Nothing to review.") + "</p>"; return h + "</div>"; }
  function modsHTML() { var l = L(), m = S.mods; if (!m) return '<p class="em">' + l.loading + "</p>";
    return '<div class="md"><b>' + l.addMod + '</b><input type="email" data-q="me" placeholder="name@gmail.com"><input type="text" data-q="mnm" placeholder="Name"><button type="button" class="pb" data-q="madd">' + l.add + "</button>" +
      "<ul>" + (m.mods || []).map(function (x) { return "<li><span>" + E(x.name || x.email) + "<br><small>" + E(x.email) + '</small></span><button type="button" data-q="mrm" data-em="' + E(x.email) + '">' + l.remove + "</button></li>"; }).join("") + "</ul>" +
      '<p class="nt" style="margin:0">' + l.staff + " " + (m.staff || []).map(function (x) { return E(x.email) + " (" + E(x.role) + ")"; }).join(", ") + "</p></div>"; }

  function load(reset) { if (S.busy) return; if (reset) { S.posts = []; S.more = true; } S.busy = true; render();
    var before = !reset && S.posts.length ? S.posts[S.posts.length - 1].id : null;
    rpc("cm_feed", { p_sym: S.scope === "sym" ? A.sym() : null, p_before: before, p_kind: S.kind || null, p_limit: 20 }).then(function (d) { S.busy = false; var r = d && d.role || ""; if (r !== ROLE) { ROLE = r; shell(); }
      var ps = (d && d.posts) || []; S.posts = reset ? ps : S.posts.concat(ps); S.more = ps.length === 20; render(); },
      function () { S.busy = false; var qb = EL.querySelector(".qb"); if (qb) qb.innerHTML = '<p class="em">' + L().err + "</p>"; }); }
  function thread(id) { var o = S.open[id] = S.open[id] || {}; o.loading = !o.replies; render();
    return rpc("cm_thread", { p_id: id }).then(function (d) { if (!d) { delete S.open[id]; render(); return; } o.loading = false; o.replies = d.replies || []; o.snap = d.snap; var p = findP(id); if (p && d.post) Object.assign(p, d.post); render(); }, function () { o.loading = false; render(); }); }
  function findP(id) { var all = S.posts.concat(S.rv && S.rv.posts || []); for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i]; return null; }

  function doPost(btn) { var ta = EL.querySelector('[data-q="ta"]'), t = (ta && ta.value || "").trim(); if (t.length < 3) { A.toast(errMsg("too short")); return; }
    btn.disabled = true; btn.textContent = "…"; var sym = A.sym(), tf = A.tf(), withChart = S.attach;
    var snap = withChart ? { d: A.drawings(), v: A.view(), sym: sym, tf: tf } : null; if (snap && !snap.d.length) snap = null;
    var up = new Promise(function (res) { if (!withChart) return res(null); A.shot(function (b) { if (!b) return res(null); var path = ME.id + "/" + Date.now() + ".webp";
      upPic(path, b).then(res, function () { res(null); }); }); });
    up.then(function (path) { return rpc("cm_post", { p_sym: sym, p_tf: tf, p_kind: S.dkind, p_body: t, p_img: path, p_snap: snap }); }).then(function (d) {
      S.draft = ""; if (ta) ta.value = ""; btn.disabled = false; btn.textContent = L().post; A.toast(d && d.held ? L().heldMsg : L().posted); if (S.scope === "sym" && sym !== A.sym()) S.scope = "all"; S.kind = ""; load(true); },
      function (e) { btn.disabled = false; btn.textContent = L().post; A.toast(errMsg(e)); }); }
  function doReply(art, btn) { var id = +art.getAttribute("data-id"), ta = art.querySelector('[data-q="rta"]'), t = (ta && ta.value || "").trim(); if (!t) return; btn.disabled = true;
    rpc("cm_reply", { p_post: id, p_body: t }).then(function (d) { if (d && d.held) A.toast(L().heldMsg); var p = findP(id); if (p && !(d && d.held)) p.replies = (p.replies || 0) + 1; thread(id); }, function (e) { btn.disabled = false; A.toast(errMsg(e)); }); }
  function menu(anchor, items) { closeMenu(); var m = document.createElement("div"); m.className = "mn"; m.innerHTML = items.map(function (x) { return '<button type="button" data-m="' + x[0] + '" class="' + (x[2] ? "r" : "") + '">' + x[1] + "</button>"; }).join("");
    EL.appendChild(m); var r = anchor.getBoundingClientRect(), pr = EL.getBoundingClientRect(); var top = r.bottom - pr.top + 2; if (top + m.offsetHeight > pr.height) top = Math.max(4, r.top - pr.top - m.offsetHeight - 2);
    m.style.top = top + "px"; m.style[ur() ? "left" : "right"] = "8px"; return new Promise(function (res) { m.addEventListener("click", function (e) { var b = e.target.closest("[data-m]"); closeMenu(); res(b ? b.getAttribute("data-m") : null); }); menu.res = res; }); }
  function closeMenu() { var m = EL && EL.querySelector(".mn"); if (m) m.remove(); if (menu.res) { var r = menu.res; menu.res = null; r(null); } }
  function act(kind, id, isMine, pid) { var l = L(), it = [];
    if (ME) it.push(["rep", "⚑ " + l.report]);
    if (isMine || ROLE) it.push(["del", "🗑 " + l.del, 1]);
    if (ROLE) { var x = kind === "p" ? findP(id) : null; it.push(["hide", l.hide], ["show", l.show]); if (kind === "p") it.push(x && x.approved ? ["unapprove", l.unapprove] : ["approve", "✅ " + l.approve]); else it.push(["verify", "✅ " + l.verify], ["unverify", l.unverify]); if (!isMine) it.push(["ban7", l.ban7, 1], ["ban30", l.ban30, 1], ["unban", l.unban]); }
    return it; }
  function runAct(a, kind, id, pid) { var l = L(); if (!a) return;
    var after = function () { if (S.tab === "rv") review(); else if (kind === "r" && pid) thread(pid); else load(true); };
    if (a === "rep") { var why = prompt(ur() ? "رپورٹ کی وجہ (مثلاً سپیم، سگنل، بدتمیزی):" : "Why are you reporting this? (e.g. spam, signals, rude)", ""); if (why === null) return; rpc("cm_report", { p_kind: kind, p_id: id, p_reason: why }).then(function () { A.toast(l.reported); after(); }, function (e) { A.toast(errMsg(e)); }); return; }
    if (a === "del") { if (!confirm(l.sure)) return; var dp = kind === "p" ? findP(id) : null;
      rpc("cm_delete", { p_kind: kind, p_id: id }).then(function () { if (dp && dp.img) rmPic(dp.img); A.toast(ur() ? "ڈیلیٹ ہو گیا۔" : "Deleted."); after(); }, function (e) { A.toast(errMsg(e)); }); return; }
    if (/^ban|unban/.test(a)) { var days = a === "ban7" ? 7 : a === "ban30" ? 30 : 0; rpc("cm_ban", { p_kind: kind, p_id: id, p_days: days, p_reason: "" }).then(function () { A.toast(days ? (ur() ? "بین کر دیا گیا۔" : "User banned.") : (ur() ? "بین ختم۔" : "Ban removed.")); after(); }, function (e) { A.toast(errMsg(e)); }); return; }
    rpc("cm_mod", { p_kind: kind, p_id: id, p_act: a }).then(after, function (e) { A.toast(errMsg(e)); }); }
  function review() { S.rv = null; render(); rpc("cm_queue").then(function (d) { S.rv = d || { posts: [], replies: [] }; render(); }, function () { S.rv = { posts: [], replies: [] }; render(); }); }
  function mods() { S.mods = null; render(); rpc("cm_mods").then(function (d) { S.mods = d; render(); }, function (e) { A.toast(errMsg(e)); }); }

  function bind() { EL.addEventListener("click", function (e) {
    if (e.target.closest(".mn")) return; closeMenu();
    var b = e.target.closest("[data-q]"); if (!b) return; var q = b.getAttribute("data-q"), art = b.closest("[data-id]"), id = art ? +art.getAttribute("data-id") : 0;
    if (q === "x") { A.close(); return; }
    if (q === "re") { if (S.tab === "rv") review(); else if (S.tab === "md") mods(); else load(true); return; }
    if (q.indexOf("sc:") === 0) { S.scope = q.slice(3); S.tab = "feed"; shell(); load(true); return; }
    if (q.indexOf("k:") === 0) { S.kind = q.slice(2); S.tab = "feed"; shell(); load(true); return; }
    if (q === "tab:rv") { S.tab = "rv"; shell(); review(); return; }
    if (q === "tab:md") { S.tab = "md"; shell(); mods(); return; }
    if (q.indexOf("dk:") === 0) { S.dkind = q.slice(3); EL.querySelectorAll('[data-q^="dk:"]').forEach(function (x) { x.classList.toggle("on", x === b); }); return; }
    if (q === "at") { S.attach = b.checked; return; }
    if (q === "post") { doPost(b); return; }
    if (q === "more") { load(false); return; }
    if (q === "lb" && b.classList.contains("bad")) { picAgain(b); return; }
    if (q === "lb" && b.classList.contains("wt")) return;
    if (q === "lb") { var lb = document.createElement("div"); lb.className = "qcy-lb"; lb.innerHTML = '<img src="' + E(b.src) + '" alt="">'; lb.addEventListener("click", function () { lb.remove(); }); document.body.appendChild(lb); return; }
    if (q === "lk") { if (!ME) { location.href = "/academy.html?next=" + nxt(); return; } rpc("cm_like", { p_post: id }).then(function (d) { var p = findP(id); if (p) { p.liked = d.liked; p.likes = d.likes; } render(); }); return; }
    if (q === "th") { if (S.open[id]) { delete S.open[id]; render(); } else thread(id); return; }
    if (q === "rs") { doReply(art, b); return; }
    if (q === "op") { var p = findP(id); var o = S.open[id]; if (o && o.snap) { A.open(p, o.snap); return; } rpc("cm_thread", { p_id: id }).then(function (d) { if (d && d.snap) A.open(p || d.post, d.snap); else A.toast(ur() ? "اس پوسٹ میں ڈرائنگز نہیں ہیں۔" : "This post has no drawings."); }); return; }
    if (q === "dl") { runAct("del", "p", id); return; }
    if (q === "rdl") { var rp0 = b.closest("[data-rid]"); runAct("del", "r", +rp0.getAttribute("data-rid"), id || +rp0.getAttribute("data-rpost")); return; }
    if (q === "mn") { var p2 = findP(id); menu(b, act("p", id, p2 && p2.mine)).then(function (a) { runAct(a, "p", id); }); return; }
    if (q === "rmn") { var rp = b.closest("[data-rid]"), rid = +rp.getAttribute("data-rid"), pid = id || +rp.getAttribute("data-rpost"), mine = false; var o2 = S.open[pid]; if (o2 && o2.replies) o2.replies.forEach(function (r) { if (r.id === rid) mine = r.mine; });
      menu(b, act("r", rid, mine, pid)).then(function (a) { runAct(a, "r", rid, pid); }); return; }
    if (q === "madd") { var em = EL.querySelector('[data-q="me"]').value.trim(), nm = EL.querySelector('[data-q="mnm"]').value.trim(); rpc("cm_mod_set", { p_email: em, p_name: nm, p_add: true }).then(mods, function (e) { A.toast(String(e && e.message || e)); }); return; }
    if (q === "mrm") { rpc("cm_mod_set", { p_email: b.getAttribute("data-em"), p_name: "", p_add: false }).then(mods, function (e) { A.toast(String(e && e.message || e)); }); return; }
  });
    EL.addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { var ta = e.target.closest("textarea"); if (!ta) return; e.preventDefault(); var b = ta.getAttribute("data-q") === "ta" ? EL.querySelector('[data-q="post"]') : ta.parentNode.querySelector('[data-q="rs"]'); if (b) b.click(); } e.stopPropagation(); });
    ["keyup", "keypress", "wheel", "pointerdown"].forEach(function (ev) { EL.addEventListener(ev, function (e) { e.stopPropagation(); }); }); }

  var timer = 0;
  window.QFTCM = {
    open: function (api) { A = api; EL = api.el; css(); if (!booted) { booted = true; bind(); } S.sym = A.sym(); shell(); render();
      A.sb(function (sb) { SB = sb; who().then(function () { load(true); }); });
      clearInterval(timer); timer = setInterval(function () { if (!EL || EL.hidden || document.hidden || S.tab !== "feed" || !SB) return; var qb = EL.querySelector(".qb"); if (qb && qb.scrollTop < 40 && !EL.querySelector("textarea:focus") && !Object.keys(S.open).length) load(true); }, 90000); },
    sym: function () { if (!A || A.sym() === S.sym) return; S.sym = A.sym(); if (S.scope === "sym") { S.open = {}; shell(); if (SB) load(true); } else shell(); }
  };
})();
