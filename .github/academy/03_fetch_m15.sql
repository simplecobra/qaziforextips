-- QFT Academy v2 (6 Dec 2026): store ~14 months of PAXG/USDT M15 candles (gold-backed, tracks XAUUSD)
create table if not exists public.kl15 (t bigint primary key, o numeric, h numeric, l numeric, c numeric);
alter table public.kl15 enable row level security;
revoke all on public.kl15 from anon, authenticated;
do $$
declare url text; body jsonb; endt bigint := null; k jsonb; j int;
begin
  for j in 1..42 loop
    url := 'https://data-api.binance.vision/api/v3/klines?symbol=PAXGUSDT&interval=15m&limit=1000'
           || coalesce('&endTime=' || endt, '');
    select content::jsonb into body from extensions.http_get(url);
    exit when body is null or jsonb_array_length(body) = 0;
    insert into public.kl15
      select (v->>0)::bigint, round((v->>1)::numeric,2), round((v->>2)::numeric,2), round((v->>3)::numeric,2), round((v->>4)::numeric,2)
      from jsonb_array_elements(body) v
    on conflict (t) do nothing;
    endt := (body->0->>0)::bigint - 1;
  end loop;
end $$;
select count(*) candles, to_timestamp(min(t)/1000) first_c, to_timestamp(max(t)/1000) last_c from public.kl15;
