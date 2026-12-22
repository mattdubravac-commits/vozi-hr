// Email obavijesti o novim porukama. Poziva ga baza svaku minutu (pg_cron, zaglavlje x-push-secret).
// Šalje preko Resenda: tajna RESEND_API_KEY, po želji MAIL_FROM (npr. "Vozi.hr <obavijesti@vozila.hr>").
// Postavljeno na Supabase kao funkcija "mail" (verify_jwt = false).
import { createClient } from "npm:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const KEY = Deno.env.get("RESEND_API_KEY");
const FROM = Deno.env.get("MAIL_FROM") || "Vozi.hr <onboarding@resend.dev>";
const SITE = "https://vozi-hr.netlify.app";
const json = (d: unknown, status = 200) => new Response(JSON.stringify(d), { status, headers: { "Content-Type": "application/json" } });
const esc = (s: string) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

const html = (from: string, ad: string, text: string, url: string) => `<!doctype html><html><body style="margin:0;background:#f2f4f8;font-family:Arial,Helvetica,sans-serif;color:#1a1a2e">
<div style="max-width:520px;margin:0 auto;padding:24px 16px">
  <div style="font-size:24px;font-weight:800;color:#2952e3;margin-bottom:16px">Vozi<span style="color:#9bbf12">.hr</span></div>
  <div style="background:#fff;border-radius:16px;padding:22px">
    <div style="font-size:17px;font-weight:700;margin-bottom:4px">Nova poruka od ${esc(from)}</div>
    ${ad ? `<div style="color:#6b7280;font-size:14px;margin-bottom:14px">Oglas: ${esc(ad)}</div>` : ""}
    <div style="background:#f2f4f8;border-radius:12px;padding:14px;font-size:15px;line-height:1.5;white-space:pre-wrap">${esc(text)}</div>
    <a href="${url}" style="display:inline-block;margin-top:18px;background:#2952e3;color:#fff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:12px">Odgovori</a>
  </div>
  <div style="color:#8a90a6;font-size:12px;line-height:1.5;margin-top:14px">Ovaj email dobivaš jer imaš nepročitanu poruku na Vozi.hr. Email obavijesti možeš isključiti u aplikaciji: Moj profil → Obavijesti.</div>
</div></body></html>`;

Deno.serve(async req => {
  try {
    const { data: cfg } = await sb.from("push_config").select("hook_secret").eq("id", 1).single();
    if (req.method !== "POST" || req.headers.get("x-push-secret") !== cfg?.hook_secret) return json({ error: "forbidden" }, 403);

    const { data: rows, error } = await sb.rpc("mail_queue");
    if (error) throw error;
    if (!rows?.length) return json({ sent: 0 });
    if (!KEY) { console.log("RESEND_API_KEY nije postavljen, preskačem", rows.length); return json({ sent: 0, skipped: rows.length }); }

    let sent = 0;
    for (const r of rows) {
      const { data: u } = await sb.auth.admin.getUserById(r.recipient);
      const user = u?.user;
      if (!user?.email || user.user_metadata?.email_notify === false) continue;
      const from = r.from_name || "korisnika";
      const text = (r.last_text || "").length > 400 ? r.last_text.slice(0, 397) + "…" : r.last_text || "";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: FROM, to: [user.email],
          subject: `Nova poruka od ${from}${r.ad_title ? " · " + r.ad_title : ""}`,
          html: html(from, r.ad_title, text, `${SITE}/razgovor/${r.conv}`),
          text: `Nova poruka od ${from}${r.ad_title ? " (" + r.ad_title + ")" : ""}:\n\n${text}\n\nOdgovori: ${SITE}/razgovor/${r.conv}\n\nEmail obavijesti možeš isključiti u Moj profil → Obavijesti.`,
        }),
      });
      if (res.ok) sent++; else console.error("resend", res.status, await res.text());
    }
    return json({ sent });
  } catch (e) {
    console.error(e);
    return json({ error: String(e) }, 500);
  }
});
