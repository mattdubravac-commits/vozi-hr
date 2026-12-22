-- Skočne (push) i email obavijesti su uklonjene; poruke su samo u aplikaciji.
-- Već primijenjeno na bazu (migracije email_notifications, remove_email_notifications). Zapis.
drop trigger if exists push_on_message on public.messages;
drop function if exists public.push_on_message();
drop function if exists public.save_push_sub(text, text, text);
drop function if exists public.remove_push_sub(text);
drop table if exists public.push_subs;
select cron.unschedule(jobid) from cron.job where jobname = 'vozi-mail';
drop function if exists public.mail_queue();
alter table public.conversations drop column if exists buyer_mailed, drop column if exists seller_mailed;
drop table if exists public.push_config;
