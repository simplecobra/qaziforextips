/* QFT Academy portal: shared Supabase client + helpers (phase 1, Dec 2026) */
window.QA = (function () {
  var URL = "https://ndnusskcokveqemgtlml.supabase.co";
  var KEY = "sb_publishable_6fYYgI-cQvH_bLNZifY-ug_sEi2nP5F"; /* publishable key: safe in the browser, tables are locked by RLS */
  var sb = window.supabase.createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fmt(n, d) { n = Number(n); return isFinite(n) ? n.toFixed(d == null ? 2 : d) : "-"; }
  function pts(n) { n = Number(n) || 0; return (n > 0 ? "+" : "") + (Math.round(n * 10) / 10); }

  /* friendly error text (English + short Urdu) */
  function err(e) {
    var m = (e && (e.message || e.error_description || e.msg)) || String(e || "Something went wrong");
    var map = [
      [/invalid login credentials/i, "Email or password is wrong. ای میل یا پاس ورڈ غلط ہے۔"],
      [/email not confirmed/i, "Please confirm your email first: open the link we sent you. پہلے ای میل میں آیا ہوا لنک کھولیں۔"],
      [/already registered|already been registered/i, "This email already has an account. Please log in. اس ای میل سے اکاؤنٹ پہلے سے موجود ہے۔"],
      [/password should be at least|weak password/i, "Password must be at least 8 characters. پاس ورڈ کم از کم 8 حروف کا ہو۔"],
      [/rate limit|too many/i, "Too many tries right now. Please wait a few minutes and try again. کچھ منٹ بعد دوبارہ کوشش کریں۔"],
      [/already answered/i, "You have already answered today's chart. Come back tomorrow for a new one."],
      [/failed to fetch|network/i, "No internet connection or the server did not answer. Please try again."]
    ];
    for (var i = 0; i < map.length; i++) if (map[i][0].test(m)) return map[i][1];
    return m.replace(/^.*?exception:\s*/i, "");
  }

  /* leaderboard table: period = today | month | all */
  function board(el, period, limit, opts) {
    opts = opts || {};
    el.innerHTML = '<p class="ac-muted">Loading…</p>';
    return sb.rpc("get_leaderboard", { p_period: period, p_limit: limit || 10 }).then(function (r) {
      if (r.error) { el.innerHTML = '<p class="ac-muted">' + esc(err(r.error)) + "</p>"; return; }
      var rows = r.data || [];
      if (!rows.length) { el.innerHTML = '<p class="ac-muted">' + (opts.empty || "No scores yet. Be the first on the board!") + "</p>"; return; }
      var medal = ["🥇", "🥈", "🥉"];
      el.innerHTML = '<ol class="ac-board">' + rows.map(function (x) {
        return '<li class="' + (x.rank <= 3 ? "podium" : "") + '"><span class="rk">' + (medal[x.rank - 1] || x.rank) + '</span>' +
          '<span class="nm"><b>' + esc(x.name) + "</b>" + (x.pam ? ' <i class="pam" title="Price Action Mastery student">PAM</i>' : "") +
          (x.city ? '<small>' + esc(x.city) + "</small>" : "") + "</span>" +
          '<span class="pt"><b>' + pts(x.points) + '</b><small>' + x.charts + " chart" + (x.charts == 1 ? "" : "s") + " · " + x.wins + " TP</small></span></li>";
      }).join("") + "</ol>";
    });
  }

  return { sb: sb, esc: esc, fmt: fmt, pts: pts, err: err, board: board, google: false };
})();
