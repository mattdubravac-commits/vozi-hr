-- Poruke, broj pregleda i skrivanje emaila prodavača.
-- Već je primijenjeno na bazu (Supabase migracije: messages_views_hide_email, conversations_safe_fields,
-- revoke_trigger_functions, grant_messages). Ova datoteka služi kao zapis.

update public.ads set owner_email = null where owner_email is not null;

alter table public.ads add column if not exists views integer not null default 0;
create or replace function public.add_view(ad uuid) returns void language sql security definer set search_path = '' as $$
  update public.ads set views = views + 1 where id = ad and owner is distinct from auth.uid();
$$;
revoke all on function public.add_view(uuid) from public;
grant execute on function public.add_view(uuid) to anon, authenticated;

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  ad_id uuid references public.ads(id) on delete set null,
  ad_title text, ad_photo text, ad_price numeric,
  buyer uuid not null default auth.uid() references auth.users(id) on delete cascade,
  seller uuid not null references auth.users(id) on delete cascade,
  buyer_name text, seller_name text,
  last_text text, last_sender uuid, last_at timestamptz not null default now(),
  buyer_read timestamptz not null default now(), seller_read timestamptz not null default '1970-01-01',
  created_at timestamptz not null default now(),
  unique (ad_id, buyer), check (buyer <> seller)
);
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conv uuid not null references public.conversations(id) on delete cascade,
  sender uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists messages_conv_idx on public.messages(conv, created_at);
create index if not exists conv_buyer_idx on public.conversations(buyer);
create index if not exists conv_seller_idx on public.conversations(seller);
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
grant select, insert on public.conversations to authenticated;
grant select, insert on public.messages to authenticated;

create policy "conv read" on public.conversations for select to authenticated using (auth.uid() in (buyer, seller));
create policy "conv start" on public.conversations for insert to authenticated
  with check (buyer = auth.uid() and seller = (select owner from public.ads where id = ad_id));
create policy "msg read" on public.messages for select to authenticated
  using (exists (select 1 from public.conversations c where c.id = conv and auth.uid() in (c.buyer, c.seller)));
create policy "msg send" on public.messages for insert to authenticated
  with check (sender = auth.uid() and exists (select 1 from public.conversations c where c.id = conv and auth.uid() in (c.buyer, c.seller)));

-- Podatke razgovora puni baza (ne može se podmetnuti tuđe ime ili oglas)
create or replace function public.on_conversation() returns trigger language plpgsql security definer set search_path = '' as $$
declare a record;
begin
  select owner, make, model, price, photos[1] as photo, owner_name into a from public.ads where id = new.ad_id;
  new.seller := a.owner; new.buyer := auth.uid();
  new.ad_title := trim(a.make || ' ' || a.model); new.ad_photo := a.photo; new.ad_price := a.price; new.seller_name := a.owner_name;
  new.buyer_name := (select coalesce(raw_user_meta_data->>'name', raw_user_meta_data->>'full_name', split_part(email, '@', 1)) from auth.users where id = auth.uid());
  new.last_at := now(); new.buyer_read := now(); new.seller_read := '1970-01-01';
  return new;
end; $$;
create trigger on_conversation before insert on public.conversations for each row execute function public.on_conversation();

-- Nova poruka osvježi razgovor
create or replace function public.on_message() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.conversations set last_text = left(new.body, 200), last_sender = new.sender, last_at = new.created_at,
    buyer_read = case when new.sender = buyer then new.created_at else buyer_read end,
    seller_read = case when new.sender = seller then new.created_at else seller_read end
  where id = new.conv;
  return new;
end; $$;
create trigger on_message after insert on public.messages for each row execute function public.on_message();
revoke all on function public.on_conversation() from public, anon, authenticated;
revoke all on function public.on_message() from public, anon, authenticated;

-- Oznaka "pročitano"
create or replace function public.mark_read(c uuid) returns void language sql security definer set search_path = '' as $$
  update public.conversations set
    buyer_read = case when buyer = auth.uid() then now() else buyer_read end,
    seller_read = case when seller = auth.uid() then now() else seller_read end
  where id = c and auth.uid() in (buyer, seller);
$$;
revoke all on function public.mark_read(uuid) from public, anon;
grant execute on function public.mark_read(uuid) to authenticated;

-- Brisanje računa briše i razgovore
create or replace function public.delete_account() returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Nisi prijavljen.'; end if;
  delete from public.conversations where buyer = uid or seller = uid;
  delete from public.favorites where user_id = uid or ad_id in (select id from public.ads where owner = uid);
  delete from public.ads where owner = uid;
  delete from auth.users where id = uid;
end; $$;
