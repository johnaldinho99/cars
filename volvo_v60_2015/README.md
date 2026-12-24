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

Modellen är egen och byggd i kod efter handbokens mått och bilder, inte efter Volvos ritningar. Yttre mått stämmer med s. 403. Kaross, lampor, fälgar, dragkrok, takräcke och takbox är avstämda mot foton, som inte ligger i repot. Delar som inte syns i handboken är förenklade. En del av utrustningen är antagen, till exempel dubbla batterier för Start/Stop.

| Fil | Innehåll |
|---|---|
| `model.js` | Startpunkten, kör stegen i ordning |
| `layout.js` | Hur långt varje grupp åker när bilen dras isär |
| `skins.js`, `lines.js` | Karossens ytor och linjer som panelerna skärs ur |
| `front.js`, `exterior.js`, `doors.js`, `rear.js` | Karossen framifrån och bakåt |
| `towbar.js` | Dragkroken |
| `rack.js`, `roofbox.js` | Takräcket och takboxen, som är avslagna från början |
| övriga `.js` | En fil per område: motor, lampor, inredning och så vidare |
| `parts.json` | Listan över delarna, som chatten läser. Skrivs av `npm run parts` |
