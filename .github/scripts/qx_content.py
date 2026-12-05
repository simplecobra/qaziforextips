# -*- coding: utf-8 -*-
"""Content for the 5 Dec 2026 upgrade of 23 'crawled - currently not indexed' pages:
quick answer, interactive tool, self-check quiz and extra FAQs per page (used by qx-upgrade.py)."""

P = {}

P["lesson-what-is-forex-trading"] = dict(
    quick="Forex trading is buying one currency and selling another to profit from the change in their exchange rate. It is the world's largest market, about $9.6 trillion a day (BIS, April 2025). If the currency you bought rises, you gain; if it falls, you lose, so learning and practice on a demo account come first.",
    diff='This is the video lesson (1.1) with a money changer example. For the step-by-step start plan, read <a href="lesson-how-to-start-forex-trading.html">how to start forex trading</a>.',
    tool="fxexchange", th="Try it: the money changer calculator",
    tp="Change the buy and sell rate to see how a currency move becomes a profit or a loss. This is exactly the idea behind every forex trade.",
    quiz=[("Ali buys $200 at Rs 280 and sells at Rs 278. What happened?", "A loss of Rs 400: (278 − 280) × 200."),
          ("What does 'forex' stand for?", "Foreign exchange: changing one country's currency into another's."),
          ("Why do currency prices move?", "Demand and supply: when more people want a currency than sell it, it becomes expensive."),
          ("What should a beginner do before using real money?", "Learn the basics, practise on a demo account and make a written plan.")],
    faq=[("Can I start forex trading with Rs 5,000?", "You can open small accounts with very little, but the first goal is learning, not earning. Practise on a demo account first; when you go live, risk only 1-2% per trade."),
         ("Is forex trading the same as buying dollars from a money changer?", "The idea is the same, profit from a change in exchange rate, but online forex is done through a broker in currency pairs and lots, and you can profit when a price falls as well as when it rises.")])

P["lesson-how-forex-market-works"] = dict(
    quick="The forex market works as a worldwide over-the-counter (OTC) network of banks, brokers and other dealers, not a single exchange building. Prices are set every second by buyers and sellers, and the market runs 24 hours a day, five days a week, as trading moves from Sydney to Tokyo, London and New York.",
    tool="sessions", th="Live: which forex sessions are open right now (Pakistan time)",
    tp="This clock shows the four main sessions in Pakistan time, updated automatically for daylight saving. Overlaps are usually the busiest hours.",
    quiz=[("Does forex have a central exchange building?", "No. It is an OTC network: banks and dealers trade with each other electronically."),
          ("Which currency is on one side of about 89% of trades?", "The US dollar (BIS 2025)."),
          ("Who sets the price of EURUSD?", "No single person or bank: it is the price where buyers and sellers agree at that moment."),
          ("Why can the interbank and open market dollar rates in Pakistan differ?", "They are two different markets with their own demand and supply: banks among themselves, and cash at exchange companies.")],
    faq=[("What time does the forex market open in Pakistan?", "It opens on Monday early morning Pakistan time when the Sydney session starts, and closes on Saturday early morning when New York closes. The exact hour shifts by one hour with daylight saving."),
         ("Which session is best for trading from Pakistan?", "The London session (afternoon in Pakistan) and the London–New York overlap (evening) usually have the most movement and the lowest spreads.")])

