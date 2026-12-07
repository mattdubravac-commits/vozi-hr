-- Dodaje vrstu karoserije (Limuzina, Karavan, SUV...) i mjesec prve registracije oglasima.
-- Pokreni jednom u Supabase SQL editoru (sigurno je pokrenuti i više puta).
alter table public.ads add column if not exists body text;
alter table public.ads add column if not exists reg_month smallint;
