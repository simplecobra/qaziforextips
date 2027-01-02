/* QFT Academy portal: shared Supabase client + helpers (phase 1, Dec 2026) */
window.QA = (function () {
  var URL = "https://ndnusskcokveqemgtlml.supabase.co";
  var KEY = "sb_publishable_6fYYgI-cQvH_bLNZifY-ug_sEi2nP5F"; /* publishable key: safe in the browser, tables are locked by RLS */
  /* came back from an email link or Google with an error? remember it before the client reads the address */
  var BACK = location.hash + "&" + location.search, linkErr = /[#?&]error(_code|_description)?=/.test(BACK) ? (/otp_expired|email.link|one.time/i.test(BACK) ? "email" : "google") : "";
  /* opened from the "reset password" email? remembered in this tab until the new password is saved */
  var recov = /[#?&]type=recovery(&|$)/.test(BACK) && /access_token=/.test(BACK); try { if (recov) sessionStorage.setItem("qa-recov", "1"); else recov = sessionStorage.getItem("qa-recov") === "1"; } catch (e) {}
  function recovDone() { recov = false; try { sessionStorage.removeItem("qa-recov"); } catch (e) {} }
  /* PAM students log in with a broker account number, so there is no real email to send a link to */
  function isPam(em) { em = String(em || "").trim(); return em.indexOf("@") < 0 || /@pam\.qaziforextips\.com$/i.test(em); }
  function pamFn(body, tok) { var h = { "content-type": "application/json" }; if (tok) h.authorization = "Bearer " + tok; return fetch(URL + "/functions/v1/pam-auth", { method: "POST", headers: h, body: JSON.stringify(body) }).then(function (r) { return r.json(); }); }
  function pamSent() { return t("If an email is saved with this account number, a reset link is on its way (check Spam too). No email saved? Message your teacher on WhatsApp: +92-323-6700010.", "اگر اس اکاؤنٹ نمبر کے ساتھ ای میل محفوظ ہے تو ری سیٹ لنک آ رہا ہے (سپیم فولڈر بھی دیکھیں)۔ ای میل محفوظ نہیں کی تھی؟ ٹیچر کو واٹس ایپ کریں: ⁦+92‑323‑6700010⁩۔"); }
  function sendReset(em) { return sb.auth.resetPasswordForEmail(em, { redirectTo: "https://qaziforextips.com/academy-dashboard.html#reset" }); }
  /* the client logs a signed-in student out when it sees such an error in the address, so clean the address first */
  if (linkErr) { try { var CL = new URLSearchParams(location.search); ["error", "error_code", "error_description", "sb"].forEach(function (k) { CL.delete(k); }); CL = CL.toString(); history.replaceState(history.state, "", location.pathname + (CL ? "?" + CL : "")); } catch (e) {} }
  var sb = window.supabase.createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });

  /* language: Urdu by default, English when the student picks it (saved on this device) */
  var LANG = "ur"; try { if (localStorage.getItem("qa-lang") === "en") LANG = "en"; } catch (e) {}
  function t(en, ur) { return LANG === "ur" ? ur : en; }
  function setLang(l) {
    LANG = l === "en" ? "en" : "ur"; try { localStorage.setItem("qa-lang", LANG); } catch (e) {}
    document.documentElement.setAttribute("data-ql", LANG);
    document.querySelectorAll(".qa-lang button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.lang === LANG); });
    attrs(); window.dispatchEvent(new Event("qa-lang"));
  }
  function attrs() {
    ["title", "placeholder", "aria-label"].forEach(function (a) {
      document.querySelectorAll("[data-i18n-" + a + "]").forEach(function (el) { var v = el.getAttribute("data-i18n-" + a).split("‖"); el.setAttribute(a, LANG === "ur" ? v[1] : v[0]); });
    });
  }
  function langSwitch() {
    attrs();
    document.querySelectorAll(".qa-lang").forEach(function (el) {
      el.innerHTML = '<button type="button" data-lang="ur" lang="ur">اردو</button><button type="button" data-lang="en">English</button>';
      el.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.lang === LANG); b.addEventListener("click", function () { if (b.dataset.lang !== LANG) setLang(b.dataset.lang); }); });
    });
  }
  document.documentElement.setAttribute("data-ql", LANG);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", langSwitch); else langSwitch();

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fmt(n, d) { n = Number(n); return isFinite(n) ? n.toFixed(d == null ? 2 : d) : "-"; }
  function pts(n) { n = Number(n) || 0; return (n > 0 ? "+" : "") + (Math.round(n * 10) / 10); }

  /* friendly error text in the chosen language */
  function err(e) {
    var m = (e && (e.message || e.error_description || e.msg)) || String(e || "Something went wrong");
    var map = [
      [/invalid login credentials/i, "Email or password is wrong.", "ای میل یا پاس ورڈ غلط ہے۔"],
      [/email not confirmed/i, "Please confirm your email first: open the link we sent you.", "پہلے اپنی ای میل میں آیا ہوا لنک کھول کر ای میل کنفرم کریں۔"],
      [/already registered|already been registered/i, "This email already has an account. Please log in.", "اس ای میل سے اکاؤنٹ پہلے سے موجود ہے، لاگ ان کریں۔"],
      [/password should be at least|weak password/i, "Password must be at least 8 characters.", "پاس ورڈ کم از کم 8 حروف کا ہونا چاہیے۔"],
      [/should be different from the old/i, "The new password must be different from the old one.", "نیا پاس ورڈ پرانے پاس ورڈ سے مختلف ہونا چاہیے۔"],
      [/only request this after (\d+) sec/i, "We have already sent the link to your email. Please check Inbox and Spam. If it has not arrived, try again after {1} seconds.", "لنک آپ کی ای میل پر بھیجا جا چکا ہے۔ اِن باکس اور سپیم دونوں دیکھیں۔ نہ ملے تو {1} سیکنڈ بعد دوبارہ کوشش کریں۔"],
      [/rate limit|too many/i, "Too many tries right now. Please wait a few minutes and try again.", "ابھی بہت زیادہ کوششیں ہو گئی ہیں، کچھ منٹ بعد دوبارہ کوشش کریں۔"],
      [/already answered/i, "You have already answered this chart.", "آپ یہ چارٹ پہلے ہی کر چکے ہیں۔"],
      [/not open today/i, "This chart is not open today.", "یہ چارٹ آج کھلا نہیں ہے۔"],
      [/stop loss must be between ([\d.]+) and ([\d.]+)/i, "Stop Loss must be between {1} and {2}.", "سٹاپ لاس {1} سے {2} ڈالر کے درمیان ہونا چاہیے۔"],
      [/risk to reward must be between/i, "Risk to reward must be between 1:1 and 1:5.", "رسک ٹو ریوارڈ 1:1 سے 1:5 کے درمیان ہونا چاہیے۔"],
      [/batch code is not valid/i, "This batch code is not valid. Check it in your batch WhatsApp group.", "یہ بیچ کوڈ درست نہیں۔ اپنے بیچ کے واٹس ایپ گروپ سے کوڈ دوبارہ دیکھیں۔"],
      [/login required/i, "Please log in again.", "دوبارہ لاگ ان کریں۔"],
      [/not in today/i, "This question is not in today's set. Please reload the page.", "یہ سوال آج کے سیٹ میں نہیں، پیج دوبارہ کھولیں۔"],
      [/reach level 10/i, "Reach Level 10 and take at least 40 charts first.", "پہلے لیول 10 تک پہنچیں اور کم از کم 40 چارٹ کریں۔"],
      [/full name/i, "Please type your full name (letters only).", "اپنا پورا نام لکھیں (صرف حروف)۔"],
      [/failed to fetch|network/i, "No internet connection or the server did not answer. Please try again.", "انٹرنیٹ نہیں ہے یا سرور نے جواب نہیں دیا، دوبارہ کوشش کریں۔"]
    ];
    for (var i = 0; i < map.length; i++) { var x = m.match(map[i][0]); if (x) return t(map[i][1], map[i][2]).replace("{1}", x[1] || "").replace("{2}", x[2] || ""); }
    return m.replace(/^.*?exception:\s*/i, "");
  }

  function linkErrText() {
    return linkErr === "email" ? t("This email link has expired or was already used. If you asked for the link more than once, only the link in the newest email works. If you already opened it once, just log in.", "یہ ای میل لنک پرانا ہے یا پہلے استعمال ہو چکا ہے۔ اگر آپ نے ایک سے زیادہ بار لنک منگوایا تھا تو صرف سب سے نئی ای میل والا لنک چلے گا۔ اگر لنک ایک بار کھول چکے ہیں تو بس لاگ ان کریں۔")
      : linkErr === "google" ? t("Google login did not finish. Please press Continue with Google again. If it repeats, open the website in Chrome instead of inside Facebook or WhatsApp.", "گوگل لاگ ان مکمل نہیں ہوا۔ دوبارہ گوگل سے جاری رکھیں دبائیں۔ پھر بھی نہ ہو تو ویب سائٹ فیس بک یا واٹس ایپ کے اندر نہیں، کروم میں کھولیں۔") : "";
  }

  /* leaderboard table: period = today | month | all */
  function board(el, period, limit, opts) {
    opts = opts || {};
    el.innerHTML = '<p class="ac-muted">' + t("Loading…", "لوڈ ہو رہا ہے…") + "</p>";
    return sb.rpc("get_leaderboard", { p_period: period, p_limit: limit || 10 }).then(function (r) {
      if (r.error) { el.innerHTML = '<p class="ac-muted">' + esc(err(r.error)) + "</p>"; return; }
      var rows = r.data || [];
      if (!rows.length) { el.innerHTML = '<p class="ac-muted">' + (opts.empty || t("No scores yet. Be the first on the board!", "ابھی کوئی سکور نہیں۔ بورڈ پر پہلا نام آپ کا ہو!")) + "</p>"; return; }
      var medal = ["🥇", "🥈", "🥉"];
      el.innerHTML = '<ol class="ac-board">' + rows.map(function (x) {
        return '<li class="' + (x.rank <= 3 ? "podium" : "") + '"><span class="rk">' + (medal[x.rank - 1] || x.rank) + '</span>' +
          '<span class="nm"><b>' + esc(x.name) + "</b>" + (x.pam ? ' <i class="pam" title="' + t("Price Action Mastery student", "پرائس ایکشن ماسٹری کا سٹوڈنٹ") + '">PAM</i>' : "") +
          (x.city ? '<small>' + esc(x.city) + "</small>" : "") + "</span>" +
          '<span class="pt"><b>' + pts(x.points) + '</b><small>' + t(x.charts + " chart" + (x.charts == 1 ? "" : "s") + " · " + x.wins + " TP", x.charts + " چارٹ · " + x.wins + " TP") + "</small></span></li>";
      }).join("") + "</ol>";
    });
  }

  return { sb: sb, t: t, lang: function () { return LANG; }, setLang: setLang, langSwitch: langSwitch, esc: esc, fmt: fmt, pts: pts, err: err, board: board, google: true, linkErr: linkErr, linkErrText: linkErrText, recov: function () { return recov; }, recovDone: recovDone, isPam: isPam, sendReset: sendReset, pamFn: pamFn, pamSent: pamSent };
})();