P["lesson-currency-pairs-explained"] = dict(
    quick="A currency pair shows how much of the second (quote) currency one unit of the first (base) currency costs. EURUSD 1.1011 means 1 euro = 1.1011 dollars. Buying a pair means buying the base and selling the quote; selling it means the opposite.",
    tool="pairreader", th="Try it: read any currency pair",
    tp="Pick a pair and type the price from your screen. The reader turns it into plain words and shows what Buy and Sell really do.",
    quiz=[("You buy USDJPY. Which currency did you buy?", "US dollars (the base), while selling yen."),
          ("The dollar gets stronger. Which way does EURUSD usually go?", "Down, because the dollar is the quote currency on the right."),
          ("Is EURGBP a major pair?", "No. It has no US dollar, so it is a minor (cross) pair."),
          ("Why is gold written XAU?", "In ISO 4217, metals start with X; AU is the chemical symbol for gold.")],
    faq=[("What is the difference between base and quote currency?", "The base is the first currency and always counts as one unit. The quote is the second; the price tells you how many units of it buy one unit of the base."),
         ("Which currency pair is best for beginners?", "Usually EURUSD: low spread, smooth movement and plenty of learning material. No pair is safe, so the risk rules stay the same.")])

P["lesson-how-forex-brokers-work"] = dict(
    quick="A forex broker connects your MT5 order to the market. When you press Buy, the broker checks your margin, fills the order at the best available price (from its liquidity providers or its own book), and earns from the spread, commission or swap. Your safety depends on the broker's regulation and how it holds client money.",
    diff='This lesson (1.3) follows one order from click to confirmation. To choose a broker in Pakistan, read the <a href="guide-forex-brokers-in-pakistan.html">broker guide</a>.',
    tool="brokercheck", th="Try it: the 8-point broker safety check",
    tp="Tick every point you have verified yourself. This is a checklist, not a recommendation of any broker.",
    quiz=[("What is an A-Book broker?", "One that passes your order to liquidity providers instead of taking the other side itself."),
          ("Why does a new buy trade start in a small loss?", "You buy at the Ask but it would close at the Bid; the gap is the spread."),
          ("0.10 lot EURUSD at 1.1011 with 1:100 leverage holds about how much margin?", "About $110 (11,011 ÷ 100)."),
          ("How do you confirm a broker's licence?", "Search the licence number on the regulator's own website, not on the broker's site.")],
    faq=[("How do forex brokers make money?", "Mainly from the spread (difference between Bid and Ask), commission on some accounts, and swap on positions held overnight. B-Book brokers can also profit when clients lose."),
         ("What is slippage in forex?", "Slippage is when your order fills at a slightly different price from the one on your screen, because the price moved before the order reached the market. It is common at news times.")])

P["lesson-binary-options-vs-forex"] = dict(
    quick="Binary options are fixed-time bets on whether a price will be higher or lower, with a fixed payout and the whole stake lost if wrong. Forex is trading a currency pair where profit or loss depends on how far price moves and you control the stop loss. With an 80% payout you need about 55.6% winning trades just to break even.",
    tool="binarymath", th="Try it: the binary payout maths",
    tp="Change the payout and your win rate to see the average result over many trades.",
    quiz=[("With an 80% payout, what win rate breaks even?", "About 55.6%: 1 ÷ (1 + 0.8)."),
          ("Who is usually on the other side of a binary trade?", "The app itself: when you lose, it earns."),
          ("Can you set a stop loss in a binary trade?", "No. The result is fixed when the timer ends."),
          ("Name one sign that an app is binary, not forex.", "A countdown timer with Higher/Lower or Up/Down buttons and a payout %.")],
    faq=[("Is binary trading halal or legal in Pakistan?", "We do not give religious rulings. On legality, many regulators (EU, UK) banned binary options for retail clients and others have issued warnings; check the rules where you live."),
         ("Can I make money with binary options?", "Over many trades the payout structure works against you: you lose more on losing trades than you win on winning ones, so a 50% win rate still loses.")])

