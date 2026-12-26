# Cars

Lokal sida för familjens bilar: fakta med källor, handböcker med sökning, en sprängskiss i 3D och en chatt som bara svarar om bilen. Nämner svaret en del kan man trycka på den och se var den sitter. Först ut är en Volvo V60 D2 från 2015.

ABC123 är ett exempel. Riktiga registreringsnummer, miltal och anteckningar ligger bara på den egna datorn, se [Publikt och privat](#publikt-och-privat).

| Bilens färg | Streckade linjer |
|---|---|
| ![Sprängskissen i bilens färg](docs/sprangskiss-farg.webp) | ![Sprängskissen i streckade linjer](docs/sprangskiss-linjer.webp) |

Takräcke och takbox är tillval i sprängskissen. Kryssrutorna ovanför bilen sätter på dem.

## Kom igång

Kräver Node 22.12 eller senare.

```powershell
npm install       # slår också på spärren före push
npm run manuals   # lägger handböckerna på plats, se nedan
npm start         # http://localhost:8060, stoppa med Ctrl+C
```

Utan API-nyckel fungerar allt utom chattens svar. Chatten visar då sökträffar ur handböckerna, bilens uppgifter och sprängskissen.

### Handböckerna

PDF:erna är Volvos och ligger inte i git. `npm run manuals` hämtar dem från Internet Archive, som ofta stoppar skript. Då skrivs länkarna ut. Spara filerna med webbläsaren i bilens `manuals/` och kör kommandot igen. Filnamnen spelar ingen roll.

### API-nyckel till chatten

1. [API keys](https://platform.claude.com/settings/keys) → **Create key**. Döp den till `cars` och kopiera den direkt.
2. Klistra in den i `.env` efter `ANTHROPIC_API_KEY=`, utan citattecken:

   ```powershell
   Copy-Item .env.example .env
   notepad .env
   ```

3. Starta om med `npm start`. Prova chatten mot det riktiga API:et med `npm run chat:check`.

Krediterna på [Billing](https://platform.claude.com/spending/billing) delas av alla nycklar i kontot. Läcker nyckeln tar du bort den på sidan i steg 1.

En egen kostnadsgräns för bilarna kräver en egen [workspace](https://platform.claude.com/settings/workspaces). Skapa den först, sätt gränsen under [Spend limits](https://platform.claude.com/spending/spend-limits) och välj den när du skapar nyckeln.

## Kommandon

| Kommando | Gör |
|---|---|
| `npm start` | Startar sidan på http://localhost:8060 |
| `npm run dev` | Samma, men startar om när serverkoden ändras |
| `npm run manuals` | Lägger handböckerna på plats och bygger sökindex. Nya PDF:er skrivs in i bilens `manuals.json` |
| `npm run new-car -- volvo_v70_2012 ABC123 "Pappas bil"` | Skapar mappen för en ny bil. Numret sparas bara i `private/` |
| `npm run parts` | Skriver listan över 3D-modellens delar till chatten. Behövs när delar har ändrats, `npm test` säger till |
| `npm run guard` | Letar efter privat och skyddat material i alla commits och filer. Ingår i `npm test` och körs före varje push |
| `npm run guard -- --list` | Visar alla filer som blir publika, med storlek |
| `npm run chat:check` | Ställer 21 frågor till det riktiga API:et: släpps rätt frågor in, och pekar svaren på rätt sida och del? Kostar ungefär 30 cent |
| `npm test` | Kör testerna, utan internet och nyckel |

## Lägg till en bil

1. Skapa mappen med `npm run new-car`. Namnet är alltid `märke_modell_årsmodell`.
2. Fyll i fakta om modellen i `car.json` och `notes.md`. De är publika. Titta på V60:ans filer hur det kan se ut.
3. Fyll i miltal, besiktningar, service och annat om just den bilen i `private/car.json` och `private/notes.md`.
4. Spara handböckerna som PDF i bilens `manuals/` och kör `npm run manuals`.
5. Kör `npm test`, som hittar skrivfel, och ladda om sidan. Bilen har en egen flik.

Sprängskissen kräver en 3D-modell i bilens `3d/`. Utan den fungerar resten som vanligt. När modellen finns kör du `npm run parts`, så att chatten känner till delarna.

## Publikt och privat

| Vad | Var | I git |
|---|---|---|
| Fakta om modellen, 3D-modellen, listan över handböcker | `<bil>/` | Ja |
| Registreringsnummer, miltal, besiktningar, service, kvitton, egna anteckningar | `<bil>/private/` | Nej |
| Handböckerna och sökindexet | `<bil>/manuals/*.pdf`, `.cache/` | Nej, Volvo har upphovsrätten |
| Foton | `<bil>/private/photos/`, `<bil>/images/` | Nej |
| API-nyckeln | `.env` | Nej |

Servern lägger ihop `private/car.json` och `private/notes.md` med bilens publika filer. En rad i `private/` ersätter den publika raden med samma namn. Utan `private/` visas bilen som ABC123.

En spärr kontrollerar varje push, och `npm run guard` kör samma kontroll när som helst. Den säger nej om något otillåtet finns i någon commit, även om det är borttaget i en senare. Den går på innehållet och inte på filnamnet, och letar efter PDF:er, bilder, nycklar, chassinummer, text ur handböckerna och det som står i `private/`. Commit-meddelanden och branchnamn ingår. Reglerna finns i `scripts/guard/rules.js` och godkända undantag i `approved.js`.

## Arkitektur

```
<bil>/car.json, notes.md ─┐
<bil>/private/ ───────────┤
<bil>/manuals/*.pdf ──────┼─▶ server/  127.0.0.1:8060 ─▶ site/  sidan, utan byggsteg
<bil>/3d/*.js ────────────┘        │
                                   └─▶ Claude API, bara från chatten
```

Chatten arbetar i två steg:

| Steg | Får | Ger |
|---|---|---|
| Grinden | Frågan och handböckernas innehållsförteckning | Ja eller nej, och vilka avsnitt och delar som behövs. Frågor om annat än bilen stoppas här |
| Svaret | Bilens fakta, anteckningar och de valda avsnitten och delarna | Ett svar med källa efter varje påstående och länkar till delarna i sprängskissen |

## Filstruktur

| Fil/mapp | Ansvar |
|---|---|
| `volvo_v60_2015/` | Allt om V60:an: fakta, anteckningar, handböcker och 3D-modell. Se [mappens README](volvo_v60_2015/README.md) |
| `_template/` | Mallen för en ny bil. `_private/` blir bilens `private/` |
| `server/index.js`, `static.js` | Webbserver och API |
| `server/cars.js` | Hittar bilarna, varje mapp i roten med en `car.json`, och lägger ihop det publika med `private/` |
| `server/parts.js` | Listan över 3D-modellens delar, och sökningen i den |
| `server/manuals/` | Delar PDF:erna i artiklar (`parse.js`), håller dem i minnet (`library.js`) och söker (`search.js`) |
| `server/chat/` | Chattens flöde (`chat.js`), regler (`prompts.js`) och underlag (`documents.js`) |
| `site/js/` | Sidans vyer. `app.js` är startpunkten |
| `site/js/viewer/` | 3D-visaren. `kit/` har formerna som bilarna byggs av |
| `site/css/`, `site/fonts/` | Utseende |
| `scripts/` | Kommandona `manuals`, `new-car`, `parts`, `chat:check` och `guard` |
| `scripts/guard/` | Spärren: reglerna (`rules.js`), godkända undantag (`approved.js`), det privata på datorn (`known.js`) och läsningen ur git (`git.js`) |
| `.githooks/pre-push` | Kör spärren före varje push. Slås på av `npm install` |
| `tests/` | Tester med `node --test` |
| `docs/` | Bilderna i den här filen |
| `PLAN.md`, `CLAUDE.md` | Beslut och nästa steg, arbetsregler för Claude Code |

## Konfiguration

| Variabel | Var | Betydelse |
|---|---|---|
| `ANTHROPIC_API_KEY` | `.env`, ignoreras av git | Nyckeln till chatten. Läses bara av servern |
| `CHAT_MODEL` | `.env`, valfri | Standard är `claude-opus-5-6`. `claude-sonnet-5-6` kostar hälften |
| `CHAT_EFFORT` | `.env`, valfri | Hur mycket modellen tänker inför svaret: `low` (standard), `medium`, `high`, `xhigh` eller `max`. Högre är långsammare och dyrare. Grinden kör alltid `low` |
| `PORT` | `.env`, valfri | Standard är 8060 |

## Data och externa tjänster

| Vad | Källa | Var |
|---|---|---|
| Fakta om modellen | Ägarmanualen, [biluppgifter.se](https://biluppgifter.se/) och [car.info](https://www.car.info/), inskrivet för hand | `car.json` |
| Miltal och datum | [biluppgifter.se](https://biluppgifter.se/), inskrivet för hand | `private/car.json`, ignoreras av git |
| Handböcker | Volvo, via Internet Archive | `<bil>/manuals/`, PDF:erna ignoreras av git |
| Sökindex | Byggs av handböckerna, 745 artiklar för V60 | `.cache/`, ignoreras av git |
| Chattens svar | [Claude API](https://platform.claude.com/docs/en/about-claude/pricing). Uppskattat 3–5 cent per fråga, 8–10 för den första på fem minuter | Sparas inte här. Anthropic [sparar i 30 dagar](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention) |
| 3D-modell | Egen, byggd i kod efter handbokens mått och bilder och efter foton | `<bil>/3d/` |

## Kända begränsningar

- 3D-modellen är förenklad. Yttermåtten stämmer, men delarna under skalet visar vad som finns och ungefär var. Använd handboken eller en verkstad när något ska lagas.
- Fakta och miltal uppdateras inte av sig själva.
- Sidan har ingen inloggning och svarar bara på den egna datorn. Den skickar ut handböckernas PDF:er och får därför inte läggas ut på nätet.
- Provad i Chrome och Firefox på Windows, inte i Safari.

## Licens

Koden: MIT. Typsnittet Barlow: SIL Open Font License. Handböckerna tillhör Volvo Cars, som projektet inte har någon koppling till.
