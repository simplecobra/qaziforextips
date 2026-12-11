-- 11 Dec 2026 (run in Supabase SQL editor): Dominant Breakout + Dominant Plus Scalping taught on one day -> one quiz.
update lq_lectures set pool=array['S05','S06'], title_en='Dominant Breakout + Dominant Plus Scalping Strategy', title_ur='ڈومیننٹ بریک آؤٹ اور ڈومیننٹ پلس سکیلپنگ سٹریٹیجی' where code='S05';
update lq_lectures set stage='live' where code='S06';   -- hidden; its questions stay in S05's pool
with r as (select code, row_number() over (order by ord) rn from lq_lectures where stage='strategy') update lq_lectures l set ord=r.rn from r where l.code=r.code;