P["lesson-bid-ask-spread-pip-point-pipette-gold"] = dict(
    quick="The bid is the price you sell at, the ask is the price you buy at, and the spread is the gap between them, your cost to open a trade. On EURUSD a pip is 0.0001 and a pipette (MT5 point) is 0.00001, so 10 points = 1 pip. For gold (XAUUSD) count dollars: 1 point is $0.01 and a $1 move is $1 on 0.01 lot.",
    diff='This video lesson (2.1) covers bid, ask, spread and gold pips together. For pip value with more examples, see <a href="guide-what-is-a-pip.html">what is a pip</a>; for spread size by broker, <a href="guide-what-is-spread.html">what is spread</a>.',
    tool="pipconvert", th="Try it: pips, points and spread converter",
    tp="Choose a symbol, enter two prices and a lot. It converts the move into points, pips and money, and shows what the spread costs you.",
    quiz=[("MT5 shows a EURUSD spread of 15. How many pips is that?", "1.5 pips (10 points = 1 pip)."),
          ("Gold moves from 3800.00 to 3802.50. How much is that on 0.10 lot?", "$25: a $2.50 move × 10 oz."),
          ("Which price does the MT5 chart show by default?", "The bid. That is why a sell stop loss can be hit by the ask above the chart."),
          ("When does the spread usually widen?", "At big news, at the daily rollover and at the Monday open.")],
    faq=[("Is 1 pip in gold 0.01 or 0.10?", "There is no single standard: most traders call 0.10 a gold pip, MT5 calls 0.01 a point. Avoid confusion by counting gold moves in dollars."),
         ("How much does a 2 pip spread cost on 0.01 lot EURUSD?", "About $0.20: 2 pips × $0.10 per pip on 0.01 lot.")])

P["lesson-lot-size-pip-value-calculation"] = dict(
    quick="Lot size is the trade size: 1.00 lot = 100,000 units, 0.10 = 10,000 and 0.01 = 1,000. On pairs with USD second, 1 pip is worth $10 per lot, so 10 pips = $1 on 0.01 lot (the 10 pip rule). Calculate the lot from risk: lot = money at risk ÷ (stop loss in pips × $10).",
    diff='This lesson (2.2) is about calculating lot size from your risk. For a simple first explanation of lots, see <a href="lesson-lot-size.html">what is lot size</a>, or use the <a href="lot-size-calculator.html">full lot size calculator</a>.',
    newtitle="Lot Size Formula: Calculate Lot from Risk & Pip Value (Urdu)",
    tool="lotcalc", th="Try it: lot size from your risk",
    tp="Enter your balance, risk and stop loss. The tool works backwards to the lot, rounds it down safely and shows your real risk.",
    quiz=[("$500 account, 1% risk, 25 pip stop on EURUSD. Which lot?", "0.02 lot: $5 ÷ (25 × $10) = 0.02."),
          ("How much is 1 pip on 0.10 lot EURUSD?", "$1."),
          ("Why is USDJPY pip value not $10?", "Its pip value is in yen (1,000 yen per lot), so in dollars it depends on the USDJPY price."),
          ("Your exact lot is 0.017. Which lot do you use?", "0.01: always round down.")],
    faq=[("What is the 10 pip rule in forex?", "On pairs with USD as the second currency, 10 pips equal $1 on 0.01 lot, $10 on 0.10 lot and $100 on 1 lot. It lets you estimate risk in seconds."),
         ("How do I calculate lot size for gold?", "Measure the stop in dollars. 0.01 lot loses $1 per $1 move, so lot = risk ÷ (stop in $ × 100). With $10 risk and a $5 stop: 0.02 lot.")])

