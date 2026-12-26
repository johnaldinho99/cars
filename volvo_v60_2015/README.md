# Volvo V60 D2 2015

| Fil/mapp | Innehåll |
|---|---|
| [`car.json`](car.json) | Fakta om modellen, med källa på varje rad. Publik, med ABC123 som exempel |
| [`notes.md`](notes.md) | Sånt att hålla koll på som gäller alla av modellen. Publik |
| [`manuals/`](manuals/manuals.json) | Lista över bilens handböcker. PDF:erna hämtas med `npm run manuals` och hamnar aldrig i git |
| [`3d/`](3d/model.js) | 3D-modellen till sprängskissen |
| `private/` | Allt om just den här bilen, aldrig i git: `car.json` med registreringsnummer, miltal och datum, `notes.md` med egna anteckningar, och kvitton och andra papper |

Sidan lägger ihop filerna i `private/` med de publika.

## Handböcker

| Bok | Nummer | Gäller |
|---|---|---|
| Ägarmanual | TP 17441 | Hela bilen |
| Quick Guide | TP 17720 | Kortversionen i bilder |
| Sensus Infotainment | TP 17922 | Bil utan knapp med jordglob på mittkonsolen |
| Sensus Connect Infotainment | TP 17898 | Bil med knapp med jordglob på mittkonsolen |
| Sensus Navigation | TP 17946 | Bil med navigation |
| Volvo On Call | TP 17963 | Bil med Volvo On Call |

## 3D-modellen

Modellen är egen och byggd i kod efter handbokens mått och bilder, inte efter Volvos ritningar. Yttre mått stämmer med s. 403.

| Underlag | Delar |
|---|---|
| Uppmätt i foton, som inte ligger i repot | Kaross, rutor, lampor, speglar, handtag, torkare, fälgar, dragkrok, motorrummets ovansida, låsbalken, huvens insida, bakre ljuddämparen och bakaxeln |
| Avstämt mot foton | Takräcke, takbox, lackens färg och hur mörkt det är inuti den hopsatta bilen |
| Antaget eller förenklat | Allt som inte syns i handboken eller på foton, till exempel oljefilter, startmotor, styrdon, bränslefilter, främre avgasröret, torkarmotorn, låsens insida, däckmönstret, inredningens dolda delar och dubbla batterier för Start/Stop |

| Fil | Innehåll |
|---|---|
| `model.js` | Startpunkten, kör stegen i ordning |
| `layout.js` | Hur långt varje grupp åker när bilen dras isär |
| `skins.js`, `lines.js` | Karossens ytor och linjer som panelerna skärs ur |
| `daylight.js` | Hur mörkt det är inuti den hopsatta bilen |
| `front.js`, `bonnet.js`, `exterior.js`, `doors.js`, `mirrors.js`, `rear.js` | Karossen framifrån och bakåt |
| `carrier.js`, `cowl.js` | Låsbalken fram, och vattenavledaren med torkarna |
| `wheels.js`, `rim.js`, `tyre.js` | Hjul, fälg och däck |
| `engine.js`, `turbo.js`, `cover.js` | Motorn, turbon med partikelfiltret, och motorkåpan |
| `towbar.js` | Dragkroken |
| `rack.js`, `roofbox.js` | Takräcket och takboxen, som är avslagna från början |
| övriga `.js` | En fil per område: lampor, inredning, bromsar och så vidare |
| `parts.json` | Listan över delarna, som chatten läser. Skrivs av `npm run parts` |
