-- Obavijesti na mobitel (Web Push). Već primijenjeno na bazu
-- (migracije push_notifications, push_sub_functions_fix, push_service_role_grants). Zapis.
create extension if not exists pg_net with schema extensions;

create table if not exists public.push_config (
  id int primary key default 1 check (id = 1),
  vapid_public text, vapid_private text,           -- stvara ih funkcija "push" pri prvom pozivu
  hook_secret text not null default encode(extensions.gen_random_bytes(32), 'hex')
);
insert into public.push_config (id) values (1) on conflict do nothing;
alter table public.push_config enable row level security;
revoke all on public.push_config from anon, authenticated;

create table if not exists public.push_subs (
  endpoint text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  p256dh text not null, auth text not null,
  created_at timestamptz not null default now()
);
create index if not exists push_subs_user_idx on public.push_subs(user_id);
alter table public.push_subs enable row level security;
revoke all on public.push_subs from anon, authenticated;
grant select, update on public.push_config to service_role;
grant select, insert, update, delete on public.push_subs to service_role;
grant select on public.messages, public.conversations to service_role;

create function public.save_push_sub(sub_endpoint text, sub_p256dh text, sub_auth text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Nisi prijavljen.'; end if;
  insert into public.push_subs as s (endpoint, user_id, p256dh, auth) values (sub_endpoint, auth.uid(), sub_p256dh, sub_auth)
  on conflict (endpoint) do update set user_id = auth.uid(), p256dh = excluded.p256dh, auth = excluded.auth, created_at = now();
end; $$;
create function public.remove_push_sub(sub_endpoint text)
returns void language sql security definer set search_path = '' as $$
  delete from public.push_subs where endpoint = sub_endpoint and user_id = auth.uid();
$$;
revoke all on function public.save_push_sub(text, text, text) from public, anon;
revoke all on function public.remove_push_sub(text) from public, anon;
grant execute on function public.save_push_sub(text, text, text) to authenticated;
grant execute on function public.remove_push_sub(text) to authenticated;

-- Nova poruka -> funkcija "push" (asinkrono)
create or replace function public.push_on_message()
returns trigger language plpgsql security definer set search_path = '' as $$
declare s text;
begin
  select hook_secret into s from public.push_config where id = 1;
  perform net.http_post(
    url := 'https://hgbluiwxtnobawjyjody.supabase.co/functions/v1/push',
    body := jsonb_build_object('message_id', new.id),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-push-secret', s),
    timeout_milliseconds := 5000);
  return new;
exception when others then
  return new;
end; $$;
revoke all on function public.push_on_message() from public, anon, authenticated;
create trigger push_on_message after insert on public.messages for each row execute function public.push_on_message();