P["lesson-risk-to-reward-ratio-profit-loss-calculation"] = dict(
    quick="Profit or loss = pips moved × pip value. The risk to reward ratio compares the stop loss distance with the take profit distance: a 20 pip stop and a 40 pip target is 1:2. The win rate you need to break even is 1 ÷ (1 + R): 50% at 1:1, 33% at 1:2 and 25% at 1:3.",
    diff='This lesson (2.3) shows how to calculate profit and loss of any trade with worked examples. For the theory of break-even win rate, read the <a href="guide-risk-reward-ratio.html">risk reward guide</a>.',
    newtitle="Forex Profit & Loss Calculation with Risk to Reward (Urdu) | Lesson 2.3",
    tool="rrcalc", th="Try it: profit, loss and risk to reward",
    tp="Enter a trade the way you would place it in MT5. The tool shows the risk and reward in pips and dollars, the R:R and the win rate you need.",
    quiz=[("EURUSD buy at 1.1000, closed at 1.1050 with 0.10 lot. Result?", "+$50: 50 pips × $1."),
          ("Sell 0.01 lot EURUSD at 1.1000, price rises to 1.1020. Result?", "−$2: for a sell, price going up is a loss."),
          ("On a cent account the screen shows +100. How much is it in dollars?", "$1."),
          ("At 1:3 risk to reward, what win rate breaks even?", "25%.")],
    faq=[("Is 1:2 risk to reward good?", "It is a common, practical target: you break even winning one trade in three. What matters more is keeping the same risk on every trade and not moving the stop."),
         ("Why does my profit show in dollars on EURGBP?", "Profit is born in the quote currency (GBP) and MT5 converts it into your account currency automatically.")])

P["lesson-what-is-leverage-in-forex"] = dict(
    quick="Leverage lets a small balance open a bigger position: at 1:100 each $1 controls $100. It is not free money; the broker only holds part of your balance as margin. With the same lot and stop loss, a 1:100 account and a 1:500 account lose exactly the same amount; the lot size decides the risk.",
    diff='This video lesson (3.1) compares 1:100 and 1:500 on a $100 account. For margin, margin call and stop out in one page, read the <a href="guide-what-is-leverage.html">leverage and margin guide</a>.',
    newtitle="1:100 vs 1:500 Leverage on a $100 Account (Urdu) | Lesson 3.1",
    tool="margincalc", th="Try it: margin at 1:30, 1:100, 1:500 and 1:1000",
    tp="Enter a trade and your leverage. See how the margin changes with leverage while the loss at your stop stays exactly the same.",
    quiz=[("$100 account at 1:500: largest position?", "$50,000."),
          ("0.01 lot EURUSD at 1.10 with 1:100: margin?", "$11."),
          ("Two traders, 1:100 and 1:500, same 0.01 lot and 20 pip stop. Who loses more?", "Neither: both lose $2."),
          ("What is the retail leverage cap on majors in the UK and EU?", "1:30.")],
    faq=[("What leverage should a beginner use?", "Leverage matters less than lot size. Decide your risk (1-2%), calculate the lot from the stop, and use any leverage that lets the broker open that lot; 1:100 is enough for 0.01 lot on a $100 account."),
         ("Does high leverage increase my loss?", "Not by itself. The loss comes from lot size and stop distance. High leverage only allows you to open much bigger lots, which is where the danger comes from.")])

P["lesson-gold-lot-size-leverage-margin"] = dict(
    quick="In gold (XAUUSD), 0.01 lot = 1 ounce, so each $1 move is $1 on 0.01 lot, $10 on 0.10 lot and $100 on 1 lot. Margin = trade value ÷ leverage: 1 lot at $3,500 with 1:500 holds $700. With $1,000, a $6.50 drop on 1 lot reaches a 50% stop out; at 0.01 lot the same account barely notices it.",
    tool="goldcalc", th="Try it: gold margin, margin call and stop out",
    tp="Enter your balance, gold lot, price and leverage. The tool shows the margin and how far gold can move before margin call and stop out.",
    quiz=[("Gold falls $5. Loss on 0.10 lot?", "$50."),
          ("1 lot of gold at $3,500 is worth how much?", "$350,000 (100 oz × $3,500)."),
          ("Margin for that lot at 1:500?", "$700."),
          ("$1,000 account, 1% risk, $5 stop on gold: which lot?", "0.02 lot.")],
    faq=[("What lot size for gold with $100?", "Usually 0.01 lot. With a $5 stop, 0.01 lot risks $5, which is already 5% of $100, so keep stops sensible and never use bigger lots on a small account."),
         ("Why does gold hit stop out so fast?", "Because gold moves many dollars a day and each dollar is $100 on 1 lot. A big lot on a small balance leaves only a few dollars of movement before margin call.")])

