# Cars

Lokal sida för familjens bilar: fakta med källor, handböcker med sökning, en sprängskiss i 3D och en chatt som bara svarar om bilen. Nämner svaret en del kan man trycka på den och se var den sitter. Först ut är en Volvo V60 D2 från 2015, ABC123.

| Bilens färg | Streckade linjer |
|---|---|
| ![Sprängskissen i bilens färg](docs/sprangskiss-farg.webp) | ![Sprängskissen i streckade linjer](docs/sprangskiss-linjer.webp) |

Takräcke och takbox är tillval i sprängskissen. Kryssrutorna ovanför bilen sätter på dem.

## Kom igång

Kräver Node 22.12 eller senare.

```powershell
npm install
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
| `npm run new-car -- volvo_v70_2012 ABC123 "Pappas bil"` | Skapar mappen för en ny bil |
| `npm run parts` | Skriver listan över 3D-modellens delar till chatten. Behövs när delar har ändrats, `npm test` säger till |
| `npm run chat:check` | Ställer 21 frågor till det riktiga API:et: släpps rätt frågor in, och pekar svaren på rätt sida och del? Kostar ungefär 30 cent |
| `npm test` | Kör testerna, utan internet och nyckel |

## Lägg till en bil

1. Skapa mappen med `npm run new-car`. Namnet är alltid `märke_modell_årsmodell`.
2. Fyll i `car.json` och `notes.md`. Titta på V60:ans filer hur det kan se ut.
3. Spara handböckerna som PDF i bilens `manuals/` och kör `npm run manuals`.
4. Kör `npm test`, som hittar skrivfel, och ladda om sidan. Bilen har en egen flik.

Sprängskissen kräver en 3D-modell i bilens `3d/`. Utan den fungerar resten som vanligt. När modellen finns kör du `npm run parts`, så att chatten känner till delarna.

## Arkitektur

```
<bil>/car.json, notes.md ─┐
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
| `volvo_v60_2015/` | Allt om ABC123: fakta, anteckningar, handböcker och 3D-modell. Se [mappens README](volvo_v60_2015/README.md) |
| `_template/` | Mallen för en ny bil |
| `server/index.js`, `static.js` | Webbserver och API |
| `server/cars.js` | Hittar bilarna: varje mapp i roten med en `car.json` |
| `server/parts.js` | Listan över 3D-modellens delar, och sökningen i den |
| `server/manuals/` | Delar PDF:erna i artiklar (`parse.js`), håller dem i minnet (`library.js`) och söker (`search.js`) |
| `server/chat/` | Chattens flöde (`chat.js`), regler (`prompts.js`) och underlag (`documents.js`) |
| `site/js/` | Sidans vyer. `app.js` är startpunkten |
| `site/js/viewer/` | 3D-visaren. `kit/` har formerna som bilarna byggs av |
| `site/css/`, `site/fonts/` | Utseende |
| `scripts/` | Kommandona `manuals`, `new-car`, `parts` och `chat:check` |
| `tests/` | Tester med `node --test` |
| `docs/` | Bilderna i den här filen |
| `PLAN.md`, `CLAUDE.md` | Beslut och nästa steg, arbetsregler för Claude Code |

## Konfiguration

| Variabel | Var | Betydelse |
|---|---|---|
| `ANTHROPIC_API_KEY` | `.env`, ignoreras av git | Nyckeln till chatten. Läses bara av servern |
| `CHAT_MODEL` | `.env`, valfri | Standard är `claude-opus-5-6`. `claude-sonnet-5-6` kostar hälften |
| `PORT` | `.env`, valfri | Standard är 8060 |

## Data och externa tjänster

| Vad | Källa | Var |
|---|---|---|
| Fakta och miltal | [biluppgifter.se](https://biluppgifter.se/fordon/abc123/) och [car.info](https://www.car.info/sv-se/license-plate/S/ABC123), inskrivet för hand | `car.json` |
| Handböcker | Volvo, via Internet Archive | `<bil>/manuals/`, PDF:erna ignoreras av git |
| Sökindex | Byggs av handböckerna, 745 artiklar för V60 | `.cache/`, ignoreras av git |
| Chattens svar | [Claude API](https://platform.claude.com/docs/en/about-claude/pricing). Uppskattat 3–5 cent per fråga, 8–10 för den första på fem minuter | Sparas inte här. Anthropic [sparar i 30 dagar](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention) |
| 3D-modell | Egen, byggd i kod efter handbokens mått och bilder och efter foton av bilen | `<bil>/3d/` |

## Kända begränsningar

- 3D-modellen är förenklad. Yttermåtten stämmer, men delarna under skalet visar vad som finns och ungefär var. Använd handboken eller en verkstad när något ska lagas.
- Fakta och miltal uppdateras inte av sig själva.
- Sidan har ingen inloggning och svarar bara på den egna datorn.
- Provad i Chrome och Firefox på Windows, inte i Safari.

## Licens

Koden: MIT. Typsnittet Barlow: SIL Open Font License. Handböckerna tillhör Volvo Cars, som projektet inte har någon koppling till.
