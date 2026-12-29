// Getekende interieurs: staan op de pagina zolang er geen foto's zijn.
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const meng = (a, b, t) => "#" + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
const klem = (v, a, b) => Math.min(b, Math.max(a, v));

// Kleuren volgens zonnehoogte in graden.
const STAPPEN = [
  { h: -9, top: "#10142a", onder: "#27304f", wal: "#26272f", water: "#20294a", muur: "#35101b", vloer: "#5d3f42" },
  { h: -2, top: "#3d4a70", onder: "#e39a7c", wal: "#33323c", water: "#8d7486", muur: "#451320", vloer: "#7f5b59" },
  { h: 5, top: "#8fb0c8", onder: "#fbd8a2", wal: "#5d6660", water: "#d9bfa4", muur: "#541626", vloer: "#a27c74" },
  { h: 16, top: "#8db4cf", onder: "#e6eff2", wal: "#66776c", water: "#b9d0da", muur: "#5a1828", vloer: "#ad8a81" },
];
function kleuren(h) {
  h = klem(h, -9, 16);
  const i = Math.max(1, STAPPEN.findIndex((s) => h <= s.h)), a = STAPPEN[i - 1], b = STAPPEN[i], t = (h - a.h) / (b.h - a.h);
  return Object.fromEntries(Object.keys(a).filter((k) => k !== "h").map((k) => [k, meng(a[k], b[k], t)]));
}