P["mt5-replay-simulator-tutorial"] = dict(
    quick="To backtest manually in MT5, install QFT Replay Simulator, download M1 or tick data in its Data Center, start a New Simulation from the date you choose, then trade candle by candle with Next Bar or Play. Test at least 100 trades of one setup, then read the expectancy and drawdown in the report.",
    diff='This is the step-by-step software tutorial. For how to design and judge a backtest, read <a href="lesson-backtesting.html">how to backtest like a pro</a>.',
    tool="expectancy", th="Try it: is your backtest result good enough?",
    tp="Enter the numbers from your simulator report. The tool works out the expectancy, the profit factor and the losing streak you should be ready for.",
    quiz=[("What does Next Bar do?", "Moves the replay forward by one candle."),
          ("M1 data or tick data for scalping with tight stops?", "Tick data: it is slower to download but exact."),
          ("Win rate 40%, average win 2R, average loss 1R. Expectancy?", "+0.2R per trade."),
          ("How many trades should you test before trusting a setup?", "At least 100 of the same setup.")],
    faq=[("Does MT5 have a built-in replay mode for manual trading?", "No. The Strategy Tester runs Expert Advisors; for candle-by-candle manual practice you need a replay tool such as QFT Replay Simulator."),
         ("Can I test two pairs at once, like gold and DXY?", "Yes, from version 3.05 up to 3 extra pairs replay on the same second, useful for SMT divergence practice.")])

P["qa-do-indicators-work-forex"] = dict(
    quick="Indicators work as tools, but very few traders make steady profit from one indicator alone, because every indicator is calculated from past price and lags it. Use structure and levels for the decision and the indicator only as confirmation, then test the rules on 100 trades.",
    tool="confluence", th="Try it: grade a setup before you trust the indicator",
    tp="Tick what is true for the trade in front of you. An indicator alone can only tick one box.",
    quiz=[("Why do indicators lag?", "They are calculated from prices that already happened."),
          ("Where do moving average crossovers fail most?", "In ranges, with repeated fake crosses."),
          ("What comes first: the indicator or the level?", "The level and structure; the indicator only confirms."),
          ("Can one indicator be enough?", "Only as the core of a written, tested method with structure, levels and fixed risk.")],
    faq=[("Which indicator is best for beginners?", "There is no best indicator. Start with price structure and support/resistance; if you add one indicator, choose one that fits the market type, such as RSI divergence at levels."),
         ("Is there a no-loss indicator?", "No. Anyone selling a 'no loss' indicator is misleading you.")])

P["qa-funded-account-vpn-pakistan"] = dict(
    quick="Do not use a VPN to pass or trade a funded account from Pakistan. Prop firms check login IPs, devices and KYC before a payout, and a mismatch can cancel it. Choose a firm that officially accepts Pakistan, confirm in writing with support, and trade only from your own devices and internet.",
    tool="propfirmcheck", th="Try it: payout safety check before you buy a challenge",
    tp="Tick each point that is true for you. Every unticked point is a common reason payouts get refused.",
    quiz=[("What does a prop firm check before a payout?", "Login IPs, devices, countries, KYC match and rule compliance."),
          ("Why is a VPN risky even if trading is allowed?", "It hides your real location, which can look like a restricted-country login."),
          ("What should you get from support before buying?", "A written answer that you may trade from Pakistan."),
          ("Can a friend trade your funded account?", "No. Third-party trading is usually prohibited and can cancel the account.")],
    faq=[("Which prop firms accept traders from Pakistan?", "Lists change often. Check each firm's restricted-countries page and ask support in writing before buying; we do not recommend specific firms."),
         ("Can I use a VPS for a funded account?", "Many firms allow a VPS in your own name, but check the rules: a VPS in another country can look like a location change.")])

