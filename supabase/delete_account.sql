-- Omogućuje korisniku da sam obriše svoj račun (Profil → Obriši račun).
-- Briše favorite, oglase i sam račun prijavljenog korisnika. Fotografije briše aplikacija prije poziva.
-- Pokreni jednom u Supabase SQL editoru (sigurno je pokrenuti i više puta).
create or replace function public.delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Nisi prijavljen.'; end if;
  delete from public.favorites where user_id = uid or ad_id in (select id from public.ads where owner = uid);
  delete from public.ads where owner = uid;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
