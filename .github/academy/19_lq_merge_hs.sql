-- 11 Dec 2026 (run in Supabase SQL editor): Head & Shoulders + Inverse taught on one day -> one quiz.
update lq_lectures set pool=array['A04','A05'], title_en='Head and Shoulders + Inverse Head and Shoulders', title_ur='ہیڈ اینڈ شولڈرز اور انورس ہیڈ اینڈ شولڈرز' where code='A04';
update lq_lectures set stage='live' where code='A05';   -- hidden; its questions stay in A04's pool
-- Swing Highs and Lows comes before Market Structure (Advanced)
update lq_lectures set ord = case code when 'A06' then 7 else 6 end where code in ('A06','A07');
with r as (select code, row_number() over (order by ord) rn from lq_lectures where stage='advance') update lq_lectures l set ord=r.rn from r where l.code=r.code;