P["qa-recover-from-forex-losses-7-steps"] = dict(
    quick="To recover from forex losses, stop trading for a week, review your last 20 trades, fix risk at 1% per trade, pick one setup, practise it on demo or in a replay, and return with small lots. Do not try to win the loss back quickly: a 50% loss needs a 100% gain to recover.",
    tool="recovery", th="Try it: how much gain does your loss need?",
    tp="Enter how far the account is down. The tool shows the gain needed and how many winning trades that means at a safe risk.",
    quiz=[("A 50% loss needs what gain to recover?", "100%."),
          ("What is the first step after a losing streak?", "Stop live trading for a week."),
          ("What risk per trade is recommended during recovery?", "1%."),
          ("Why is revenge trading dangerous?", "Bigger lots after losses turn a bad week into a blown account.")],
    faq=[("How long does it take to recover from forex losses?", "Longer than it took to lose. Expect weeks or months of steady 1% risk trading; quick recovery attempts usually make the hole deeper."),
         ("Should I change my strategy after losses?", "First check your journal. Usually the problem is risk or discipline, not the strategy; changing strategy every week resets your learning.")])

P["qa-liquidity-sweep-wick-new-liquidity"] = dict(
    quick="Yes. After a liquidity sweep, the high or low of the sweep wick becomes new liquidity, because traders who enter after the sweep place their stops just beyond it. That is why your stop loss should sit a buffer beyond the wick, not exactly on it.",
    tool="sweepcheck", th="Try it: sweep, break or wait?",
    tp="Answer three questions about the candle on your chart. The tool tells you whether it was a sweep, a break, or that you should wait.",
    quiz=[("What is liquidity in SMC?", "A cluster of resting orders, mostly stop losses."),
          ("Wick above equal highs, body closes back below: sweep or break?", "A sweep."),
          ("Where should the stop go after a sweep entry?", "A buffer beyond the sweep wick, not on it."),
          ("What confirms the reversal after a sweep?", "A change of character (CHoCH).")],
    faq=[("What is the difference between a liquidity sweep and a breakout?", "In a sweep the wick goes beyond the level but the body closes back inside; in a breakout the body closes beyond the level."),
         ("Can price sweep the same wick twice?", "Yes. A second sweep of the new wick often comes before a stronger reversal.")])

P["qa-prop-firm-trailing-drawdown-after-payout"] = dict(
    quick="In some prop firms a payout can breach a trailing drawdown, because the withdrawal lowers your balance while the drawdown floor stays at its highest point. Most firms prevent this by resetting the floor after a payout or locking it at the starting balance. Check the firm's rule in writing before requesting a payout.",
    tool="trailcalc", th="Try it: will this payout breach the trailing drawdown?",
    tp="Enter your account numbers and the firm's rule. The tool shows the floor after the payout and how much room is left.",
    quiz=[("$10,000 account, $300 trailing limit, high of $10,500: where is the floor?", "$10,200."),
          ("Under 'no adjustment', can a $500 payout breach it?", "Yes: the balance falls to $10,000, below $10,200."),
          ("What does a trailing lock do?", "Stops the floor at the starting balance after a set profit."),
          ("What should you do before requesting a payout?", "Read the firm's FAQ and ask support in writing.")],
    faq=[("What is the difference between static and trailing drawdown?", "A static drawdown stays at a fixed level below the starting balance; a trailing drawdown moves up as your balance or equity reaches new highs."),
         ("Is trailing drawdown based on balance or equity?", "It depends on the firm: some trail closed balance, others trail equity including open profit, which is stricter.")])

