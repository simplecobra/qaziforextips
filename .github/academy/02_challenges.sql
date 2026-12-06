-- Load 90 daily gold (PAXG/USDT ~ XAUUSD) H1 chart challenges from Binance history.
-- Dates hidden from students; each challenge = 80 visible candles + 48 hidden future candles.
do $$
declare
  url text; body jsonb; endt bigint := null; k jsonb;
  n int; picks int[]; i int; d date := (now() at time zone 'Asia/Karachi')::date; j int;
begin
  create temp table kl(t bigint primary key, o numeric, h numeric, l numeric, c numeric) on commit drop;
  for j in 1..13 loop
    url := 'https://data-api.binance.vision/api/v3/klines?symbol=PAXGUSDT&interval=1h&limit=1000'
           || coalesce('&endTime=' || endt, '');
    select content::jsonb into body from extensions.http_get(url);
    exit when jsonb_array_length(body) = 0;
    for k in select value from jsonb_array_elements(body) loop
      insert into kl values ((k->>0)::bigint, round((k->>1)::numeric,2), round((k->>2)::numeric,2),
                             round((k->>3)::numeric,2), round((k->>4)::numeric,2)) on conflict do nothing;
    end loop;
    endt := (body->0->>0)::bigint - 1;
  end loop;

  create temp table seq on commit drop as
    select row_number() over (order by t)::int rn, t, o, h, l, c from kl;
  select count(*) into n from seq;
  if n < 2000 then raise exception 'only % candles loaded', n; end if;

  -- 90 random cutoffs, at least 72 candles apart, skipping weekend-flat stretches
  select array_agg(rn order by random()) into picks from (
    select rn from seq where rn between 80 and n - 48 and rn % 72 = 0) s;
  i := 0;
  foreach j in array picks loop
    exit when i >= 90;
    if (select max(h) - min(l) from seq where rn between j - 23 and j) < 3 then continue; end if;
    insert into public.challenges(day, candles, entry, future)
    select d + i,
      (select jsonb_agg(jsonb_build_array(o,h,l,c) order by rn) from seq where rn between j - 79 and j),
      (select c from seq where rn = j),
      (select jsonb_agg(jsonb_build_array(o,h,l,c) order by rn) from seq where rn between j + 1 and j + 48)
    on conflict (day) do nothing;
    i := i + 1;
  end loop;
  raise notice 'candles %, challenges %', n, i;
end $$;
select count(*) challenges, min(day), max(day) from public.challenges;
