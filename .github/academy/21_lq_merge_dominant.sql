-- 11 Dec 2026 (run in Supabase SQL editor): Dominant Breakout + Dominant Plus Scalping taught on one day -> one quiz.
update lq_lectures set pool=array['S05','S06'], title_en='Dominant Breakout + Dominant Plus Scalping Strategy', title_ur='ڈومیننٹ بریک آؤٹ اور ڈومیننٹ پلس سکیلپنگ سٹریٹیجی' where code='S05';
update lq_lectures set stage='live' where code='S06';   -- hidden; its questions stay in S05's pool
with r as (select code, row_number() over (order by ord) rn from lq_lectures where stage='strategy') update lq_lectures l set ord=r.rn from r where l.code=r.code;
-- 11 Dec 2026: Gold Scalping GSS-1 + GSS-2 taught on one day -> one quiz.
update lq_lectures set pool=array['S07','S08'], title_en='Gold Scalping Strategies GSS-1 + GSS-2 (M5)', title_ur='گولڈ سکیلپنگ سٹریٹیجی GSS-1 اور GSS-2 (M5)' where code='S07';
update lq_lectures set stage='live' where code='S08';
with r as (select code, row_number() over (order by ord) rn from lq_lectures where stage='strategy') update lq_lectures l set ord=r.rn from r where l.code=r.code;
-- 11 Dec 2026: Lot Size, Best Time and QFT PA Scalping are not in the course; FVG lecture (not on YouTube, no quiz) after GSS.
update lq_lectures set stage='live' where code in ('S09','S10','S11');
insert into lq_lectures(code,stage,ord,video,title_en,title_ur,dur,nq) values ('SFVG','strategy',(select ord from lq_lectures where code='S07')+1,'','Fair Value Gap (FVG) Strategy','فیئر ویلیو گیپ (FVG) سٹریٹیجی',0,0)
  on conflict (code) do update set stage=excluded.stage, ord=excluded.ord, nq=0, title_en=excluded.title_en, title_ur=excluded.title_ur;
update lq_lectures set ord=ord+1 where stage='strategy' and code not in ('SFVG','S07') and ord>=(select ord from lq_lectures where code='SFVG');
with r as (select code, row_number() over (order by ord, code) rn from lq_lectures where stage='strategy') update lq_lectures l set ord=r.rn from r where l.code=r.code;
-- nq = 0 means "lecture only, no quiz": portal shows "No quiz", Quick fill skips it, it never counts as missed.
