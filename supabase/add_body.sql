-- Dodaje vrstu karoserije oglasima (Limuzina, Karavan, SUV...).
-- Pokreni jednom u Supabase SQL editoru.
alter table public.ads add column if not exists body text;
