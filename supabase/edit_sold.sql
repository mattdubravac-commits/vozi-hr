-- Omogućuje uređivanje oglasa i oznaku "prodano".
-- Pokreni jednom u Supabase SQL editoru (sigurno je pokrenuti i više puta).
alter table public.ads add column if not exists sold boolean not null default false;

drop policy if exists "Vlasnik mijenja svoje oglase" on public.ads;
create policy "Vlasnik mijenja svoje oglase" on public.ads
  for update to authenticated
  using (owner = auth.uid())
  with check (owner = auth.uid());
