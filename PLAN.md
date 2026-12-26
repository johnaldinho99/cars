# PLAN – Cars

## Mål

En sida där varje bil i familjen har en egen flik med fakta, handbok, sprängskiss och en chatt som kan bilen. Allt om en bil ligger i en egen mapp.

## Beslut

| Område | Val | Varför |
|---|---|---|
| Struktur | En mapp per bil i roten, `märke_modell_årsmodell` | Handbok, fakta och 3D-modell för en bil ligger alltid ihop |
| Teknik | HTML, CSS och JavaScript utan byggsteg, liten Node-server | Lite att underhålla. Servern behövs för att nyckeln inte får nå webbläsaren |
| Sprängskiss | Three.js, modellen byggd i kod, 757 delar och 41 till för takräcke och takbox | Varje del kan få namn, text och sida i handboken, och inget behöver licensieras |
| Streckade linjer | Ritas ovanpå 3D-bilden, inte som en egen modell | Fungerar för alla bilar och följer med när bilen dras isär |
| Chatt | Två anrop, först en grind och sedan svaret. Claude Opus 5.6 | Det som inte gäller bilen stoppas innan något svar skrivs |
| Delar i chatten | Listan sparas i `3d/parts.json`. Grinden säger vilka delar frågan rör och servern letar upp dem | Servern slipper bygga 3D-modellen, och svaret får några delar i stället för alla 798 |
| Handböcker | Listas i git, PDF:erna bara på datorn | Volvo har upphovsrätten |
| Fakta | Skrivs in för hand med källa | Går att kontrollera, och inget hämtas automatiskt från andras sidor |
| Publikt repo | Inga riktiga registreringsnummer, miltal eller andra uppgifter om en viss bil. Exemplet är ABC123, resten ligger i bilens `private/` och läggs ihop av servern | Det som en gång har varit publikt går inte att ta tillbaka |
| Spärr före push | Samma regler i `npm test` och i `.githooks/pre-push`, för varje commit som skickas. Filen i `.git/hooks/` leder dit och säger nej om den utcheckade versionen saknar spärren | Ett test är lätt att glömma, och med `core.hooksPath` hade äldre brancher pushats utan kontroll |

## Steg

1. Sidan med V60:an ✅
2. Skapa API-nyckeln och kör `npm run chat:check`
3. Fyll i det som saknas om V60:an, se bilens `private/notes.md`
4. Publicera på GitHub: publikt repo, skyddad `main`, automatisk radering av mergade branches ✅
5. Fler bilar