P["qa-profit-then-give-it-back-forex"] = dict(
    quick="If you make profit and give it back within days, the leak is usually one of three things: small wins with big losses, bigger lots and more trades after a winning day, or taking every level instead of only trend-aligned ones. Fix the risk per trade, set a daily trade limit and stop when you give back part of the day's profit.",
    tool="givebackrule", th="Try it: your daily stop rules",
    tp="Enter your account and today's numbers. Write the three results on paper before you trade.",
    quiz=[("Win rate 60% but still losing. Likely cause?", "Average losses are bigger than average wins."),
          ("What often happens after a big winning day?", "Bigger lots and extra trades without a full setup."),
          ("How should you filter support/resistance and order block levels?", "Take only those that agree with the H4 or daily trend."),
          ("How many trades should you journal to find your leak?", "About 30.")],
    faq=[("Why do I lose my profits after a winning streak?", "Confidence after wins leads to bigger lots and weaker setups. Keeping the same percentage risk on every trade and a daily limit stops this."),
         ("Should I stop trading after a profitable day?", "A simple rule helps: stop for the day once you give back an agreed part of the day's profit, for example half.")])

P["qa-exness-withdrawal-binance-usdt-trc20"] = dict(
    quick="To withdraw from Exness to Binance in USDT (TRC20), first check that you deposited by a method that allows crypto withdrawal (brokers return money the same way it came in). Then copy the USDT deposit address from Binance with network TRC20, paste it in the broker's withdrawal page, and verify it exactly as asked. Never give anyone your login or codes.",
    tool="trc20check", th="Try it: check the TRC20 address before you send",
    tp="Paste the address you plan to use. The check runs only in your browser and catches the most common mistakes, such as an ERC20 or BEP20 address.",
    quiz=[("What does the 'same-method rule' mean?", "Money goes back first through the method you used to deposit, up to the amount deposited."),
          ("A TRC20 address starts with which letter?", "T, and it has 34 characters."),
          ("Your address starts with 0x. Is it TRC20?", "No, it is an ERC20/BEP20-style address."),
          ("Someone offers to 'fix' your stuck withdrawal for a fee. What do you do?", "Ignore and report them; it is a scam.")],
    faq=[("Why can't I withdraw to crypto from Exness?", "Usually because you deposited by another method; that amount must go back the same way first. Only profit above it, or funds from a method that no longer works, can go to another method."),
         ("How long does a TRC20 USDT withdrawal take?", "Once the broker approves it, TRC20 transfers usually arrive in minutes. Delays are usually on the approval side, not the network.")])

P["qa-deposit-rejected-money-deducted"] = dict(
    quick="If your bank shows the transfer as successful but the broker shows it as rejected, the money is usually with the payment processor and is either credited or reversed. Get an official bank statement with the reference ID, open a ticket with the broker, file a complaint with your bank, and escalate to the State Bank's Sunwai portal if the bank does not resolve it.",
    tool="complaint", th="Try it: ready-to-send complaint text",
    tp="Fill in your transaction details to get two messages: one for the broker ticket and one for your bank. Copy and send them yourself.",
    quiz=[("Is an app screenshot enough proof?", "Often not: get an official statement with the reference ID."),
          ("Where do you open the broker complaint?", "As a ticket from your personal area, then reply on the same ticket."),
          ("Where can you escalate a bank complaint in Pakistan?", "The State Bank of Pakistan's Sunwai portal."),
          ("Someone says 'I can recover your money' and asks for your OTP. What is it?", "A scam. Never share logins or OTPs.")],
    faq=[("How long does a rejected deposit take to come back?", "It depends on the bank and payment processor, often a few working days. Keep your ticket and complaint numbers and follow up on the same thread."),
         ("Why do deposits get rejected?", "Common reasons are a name mismatch (third-party payment), a limit on the payment method, or a temporary problem with the broker's payment partner.")])

