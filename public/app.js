import { WONING, momenten, naarUTC, dagTekst, uurTekst } from "./woning.js";
import { salon, TEKENING } from "./tekeningen.js";

const W = WONING, $ = (i) => document.getElementById(i);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const getal = (v) => v.toLocaleString("nl-BE", { maximumFractionDigits: 1 });
const DEMO = !!document.querySelector("meta[name=demo]"); // voorbeeldversie zonder server

/* Inhoud */
document.title = $("naam").textContent = W.naam;
$("intro").textContent = W.intro;
$("voorbeeld").hidden = !W.voorbeeld;
$("uitleg").textContent = `Een bezoek duurt ${W.duur} minuten, en u bent die tijd de enige bezoeker.`;
$("hero").innerHTML = W.heroFoto ? `<img src="${esc(W.heroFoto)}" alt="De leefruimte">` : salon({ hoogte: 13, azimut: 34 });
$("platen").insertAdjacentHTML("beforeend", W.ruimtes.map((r, i) => `<figure class="${i % 3 === 2 ? "breed" : ""}"><div>${r.foto ? `<img src="${esc(r.foto)}" alt="${esc(r.titel)}" loading="lazy">` : TEKENING[r.id] || ""}</div><figcaption><h3>${esc(r.titel)}</h3><p>${esc(r.tekst)}</p></figcaption></figure>`).join(""));
$("wet").innerHTML = W.wettelijk.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd class="${v ? "" : "leeg"}">${esc(v || "Wordt aangevuld")}</dd></div>`).join("");
const c = W.contact;
$("contact").innerHTML = [esc(c.naam), c.telefoon && `<a href="tel:${esc(c.telefoon.replace(/[^\d+]/g, ""))}">${esc(c.telefoon)}</a>`, c.email && `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`].filter(Boolean).join("<br>");

/* Plattegrond */
{
  const T = W.terras, alle = T ? [...W.plan, T] : W.plan;
  const b = Math.max(...alle.map((r) => r[1] + r[3])), h = Math.max(...alle.map((r) => r[2] + r[4]));
  const kleur = (r) => r === T ? "#c6d6e0" : /slaap/i.test(r[0]) ? "#f7e6bd" : /leef/i.test(r[0]) ? "#f0c25c" : "#f1ecee";
  $("tekplan").innerHTML = `<svg viewBox="-.12 -.12 ${b + 0.24} ${h + 0.24}" role="img" aria-label="Schematische plattegrond">` + alle.map((r) => {
    const [n, x, y, w, d] = r, smal = d < 1.5;
    return `<rect x="${x}" y="${y}" width="${w}" height="${d}" fill="${kleur(r)}" stroke="#5a1828" stroke-width="${r === T ? 0.05 : 0.16}"/><text x="${x + 0.3}" y="${y + (smal ? 0.74 : 0.7)}">${esc(n)}</text>`;
  }).join("") + "</svg>";
  const m2 = (r) => r[3] * r[4], som = W.plan.reduce((s, r) => s + m2(r), 0);
  const rij = (k, v, cls = "") => `<div class="${cls}"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`;
  $("maten").innerHTML = W.plan.map((r) => rij(r[0], getal(m2(r)) + " m²")).join("") + rij("Bewoonbaar", getal(som) + " m²", "tot") + (T ? rij("Terras", getal(m2(T)) + " m²", "tot") : "") + rij("Prijs", W.prijs, "tot");
}

/* Zonnestand: hoogte boven de horizon en richting (0 = zuid, + = west) */
function zon(moment) {
  const t = naarUTC(moment), rad = Math.PI / 180, dag = (t - Date.UTC(t.getUTCFullYear(), 0, 0)) / 864e5;
  const B = 2 * Math.PI * (dag - 81) / 364, eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  const decl = 23.45 * rad * Math.sin(2 * Math.PI * (284 + dag) / 365), phi = W.breedtegraad * rad;
  const H = (t.getUTCHours() + t.getUTCMinutes() / 60 + W.lengtegraad / 15 + eot / 60 - 12) * 15 * rad;
  return {
    hoogte: Math.asin(Math.sin(phi) * Math.sin(decl) + Math.cos(phi) * Math.cos(decl) * Math.cos(H)) / rad,
    azimut: Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(decl) * Math.cos(phi)) / rad,
  };
}

/* Boeken */
const form = $("form");
let bezet = new Set(), dag = "", moment = "";
const alle = momenten(), dagen = [...new Set(alle.map((m) => m.slice(0, 10)))];
const vrij = (d) => alle.filter((m) => m.startsWith(d) && !bezet.has(m));
const kort = (d, o) => new Intl.DateTimeFormat("nl-BE", { timeZone: "UTC", ...o }).format(new Date(d + "T12:00:00Z"));

function toonLicht() {
  if (!moment) { $("raam").innerHTML = salon({ hoogte: 13, azimut: 34 }); $("zon").textContent = ""; return; }
  const z = zon(moment), g = Math.round(z.hoogte);
  $("raam").innerHTML = salon(z);
  const dan = `${dagTekst(moment)} om ${uurTekst(moment)}`;
  $("zon").textContent = dan[0].toUpperCase() + dan.slice(1) + (g > 0 ? `. De zon staat dan ${g}° hoog.` : ". De zon is dan onder, de lampen branden.");
}
function toonTijden() {
  $("tijden").innerHTML = alle.filter((m) => m.startsWith(dag)).map((m) => `<label class="keuze"><input type="radio" name="moment" value="${m}" id="t-${m.slice(11).replace(":", "")}" ${bezet.has(m) ? "disabled" : ""} ${m === moment ? "checked" : ""}><span>${m.slice(11).replace(":", ".")}</span></label>`).join("");
}
function kiesDag(d) { dag = d; moment = vrij(d)[0] || ""; toonTijden(); toonLicht(); }
function toonDagen() {
  $("dagen").innerHTML = dagen.map((d) => `<label class="keuze"><input type="radio" name="dag" value="${d}" id="d-${d}" ${vrij(d).length ? "" : "disabled"} ${d === dag ? "checked" : ""}><span>${kort(d, { weekday: "short" })}<b>${+d.slice(8)}</b>${kort(d, { month: "short" })}</span></label>`).join("");
}
async function laad() {
  if (!DEMO) {
    const r = await fetch("/api/momenten");
    if (!r.ok) throw new Error(r.status);
    bezet = new Set((await r.json()).bezet);
  }
  const eerste = dagen.find((d) => vrij(d).length);
  if (!dag) kiesDag(eerste || "");
  else if (bezet.has(moment)) moment = ""; // net weggekaapt: bezoeker kiest zelf opnieuw
  toonDagen(); toonTijden(); toonLicht();
  $("verstuur").disabled = !eerste;
  if (!eerste) meld("Alle momenten zijn volzet. Kom later terug voor nieuwe data.");
}
const meld = (t) => { $("melding").textContent = t; };

form.addEventListener("change", (e) => {
  if (e.target.name === "dag") kiesDag(e.target.value);
  if (e.target.name === "moment") { moment = e.target.value; toonLicht(); }
});

form.addEventListener("submit", async (e) => {
  e.preventDefault(); meld("");
  const mis = [["f-naam", "Vul uw naam in."], ["f-email", "Controleer uw e-mailadres."], ["f-tel", "Vul uw telefoonnummer in."]].find(([i]) => !$(i).checkValidity());
  if (mis) { meld(mis[1]); $(mis[0]).focus(); return; }
  if (!moment) { meld("Kies eerst een uur."); return; }
  const v = { ...Object.fromEntries(new FormData(form)), moment }, knop = $("verstuur");
  knop.disabled = true; knop.textContent = "Bezig met reserveren";
  try {
    if (!DEMO) {
      const r = await fetch("/api/boek", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(v) });
      if (!r.ok) {
        const f = (await r.json().catch(() => ({}))).fout || "Reserveren lukt nu niet. Probeer het opnieuw.";
        if (r.status === 409) await laad().catch(() => {});
        meld(f); return;
      }
    }
    bevestig(moment);
  } catch { meld("Geen verbinding. Uw bezichtiging is niet bevestigd, probeer het opnieuw."); }
  finally { knop.disabled = false; knop.textContent = "Reserveer bezichtiging"; }
});

function bevestig(m) {
  const k = $("klaar"), van = naarUTC(m), tot = new Date(+van + W.duur * 6e4), z = (d) => d.toISOString().replace(/[-:]|\.\d+/g, "");
  k.innerHTML = DEMO
    ? `<h3>Zo ziet de bevestiging eruit</h3><p>${esc(dagTekst(m))} om ${esc(uurTekst(m))}.</p><p>Dit is een voorbeeldversie: er is niets gereserveerd of verstuurd.</p><div class="acties"><button class="knop" id="terug">Terug naar de kalender</button></div>`
    : `<h3>Uw bezichtiging is gereserveerd</h3><p>${esc(dagTekst(m))} om ${esc(uurTekst(m))}, ${W.duur} minuten.</p><p>${W.adres ? "Adres: " + esc(W.adres) : "Het adres krijgt u van " + esc(W.contact.naam) + "."}</p><div class="acties"><a class="knop" id="ics" download="bezichtiging.ics">Zet in mijn agenda</a></div>`;
  if (DEMO) $("terug").onclick = () => { k.hidden = true; form.hidden = false; };
  else {
    const t = (s) => s.replace(/[\\;,]/g, "\\$&");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//bezichtiging//nl", "BEGIN:VEVENT", `UID:${z(van)}@bezichtiging`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(van)}`, `DTEND:${z(tot)}`, `SUMMARY:${t("Bezichtiging " + W.naam)}`, ...(W.adres ? [`LOCATION:${t(W.adres)}`] : []), "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
    $("ics").href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  }
  form.reset(); form.hidden = true; k.hidden = false; k.focus();
  toonDagen(); toonTijden();
}

laad().catch(() => {
  toonLicht(); $("verstuur").disabled = true;
  meld("De kalender laadt niet. Ververs de pagina om het opnieuw te proberen.");
});
