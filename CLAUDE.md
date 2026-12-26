# CLAUDE.md

Instruktioner för Claude Code i det här repot. Körning och filer: README.md. Beslut och steg: PLAN.md.

## Fast regel: repot är publikt

Gäller filer, commit-meddelanden, branchnamn och historik. Inga riktiga registreringsnummer, varken Johns eller familjens. Exemplet är ABC123.

Får aldrig committas:
- Registreringsnummer, även i länkar (biluppgifter.se, car.info), skärmdumpar, filnamn, tester, commit-meddelanden och branchnamn
- Chassinummer, ägares namn och adress, besiktningsstation, kvitton, försäkring
- Uppgifter om en enskild bil: mätarställningar, besiktnings- och ägarbytesdatum, servicehistorik, egna anteckningar
- Foton på bilarna, även beskurna
- Handböcker och andra PDF:er, sökindex eller långa utdrag ur dem, samt Volvos illustrationer
- Bilder från nätet utan licens som tillåter publicering
- `.env`, API-nycklar och lösenord

Får committas:
- Egen kod, 3D-modellen och skärmdumpar av den utan riktigt regnummer
- Allmänna fakta om modellen med källa, till exempel däcktryck, oljemängd och mått
- Listan över handböcker med länkar, men inte själva filerna
- Typsnittet Barlow med sin licens, och `.env.example` utan nyckel

Arbetssätt:
- Nytt privat eller skyddat material läggs i `private/` eller i `.gitignore` innan det sparas i repot.
- `.gitignore` stoppar filer, inte text. Kontrollera därför diffen före varje commit.
- Fråga John vid tveksamhet i stället för att committa.
- Servern skickar ut handböckernas PDF:er. Sidan får därför inte läggas ut på nätet förrän den delen är avstängd eller ersatt med länkar.
- Spärren före push får aldrig kringgås med `--no-verify`. Säger den nej: gör om commiten. Det räcker inte att ta bort filen i en ny, eftersom den gamla versionen följer med i historiken.
- En ny filtyp, bild eller fil över 1 MB ska godkännas av John innan den undantas i `scripts/guard/approved.js`.
- Spärren (`npm run guard`, ingår i `npm test`) hittar det mesta men inte allt. Den läser inte skyltar i bilder, och namn, adresser och datum känner den bara igen om de står i `private/`. Skriv därför in dem där först.
- Ta skärmdumpar till README från en klon av repot, där `private/` saknas och skylten är ABC 123. Titta på dem, och lägg sedan till numret från `git hash-object` i `scripts/guard/approved.js`.

## Teknik och invarianter

- Stack: Node 22.12+, ES-moduler, Three.js, Claude API. Inget ramverk och inget byggsteg. Starta med `npm start`, testa med `npm test` (cirka 10 sekunder).
- UI-texter, utskrifter, dokumentation och chattens regler på svenska. Kod, kommentarer, filnamn och commits på engelska.
- Internet Archive stoppar skript. Kringgå inte spärren, be John spara filerna med webbläsaren.
- Allt om en viss bil ligger i bilens mapp. `server/` och `site/` ska fungera för vilken bil som helst, även utan `private/`.
- `car.json` och `notes.md` gäller modellen och är publika. `private/car.json` och `private/notes.md` gäller just den bilen. `loadCar()` lägger ihop dem: en privat rad ersätter den publika med samma `label` på dess plats, nya rader hamnar sist, och anteckningar under samma rubrik följer på varandra.
- Mallen för `private/` heter `_template/_private/`, eftersom git ignorerar alla mappar som heter `private/`.
- Varje rad i `car.json` har en källa: `page` (tryckt sidnummer, i första boken om inte `book` anges) eller `source`. Gissa aldrig ett värde. Det som är oklart skrivs i `private/notes.md`.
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
- Lacken speglar minsta våg. Håll de uppmätta tabellerna i `skins.js` jämna, och bygg former som är smalare än nätets rutor (10–18 mm) med `stripOn`, `panelOn` eller `frameOn`, inte med `cut`.
- Mörkret inuti den hopsatta bilen ligger i varje punkts `shade`: `dim()` för en del, `daylight.js` för hela bilen. Visaren tar bort det när bilen dras isär, i röntgen och när karossen är dold.
- Högerdelar speglas. Har delen text eller en gängas riktning: `sides().add(…, { turn: x })` vrider den i stället.
- En bil med samma kaross kan låna modellen: `export { build } from '../../volvo_v60_2015/3d/model.js';`. Sidhänvisningarna gäller då fortfarande V60-boken TP 17441.
- Titta alltid på en ändring i alla tre lägena, ihop och isär. Testerna hittar trasig geometri, inte det som ser fel ut.

Fallgropar på sidan:
- `replaceChildren` skriver ut "null" och "false". Använd `fill()` i `dom.js`.
- Text från anteckningar och svar går genom `markdown.js`, aldrig som HTML.
- Vyerna rättar sig efter bredden på `#page` (container query), eftersom chatten tar plats bredvid.
