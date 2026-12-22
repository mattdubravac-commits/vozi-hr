-- Email obavijesti o novim porukama. Već primijenjeno na bazu (migracija email_notifications). Zapis.
-- Zamjenjuje skočne (push) obavijesti. Tablica push_config služi samo za tajni ključ (hook_secret)
-- kojim baza poziva funkciju "mail".
drop trigger if exists push_on_message on public.messages;
drop function if exists public.push_on_message();
drop function if exists public.save_push_sub(text, text, text);
drop function if exists public.remove_push_sub(text);
drop table if exists public.push_subs;

alter table public.conversations add column if not exists buyer_mailed timestamptz, add column if not exists seller_mailed timestamptz;

-- Poruka nepročitana barem 2 minute -> jedan email, sljedeći tek kad primatelj otvori razgovor
create or replace function public.mail_queue()
returns table (conv uuid, recipient uuid, from_name text, ad_title text, last_text text)
language sql security definer set search_path = '' as $$
  with due as (
    select c.id, case when c.last_sender = c.buyer then c.seller else c.buyer end as rcpt,
           (c.last_sender = c.buyer) as to_seller
    from public.conversations c
    where c.last_sender is not null
      and c.last_at < now() - interval '2 minutes' and c.last_at > now() - interval '1 day'
      and case when c.last_sender = c.buyer
            then c.seller_read < c.last_at and (c.seller_mailed is null or c.seller_mailed < c.seller_read)
            else c.buyer_read < c.last_at and (c.buyer_mailed is null or c.buyer_mailed < c.buyer_read) end
    for update skip locked
  )
  update public.conversations c set
    seller_mailed = case when d.to_seller then now() else c.seller_mailed end,
    buyer_mailed = case when d.to_seller then c.buyer_mailed else now() end
  from due d where c.id = d.id
  returning c.id, d.rcpt, case when d.to_seller then c.buyer_name else c.seller_name end, c.ad_title, c.last_text;
$$;
revoke all on function public.mail_queue() from public, anon, authenticated;
grant execute on function public.mail_queue() to service_role;

create extension if not exists pg_cron;
select cron.schedule('vozi-mail', '* * * * *', $$
  select net.http_post(
    url := 'https://hgbluiwxtnobawjyjody.supabase.co/functions/v1/mail',
    body := '{}'::jsonb,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-push-secret', (select hook_secret from public.push_config where id = 1)),
    timeout_milliseconds := 20000);
$$);
