# {{name}} {{year}}

| Fil/mapp | Innehåll |
|---|---|
| [`car.json`](car.json) | Fakta om modellen, med källa på varje rad. Publik, med ABC123 som exempel |
| [`notes.md`](notes.md) | Sånt att hålla koll på som gäller alla av modellen. Publik |
| [`manuals/`](manuals/manuals.json) | Lista över bilens handböcker. Spara PDF:erna i mappen och kör `npm run manuals`. De hamnar aldrig i git |
| `private/` | Allt om just den här bilen, aldrig i git: `car.json` med registreringsnummer, miltal och datum, `notes.md` med egna anteckningar, och kvitton och andra papper |

Sidan lägger ihop filerna i `private/` med de publika.
