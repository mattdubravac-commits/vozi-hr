-- Isticanje "Na naslovnici" (već primijenjeno na projektu)
-- ads.showcase_until: oglas se prikazuje u "Istaknuti oglasi" na početnoj; postavlja ga samo administrator (admin_showcase)
-- on_ad_guard: korisnik ne može sam postaviti featured_until ni showcase_until
alter table public.ads add column if not exists showcase_until timestamptz;
-- public.admin_showcase(ad uuid, days int) returns timestamptz (security definer, samo za administratora)
