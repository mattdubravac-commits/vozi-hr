// Briše oglase koji su istekli prije više od 180 dana, zajedno s njihovim fotografijama.
// Pokreće se jednom dnevno (pg_cron). Poziv izvana ništa ne mijenja osim što čišćenje pokrene ranije.
import { createClient } from "jsr:@supabase/supabase-js@2";

const DAYS = 180, BATCH = 200;

Deno.serve(async () => {
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const cut = new Date(Date.now() - DAYS * 864e5).toISOString();
  const { data: ads, error } = await sb.from("ads").select("id, photos, thumb").lt("expires_at", cut).limit(BATCH);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  if (!ads?.length) return Response.json({ deleted: 0, photos: 0 });

  const mark = "/storage/v1/object/public/ad-photos/";
  const paths = ads.flatMap(a => [...(a.photos || []), a.thumb].filter(Boolean))
    .map((u: string) => u.includes(mark) ? decodeURIComponent(u.split(mark)[1].split("?")[0]) : null)
    .filter(Boolean) as string[];
  let removed = 0;
  for (let i = 0; i < paths.length; i += 100) {
    const { data, error: e } = await sb.storage.from("ad-photos").remove(paths.slice(i, i + 100));
    if (e) return Response.json({ error: "storage: " + e.message }, { status: 500 }); // oglase ne brišemo dok slike nisu obrisane
    removed += data?.length || 0;
  }
  const { error: e2 } = await sb.from("ads").delete().in("id", ads.map(a => a.id));
  if (e2) return Response.json({ error: e2.message }, { status: 500 });
  return Response.json({ deleted: ads.length, photos: removed });
});
