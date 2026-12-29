# Residentie Baert

One-pager met eigen boekingskalender. Draait op Cloudflare Workers + D1; voor dit gebruik volstaat het gratis plan.

## Online zetten

```sh
npm install
npx wrangler login
npx wrangler deploy                          # maakt ook de databank aan
npx wrangler secret put BEHEER_WACHTWOORD    # wachtwoord voor /beheer
```

De site staat dan op `residentie-baert.<jouw-account>.workers.dev`. Een eigen domein koppel je in het Cloudflare-dashboard.

## Aanpassen

Alles staat in `public/woning.js`: naam, teksten, prijs, plattegrond, uren, wettelijke vermeldingen.
Foto's gaan in `public/fotos/`, met het pad in `woning.js`. Zet `voorbeeld` op `false` als alles klopt. Daarna opnieuw `npx wrangler deploy`.

## Boekingen

Op `/beheer` zie je wie wanneer komt, en kun je annuleren of een uur blokkeren. De bezoeker krijgt geen mail, enkel de bevestiging op het scherm en een agendabestand.

Zelf een mail krijgen bij elke boeking (optioneel, via resend.com):

```sh
npx wrangler secret put RESEND_KEY
npx wrangler secret put MAIL_NAAR            # het adres van je Resend-account, zolang je geen eigen domein verifieert
```

## Lokaal

`echo 'BEHEER_WACHTWOORD=test' > .dev.vars && npm run dev`

`node maak-voorbeeld.mjs` maakt `voorbeeld.html`, een versie zonder server om door te sturen.
