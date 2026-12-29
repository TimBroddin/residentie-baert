// ─────────────────────────────────────────────────────────────
//  ALLES WAT JE MOET AANPASSEN STAAT IN DIT BESTAND.
//  Daarna: npx wrangler deploy
// ─────────────────────────────────────────────────────────────
export const WONING = {
  naam: "Residentie Baert",
  intro: "Een appartement met twee slaapkamers en een breed terras. Te koop, en uitsluitend te bezichtigen op afspraak.",
  prijs: "Op aanvraag",
  adres: "", // enkel zichtbaar in de bevestiging na het boeken. Leeg = je bezorgt het adres zelf aan de bezoeker

  // Zet op false zodra de gegevens hieronder echt kloppen. Dan verdwijnt het regeltje "voorbeeldgegevens".
  voorbeeld: true,

  contact: { naam: "Jens Baert", telefoon: "", email: "" }, // leeg = wordt niet getoond

  // Foto's: zet ze in public/fotos/ en vul het pad in, bv. "fotos/salon.jpg". Leeg = tekening.
  heroFoto: "",
  ruimtes: [
    { id: "keuken", titel: "Keuken", foto: "", tekst: "Een vrijstaand eiland in marmer, kasten in ossenbloedrode lak. Alles wat lawaai maakt, zit achter een deur." },
    { id: "slaapkamer", titel: "Slaapkamer", foto: "", tekst: "Vijf bij vijf meter, aan de stille kant. Het bed staat waar de ochtend binnenkomt." },
    { id: "terras", titel: "Terras", foto: "", tekst: "Negen meter breed, over de volle lengte van de leefruimte. Plaats voor een tafel van acht en twee ligstoelen die niemand hoeft te verplaatsen." },
  ],

  // Plattegrond in meter: [naam, x, y, breedte, diepte]. Oppervlaktes worden hieruit berekend.
  plan: [
    ["Leefruimte", 0, 4, 9, 5],
    ["Keuken", 0, 0, 4.5, 4],
    ["Inkom", 4.5, 0, 2.5, 4],
    ["Badkamer", 7, 0, 3, 2.8],
    ["Nachthal", 7, 2.8, 3, 1.2],
    ["Slaapkamer 1", 9, 4, 5, 5],
    ["Slaapkamer 2", 10, 0, 4, 4],
  ],
  terras: ["Terras", 0, 9, 9, 2.5],

  // Verplichte vermeldingen bij verkoop in Vlaanderen. Leeg = "Wordt aangevuld".
  wettelijk: [
    ["EPC-label en kengetal", ""],
    ["Unieke code EPC", ""],
    ["Stedenbouwkundige vergunning", ""],
    ["Stedenbouwkundige bestemming", ""],
    ["Voorkooprecht", ""],
    ["Verkavelingsvergunning", ""],
    ["Dagvaarding of herstelvordering", ""],
    ["Overstromingsgevoeligheid (P- en G-score)", ""],
  ],

  // Bezichtigingen. 0 = zondag, 1 = maandag … 6 = zaterdag
  uren: {
    3: ["16:00", "16:45", "17:30"],
    6: ["10:00", "10:45", "11:30", "14:00", "14:45", "15:30"],
  },
  nietOp: [], // bv. ["2027-01-16"]
  duur: 30, // minuten
  weken: 4, // hoe ver vooruit men kan boeken

  // Voor de stand van de zon in de tekening. Standaard: Gent.
  breedtegraad: 51.05,
  lengtegraad: 3.72,
};

// ───────────── Vanaf hier niets meer aan te passen ─────────────
const wandtijdFmt = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Brussels", dateStyle: "short", timeStyle: "short" });
export const wandtijd = (d) => wandtijdFmt.format(d).replace(" ", "T"); // "2027-01-09T10:00", Belgische tijd

export function naarUTC(moment) {
  const g = Date.parse(moment + ":00Z");
  return new Date(g - (Date.parse(wandtijd(new Date(g)) + ":00Z") - g));
}

// Alle boekbare momenten, vanaf morgen.
export function momenten(nu = new Date()) {
  const start = Date.parse(wandtijd(nu).slice(0, 10) + "T12:00:00Z"), uit = [];
  for (let i = 1; i <= WONING.weken * 7; i++) {
    const d = new Date(start + i * 864e5), dag = d.toISOString().slice(0, 10);
    if (WONING.nietOp.includes(dag)) continue;
    for (const u of WONING.uren[d.getUTCDay()] || []) uit.push(dag + "T" + u);
  }
  return uit;
}

const dagFmt = new Intl.DateTimeFormat("nl-BE", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
export const dagTekst = (m) => dagFmt.format(new Date(m.slice(0, 10) + "T12:00:00Z"));
export const uurTekst = (m) => m.slice(11).replace(":", ".") + " uur";
