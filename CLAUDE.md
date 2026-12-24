# CLAUDE.md

Instruktioner för Claude Code i det här repot. Körning och filer: README.md. Beslut och steg: PLAN.md.

- Stack: Node 22.12+, ES-moduler, Three.js, Claude API. Inget ramverk och inget byggsteg. Starta med `npm start`, testa med `npm test` (några sekunder).
- UI-texter, utskrifter, dokumentation och chattens regler på svenska. Kod, kommentarer, filnamn och commits på engelska.
- **Publikt repo.** Registreringsnumret får vara med. Chassinummer, besiktningsstation, ägare, kvitton och försäkring får det aldrig. Sånt ligger i bilens `private/`, som git ignorerar. Foton av bilen där andras bilar eller en adress syns får inte heller in, inte ens som urklipp.
- Handböckerna är upphovsrättsskyddade. Committa aldrig en PDF, och citera inte långa stycken i koden.
- Internet Archive stoppar skript. Kringgå inte spärren, be John spara filerna med webbläsaren.
- Allt om en viss bil ligger i bilens mapp. `server/` och `site/` ska fungera för vilken bil som helst.
- Varje rad i `car.json` har en källa: `page` (tryckt sidnummer, i första boken om inte `book` anges) eller `source`. Gissa aldrig ett värde. Det som är oklart skrivs i `notes.md`.
- **Chatten svarar bara om bilen.** Svaret skrivs aldrig utan ett tydligt ja från `gate()`. Ändras regler, underlag eller modell: kör testerna och be John köra `npm run chat:check`. Gör inga riktiga API-anrop utan hans ok.
- En del i ett svar skrivs `[ord](del:id)`. Sidan gör bara länkar av de delar som servern har skickat med svaret, resten blir vanlig text.
- Nyckeln finns bara i `.env` och läses bara i `server/`. Skriv aldrig ut den.
- Servern lyssnar bara på `127.0.0.1`. Ur en bilmapp skickas bara `3d/`, `images/` och `manuals/*.pdf`.
- Var nya saker hör hemma: vy i `VIEWS` och `pages` (`site/js/app.js`), system i filtret i `viewer/systems.js`, material i `viewer/kit/materials.js`, sidans accentfärg i `--accent` (`site/css/base.css`, används även av 3D-visaren), tillval som går att ta av bilen i `EXTRAS` (`viewer/systems.js`), vardagsord som sökningen missar i `SAME` (`server/manuals/search.js`).
- Ändras läsningen av PDF:er: höj `PARSER_VERSION` i `server/manuals/parse.js`, annars används gamla index.

3D-modellen:
- Millimeter. X = 0 vid framaxeln och positiv bakåt, Y = 0 vid marken, Z positiv åt vänster. Modellera vänster sida, `pair()` och `sides()` speglar.
- `build({ kit, plate, tick })` i `<bil>/3d/model.js` ger en `CarModel`. `ex` är hur långt en del åker isär, gruppernas avstånd står i `layout.js`.
- Chatten läser delarna i `3d/parts.json`, inte i modellen. Kör `npm run parts` när en del har tillkommit, försvunnit eller fått nytt namn, ny text eller ny sida.
- Tillval, som takboxen, är avslagna från början. Deras delar får bara höra till tillvalets system, annars blir de kvar när det slås av.
- `cover: true` på en del som döljer andra gör den genomskinlig i röntgen, som karossen.
- Karossen skärs ur ytorna i `skins.js` med linjerna i `lines.js`. Ändra linjen, inte delen, annars glipar panelerna.
- En bil med samma kaross kan låna modellen: `export { build } from '../../volvo_v60_2015/3d/model.js';`. Sidhänvisningarna gäller då fortfarande V60-boken TP 17441.
- Titta alltid på en ändring i alla tre lägena, ihop och isär. Testerna hittar trasig geometri, inte det som ser fel ut.

Fallgropar på sidan:
- `replaceChildren` skriver ut "null" och "false". Använd `fill()` i `dom.js`.
- Text från anteckningar och svar går genom `markdown.js`, aldrig som HTML.
- Vyerna rättar sig efter bredden på `#page` (container query), eftersom chatten tar plats bredvid.
