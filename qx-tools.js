/* QFT lesson tools: small calculators and checkers used on Forex Basics and Sawal Jawab pages.
   Each <div class="qx-tool" data-tool="name"></div> is filled by the matching definition below. */
(function () {
  "use strict";
  function n(v) { var x = parseFloat(String(v).replace(/,/g, "")); return isFinite(x) ? x : 0; }
  function f(x, d) { d = d == null ? 2 : d; return (x < 0 ? "−" : "") + Math.abs(x).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function usd(x, d) { return (x < 0 ? "−$" : "$") + f(Math.abs(x), d == null ? 2 : d); }
  function pct(x, d) { return f(x, d == null ? 1 : d) + "%"; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function row(k, v, cls) { return '<div class="qx-r' + (cls ? " " + cls : "") + '"><span>' + k + "</span><b>" + v + "</b></div>"; }
  function note(t, cls) { return '<p class="qx-note' + (cls ? " " + cls : "") + '">' + t + "</p>"; }
  function score(c, t) { return Math.round(100 * c / t); }

  var CHECK = function (items, verdict) {
    return {
      fields: items.map(function (t, i) { return { id: "c" + i, type: "check", label: t }; }),
      calc: function (v) { var c = 0; items.forEach(function (t, i) { if (v["c" + i]) c++; }); return verdict(c, items.length); }
    };
  };

  var T = {
    fxexchange: {
      fields: [
        { id: "amt", label: "Dollars bought", val: 100 },
        { id: "buy", label: "Buy rate (Rs per $)", val: 280 },
        { id: "sell", label: "Sell rate (Rs per $)", val: 285 }
      ],
      calc: function (v) {
        var cost = v.amt * v.buy, back = v.amt * v.sell, pl = back - cost;
        return row("You paid", "Rs " + f(cost, 0)) + row("You get back", "Rs " + f(back, 0)) +
          row(pl >= 0 ? "Profit" : "Loss", "Rs " + f(pl, 0), pl >= 0 ? "up" : "dn") +
          row("Change in the dollar", pct((v.sell / v.buy - 1) * 100, 2)) +
          note("This is forex in its simplest form: you profit only if the currency you hold rises against the one you paid with. Online trading works the same way, but in currency pairs and lots.");
      }
    },
    sessions: { live: true, fields: [], calc: function () {
      var S = [["Sydney", "Australia/Sydney"], ["Tokyo", "Asia/Tokyo"], ["London", "Europe/London"], ["New York", "America/New_York"]];
      var now = new Date(), out = "", openC = 0;
      var pk = now.toLocaleTimeString("en-GB", { timeZone: "Asia/Karachi", hour: "2-digit", minute: "2-digit" });
      var pkDay = now.toLocaleDateString("en-GB", { timeZone: "Asia/Karachi", weekday: "long" });
      S.forEach(function (s) {
        var p = new Intl.DateTimeFormat("en-GB", { timeZone: s[1], hour: "numeric", hour12: false, weekday: "short", minute: "numeric" }).formatToParts(now);
        var h = 0, m = 0, wd = "";
        p.forEach(function (x) { if (x.type === "hour") h = +x.value % 24; if (x.type === "minute") m = +x.value; if (x.type === "weekday") wd = x.value; });
        var open = h >= 8 && h < 17 && wd !== "Sat" && wd !== "Sun";
        if (open) openC++;
        /* opening time of 08:00 local in PKT */
        var off = (h * 60 + m) - (+pk.slice(0, 2) * 60 + +pk.slice(3));
        var o = ((8 * 60 - off) % 1440 + 1440) % 1440, c = (o + 540) % 1440;
        var hm = function (x) { return ("0" + Math.floor(x / 60)).slice(-2) + ":" + ("0" + x % 60).slice(-2); };
        out += row(s[0] + ' <small>(' + hm(o) + "–" + hm(c) + " PKT)</small>", open ? "Open" : "Closed", open ? "up" : "dn");
      });
      var wk = /Saturday|Sunday/.test(pkDay);
      return row("Time in Pakistan now", pkDay + " " + pk) + out +
        note(wk ? "Forex is closed at the weekend. It reopens on Monday morning Pakistan time when Sydney opens." :
          openC >= 2 ? "Two sessions overlap right now: this is usually the busiest, lowest-spread time of the day." :
          "Session hours are approximate (08:00–17:00 local time in each city). Times adjust automatically for daylight saving.");
    } },
    pairreader: {
      fields: [
        { id: "pair", label: "Pair", type: "sel", opts: ["EURUSD", "GBPUSD", "AUDUSD", "NZDUSD", "USDJPY", "USDCHF", "USDCAD", "EURGBP", "EURJPY", "GBPJPY", "USDPKR", "USDTRY", "XAUUSD"], val: "EURUSD" },
        { id: "rate", label: "Price on screen", val: 1.1011 }
      ],
      calc: function (v) {
        var p = v.pair, b = p.slice(0, 3), q = p.slice(3);
        var major = ["EURUSD", "GBPUSD", "AUDUSD", "NZDUSD", "USDJPY", "USDCHF", "USDCAD"].indexOf(p) >= 0;
        var cls = p === "XAUUSD" ? "Metal (gold against the dollar)" : major ? "Major" : (b === "USD" || q === "USD") ? "Exotic" : "Minor (cross)";
        var usdSide = b === "USD" ? "up" : q === "USD" ? "down" : "not directly (no USD in this pair)";
        return row("Read it as", "1 " + b + " = " + v.rate + " " + q) +
          row("Buy means", "buy " + b + ", sell " + q) + row("Sell means", "sell " + b + ", buy " + q) +
          row("Type", cls) + row("If the dollar gets stronger, this pair goes", usdSide) +
          note("Profit and loss on this pair are first calculated in " + q + ", then converted into your account currency.");
      }
    },
    brokercheck: CHECK([
      "Licence from a reputable regulator, checked on the regulator's own website (not just the broker's)",
      "The company name and website on the licence match the broker exactly",
      "Client money is kept in segregated accounts",
      "Negative balance protection is offered",
      "Spreads, commission and swap are published clearly",
      "I tested a small deposit and a small withdrawal before depositing more",
      "No promises of guaranteed or fixed profit",
      "Support answers clearly in writing"
    ], function (c, t) {
      var s = score(c, t);
      return row("Checks passed", c + " / " + t) + row("Score", s + "%", s >= 88 ? "up" : s < 63 ? "dn" : "") +
        note(s === 100 ? "All checks passed. Still start small: safety checks lower risk, they do not remove market risk." :
          c < 5 ? "Too many unknowns. Do not deposit until the missing points are clear." :
          "Close, but clear the unticked points before depositing more than a test amount.", s < 63 ? "warn" : "");
    }),
    binarymath: {
      fields: [
        { id: "pay", label: "Payout on a win (%)", val: 80 },
        { id: "wr", label: "Your win rate (%)", val: 50 },
        { id: "stake", label: "Stake per trade (Rs)", val: 100 },
        { id: "tr", label: "Number of trades", val: 100 }
      ],
      calc: function (v) {
        var p = v.pay / 100, w = v.wr / 100, ev = w * p * v.stake - (1 - w) * v.stake, be = 1 / (1 + p) * 100;
        return row("Break-even win rate", pct(be)) + row("Result per trade (average)", "Rs " + f(ev, 2), ev >= 0 ? "up" : "dn") +
          row("Expected result after " + f(v.tr, 0) + " trades", "Rs " + f(ev * v.tr, 0), ev >= 0 ? "up" : "dn") +
          note("A win pays only " + v.pay + "% of the stake, but a loss takes 100%. That is why you must win more than " + pct(be) + " of trades just to stand still.", ev < 0 ? "warn" : "");
      }
    },
    pipconvert: {
      fields: [
        { id: "sym", label: "Symbol", type: "sel", opts: ["EURUSD (5 digits)", "USDJPY (3 digits)", "XAUUSD gold (2 digits)"], val: "EURUSD (5 digits)" },
        { id: "a", label: "Price from", val: 1.10000 },
        { id: "b", label: "Price to", val: 1.10250 },
        { id: "lot", label: "Lot", val: 0.01 },
        { id: "sp", label: "Spread shown in MT5 (points)", val: 12 }
      ],
      calc: function (v) {
        var g = v.sym.indexOf("XAU") === 0, j = v.sym.indexOf("USDJPY") === 0;
        var pt = g ? 0.01 : j ? 0.001 : 0.00001, d = v.b - v.a, pts = Math.round(d / pt);
        var out = row("Move in points (MT5)", f(pts, 0));
        if (g) {
          var usdMove = d, money = d * 100 * v.lot;
          out += row("Move in dollars per ounce", usd(usdMove)) + row("Gold \"pips\" (0.10 = 1 pip)", f(d / 0.1, 1)) +
            row("Profit/loss on " + v.lot + " lot (buy)", usd(money), money >= 0 ? "up" : "dn") +
            row("Spread cost on " + v.lot + " lot", usd(v.sp * 0.01 * 100 * v.lot));
          return out + note("For gold, count dollars: 1 lot = 100 oz, so each $1 move is $100 on 1 lot and $1 on 0.01 lot. Check your broker's digits and contract size.");
        }
        var pip = j ? 0.01 : 0.0001, pips = d / pip;
        var pv = j ? (1000 / (v.b || 150)) : 10; /* $ per pip per 1 lot */
        out += row("Pips", f(pips, 1)) + row("Pipettes", f(pips * 10, 0)) +
          row("Profit/loss on " + v.lot + " lot (buy)", usd(pips * pv * v.lot), pips >= 0 ? "up" : "dn") +
          row("Spread in pips", f(v.sp / 10, 1)) + row("Spread cost on " + v.lot + " lot", usd(v.sp / 10 * pv * v.lot));
        return out + note("10 points = 1 pip on 5-digit and 3-digit symbols." + (j ? " USDJPY pip value is in yen, so the dollar value changes with the price." : ""));
      }
    },
    lotcalc: {
      fields: [
        { id: "bal", label: "Account balance ($)", val: 500 },
        { id: "risk", label: "Risk per trade (%)", val: 1 },
        { id: "sl", label: "Stop loss (pips; for gold: $ distance)", val: 25 },
        { id: "sym", label: "Symbol", type: "sel", opts: ["EURUSD / GBPUSD / AUDUSD (USD second)", "USDJPY", "XAUUSD gold"], val: "EURUSD / GBPUSD / AUDUSD (USD second)" },
        { id: "jpy", label: "USDJPY price (only for USDJPY)", val: 155 }
      ],
      calc: function (v) {
        var riskUsd = v.bal * v.risk / 100, g = v.sym.indexOf("XAU") === 0, j = v.sym === "USDJPY";
        var perLot = g ? 100 * v.sl : (j ? 1000 / (v.jpy || 155) : 10) * v.sl;
        var lot = perLot > 0 ? riskUsd / perLot : 0, lotR = Math.floor(lot * 100 + 1e-9) / 100;
        var real = lotR * perLot;
        var out = row("Money at risk", usd(riskUsd)) + row("Loss per 1 lot at this stop", usd(perLot)) +
          row("Exact lot", f(lot, 3)) + row("Lot to use (rounded down)", lotR > 0 ? f(lotR, 2) : "below 0.01", lotR > 0 ? "up" : "dn");
        if (lotR > 0) out += row("Real risk at that lot", usd(real) + " (" + pct(real / v.bal * 100, 2) + ")");
        return out + note(lotR > 0 ? "Round down, never up: rounding up quietly increases your risk." :
          "Even 0.01 lot risks " + usd(perLot / 100) + " here (" + pct(perLot / 100 / v.bal * 100, 1) + " of the account). Skip the trade or find a setup with a tighter, valid stop; never move the stop just to fit the lot.", lotR > 0 ? "" : "warn");
      }
    },
    rrcalc: {
      fields: [
        { id: "dir", label: "Direction", type: "sel", opts: ["Buy", "Sell"], val: "Buy" },
        { id: "sym", label: "Symbol", type: "sel", opts: ["EURUSD (pip 0.0001, $10/pip/lot)", "XAUUSD gold ($100 per $1 per lot)"], val: "EURUSD (pip 0.0001, $10/pip/lot)" },
        { id: "e", label: "Entry", val: 1.1000 },
        { id: "sl", label: "Stop loss", val: 1.0980 },
        { id: "tp", label: "Take profit", val: 1.1040 },
        { id: "lot", label: "Lot", val: 0.01 }
      ],
      calc: function (v) {
        var g = v.sym.indexOf("XAU") === 0, s = v.dir === "Buy" ? 1 : -1;
        var r = (v.e - v.sl) * s, w = (v.tp - v.e) * s;
        if (r <= 0 || w <= 0) return note("For a " + v.dir.toLowerCase() + ", the stop loss must be " + (s > 0 ? "below" : "above") + " the entry and the take profit " + (s > 0 ? "above" : "below") + " it.", "warn");
        var k = g ? 100 * v.lot : 10 / 0.0001 * v.lot, unit = g ? "$" : " pips";
        var rr = w / r, be = 100 / (1 + rr);
        return row("Risk", (g ? usd(r) : f(r / 0.0001, 1) + " pips") + " = " + usd(r * k), "dn") +
          row("Reward", (g ? usd(w) : f(w / 0.0001, 1) + " pips") + " = " + usd(w * k), "up") +
          row("Risk to reward", "1 : " + f(rr, 2)) + row("Win rate needed to break even", pct(be)) +
          note("Break-even win rate = 1 ÷ (1 + R). At 1:" + f(rr, 1) + " you can lose more trades than you win and still make money, if you keep the risk the same on every trade.");
      }
    },
    margincalc: {
      fields: [
        { id: "sym", label: "Symbol", type: "sel", opts: ["EURUSD (100,000 per lot)", "XAUUSD gold (100 oz per lot)"], val: "EURUSD (100,000 per lot)" },
        { id: "px", label: "Price", val: 1.10 },
        { id: "lot", label: "Lot", val: 0.01 },
        { id: "lev", label: "Your leverage (1:x)", val: 100 },
        { id: "slp", label: "Stop loss (pips; gold: $)", val: 20 }
      ],
      calc: function (v) {
        var g = v.sym.indexOf("XAU") === 0, val = (g ? 100 : 100000) * v.lot * v.px;
        var loss = g ? 100 * v.lot * v.slp : 10 * v.lot * v.slp, out = row("Trade value", usd(val)) + row("Margin held at 1:" + f(v.lev, 0), usd(val / (v.lev || 1)));
        out += '<table class="qx-t"><tr><th>Leverage</th><th>Margin held</th><th>Loss if stop is hit</th></tr>';
        [30, 100, 500, 1000].forEach(function (L) { out += "<tr><td>1:" + L + "</td><td>" + usd(val / L) + "</td><td>" + usd(loss) + "</td></tr>"; });
        return out + "</table>" + note("Leverage only changes how much margin the broker holds. The money you lose at the stop is the same at every leverage: it comes from the lot and the stop distance.");
      }
    },
    goldcalc: {
      fields: [
        { id: "bal", label: "Balance ($)", val: 1000 },
        { id: "lot", label: "Gold lot", val: 1 },
        { id: "px", label: "Gold price ($)", val: 3500 },
        { id: "lev", label: "Leverage (1:x)", val: 500 },
        { id: "so", label: "Broker stop out level (%)", val: 50 }
      ],
      calc: function (v) {
        var oz = 100 * v.lot, val = oz * v.px, m = val / (v.lev || 1);
        if (m >= v.bal) return row("Margin needed", usd(m), "dn") + note("The margin is more than your balance: the broker will not open this trade.", "warn");
        var mc = (v.bal - m) / oz, so = (v.bal - m * v.so / 100) / oz;
        return row("Ounces", f(oz, 0)) + row("Trade value", usd(val, 0)) + row("Margin held", usd(m)) +
          row("Each $1 gold move", usd(oz)) + row("Margin call (margin level 100%) after gold moves", usd(mc), "dn") +
          row("Stop out (" + v.so + "%) after gold moves", usd(so), "dn") +
          note(so < 15 ? "Gold moves $20–50 on a normal day. A stop out within a few dollars means this lot is far too big for the account." : "Even with room before stop out, size the lot from your stop loss and a 1–2% risk, not from what the margin allows.", so < 15 ? "warn" : "");
      }
    },
    expectancy: {
      fields: [
        { id: "wr", label: "Win rate (%)", val: 45 },
        { id: "aw", label: "Average win (R)", val: 2 },
        { id: "al", label: "Average loss (R)", val: 1 },
        { id: "n", label: "Trades in the test", val: 100 },
        { id: "r", label: "Risk per trade ($)", val: 10 }
      ],
      calc: function (v) {
        var w = v.wr / 100, e = w * v.aw - (1 - w) * v.al, pf = (1 - w) * v.al ? (w * v.aw) / ((1 - w) * v.al) : 0;
        var streak = (w > 0 && w < 1) ? Math.log(v.n) / Math.log(1 / (1 - w)) : 0;
        return row("Expectancy per trade", f(e, 2) + " R", e > 0 ? "up" : "dn") + row("Profit factor", f(pf, 2)) +
          row("Expected result over " + f(v.n, 0) + " trades", f(e * v.n, 1) + " R = " + usd(e * v.n * v.r), e > 0 ? "up" : "dn") +
          row("Losing streak to expect in " + f(v.n, 0) + " trades", "about " + f(Math.round(streak), 0) + " in a row") +
          note(v.n < 50 ? "Fewer than 50 trades is too small a sample to trust. Aim for 100 trades in the replay before going live." : "Plan your risk so that the expected losing streak cannot hurt the account badly.");
      }
    },
    confluence: CHECK([
      "Structure is clear on the higher timeframe (trend or range identified)",
      "Price is at a meaningful level: supply/demand, support/resistance or order block",
      "The indicator only confirms what price already shows (e.g. RSI divergence at the level)",
      "The stop loss sits where the idea is proven wrong, not at a random distance",
      "Risk to reward is at least 1:2",
      "Risk is 1–2% of the account, with the lot calculated from the stop"
    ], function (c, t) {
      return row("Points ticked", c + " / " + t) + row("Grade", c === t ? "A: valid setup" : c >= 4 ? "B: wait for the missing points" : "C: no trade", c === t ? "up" : c < 4 ? "dn" : "") +
        note("An indicator signal alone ticks one box at most. The other boxes come from price, levels and risk.");
    }),
    propfirmcheck: CHECK([
      "The firm lists Pakistan as an allowed country (checked on its own website)",
      "Support confirmed in writing that I can trade from Pakistan without a VPN",
      "My KYC documents, IP country and payment country all match",
      "I log in from the same devices and my own internet, never a VPN or shared VPS of others",
      "I have read the payout and prohibited-practices rules",
      "Nobody else trades or logs in to my account"
    ], function (c, t) {
      return row("Points ticked", c + " / " + t) + row("Payout risk", c === t ? "Low" : c >= 4 ? "Medium" : "High", c === t ? "up" : c < 4 ? "dn" : "") +
        note(c === t ? "Your record is clean. Keep screenshots of the support answer." : "Every unticked point is a reason a firm can refuse a payout. Fix them before you buy a challenge.", c < t ? "warn" : "");
    }),
    recovery: {
      fields: [
        { id: "dd", label: "Account down by (%)", val: 30 },
        { id: "risk", label: "Risk per trade from now (%)", val: 1 },
        { id: "rr", label: "Average reward (R)", val: 2 }
      ],
      calc: function (v) {
        var need = v.dd >= 100 ? Infinity : (1 / (1 - v.dd / 100) - 1) * 100;
        var per = v.risk / 100 * v.rr, wins = per > 0 ? Math.log(1 + need / 100) / Math.log(1 + per) : 0;
        var out = row("Gain needed to get back to the start", isFinite(need) ? pct(need) : "impossible", "dn") +
          row("Winning trades needed at " + v.risk + "% risk × " + v.rr + "R", isFinite(wins) ? "about " + Math.ceil(wins) : "—");
        out += '<table class="qx-t"><tr><th>Loss</th><th>Gain needed</th></tr>';
        [10, 20, 30, 50, 70].forEach(function (x) { out += "<tr><td>" + x + "%</td><td>" + pct((1 / (1 - x / 100) - 1) * 100, 0) + "</td></tr>"; });
        return out + "</table>" + note("The deeper the loss, the harder the climb. That is why the first step is to stop, not to trade bigger.");
      }
    },
    sweepcheck: {
      fields: [
        { id: "a", label: "Did a wick go beyond the high/low (equal highs, PDH, swing)?", type: "sel", opts: ["Yes", "No"], val: "Yes" },
        { id: "b", label: "Did the candle body close back inside the level?", type: "sel", opts: ["Yes", "No, it closed beyond"], val: "Yes" },
        { id: "c", label: "After that, did price break structure the other way (CHoCH)?", type: "sel", opts: ["Yes", "Not yet"], val: "Not yet" }
      ],
      calc: function (v) {
        var t, cls = "";
        if (v.a !== "Yes") t = "No sweep yet. The liquidity is still resting above/below the level.";
        else if (v.b !== "Yes") { t = "That is a break, not a sweep: the body closed beyond the level. Treat it as continuation until proven otherwise."; cls = "warn"; }
        else if (v.c !== "Yes") t = "A sweep happened, but there is no confirmation yet. Wait for a CHoCH before acting.";
        else t = "Sweep + CHoCH: the reversal idea is valid. The sweep wick is now new liquidity, so place the stop a buffer beyond it, not on it.";
        return note(t, cls);
      }
    },
    trailcalc: {
      fields: [
        { id: "start", label: "Starting balance ($)", val: 10000 },
        { id: "lim", label: "Trailing drawdown limit ($)", val: 300 },
        { id: "hi", label: "Highest balance reached ($)", val: 10500 },
        { id: "pay", label: "Payout you want ($)", val: 500 },
        { id: "rule", label: "Firm's rule after payout", type: "sel", opts: ["No adjustment", "Reset after payout", "Lock at starting balance"], val: "No adjustment" }
      ],
      calc: function (v) {
        var floor = v.hi - v.lim, nb = v.hi - v.pay;
        if (v.rule === "Lock at starting balance") floor = Math.min(floor, v.start);
        if (v.rule === "Reset after payout") floor = nb - v.lim;
        var buf = nb - floor;
        return row("Balance after payout", usd(nb, 0)) + row("Drawdown floor", usd(floor, 0)) +
          row("Room before breach", usd(buf, 0), buf > 0 ? "up" : "dn") +
          row("Largest payout that stays above the floor", usd(Math.max(0, v.rule === "Reset after payout" ? v.hi - v.start : v.hi - floor), 0)) +
          note(buf <= 0 ? "Under this rule the payout itself would breach the account. Ask support in writing before requesting it." : "Confirm the exact rule in the firm's FAQ and keep a screenshot of support's answer.", buf <= 0 ? "warn" : "");
      }
    },
    givebackrule: {
      fields: [
        { id: "bal", label: "Account balance ($)", val: 1000 },
        { id: "risk", label: "Risk per trade (%)", val: 1 },
        { id: "maxt", label: "Maximum trades per day", val: 3 },
        { id: "peak", label: "Today's best profit so far ($)", val: 30 },
        { id: "keep", label: "Keep at least this much of it (%)", val: 50 }
      ],
      calc: function (v) {
        var r = v.bal * v.risk / 100, stopAt = v.peak * v.keep / 100;
        return row("Risk per trade", usd(r)) + row("Daily loss limit (2 losses)", usd(2 * r), "dn") +
          row("Worst case if all " + v.maxt + " trades lose", usd(v.maxt * r), "dn") +
          row("Stop trading today if profit falls to", usd(stopAt), "up") +
          note("Write these three numbers on paper before the session. When one is hit, close MT5 for the day, even if the next setup looks perfect.");
      }
    },
    trc20check: {
      fields: [{ id: "addr", label: "Paste the address you will use", type: "text", val: "" }],
      calc: function (v) {
        var a = String(v.addr || "").trim();
        if (!a) return note("Paste the USDT deposit address from Binance (network TRC20) to check its format. This check runs only in your browser; nothing is sent anywhere.");
        var b58 = /^[1-9A-HJ-NP-Za-km-z]+$/.test(a);
        if (/^0x[0-9a-fA-F]{40}$/.test(a)) return note("This looks like an ERC20/BEP20 address (starts with 0x), not TRC20. Sending TRC20 USDT here can lose the money.", "warn");
        if (a[0] === "T" && a.length === 34 && b58) return row("Format", "Looks like a valid TRC20 address", "up") + note("Format only: also check the first and last 4 characters against Binance, and that the network on both sides is TRC20.");
        return note("This does not look like a TRC20 address (it should start with T and have 34 characters). Copy it again from Binance → Deposit → USDT → TRC20.", "warn");
      }
    },
    complaint: {
      fields: [
        { id: "name", label: "Account holder name", type: "text", val: "" },
        { id: "bank", label: "Bank / wallet", type: "text", val: "" },
        { id: "amt", label: "Amount (Rs)", type: "text", val: "" },
        { id: "date", label: "Date of transfer", type: "date", val: "" },
        { id: "ref", label: "Transaction / reference ID", type: "text", val: "" },
        { id: "acc", label: "Broker trading account number", type: "text", val: "" }
      ],
      calc: function (v) {
        var g = function (x, d) { return esc(x || d); };
        var t1 = "Subject: Deposit shown as Rejected but amount debited from my bank\n\nDear Support,\nOn " + g(v.date, "[date]") + " I sent Rs " + g(v.amt, "[amount]") + " from " + g(v.bank, "[bank]") + " to my trading account " + g(v.acc, "[account no.]") + ". My bank shows the transfer as successful (reference " + g(v.ref, "[reference ID]") + "), but the deposit shows as Rejected and the funds are not in my account. The bank statement and a screenshot are attached. Please credit the deposit or confirm the return of funds to my bank, with the date.\nAccount holder: " + g(v.name, "[name]");
        var t2 = "Complaint: amount debited but not credited to the beneficiary.\nDate: " + g(v.date, "[date]") + " · Amount: Rs " + g(v.amt, "[amount]") + " · Reference: " + g(v.ref, "[reference ID]") + ".\nThe beneficiary rejected the payment. Please start a reversal inquiry and give me a complaint number.";
        return '<p class="qx-lbl">1) Broker ticket (from your personal area)</p><textarea class="qx-ta" readonly rows="9">' + t1 + '</textarea>' +
          '<p class="qx-lbl">2) Bank helpline / complaint form</p><textarea class="qx-ta" readonly rows="4">' + t2 + "</textarea>" +
          note("The text is made only in your browser. Never add your password, OTP or card PIN to any message.");
      }
    },
    p2pcalc: {
      fields: [
        { id: "pkr", label: "Rupees you pay (Rs)", val: 30000 },
        { id: "rate", label: "P2P price (Rs per USDT)", val: 288 },
        { id: "fee", label: "Network fee when sending (USDT)", val: 1 },
        { id: "mkt", label: "Open market dollar rate (Rs)", val: 283 }
      ],
      calc: function (v) {
        var u = v.rate ? v.pkr / v.rate : 0, arr = Math.max(0, u - v.fee), eff = arr ? v.pkr / arr : 0, extra = (eff - v.mkt) * arr;
        return row("USDT bought", f(u, 2)) + row("USDT that reaches the broker", f(arr, 2)) +
          row("Your real rate", "Rs " + f(eff, 2) + " per $") + row("Extra cost vs open market", "Rs " + f(extra, 0), extra > 0 ? "dn" : "up") +
          note("Use your own numbers: P2P prices and network fees change. Pick merchants with many completed orders and pay only through the payment method shown in the order.");
      }
    },
    herdcheck: CHECK([
      "I marked trend, levels and entry myself before reading any group or video",
      "I can write the trade plan: entry, stop loss, take profit and risk in money",
      "I tested this setup myself (at least 30–50 trades in a back-test)",
      "My lot follows my risk rule, not how sure others sound",
      "I would take this trade even if nobody else was talking about it",
      "Someone experienced has reviewed my last mistakes"
    ], function (c, t) {
      return row("Points ticked", c + " / " + t) + row("Verdict", c === t ? "Your own trade" : c >= 4 ? "Half yours, half the crowd's" : "Following the herd", c === t ? "up" : c < 4 ? "dn" : "") +
        note(c < t ? "Every unticked point is borrowed confidence. Fix it before risking real money." : "Good. Now journal the result, win or lose.");
    }),
    groupcheck: CHECK([
      "It promises a fixed daily or monthly profit",
      "It asks for your MT5 login/password or offers to manage your account",
      "It asks you to send money to a personal account or wallet to invest for you",
      "It shows only winning screenshots, never losses",
      "It pushes you to trade more or to deposit more",
      "It sells a 'no loss' indicator, robot or strategy"
    ], function (c) {
      return row("Red flags found", String(c)) + row("Verdict", c === 0 ? "No red flags in this list" : c === 1 ? "Be careful" : "Stay away", c === 0 ? "up" : "dn") +
        note(c ? "One red flag is enough to stop and ask questions. Never share logins, OTPs or passwords with any group." : "No red flags here does not prove a group is good: judge it by whether it teaches you to think for yourself.", c ? "warn" : "");
    }),
    overtrade: {
      fields: [
        { id: "plan", label: "Setups that met my rules this week", val: 4 },
        { id: "taken", label: "Trades I actually took", val: 11 },
        { id: "out", label: "Trades outside my session", val: 3 }
      ],
      calc: function (v) {
        var extra = Math.max(0, v.taken - v.plan), disc = v.taken ? Math.min(100, v.plan / v.taken * 100) : 100;
        return row("Trades outside the plan", f(extra, 0), extra ? "dn" : "up") + row("Discipline score", pct(disc, 0), disc >= 90 ? "up" : disc < 60 ? "dn" : "") +
          row("Trades outside my session", f(v.out, 0), v.out ? "dn" : "up") +
          note(extra ? "Your back-test never included those " + f(extra, 0) + " extra trades, so live results cannot match it. Set a daily limit and close the platform when the plan is done." : "Live trading now matches what you tested. Keep journaling every trade.", extra ? "warn" : "");
      }
    }
  };

  function build(el) {
    var def = T[el.getAttribute("data-tool")];
    if (!def) return;
    var form = document.createElement("div"); form.className = "qx-f";
    def.fields.forEach(function (fd) {
      var w = document.createElement("label"); w.className = "qx-i" + (fd.type === "check" ? " qx-c" : "");
      var inp;
      if (fd.type === "sel") { inp = document.createElement("select"); fd.opts.forEach(function (o) { var op = document.createElement("option"); op.textContent = o; inp.appendChild(op); }); inp.value = fd.val; }
      else if (fd.type === "check") { inp = document.createElement("input"); inp.type = "checkbox"; }
      else { inp = document.createElement("input"); inp.type = fd.type === "text" ? "text" : fd.type === "date" ? "date" : "number"; if (inp.type === "number") inp.step = "any"; inp.value = fd.val; if (fd.type === "text") inp.spellcheck = false; }
      inp.id = el.getAttribute("data-tool") + "-" + fd.id;
      var sp = document.createElement("span"); sp.textContent = fd.label;
      if (fd.type === "check") { w.appendChild(inp); w.appendChild(sp); } else { w.appendChild(sp); w.appendChild(inp); }
      form.appendChild(w);
    });
    var out = document.createElement("div"); out.className = "qx-o"; out.setAttribute("aria-live", "polite");
    el.appendChild(form); el.appendChild(out);
    function run() {
      var v = {};
      def.fields.forEach(function (fd) {
        var i = document.getElementById(el.getAttribute("data-tool") + "-" + fd.id);
        v[fd.id] = fd.type === "check" ? i.checked : (fd.type === "sel" || fd.type === "text" || fd.type === "date") ? i.value : n(i.value);
      });
      try { out.innerHTML = def.calc(v); } catch (e) { out.innerHTML = ""; }
    }
    form.addEventListener("input", run); form.addEventListener("change", run); run();
    if (def.live) setInterval(run, 30000);
  }
  function init() { [].forEach.call(document.querySelectorAll(".qx-tool[data-tool]"), build); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