let n = 0;
// zon = { hoogte, azimut } in graden; azimut 0 = zuid, positief = west.
export function salon({ hoogte, azimut }) {
  const id = "s" + ++n, k = kleuren(hoogte), op = hoogte > 0, lamp = hoogte < 3;
  const V = { x: 760, b: 780, y: 80, o: 640 }, M = 200, cx = 1000;
  // Vlak op de vloer op diepte z (meter) voor het raam.
  const punt = (x, z) => {
    const px = x - Math.tan(klem(azimut, -68, 68) * Math.PI / 180) * z * M;
    return `${(cx + (px - cx) * (1 + z * 0.12)).toFixed(0)},${(640 + z * 72).toFixed(0)}`;
  };
  const diep = op ? klem(2.7 / Math.tan(hoogte * Math.PI / 180), 0.4, 3.7) : 0, ruit = V.b / 3;
  const licht = [0, 1, 2].map((i) => {
    const l = V.x + i * ruit + 9, r = l + ruit - 18;
    return `<polygon points="${punt(l, 0)} ${punt(r, 0)} ${punt(r, diep)} ${punt(l, diep)}"/>`;
  }).join("");
  const planken = Array.from({ length: 19 }, (_, i) => { const x = -900 + i * 210; return `<path d="M${cx + (x - cx) * 0.62} 640L${cx + (x - cx) * 1.15} 900"/>`; }).join("");
  const plooi = (x, w) => `<rect x="${x}" y="60" width="${w}" height="592" fill="#fff" opacity="${op ? 0.62 : 0.28}"/>` + [0.2, 0.45, 0.72].map((f) => `<path d="M${x + w * f} 60q7 300 -3 592" stroke="#7d8896" stroke-opacity=".4" stroke-width="5" fill="none"/>`).join("");
  return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMaxYMid slice" role="img" aria-label="Tekening van de leefruimte met een groot raam">
<defs><linearGradient id="${id}l" x2="0" y2="1"><stop stop-color="${k.top}"/><stop offset=".72" stop-color="${k.onder}"/></linearGradient>
<linearGradient id="${id}w" x2="0" y2="1"><stop stop-color="${k.water}"/><stop offset="1" stop-color="${k.top}"/></linearGradient>
<linearGradient id="${id}m" x2="1"><stop stop-color="${k.muur}"/><stop offset="1" stop-color="${meng(k.muur, "#1c050b", 0.35)}"/></linearGradient>
<radialGradient id="${id}g"><stop stop-color="#ffd98a" stop-opacity=".8"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
<clipPath id="${id}v"><rect x="0" y="640" width="1600" height="260"/></clipPath><clipPath id="${id}r"><rect x="${V.x}" y="${V.y}" width="${V.b}" height="560"/></clipPath></defs>
<rect width="1600" height="900" fill="url(#${id}m)"/>
<g clip-path="url(#${id}r)"><rect x="760" y="80" width="780" height="560" fill="url(#${id}l)"/>
${op ? `<circle cx="${1150 + klem(azimut, -60, 60) * 6}" cy="${klem(452 - hoogte * 9, 20, 452)}" r="34" fill="#fff6d8"/>` : `<circle cx="1385" cy="180" r="22" fill="#f3efe2"/>`}
<path d="M740 470q50-16 110-9 60-15 130-4 80-13 150 2 90-13 170 0 70-11 140 1 60-8 120 5v40H740z" fill="${meng(k.wal, k.onder, 0.5)}"/><g fill="${meng(k.wal, k.onder, 0.28)}"><ellipse cx="1090" cy="433" rx="15" ry="66"/><ellipse cx="1126" cy="424" rx="18" ry="76"/><ellipse cx="1163" cy="430" rx="16" ry="69"/><ellipse cx="1199" cy="422" rx="18" ry="78"/><ellipse cx="1236" cy="432" rx="16" ry="67"/></g>
<path d="M740 484q26-30 60-14 30-26 66 0 40-16 60 10 130 10 350 6 20-26 54-14 34-30 70-4 40-22 70 4 40-14 90 8v26H740z" fill="${k.wal}"/>
<rect x="740" y="500" width="820" height="150" fill="url(#${id}w)"/><path d="M820 530h180M1090 548h240M900 572h120M1290 528h170" stroke="#fff" stroke-opacity=".35" stroke-width="3"/></g>
<g fill="none" stroke="#1f070d" stroke-width="10"><rect x="760" y="80" width="780" height="560"/><path d="M1020 80v560M1280 80v560"/></g>
<rect y="640" width="1600" height="260" fill="${k.vloer}"/><g stroke="#3d1a1c" stroke-opacity=".22" stroke-width="2">${planken}</g>
<g clip-path="url(#${id}v)" fill="#ffe2a3" opacity="${op ? 0.8 : 0}">${licht}</g>
<rect y="632" width="760" height="10" fill="#1f070d" opacity=".45"/>
${plooi(690, 112)}${plooi(1500, 100)}
<path d="M790 800L1470 800 1440 762 850 762z" fill="#2b0d13" opacity=".3"/>
<rect x="880" y="588" width="560" height="130" rx="40" fill="#8fa7b8"/><rect x="842" y="640" width="82" height="126" rx="36" fill="#a9bfcd"/><rect x="1396" y="640" width="82" height="126" rx="36" fill="#7f98aa"/>
<rect x="905" y="672" width="256" height="70" rx="22" fill="#c6d6e0"/><rect x="1163" y="672" width="250" height="70" rx="22" fill="#b7cad6"/><rect x="900" y="732" width="520" height="38" rx="8" fill="#8fa7b8"/>
<rect x="930" y="606" width="112" height="84" rx="22" fill="#f0c25c" transform="rotate(-7 986 648)"/><rect x="1296" y="608" width="96" height="78" rx="22" fill="#6b1b2e" transform="rotate(8 1344 646)"/>
<ellipse cx="1130" cy="862" rx="150" ry="16" fill="#2b0d13" opacity=".35"/><path d="M1068 800h110l-12 58h-86z" fill="#cbb9b0"/><path d="M1130 800h48l-12 58h-36z" fill="#a89389"/><ellipse cx="1123" cy="798" rx="142" ry="22" fill="#a89389"/><ellipse cx="1123" cy="791" rx="142" ry="22" fill="#eee4dd"/>
<path d="M1158 788q-24-8-16-34 4-14-2-26h26q-6 12-2 26 8 26-6 34z" fill="#5a1828"/><path d="M1152 730q-6-60 18-104M1156 690q26-16 34-42M1152 700q-22-14-28-40" stroke="#33251f" stroke-width="4" fill="none"/><g fill="#fbf3ee"><circle cx="1170" cy="624" r="12"/><circle cx="1192" cy="645" r="10"/><circle cx="1122" cy="656" r="11"/><circle cx="1158" cy="662" r="8"/></g>
<ellipse cx="560" cy="842" rx="170" ry="18" fill="#2b0d13" opacity=".35"/><path d="M400 760q-14-150 150-154 170 0 160 154-4 66-62 72H460q-54-6-60-72z" fill="#d9a73f"/><path d="M432 742q0-100 122-102 120 2 122 102z" fill="#c08f2f"/><path d="M420 742h268q16 0 14 34-4 50-54 54H460q-48-4-54-54-2-34 14-34z" fill="#f0c25c"/>
${lamp ? `<circle cx="640" cy="330" r="430" fill="url(#${id}g)"/>` : ""}
<path d="M745 668V300q0-54-52-54" fill="none" stroke="#1f070d" stroke-width="7"/><ellipse cx="745" cy="670" rx="50" ry="9" fill="#1f070d"/><path d="M628 312q4-62 62-66 58 4 62 66z" fill="${lamp ? "#fff0c4" : "#e9e2df"}"/>
</svg>`;
}

const keuken = `<svg viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Tekening van de keuken met marmeren eiland">
<defs><linearGradient id="km" x2=".3" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#dfe3e6"/></linearGradient><clipPath id="ke"><rect x="170" y="560" width="850" height="250"/></clipPath></defs>
<rect width="1200" height="900" fill="#e3dcd9"/><path d="M0 90L520 0H820L0 520z" fill="#fff3d3"/>
<rect x="690" width="510" height="740" fill="#5a1828"/><path d="M690 0h170L690 210z" fill="#7a2439"/><path d="M860 0v740M1030 0v740M690 400h510" stroke="#34101a" stroke-width="4"/><g fill="#f0c25c"><rect x="838" y="330" width="7" height="56" rx="3"/><rect x="1008" y="330" width="7" height="56" rx="3"/><rect x="1176" y="330" width="7" height="56" rx="3"/></g>
<rect x="60" y="330" width="560" height="16" fill="#4a3530"/><path d="M60 346h560l-14 14H74z" fill="#2b0d13" opacity=".18"/><path d="M110 330v-70q0-16 26-16t26 16v70z" fill="#8fa7b8"/><path d="M190 330v-96h34v96z" fill="#5a1828"/><path d="M250 330q-14-44 26-50 40 6 26 50z" fill="#f7f3f1"/><path d="M420 330q-44-8-44-44h124q0 36-44 44z" fill="#d9a73f"/><path d="M540 330v-56h46v56z" fill="#c6d6e0"/>
<rect y="740" width="1200" height="160" fill="#a27c74"/><path d="M0 800h1200M0 850h1200" stroke="#7c5650" stroke-width="3"/><path d="M130 810h930l70 56H190z" fill="#2b0d13" opacity=".3"/>
<rect x="170" y="560" width="850" height="250" fill="url(#km)"/><g clip-path="url(#ke)" fill="none" stroke="#8f9aa3" stroke-opacity=".7"><path d="M150 640q180-20 260 60t250 50 230-110 200-30" stroke-width="7"/><path d="M300 540q40 110 150 140t160 160M690 540q-20 90 60 130t120 160M860 560q70 40 180 40" stroke-width="3"/></g>
<rect x="140" y="528" width="910" height="40" rx="3" fill="#fff"/><rect x="140" y="560" width="910" height="10" fill="#b9c2c8"/>
<path d="M720 528V420q0-44 44-44t44 40" fill="none" stroke="#2f2527" stroke-width="12"/><path d="M300 528q-70-4-80-52h240q-10 48-80 52z" fill="#8fa7b8"/><g fill="#f0c25c"><circle cx="290" cy="458" r="30"/><circle cx="350" cy="446" r="34"/><circle cx="408" cy="460" r="28"/></g><path d="M222 476h236v10H226z" fill="#6d8698"/>
<g stroke="#2f2527" stroke-width="4"><path d="M380 0v190M600 0v190"/></g><g fill="#f0c25c"><path d="M310 250q0-64 70-66 70 2 70 66z"/><path d="M530 250q0-64 70-66 70 2 70 66z"/></g><g fill="#fff3d3"><ellipse cx="380" cy="250" rx="70" ry="11"/><ellipse cx="600" cy="250" rx="70" ry="11"/></g></svg>`;

const slaapkamer = `<svg viewBox="0 0 900 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Tekening van de slaapkamer in ochtendlicht">
<rect width="900" height="900" fill="#5f7a8e"/><g fill="#ffe2a3" opacity=".85"><path d="M430 90l130-30v170l-130 26zM576 56l130-30v172l-130 28zM430 274l130-26v150H430zM576 244l130-28v182H576z"/></g>
<rect y="700" width="900" height="200" fill="#a27c74"/><path d="M0 760h900M0 830h900" stroke="#7c5650" stroke-width="3"/>
<rect x="110" y="392" width="640" height="300" rx="26" fill="#3d1019"/><path d="M270 392v300M430 392v300M590 392v300" stroke="#2a0910" stroke-width="5"/>
<path d="M70 850h760l-40-50H110z" fill="#2b0d13" opacity=".3"/><rect x="120" y="560" width="620" height="260" rx="30" fill="#f7f5f3"/>
<rect x="160" y="488" width="250" height="118" rx="40" fill="#fff"/><rect x="450" y="488" width="250" height="118" rx="40" fill="#e8ecef"/><rect x="330" y="530" width="200" height="90" rx="36" fill="#f0c25c"/>
<path d="M100 640q330-36 660 0v170q-10 26-40 26H140q-34 0-40-26z" fill="#dfe6ea"/><path d="M100 712q330-34 660 0v98q-10 26-40 26H140q-34 0-40-26z" fill="#6b1b2e"/><path d="M260 698q-10 70 6 136M520 696q14 70-4 138" stroke="#4a1220" stroke-width="6" fill="none"/>
<rect x="780" y="640" width="120" height="180" fill="#cbb9b0"/><rect x="770" y="626" width="130" height="18" fill="#eee4dd"/><path d="M836 626v-70" stroke="#2f2527" stroke-width="7"/><path d="M784 556l20-76h64l20 76z" fill="#fff3d3"/></svg>`;

const terras = `<svg viewBox="0 0 1600 680" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Tekening van het terras bij avond">
<defs><linearGradient id="tl" x2="0" y2="1"><stop stop-color="#6f8fae"/><stop offset=".55" stop-color="#e8b49a"/><stop offset="1" stop-color="#ffd98f"/></linearGradient><linearGradient id="tw" x2="0" y2="1"><stop stop-color="#f5c793"/><stop offset="1" stop-color="#6f8398"/></linearGradient></defs>
<rect width="1600" height="400" fill="url(#tl)"/><circle cx="1050" cy="286" r="58" fill="#fff3cf"/>
<path d="M0 336q120-20 260-8 160-18 320 0 180-16 360 2 170-18 330-2 170-14 330 4v50H0z" fill="#a98a8c"/><g fill="#6d5f69"><ellipse cx="610" cy="296" rx="18" ry="78"/><ellipse cx="652" cy="283" rx="22" ry="93"/><ellipse cx="696" cy="291" rx="20" ry="84"/><ellipse cx="740" cy="280" rx="22" ry="96"/><ellipse cx="784" cy="293" rx="19" ry="82"/><ellipse cx="1330" cy="306" rx="16" ry="67"/><ellipse cx="1370" cy="295" rx="18" ry="80"/><ellipse cx="1412" cy="303" rx="16" ry="71"/></g><path d="M0 352q50-52 110-22 50-40 110 0 50-26 90 14 330 16 780 6 40-44 96-20 50-44 110-6 60-36 110 4 80-30 194 10v40H0z" fill="#4f4a55"/>
<rect y="372" width="1600" height="170" fill="url(#tw)"/><path d="M980 392h150M1000 412h110M960 434h190M1010 458h90M200 420h180M520 446h200M1290 430h190" stroke="#fff3cf" stroke-opacity=".7" stroke-width="5"/>
<g fill="#fff" fill-opacity=".2"><rect y="380" width="1600" height="160"/></g><path d="M0 378h1600" stroke="#2f1016" stroke-width="9"/><path d="M400 378v164M800 378v164M1200 378v164" stroke="#2f1016" stroke-width="4"/>
<rect y="540" width="1600" height="140" fill="#cdb8ad"/><path d="M0 580h1600M0 630h1600" stroke="#a89389" stroke-width="3"/>
<path d="M520 640h420l-50-34H560zM1010 640h420l-50-34h-330z" fill="#2b0d13" opacity=".25"/>
${[0, 490].map((x) => `<g transform="translate(${x})"><path d="M540 540l-60-116q-6-18 14-20h20l84 130h300q14 0 14 16v14H560q-14 0-20-24z" fill="#5a1828"/><path d="M512 404l84 130h300" fill="none" stroke="#e7edf0" stroke-width="20" stroke-linejoin="round"/><path d="M580 562v62M880 562v62" stroke="#2f1016" stroke-width="9"/></g>`).join("")}
<path d="M212 520q-14-120 10-220M218 400q-46-40-60-80M220 380q50-30 66-74" stroke="#4a3530" stroke-width="13" fill="none"/><g fill="#5f7657"><ellipse cx="150" cy="270" rx="92" ry="62"/><ellipse cx="278" cy="256" rx="96" ry="66"/><ellipse cx="214" cy="194" rx="104" ry="68"/></g><g fill="#7f9672"><ellipse cx="250" cy="178" rx="62" ry="36"/><ellipse cx="304" cy="240" rx="50" ry="30"/><ellipse cx="144" cy="252" rx="46" ry="26"/></g><path d="M140 510h150l-20 130H160z" fill="#f0c25c"/><path d="M226 510h64l-20 130h-44z" fill="#d9a73f"/></svg>`;

export const TEKENING = { keuken, slaapkamer, terras };
