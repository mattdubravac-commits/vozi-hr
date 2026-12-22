// Obavijesti na mobitel za nove poruke (Web Push).
// GET  -> javni VAPID ključ (ključevi se stvaraju pri prvom pozivu i ostaju u bazi)
// POST -> poziva ga baza nakon nove poruke (zaglavlje x-push-secret)
// Postavljeno na Supabase kao funkcija "push" (verify_jwt = false, provjera ide preko x-push-secret).
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "apikey, authorization, content-type, x-client-info", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };
const json = (d: unknown, status = 200) => new Response(JSON.stringify(d), { status, headers: { ...cors, "Content-Type": "application/json" } });

async function config() {
  let { data } = await sb.from("push_config").select("*").eq("id", 1).single();
  if (!data.vapid_public) {
    const k = webpush.generateVAPIDKeys();
    await sb.from("push_config").update({ vapid_public: k.publicKey, vapid_private: k.privateKey }).eq("id", 1).is("vapid_public", null);
    ({ data } = await sb.from("push_config").select("*").eq("id", 1).single());
  }
  return data;
}

Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const c = await config();
    if (req.method === "GET") return json({ publicKey: c.vapid_public });
    if (req.method !== "POST" || req.headers.get("x-push-secret") !== c.hook_secret) return json({ error: "forbidden" }, 403);

    const { message_id } = await req.json();
    const { data: m } = await sb.from("messages").select("id, conv, sender, body").eq("id", message_id).single();
    if (!m) return json({ sent: 0 });
    const { data: cv } = await sb.from("conversations").select("*").eq("id", m.conv).single();
    const toBuyer = m.sender === cv.seller;
    const to = toBuyer ? cv.buyer : cv.seller;
    const from = (toBuyer ? cv.seller_name : cv.buyer_name) || "Vozi.hr";
    const { data: subs } = await sb.from("push_subs").select("*").eq("user_id", to);
    if (!subs?.length) return json({ sent: 0 });

    webpush.setVapidDetails("mailto:info@vozila.hr", c.vapid_public, c.vapid_private);
    const payload = JSON.stringify({
      title: from + (cv.ad_title ? " · " + cv.ad_title : ""),
      body: m.body.length > 140 ? m.body.slice(0, 137) + "…" : m.body,
      url: "/razgovor/" + cv.id,
      tag: "conv-" + cv.id,
    });
    let sent = 0;
    await Promise.all(subs.map(async s => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 86400, urgency: "high" });
        sent++;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) await sb.from("push_subs").delete().eq("endpoint", s.endpoint);
        else console.error("push greška", code, String(e));
      }
    }));
    return json({ sent });
  } catch (e) {
    console.error(e);
    return json({ error: String(e) }, 500);
  }
});
