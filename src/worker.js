import { WONING, momenten, wandtijd, dagTekst, uurTekst } from "../public/woning.js";

const json = (data, status = 200) => Response.json(data, { status, headers: { "cache-control": "no-store" } });
const fout = (tekst, status) => json({ fout: tekst }, status);

let klaar;
const tabel = (db) => (klaar ??= db.prepare(
  "CREATE TABLE IF NOT EXISTS boekingen (moment TEXT PRIMARY KEY, soort TEXT NOT NULL, naam TEXT, email TEXT, telefoon TEXT, personen INTEGER, gemaakt TEXT NOT NULL)"
).run().catch((e) => { klaar = undefined; throw e; }));

async function magBeheren(req, env) {
  if (!env.BEHEER_WACHTWOORD) return false;
  const hash = (s) => crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  const [a, b] = await Promise.all([hash(req.headers.get("authorization") || ""), hash("Bearer " + env.BEHEER_WACHTWOORD)]);
  return crypto.subtle.timingSafeEqual(a, b);
}

async function verwittig(env, b) {
  if (!env.RESEND_KEY || !env.MAIL_NAAR) return;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: "Bearer " + env.RESEND_KEY, "content-type": "application/json" },
    body: JSON.stringify({
      from: env.MAIL_VAN || "Bezichtigingen <onboarding@resend.dev>",
      to: env.MAIL_NAAR,
      reply_to: b.email,
      subject: `Bezichtiging ${dagTekst(b.moment)} om ${uurTekst(b.moment)}`,
      text: `${b.naam}\n${b.telefoon}\n${b.email}\n${b.personen} ${b.personen === 1 ? "persoon" : "personen"}`,
    }),
  });
  if (!r.ok) console.error("Mail niet verstuurd", r.status, await r.text());
}

async function boek(req, env, ctx) {
  const v = await req.json().catch(() => null);
  if (!v || typeof v !== "object") return fout("Ongeldige aanvraag.", 400);
  if (v.website) return json({ ok: true }); // valstrik voor bots
  const t = (x, n) => String(x ?? "").trim().slice(0, n);
  const b = { moment: t(v.moment, 16), naam: t(v.naam, 100), email: t(v.email, 200).toLowerCase(), telefoon: t(v.telefoon, 40), personen: Math.trunc(Number(v.personen)) };
  if (!b.naam) return fout("Vul uw naam in.", 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)) return fout("Controleer uw e-mailadres.", 400);
  if (b.telefoon.replace(/\D/g, "").length < 8) return fout("Controleer uw telefoonnummer.", 400);
  if (!(b.personen >= 1 && b.personen <= 4)) return fout("Kies één tot vier personen.", 400);
  if (!momenten().includes(b.moment)) return fout("Dit moment is niet beschikbaar. Kies een ander.", 409);

  const al = await env.DB.prepare("SELECT moment FROM boekingen WHERE email = ? AND moment > ?").bind(b.email, wandtijd(new Date())).first();
  if (al) return fout("Op dit e-mailadres staat al een bezichtiging gepland.", 409);

  // De primaire sleutel op moment maakt dubbele boekingen onmogelijk.
  const r = await env.DB.prepare(
    "INSERT INTO boekingen (moment, soort, naam, email, telefoon, personen, gemaakt) VALUES (?, 'boeking', ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING"
  ).bind(b.moment, b.naam, b.email, b.telefoon, b.personen, new Date().toISOString()).run();
  if (!r.meta.changes) return fout("Dit moment is net gereserveerd. Kies een ander.", 409);
  ctx.waitUntil(verwittig(env, b).catch((e) => console.error("Mail niet verstuurd", e)));
  return json({ ok: true }, 201);
}

async function beheer(req, env) {
  if (!(await magBeheren(req, env))) return fout("Verkeerd wachtwoord.", 401);
  if (req.method === "GET") {
    const { results } = await env.DB.prepare("SELECT * FROM boekingen WHERE moment >= ? ORDER BY moment").bind(wandtijd(new Date()).slice(0, 10)).all();
    return json({ boekingen: results, momenten: momenten() });
  }
  const { moment } = await req.json().catch(() => ({}));
  if (typeof moment !== "string") return fout("Ongeldig moment.", 400);
  if (req.method === "POST") {
    if (!momenten().includes(moment)) return fout("Ongeldig moment.", 400);
    const r = await env.DB.prepare("INSERT INTO boekingen (moment, soort, gemaakt) VALUES (?, 'blok', ?) ON CONFLICT DO NOTHING").bind(moment, new Date().toISOString()).run();
    return r.meta.changes ? json({ ok: true }) : fout("Dit moment is net geboekt.", 409);
  }
  if (req.method === "DELETE") {
    await env.DB.prepare("DELETE FROM boekingen WHERE moment = ?").bind(moment).run();
    return json({ ok: true });
  }
  return fout("Niet toegestaan.", 405);
}

export default {
  async fetch(req, env, ctx) {
    const { pathname } = new URL(req.url);
    if (!pathname.startsWith("/api/")) {
      const r = await env.ASSETS.fetch(req);
      if (!WONING.voorbeeld) return r;
      const uit = new Response(r.body, r); // voorbeeldgegevens horen niet in Google
      uit.headers.set("x-robots-tag", "noindex");
      return uit;
    }
    try {
      await tabel(env.DB);
      if (pathname === "/api/momenten" && req.method === "GET") {
        const { results } = await env.DB.prepare("SELECT moment FROM boekingen WHERE moment > ?").bind(wandtijd(new Date())).all();
        return json({ bezet: results.map((r) => r.moment) });
      }
      if (pathname === "/api/boek" && req.method === "POST") return await boek(req, env, ctx);
      if (pathname === "/api/beheer") return await beheer(req, env);
      return fout("Niet gevonden.", 404);
    } catch (e) {
      console.error(e);
      return fout("Er ging iets mis bij het bewaren. Probeer het opnieuw.", 500);
    }
  },
};
