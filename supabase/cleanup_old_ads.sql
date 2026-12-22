-- Automatsko brisanje starih oglasa (već primijenjeno na projektu)
-- Edge funkcija cleanup-old-ads (supabase/functions/cleanup-old-ads) briše oglase istekle prije više od 180 dana
-- i njihove fotografije iz spremišta ad-photos. Favoriti, statistika i prijave brišu se s oglasom; razgovori ostaju.
grant select, delete on public.ads to service_role;
select cron.schedule('cleanup-old-ads', '17 2 * * *', $$select net.http_post(url := 'https://hgbluiwxtnobawjyjody.supabase.co/functions/v1/cleanup-old-ads', headers := '{"Content-Type":"application/json"}'::jsonb, body := '{}'::jsonb, timeout_milliseconds := 60000)$$);