P["qa-binance-p2p-usdt-deposit-pakistan"] = dict(
    quick="If Easypaisa or JazzCash disappears from your broker's deposit page, first look for another local option there. If you use crypto, buy USDT on Binance P2P with a verified account from a merchant with many completed orders, pay only by the method shown in the order, and send the USDT to the broker on the exact network it shows.",
    tool="p2pcalc", th="Try it: what does a P2P deposit really cost?",
    tp="Enter the P2P price, network fee and today's open market rate to see your real rate and the extra cost.",
    quiz=[("What do you need before using Binance P2P?", "A verified (KYC) account."),
          ("Which merchants are safer?", "Those with many completed orders and a completion rate above 98%."),
          ("Why is the P2P rate higher than the open market rate?", "It includes the merchant's margin; the network fee adds more."),
          ("How will withdrawals come back after a USDT deposit?", "Normally the same way, in USDT.")],
    faq=[("Is it safe to buy USDT on Binance P2P in Pakistan?", "It carries risks: fraud by fake merchants and changing rules. Use a verified account, release payment only within the order, and follow the law where you live."),
         ("Which network should I use to deposit USDT to my broker?", "The one the broker's deposit page shows for that address, often TRC20. Sending on the wrong network can lose the funds.")])

P["qa-herd-mentality-in-forex-trading"] = dict(
    quick="Herd mentality in forex means copying what most traders do without your own analysis, practice or rules. The crowd usually enters late and places obvious stops, which makes it easy liquidity for bigger players. Analyse first, write your plan before reading opinions, and have your mistakes reviewed.",
    tool="herdcheck", th="Try it: is this your trade or the crowd's?",
    tp="Tick what is true before you press Buy or Sell.",
    quiz=[("Why does the crowd often enter late?", "By the time a move is popular on social media, much of it has already happened."),
          ("Where do crowd stops usually sit?", "At obvious levels, which become liquidity."),
          ("What should you do before opening any group or video?", "Mark your own trend, levels and entry."),
          ("Is practice alone enough?", "No. Someone should also correct your mistakes.")],
    faq=[("What is herd mentality in trading?", "Following other traders' actions or opinions instead of your own tested plan, usually driven by fear of missing out."),
         ("Is copy trading the same as herd mentality?", "It can be, if you copy without understanding the strategy, its risk and its losing periods.")])

P["qa-free-forex-group-no-ib"] = dict(
    quick="Qazi ForeX Tips is a free forex learning group: no account management, no signals, and no broker account needed to learn or ask questions. Before trusting any forex group, check for red flags such as fixed profit promises, requests for your login, or pressure to trade more through their link.",
    tool="groupcheck", th="Try it: red-flag check for any forex group",
    tp="Tick every red flag you see in a group you are thinking of joining.",
    quiz=[("Does learning in the group need a broker account?", "No. Reading, asking and chart checks are free."),
          ("Why is pressure to trade more a red flag?", "An IB earns per lot, so more trades can mean more commission for them."),
          ("Should you ever share your MT5 password with a group?", "Never."),
          ("Where should you ask questions to help others too?", "In a post, not only in the inbox.")],
    faq=[("How do I know if a forex group is genuine?", "A genuine group teaches you to analyse and manage risk yourself, shows losses as well as wins, and never asks for your login or promises fixed profit."),
         ("What is an IB in forex?", "An introducing broker refers clients to a broker and earns a commission, usually per lot traded by those clients.")])

P["qa-backtest-good-live-overtrading"] = dict(
    quick="If your backtest is good but live trading is not, the setup is usually fine and the problem is discipline: extra trades outside the plan, untested patterns, and trading at times you never tested. Trade only the tested setup, set a daily limit, and backtest only the hours you actually trade.",
    tool="overtrade", th="Try it: how far is live trading from your plan?",
    tp="Enter last week's numbers from your journal.",
    quiz=[("A good backtest proves what?", "That the setup has an edge; following it is the missing part."),
          ("What is an untested pattern?", "A guess with real money."),
          ("Why can live results differ from the backtest?", "Extra trades and different sessions that the test never included."),
          ("How should you backtest if you only trade New York?", "Replay only New York session hours.")],
    faq=[("How do I stop overtrading?", "Write a daily maximum (for example two or three trades), trade only setups from your plan, and close the platform when the limit or the plan is done."),
         ("Why does my strategy work in backtest but not live?", "Usually because live trading adds untested trades, different hours, bigger lots or emotions. Make the test match how you actually trade.")])
