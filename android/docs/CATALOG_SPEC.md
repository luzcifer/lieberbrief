# Liebespost (lieberbrief) Full Design Catalog Specification

Source of truth: [`https://github.com/luzcifer/lieberbrief`](https://github.com/luzcifer/lieberbrief) (`src/data/catalog.ts`, `src/types.ts`, `server.ts`, `server/db.ts`, `index.html`, `src/index.css`).

Exact category counts:
- **Themes**: 3
- **Design Presets**: 17
- **Papers**: 21
- **Backgrounds**: 20
- **Frames**: 20
- **Fonts**: 9
- **Stamps**: 26
- **Wax Seal Colors**: 22
- **Wax Seal Motifs (Emblems)**: 28
- **Stickers**: 118 (across 16 categories; both `symbol` and `badge` kinds)
- **Photo Frames**: 5
- **Photo Filters**: 6
- **Poem Moods**: 5 | **Poem Styles**: 4

---

## 1. Exact `LetterDesign` & `PlacedSticker` JSON Schema

### `LetterDesign`
| Field | Type | Default (`DEFAULT_DESIGN`) | Server Sanitization / Bounds |
| --- | --- | --- | --- |
| `themeId` | `ThemeId` | `"atelier"` | Strictly one of: `"atelier"`, `"nacht"`, `"editorial"` |
| `paperId` | `string` | `"buetten-creme"` | Max 60 chars |
| `backgroundId` | `string` | `"kerzenlicht-samt"` | Max 60 chars |
| `frameId` | `string` | `"gold-doppellinie"` | Max 60 chars |
| `stampId` | `string` | `"kuss-rose"` | Max 60 chars |
| `postmarkCity` | `string` | `"Wien"` | Max 40 chars |
| `sealColorId` | `string` | `"bordeaux"` | Max 40 chars |
| `sealMotifId` | `string` | `"herz"` | Max 40 chars |
| `sealInitials` | `string` | `"L&D"` | Max 6 chars |
| `fontStyle` | `FontStyleId` | `"serif"` | Strictly one of: `"serif"`, `"italic"`, `"sans"`, `"lovecraft"`, `"disney"`, `"comic"`, `"harley"`, `"hdr"`, `"anime"` |
| `closingText` | `string?` | `"In Liebe & Leidenschaft,"` | Max 120 chars |
| `stickers` | `PlacedSticker[]` | `[]` | Max 24 items |
| `envelopeStickers` | `PlacedSticker[]` | `[]` | Max 24 items |
| `photoIds` | `string[]` | `[]` | Max 6 items (each max 80 chars) |

### `PlacedSticker`
```json
{
  "id": "uuid-string",
  "stickerId": "an-chibi-herz",
  "x": 50.0,
  "y": 50.0,
  "scale": 1.0,
  "rotation": 0.0
}
```
| Field | Type | Default | Server Bounds |
| --- | --- | --- | --- |
| `id` | `string` | random UUID | Max 60 chars |
| `stickerId` | `string` | required | Max 60 chars |
| `x` | `number` | `50` | Clamped `0..100` (percentage) |
| `y` | `number` | `50` | Clamped `0..100` (percentage) |
| `scale` | `number` | `1.0` | Clamped `0.5..2.2` |
| `rotation` | `number` | `0` | Clamped `-180..180` (degrees) |

---

## 2. Themes (3)

| ID | Name | Subtitle | Swatches |
| --- | --- | --- | --- |
| `atelier` | Briefpapier-Atelier | Warmes Creme, Bordeaux & Champagner-Gold | `#FAF6F0`, `#7A1F30`, `#B89352` |
| `nacht` | Sinnliches Nacht-Atelier | Samtschwarz, Tiefrot & Roségold | `#0F0B0D`, `#C93356`, `#D8A48F` |
| `editorial` | Zartes Editorial | Elfenbein, Terrakotta & Tiefe Tinte | `#F7F5F0`, `#A84A32`, `#1A1715` |

---

## 3. Fonts (9)

Google Fonts loaded in `index.html`:
`Bangers`, `Berkshire Swash`, `Cinzel` (500/600/700), `Comic Neue` (400/700/italic), `Cormorant Garamond` (400/500/600/700/italic), `IM Fell English` (400/italic), `M PLUS Rounded 1c` (400/500/700), `Oswald` (400/500/600), `Plus Jakarta Sans` (400/500/600/700), `Rye`, `Uncial Antiqua`.

| `fontStyle` ID | Display Hint | Heading Font | Body Font | CSS Class / Hint |
| --- | --- | --- | --- | --- |
| `serif` | Klassisch Serif | Cormorant Garamond | Cormorant Garamond | `.font-display` |
| `italic` | Kursiv Romantisch | Cormorant Garamond (italic) | Cormorant Garamond (italic) | `.font-display italic` |
| `sans` | Modern Sans | Plus Jakarta Sans | Plus Jakarta Sans | `.font-ui` |
| `lovecraft` | H.P. Lovecraft / Antik | IM Fell English | IM Fell English | `.font-lovecraft`, letter-spacing `0.015em` |
| `disney` | Disney / Märchen | Berkshire Swash | Berkshire Swash | `.font-disney`, letter-spacing `0.015em` |
| `comic` | Comic | Bangers | Comic Neue | `.font-comic-head` (`0.06em`) / `.font-comic-body` |
| `harley` | Motorrad / Mustang | Rye | Oswald | `.font-harley-head` (`0.03em`) / `.font-harley-body` (`0.02em`) |
| `hdr` | Herr der Ringe | Uncial Antiqua | Cinzel | `.font-hdr-head` (`0.025em`) / `.font-hdr-body` (`0.02em`) |
| `anime` | Anime / Rund | M PLUS Rounded 1c | M PLUS Rounded 1c | `.font-anime` |

---

## 4. Design Presets (17)

| ID | Name | Subtitle | Swatches | `paperId` | `backgroundId` | `frameId` | `stampId` | `sealColorId` | `sealMotifId` | `fontStyle` | `postmarkCity` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `anime` | Anime & Sakura | Kirschblüten-Himmel, Anime-Schrift & Kawaii-Siegel | `#FFF4F8`, `#E24E87`, `#5E68B8` | `anime-sakura` | `anime-nachthimmel` | `anime-sternrahmen` | `anime-sakura` | `anime-sakura` | `anime-sakura` | `anime` | `Tokio` |
| `mustang` | Ford Mustang | Racing-Stripes, Pony-Siegel & Chrom-Rahmen | `#F6F7FA`, `#B81D24`, `#1A2D4F` | `mustang-racing` | `mustang-asphalt` | `mustang-chrom` | `mustang-pony` | `mustang-rot` | `mustang-pony` | `harley` | `Detroit` |
| `motorrad` | Motorrad & Route 66 | Biker-Leder, Harley-Schrift & Flügelrad-Siegel | `#1E1A18`, `#E06B1F`, `#C7A15A` | `motorrad-leder` | `motorrad-highway` | `motorrad-nieten` | `motorrad-chopper` | `harley-orange` | `motorrad-fluegel` | `harley` | `Route 66` |
| `herr-der-ringe` | Herr der Ringe | Mittelerde-Pergament, HdR-Schrift & Ring-Siegel | `#EFE3C4`, `#9A6F26`, `#2C4A34` | `hdr-mittelerde` | `hdr-auenland` | `hdr-elbenranke` | `hdr-ring` | `hdr-ringgold` | `hdr-ring` | `hdr` | `Auenland` |
| `avatar` | Avatar · 4 Elemente | Luft, Wasser, Erde & Feuer im Gleichgewicht | `#FBF6EA`, `#2A7CA8`, `#D96B27` | `avatar-elemente` | `avatar-tempel` | `avatar-vier-elemente` | `avatar-elemente` | `avatar-luftblau` | `avatar-elemente` | `serif` | `Ba Sing Se` |
| `disney` | Disney · Märchen | Sternenstaub-Papier, Märchen-Schrift & Schloss-Siegel | `#F8F5FF`, `#3A58B8`, `#E5B43B` | `disney-maerchen` | `disney-sternenacht` | `disney-sternenstaub` | `disney-schloss` | `disney-koenigsblau` | `disney-schloss` | `disney` | `Märchenland` |
| `lovecraft` | H.P. Lovecraft | Arkham-Pergament, Schriftart & Cthulhu-Siegel | `#E7E2CE`, `#1F4D3F`, `#23313B` | `lovecraft-arkham` | `lovecraft-rlyeh` | `lovecraft-eldritch` | `lovecraft-cthulhu` | `cthulhu-smaragd` | `lovecraft-cthulhu` | `lovecraft` | `Arkham` |
| `yoga` | Yoga & Achtsamkeit | Lotus-Leinen, Salbei & Ruhe-Siegel | `#F5F6F0`, `#4D7B6A`, `#D9A773` | `yoga-lotus` | `yoga-morgenruhe` | `yoga-lotusrahmen` | `yoga-lotus` | `yoga-salbei` | `yoga-lotus` | `serif` | `Namasté` |
| `weihnachten` | Weihnachten | Tannengruß, Festrahmen & Stern-Siegel | `#FCF6EC`, `#8E1B24`, `#1E4F37` | `weihnachten-tannengruss` | `weihnachten-kamin` | `weihnachten-mistel` | `weihnachten-tanne` | `tannen-gruen` | `weihnachten-stern` | `serif` | `Nordpol` |
| `fruehling` | Frühling | Kirschblüten-Papier & Blüten-Siegel | `#FDF5F7`, `#C85A7C`, `#8AB593` | `fruehling-kirschbluete` | `fruehling-morgentau` | `fruehling-blueten` | `fruehling-bluete` | `fruehling-bluetenrosa` | `fruehling-bluete` | `italic` | `Blütenhain` |
| `sommer` | Sommer | Sonnengold, Mittelmeer & Sonnen-Siegel | `#FFFBF0`, `#DE6344`, `#F4C142` | `sommer-sonnenschein` | `sommer-meer` | `sommer-sonnenstrahl` | `sommer-sonne` | `sommer-koralle` | `sommer-sonne` | `sans` | `Sonnenküste` |
| `herbst` | Herbst | Ahorn-Papier, Goldwald & Kupfer-Siegel | `#FAF1E4`, `#A8491D`, `#D99338` | `herbst-laubgold` | `herbst-wald` | `herbst-laubrahmen` | `herbst-blatt` | `herbst-kupfer` | `herbst-blatt` | `serif` | `Goldwald` |
| `winter` | Winter | Eisblumen-Papier & Schneekristall-Siegel | `#F4F8FC`, `#3C6F9C`, `#1D2D44` | `winter-schneekristall` | `winter-sternennacht` | `winter-eisblume` | `winter-flocke` | `winter-eisblau` | `winter-flocke` | `serif` | `Wintertal` |
| `harry-potter` | Harry Potter | Pergament, Eulenpost & Zauber-Siegel | `#EFE0BC`, `#9B1422`, `#C59A46` | `zauberpost-pergament` | `zauberschloss-nacht` | `zauber-pergament` | `zauber-eule` | `hogwarts-scharlach` | `zauber-wappen` | `serif` | `Hogwarts` |
| `pokemon` | Pokémon | Poké-Liebe Papier, Liebesball & Siegel | `#FFF7E4`, `#D9363E`, `#F2C138` | `poke-liebe-papier` | `poke-sternenhimmel` | `poke-herzrahmen` | `poke-liebesball` | `poke-rubin` | `poke-herzball` | `sans` | `Alabastia` |
| `atelier-klassik` | Atelier-Klassik | Büttenpapier Creme & Bordeaux-Siegel | `#FCF8F1`, `#7A1F30`, `#B89352` | `buetten-creme` | `kerzenlicht-samt` | `gold-doppellinie` | `kuss-rose` | `bordeaux` | `herz` | `serif` | *(default)* |
| `sinnliche-nacht` | Sinnliche Nacht | Samtschwarz, Gold & Mitternacht | `#171114`, `#C93356`, `#D8A48F` | `samtschwarz-gold` | `mitternacht-wein` | `jugendstil-ecken` | `mondlicht-kuss` | `samtschwarz` | `lippen` | `italic` | *(default)* |

---

## 5. Papers (21)

| ID | Name | Mood | `bgColor` | `textColor` | `mutedColor` | `accentColor` | `borderColor` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `buetten-creme` | Büttenpapier Creme | Klassisch & warm | `#FCF8F1` | `#261C19` | `#76635B` | `#7A1F30` | `#E5D7C3` |
| `zartes-rose` | Zartes Rosé-Seidenpapier | Zärtlich & poetisch | `#FBF1F2` | `#2E1A1E` | `#7E5A62` | `#9E2A44` | `#EBD3D8` |
| `samtschwarz-gold` | Samtschwarz & Gold | Sinnlich & geheimnisvoll | `#171114` | `#F5ECE4` | `#B8A39B` | `#D8A48F` | `#3D2B33` |
| `bordeaux-samt` | Bordeaux-Samt | Leidenschaftlich | `#2C1118` | `#FBF2EB` | `#D4B4B8` | `#E2BE84` | `#562431` |
| `leinen-elfenbein` | Naturleinen Elfenbein | Minimal & klar | `#F8F7F3` | `#1B1917` | `#66605A` | `#A84A32` | `#DED9CE` |
| `terrakotta-hauch` | Terrakotta-Abendsonne | Warm & mediterran | `#F9EFE8` | `#2A1B16` | `#7B5E52` | `#A3432B` | `#E7CFC0` |
| `lovecraft-arkham` | H.P. Lovecraft · Arkham | Antik-Manuskript & Tiefsee | `#E7E2CE` | `#1A221D` | `#4D5C53` | `#1F4D3F` | `#989F84` |
| `yoga-lotus` | Yoga · Lotus-Leinen | Ruhig, sanft & achtsam | `#F5F6F0` | `#23302A` | `#5D7066` | `#4D7B6A` | `#C8D8CE` |
| `weihnachten-tannengruss` | Weihnachten · Tannengruß | Festlich, warm & golden | `#FCF6EC` | `#261816` | `#6E554B` | `#8E1B24` | `#D4B47C` |
| `fruehling-kirschbluete` | Frühling · Kirschblüte | Zart, blühend & leicht | `#FDF5F7` | `#2D1D24` | `#7D5C6B` | `#C85A7C` | `#EDC9D6` |
| `sommer-sonnenschein` | Sommer · Sonnengold | Warm, hell & strahlend | `#FFFBF0` | `#2E2216` | `#80684E` | `#D97222` | `#F0D5A8` |
| `herbst-laubgold` | Herbst · Ahorngold | Gemütlich & bernsteinwarm | `#FAF1E4` | `#2D1B12` | `#785541` | `#A8491D` | `#DFBF9E` |
| `winter-schneekristall` | Winter · Eisblume | Klar, frostig & geborgen | `#F4F8FC` | `#1B2A3A` | `#566E85` | `#3A6E9E` | `#C5D9EB` |
| `zauberpost-pergament` | Harry Potter · Pergament | Magisch & antik-gold | `#EFE0BC` | `#2B1B12` | `#6E523A` | `#8F1922` | `#C5A267` |
| `poke-liebe-papier` | Pokémon · Poké-Liebe | Verspielt & zuckersüß | `#FFFDF5` | `#25212C` | `#6F6174` | `#D9363E` | `#EBBEBC` |
| `anime-sakura` | Anime · Sakura-Traum | Verträumt, kawaii & pastell | `#FFF5F9` | `#2B1F38` | `#765D88` | `#DF4884` | `#F1BDD4` |
| `mustang-racing` | Ford Mustang · GT-Edition | Sportlich, ikonisch & kraftvoll | `#F5F7FA` | `#17202E` | `#56647A` | `#B81D24` | `#BCC8DA` |
| `motorrad-leder` | Motorrad · Biker-Leder | Freiheit, Asphalt & Chrom | `#1E1A18` | `#F5ECE2` | `#B8A695` | `#E57424` | `#4A3C32` |
| `hdr-mittelerde` | Herr der Ringe · Mittelerde | Episch, antik & goldverziert | `#F0E4C7` | `#2A1D12` | `#6E573E` | `#9A6F26` | `#C9AD74` |
| `avatar-elemente` | Avatar · Vier Elemente | Harmonisch, elementar & klar | `#FBF7EE` | `#23272A` | `#66635A` | `#2A7CA8` | `#D6C7A8` |
| `disney-maerchen` | Disney · Sternenstaub | Märchenhaft, zauberhaft & königlich | `#F8F5FF` | `#1E2242` | `#636894` | `#3A58B8` | `#C9C4EB` |

---

## 6. Backgrounds (20)

| ID | Name | Description | Primary Colors | `isDark` |
| --- | --- | --- | --- | --- |
| `kerzenlicht-samt` | Kerzenlicht auf Samt | Dunkler Bordeaux-Samt im warmen Kerzenschein | `#1B0D12` → `#2D121A` → `#12090B` | `true` |
| `morgenlicht-leinen` | Morgenlicht & Leinen | Sanftes warmes Tageslicht auf Naturpapier | `#F5EEE4` → `#EBE0D1` | `false` |
| `mitternacht-wein` | Mitternacht & Rotwein | Tiefes Nachtschwarz mit sanftem Bordeaux-Schimmer | `#3B1322` → `#120A0D` → `#090608` | `true` |
| `marmor-gold` | Travertin & Goldschimmer | Heller Naturstein mit zarter Wärme | `#F2E4CE` → `#E7DDD0` → `#DFD3C3` | `false` |
| `rose-seide` | Rosé-Seidentuch | Sinnliches Puderröschen mit weichem Verlauf | `#F2DDE1` → `#E7C9D0` → `#DFBCC5` | `false` |
| `lovecraft-rlyeh` | H.P. Lovecraft · Tiefsee-R’lyeh | Kosmisches Smaragd-Nachtblau mit uraltem Sternenglanz | `#091716` → `#0E2326` → `#070F13` | `true` |
| `yoga-morgenruhe` | Yoga · Morgen-Atem | Sanfter Salbei-Nebel mit warmem Sonnenaufgang | `#D9E5DC` → `#E8ECE2` → `#EEDEC8` | `false` |
| `weihnachten-kamin` | Weihnachten · Tannen & Gold | Tiefes Tannengrün mit festlichem Kerzenglanz | `#102B1E` → `#183A2A` → `#0D1E16` | `true` |
| `fruehling-morgentau` | Frühling · Blütenwiese | Zartes Kirschblütenrosa und frisches Frühlingsgrün | `#F6E6EC` → `#EAF4EC` → `#E1EFE6` | `false` |
| `sommer-meer` | Sommer · Mittelmeer | Sonniges Azurblau mit goldenem Sommerlicht | `#1E7BA3` → `#48A8C9` → `#EED4A6` | `true` |
| `herbst-wald` | Herbst · Goldener Wald | Warmes Kastanienbraun, Bernstein und Abendlicht | `#4A2116` → `#7C381D` → `#331710` | `true` |
| `winter-sternennacht` | Winter · Frostnacht | Klares Eisblau und verschneite Winternacht | `#102033` → `#1F3C5B` → `#0E1B2B` | `true` |
| `zauberschloss-nacht` | Harry Potter · Sternenhalle | Verzauberte Nacht mit goldenem Kerzenschimmer | `#10152B` → `#1C1630` → `#0D0B18` | `true` |
| `poke-sternenhimmel` | Pokémon · Pastell-Himmel | Verträumter Abendhimmel in Lavendel & Rosé | `#323E6E` → `#6A4985` → `#E68FA3` | `true` |
| `anime-nachthimmel` | Anime · Sternen-Sakura | Indigo-Nachthimmel mit Sternschnuppen & Kirschblüten-Glanz | `#161838` → `#2C2454` → `#1A1633` | `true` |
| `mustang-asphalt` | Ford Mustang · Mitternachts-Asphalt | Dunkler Rennstrecken-Asphalt mit Rot- & Chrom-Schimmer | `#10151F` → `#1B2433` → `#0C1018` | `true` |
| `motorrad-highway` | Motorrad · Sonnenuntergang Route 66 | Glühender Abendhimmel über dem endlosen Highway | `#1A1210` → `#3E2115` → `#140F0E` | `true` |
| `hdr-auenland` | Herr der Ringe · Mittelerde-Wald | Tiefes Elben-Waldgrün mit warmem Ringgold-Schimmer | `#101F17` → `#1D3426` → `#0C1711` | `true` |
| `avatar-tempel` | Avatar · Harmonie der Elemente | Sanftes Himmelsblau, Morgenlicht & goldene Wolken | `#153447` → `#245770` → `#1B3B45` | `true` |
| `disney-sternenacht` | Disney · Zauberschloss-Nacht | Königliches Märchenblau mit goldenem Feuerwerk-Glanz | `#121D4F` → `#233782` → `#141942` | `true` |

---

## 7. Frames (20)

| ID | Name | Subtitle |
| --- | --- | --- |
| `gold-doppellinie` | Goldene Doppellinie | Feiner Atelier-Rahmen |
| `jugendstil-ecken` | Ornament-Ecken | Romantische Eckverzierungen |
| `samt-borduere` | Sinnliche Bordüre | Zarte Punktreihe & Innenrahmen |
| `botanik-linie` | Zarte Rosen-Linie | Schlanker Rahmen mit Kopf-Ornament |
| `lovecraft-eldritch` | H.P. Lovecraft · Arkham | Kosmische Sterne & antiker Rahmen |
| `yoga-lotusrahmen` | Yoga · Lotus-Rahmen | Harmonische Linien mit Lotus-Zierde |
| `weihnachten-mistel` | Weihnachten · Festrahmen | Goldene Sterne & Fest-Bordüre |
| `fruehling-blueten` | Frühling · Blütenrahmen | Zarte Kirschblüten in den Ecken |
| `sommer-sonnenstrahl` | Sommer · Sonnenrahmen | Warme Sonnen-Ornamente |
| `herbst-laubrahmen` | Herbst · Laubrahmen | Kupferlinien mit Herbstblättern |
| `winter-eisblume` | Winter · Eisblume | Frostige Schneekristall-Ecken |
| `zauber-pergament` | Harry Potter · Zauberrahmen | Goldene Sterne & magische Ecken |
| `poke-herzrahmen` | Pokémon · Herzrahmen | Süße Poké-Herzen in allen Ecken |
| `anime-sternrahmen` | Anime · Sternen-Sakura | Glitzersterne & zarte Blüten-Ecken |
| `mustang-chrom` | Ford Mustang · Chrom-Linie | Sportliche Rennstreifen & Doppelchrom |
| `motorrad-nieten` | Motorrad · Biker-Nieten | Robuster Leder- & Chromnieten-Rahmen |
| `hdr-elbenranke` | Herr der Ringe · Elbenranke | Goldene Elben-Ornamente & Ring-Zierde |
| `avatar-vier-elemente` | Avatar · Vier Elemente | Luft, Wasser, Erde & Feuer in den Ecken |
| `disney-sternenstaub` | Disney · Sternenstaub | Märchenhafte Funkelsterne & Goldbogen |
| `rahmenlos` | Rahmenlos Minimal | Pures Papier, voller Fokus auf Worte |

---

## 8. Stamps (26)

| ID | Name | Category | `valueLabel` | Subtitle | `accentBg` | `accentInk` |
| --- | --- | --- | --- | --- | --- | --- |
| `kuss-rose` | Kuss & Samtrose | Sinnlich | `100 ♥` | Kupferstich-Kunst auf Bütten | `#F4E8D8` | `#7A1F30` |
| `mondlicht-kuss` | Mondlicht-Umarmung | Romantisch | `00:00` | Mitternacht & Goldsichel | `#1C1119` | `#E4C185` |
| `champagner-seide` | Champagner & Seide | Leidenschaft | `PRIVE` | Kerzenlicht & rotes Seidenband | `#F7F1E7` | `#8C1D35` |
| `lovecraft-cthulhu` | Arkham-Post | H.P. Lovecraft | `1928` | Süßer Tiefsee-Cthulhu unter Sternen | `#102825` | `#C8DFC6` |
| `lovecraft-necronomicon` | Miskatonic | H.P. Lovecraft | `ARKHAM` | Uraltes Liebes-Grimoire | `#231E26` | `#DFCAA0` |
| `yoga-lotus` | Lotus-Ruhe | Yoga | `OM ♥` | Aufgehende Lotusblüte im Morgenlicht | `#EAF1EC` | `#355E4E` |
| `weihnachten-tanne` | Weihnachtspost | Weihnachten | `24.12` | Geschmückte Tanne & Weihnachtsstern | `#173B2A` | `#F5D68B` |
| `fruehling-bluete` | Frühlingspost | Jahreszeiten | `MAI ♥` | Zarte rosa Kirschblüte | `#FDF0F4` | `#B8476A` |
| `sommer-sonne` | Sommerpost | Jahreszeiten | `SONNE` | Strahlende Sommersonne & Meer | `#FFF4D4` | `#C86416` |
| `herbst-blatt` | Herbstpost | Jahreszeiten | `OKT ♥` | Goldenes Ahornblatt im Herbstwind | `#F9EAD9` | `#9A3D17` |
| `winter-flocke` | Winterpost | Jahreszeiten | `FROST` | Feiner Schneekristall im Eisblau | `#18334E` | `#D8EEFF` |
| `herzschlag-puls` | Herzschlag | Romantisch | `120 ♥` | Feine Goldlinie auf Bordeaux | `#6B1829` | `#F5DFC2` |
| `verbotene-frucht` | Süße Versuchung | Sinnlich | `18+` | Kirschen & rote Seide | `#241219` | `#E27A8E` |
| `verschlungene-haende` | Berührung | Romantisch | `DU&ICH` | Minimalistische Linienzeichnung | `#EFE7DC` | `#3A231E` |
| `mitternacht-kerze` | Heute Nacht | Leidenschaft | `NACHT` | Flamme im Samtdunkel | `#1D1215` | `#E4BA78` |
| `geheimer-schluessel` | Geheimes Verlangen | Sinnlich | `PRIVAT` | Schlüsselloch & Goldranke | `#3D1521` | `#F1D4A7` |
| `zauber-eule` | Eulenpost | Harry Potter | `9 ¾` | Schnee-Eule mit versiegeltem Brief | `#1D1833` | `#F5D68B` |
| `zauber-liebestrank` | Amortentia | Harry Potter | `MAGIE` | Funkelnder Liebestrank voller Herzen | `#5D1528` | `#FBD1DF` |
| `poke-liebesball` | Liebes-Pokéball | Pokémon | `LV.99` | Rosa Sympathieball mit Herz-Glanz | `#FFF1F4` | `#D12F4B` |
| `poke-pikachu` | Pikachu-Post | Pokémon | `♥ PIKA` | Verliebtes Pikachu mit roten Wangen | `#FFF7D4` | `#7A4809` |
| `anime-sakura` | Sakura-Anime | Anime | `恋 ♥` | Kirschblüten & Sternschnuppen-Post | `#231D46` | `#FFB6D3` |
| `mustang-pony` | Mustang GT | Autos | `V8 ♥` | Wildpferd & Rennstreifen-Marke | `#162542` | `#F0F4FA` |
| `motorrad-chopper` | Biker-Post | Motorrad | `RT 66` | Klassischer Chopper & Freiheit | `#1C1715` | `#F0903C` |
| `hdr-ring` | Der Eine Ring | Herr der Ringe | `MITTEL` | Goldener Ring & Elbensterne | `#1C2E22` | `#F0CC74` |
| `avatar-elemente` | Vier Elemente | Avatar | `AVATAR` | Luft, Wasser, Erde & Feuer vereint | `#193748` | `#F5E4C3` |
| `disney-schloss` | Märchenpost | Disney | `★ WISH` | Zauberschloss unter Sternschnuppe | `#182866` | `#F7D774` |

Postmark: free-text city (`postmarkCity`, max 40 chars, default `"Wien"`).

---

## 9. Wax Seal Colors (22)

| ID | Name | `base` | `highlight` | `shadow` | `emboss` |
| --- | --- | --- | --- | --- | --- |
| `bordeaux` | Bordeauxrot | `#8A1C32` | `#BA3650` | `#530D1B` | `#F6DFC9` |
| `samtschwarz` | Samtschwarz | `#211A1D` | `#3E3237` | `#0D090B` | `#DEC094` |
| `champagner-gold` | Champagner-Gold | `#B68E4C` | `#DCB978` | `#7C5D29` | `#FFF7E6` |
| `rosegold` | Roségold | `#B97876` | `#DDA19E` | `#834B4A` | `#FFF2F0` |
| `nachtviolett` | Nacht-Pflaume | `#4C1D3D` | `#753360` | `#2B0D22` | `#F2D6E6` |
| `elfenbein` | Perlen-Elfenbein | `#DFD4C3` | `#F4EDE1` | `#ADA08C` | `#6C5646` |
| `cthulhu-smaragd` | Lovecraft · Smaragd | `#17473B` | `#2B7260` | `#0B261F` | `#D5E8C8` |
| `yoga-salbei` | Yoga · Salbei-Jade | `#4C7564` | `#71A18D` | `#2C4A3D` | `#F3F7F0` |
| `tannen-gruen` | Weihnachten · Tanne | `#1E4F37` | `#347A58` | `#0F2E1F` | `#F7DF9C` |
| `fruehling-bluetenrosa` | Frühling · Blüte | `#D6708E` | `#F09BB4` | `#99405B` | `#FFF7F9` |
| `sommer-koralle` | Sommer · Koralle | `#DE6344` | `#F68D6F` | `#9A3B22` | `#FFF6E8` |
| `herbst-kupfer` | Herbst · Kupfer | `#A64B23` | `#D17042` | `#6B2B10` | `#FCEBD5` |
| `winter-eisblau` | Winter · Eisblau | `#3C6F9C` | `#679BC9` | `#1F4466` | `#EEF7FF` |
| `hogwarts-scharlach` | Zauber-Scharlach | `#9B1422` | `#CB2E3E` | `#5C0811` | `#F9E0A2` |
| `poke-rubin` | Poké-Rubinrot | `#D42A34` | `#F05660` | `#8A141C` | `#FFF6DE` |
| `pikachu-gold` | Pikachu-Gold | `#E2AE1E` | `#F8D460` | `#9B6F08` | `#4A2B0A` |
| `anime-sakura` | Anime · Sakura-Pink | `#DF5A94` | `#F788B8` | `#992D5D` | `#FFF5FA` |
| `mustang-rot` | Mustang · Race-Red | `#B81D24` | `#E34048` | `#730D12` | `#F2F5FA` |
| `harley-orange` | Motorrad · Biker-Orange | `#D66418` | `#F58A42` | `#8A3B08` | `#1E1612` |
| `hdr-ringgold` | Herr der Ringe · Ringgold | `#B88928` | `#E6BD5A` | `#755310` | `#FFF7DF` |
| `avatar-luftblau` | Avatar · Luftnomaden-Blau | `#2D82B5` | `#5EB2E2` | `#174C6E` | `#F7F2E4` |
| `disney-koenigsblau` | Disney · Märchenblau | `#2B48A8` | `#5273DB` | `#162766` | `#FBE08B` |

---

## 10. Wax Seal Motifs / Emblems (28)

| ID | Name |
| --- | --- |
| `herz` | Herz |
| `lippen` | Kusslippen |
| `rose` | Rose |
| `flamme` | Leidenschaft |
| `schluessel` | Geheimnis |
| `unendlich` | Für immer |
| `initialen` | Eigene Initialen (`sealInitials`, max 6 chars) |
| `anime-sakura` | Anime · Sakura & Stern |
| `mustang-pony` | Ford Mustang · Wildpferd |
| `motorrad-fluegel` | Motorrad · Flügelrad |
| `hdr-ring` | Herr der Ringe · Der Ring |
| `avatar-elemente` | Avatar · Vier Elemente |
| `disney-schloss` | Disney · Märchenschloss |
| `lovecraft-cthulhu` | Lovecraft · Cthulhu |
| `lovecraft-stern` | Lovecraft · Älteres Zeichen |
| `yoga-lotus` | Yoga · Lotusblüte |
| `yoga-om` | Yoga · Om-Zeichen |
| `weihnachten-stern` | Weihnachten · Stern |
| `weihnachten-tanne` | Weihnachten · Tannenbaum |
| `fruehling-bluete` | Frühling · Kirschblüte |
| `sommer-sonne` | Sommer · Sonne |
| `herbst-blatt` | Herbst · Ahornblatt |
| `winter-flocke` | Winter · Schneeflocke |
| `zauber-wappen` | Harry Potter · Wappen |
| `zauber-brille` | Harry · Blitz & Brille |
| `zauber-herz` | Zauber-Heiligtümer |
| `poke-herzball` | Pokémon · Herz-Ball |
| `poke-pikachu` | Pokémon · Pikachu-Herz |

---

## 11. Stickers (118 across 16 categories)

Default placement values when adding a sticker: `x = 50`, `y = 50`, `scale = 1.0`, `rotation = 0`.
Max 24 stickers on the letter (`stickers`) and max 24 on the envelope (`envelopeStickers`).

| ID | Label | Category | Kind | `displayText` | `color` | `bg` |
| --- | --- | --- | --- | --- | --- | --- |
| `an-chibi-herz` | Chibi-Herz | Anime | `symbol` | — | `#E24E87` | — |
| `an-torii` | Sakura-Torii | Anime | `symbol` | — | `#C92B3E` | — |
| `an-ramen` | Liebes-Ramen | Anime | `symbol` | — | `#D96B27` | — |
| `an-katze` | Glückskatze Neko | Anime | `symbol` | — | `#E29838` | — |
| `badge-an-daisuki` | Daisuki ♥ | Anime | `badge` | `Daisuki! ♥ (Ich liebe dich)` | `#FFF4F8` | `#C93874` |
| `mu-mustang` | Ford Mustang Fastback | Autos | `symbol` | — | `#B81D24` | — |
| `mu-pony` | Mustang-Wildpferd | Autos | `symbol` | — | `#1E345A` | — |
| `mu-tacho` | Vollgas-Tacho | Autos | `symbol` | — | `#C62828` | — |
| `mu-v8` | V8-Herz | Autos | `symbol` | — | `#24344D` | — |
| `badge-mu-mustang` | Mein Traumwagen | Autos | `badge` | `Herz auf 8 Zylindern ♥` | `#F4F7FC` | `#162542` |
| `mo-chopper` | Classic Chopper | Motorrad | `symbol` | — | `#D66418` | — |
| `mo-helm` | Biker-Helm | Motorrad | `symbol` | — | `#2B2522` | — |
| `mo-fluegelrad` | Flügelrad | Motorrad | `symbol` | — | `#C9953B` | — |
| `mo-route66` | Route 66 Schild | Motorrad | `symbol` | — | `#1F1B1A` | — |
| `badge-mo-ride` | Ride Together | Motorrad | `badge` | `Ride Together Forever ♥` | `#FDE9D2` | `#211915` |
| `hr-ring` | Der Eine Ring | Herr der Ringe | `symbol` | — | `#C9962B` | — |
| `hr-baum` | Weißer Baum | Herr der Ringe | `symbol` | — | `#3E5B48` | — |
| `hr-auenland` | Hobbit-Tür | Herr der Ringe | `symbol` | — | `#3B7A4A` | — |
| `hr-blatt` | Elben-Brosche | Herr der Ringe | `symbol` | — | `#2F6F4E` | — |
| `badge-hr-einring` | Mein Schatz | Herr der Ringe | `badge` | `Ein Herz, sie zu binden ♥` | `#FCE9B8` | `#243628` |
| `av-elemente` | 4-Elemente-Kreis | Avatar | `symbol` | — | `#2A7CA8` | — |
| `av-bison` | Himmelsbison | Avatar | `symbol` | — | `#7D6852` | — |
| `av-lotus` | Weißer Lotus | Avatar | `symbol` | — | `#B5893E` | — |
| `av-pfeil` | Luftbändiger-Pfeil | Avatar | `symbol` | — | `#2E98D4` | — |
| `badge-av-elemente` | Mein Gleichgewicht | Avatar | `badge` | `Du bist mein Gleichgewicht ✦` | `#FFF7E8` | `#215B78` |
| `ds-schloss` | Märchenschloss | Disney | `symbol` | — | `#3A58B8` | — |
| `ds-rose` | Verzauberte Rose | Disney | `symbol` | — | `#C62442` | — |
| `ds-krone` | Märchen-Krone | Disney | `symbol` | — | `#D9A426` | — |
| `ds-schuh` | Gläserner Schuh | Disney | `symbol` | — | `#5FA6DE` | — |
| `badge-ds-traum` | Wie im Märchen | Disney | `badge` | `Und sie lebten glücklich … ♥` | `#FCE79C` | `#1D2F73` |
| `lc-cthulhu` | Verliebter Cthulhu | H.P. Lovecraft | `symbol` | — | `#246B57` | — |
| `lc-necronomicon` | Liebes-Grimoire | H.P. Lovecraft | `symbol` | — | `#3E2D24` | — |
| `lc-tentakel-herz` | Tentakel-Herz | H.P. Lovecraft | `symbol` | — | `#1F5C4E` | — |
| `lc-laterne` | Arkham-Laterne | H.P. Lovecraft | `symbol` | — | `#B58B3B` | — |
| `lc-sternenauge` | Kosmisches Auge | H.P. Lovecraft | `symbol` | — | `#2D5A52` | — |
| `badge-lc-tiefsee` | Aus den Tiefen | H.P. Lovecraft | `badge` | `Aus den Tiefen meines Herzens` | `#D7E8CF` | `#112E28` |
| `badge-lc-sterne` | Wenn die Sterne stehen | H.P. Lovecraft | `badge` | `Wenn die Sterne richtig stehen ♥` | `#1B3A31` | `#EAE4CF` |
| `yg-lotus` | Lotusblüte | Yoga | `symbol` | — | `#4E7D6A` | — |
| `yg-meditation` | Achtsamkeit | Yoga | `symbol` | — | `#5A7B6B` | — |
| `yg-om` | Om-Symbol | Yoga | `symbol` | — | `#B88446` | — |
| `yg-sonne-mond` | Sonne & Mond | Yoga | `symbol` | — | `#C68F46` | — |
| `badge-yg-namaste` | Namasté | Yoga | `badge` | `Namasté, mein Herz` | `#2F5446` | `#EEF4EF` |
| `badge-yg-atem` | Du bist meine Ruhe | Yoga | `badge` | `Du bist meine Ruhe ✦` | `#F5F7F2` | `#456D5C` |
| `xm-mistelzweig` | Mistelzweig | Weihnachten | `symbol` | — | `#235E3C` | — |
| `xm-tanne` | Weihnachtsbaum | Weihnachten | `symbol` | — | `#1E5636` | — |
| `xm-lebkuchen` | Lebkuchenherz | Weihnachten | `symbol` | — | `#9E5B32` | — |
| `xm-rentier` | Süßes Rentier | Weihnachten | `symbol` | — | `#8C5430` | — |
| `xm-geschenk` | Liebesgeschenk | Weihnachten | `symbol` | — | `#A31F2C` | — |
| `badge-xm-frohe` | Frohe Weihnachten | Weihnachten | `badge` | `Frohe Weihnachten ♥` | `#FBF0D4` | `#8E1B24` |
| `badge-xm-mistel` | Unterm Mistelzweig | Weihnachten | `badge` | `Kuss unterm Mistelzweig` | `#F4E4BA` | `#1B4A32` |
| `sn-kirschbluete` | Kirschblüte (Frühling) | Jahreszeiten | `symbol` | — | `#E0789C` | — |
| `sn-schmetterling` | Schmetterling (Frühling) | Jahreszeiten | `symbol` | — | `#D46E9B` | — |
| `sn-tulpe` | Tulpe (Frühling) | Jahreszeiten | `symbol` | — | `#D94B72` | — |
| `sn-sonne` | Sonne (Sommer) | Jahreszeiten | `symbol` | — | `#EFA320` | — |
| `sn-muschel` | Herz-Muschel (Sommer) | Jahreszeiten | `symbol` | — | `#E38A78` | — |
| `sn-eis` | Sommer-Eis (Sommer) | Jahreszeiten | `symbol` | — | `#F0759A` | — |
| `sn-ahornblatt` | Ahornblatt (Herbst) | Jahreszeiten | `symbol` | — | `#C45320` | — |
| `sn-kuerbis` | Kuschel-Kürbis (Herbst) | Jahreszeiten | `symbol` | — | `#DF6E24` | — |
| `sn-herbsttee` | Herbst-Tee (Herbst) | Jahreszeiten | `symbol` | — | `#9E4B28` | — |
| `sn-schneeflocke` | Schneeflocke (Winter) | Jahreszeiten | `symbol` | — | `#4E8AC2` | — |
| `sn-schneemann` | Schneemann (Winter) | Jahreszeiten | `symbol` | — | `#3B6F9C` | — |
| `sn-faeustlinge` | Fäustlinge (Winter) | Jahreszeiten | `symbol` | — | `#C6384B` | — |
| `badge-sn-fruehling` | Frühlingsgefühle | Jahreszeiten | `badge` | `Frühlingsgefühle mit dir` | `#A33E62` | `#FDF0F5` |
| `badge-sn-sommer` | Mein Sonnenschein | Jahreszeiten | `badge` | `Mein Sonnenschein ☀` | `#8A480E` | `#FFF4D4` |
| `badge-sn-herbst` | Goldene Zeit | Jahreszeiten | `badge` | `Goldene Herbstzeit ♥` | `#FAF0E2` | `#9C421A` |
| `badge-sn-winter` | Du wärmst mein Herz | Jahreszeiten | `badge` | `Du wärmst mein Herz ❄` | `#F2F8FF` | `#2B567D` |
| `hp-harry` | Verliebter Harry | Harry Potter | `symbol` | — | `#8F1922` | — |
| `hp-hermine` | Verliebte Hermine | Harry Potter | `symbol` | — | `#7D3A28` | — |
| `hp-ron` | Verliebter Ron | Harry Potter | `symbol` | — | `#C7522A` | — |
| `hp-hedwig` | Liebes-Hedwig | Harry Potter | `symbol` | — | `#5A4738` | — |
| `hp-dobby` | Süßer Dobby | Harry Potter | `symbol` | — | `#8A6B52` | — |
| `hp-luna` | Verträumte Luna | Harry Potter | `symbol` | — | `#B5487A` | — |
| `hp-liebestrank` | Amortentia | Harry Potter | `symbol` | — | `#D63D72` | — |
| `hp-schnatz` | Herz-Schnatz | Harry Potter | `symbol` | — | `#C7962E` | — |
| `badge-hp-immer` | Immer. ♥ | Harry Potter | `badge` | `Nach all dieser Zeit? Immer. ♥` | `#F7E2AA` | `#5B111C` |
| `badge-hp-verzaubert` | Du verzauberst mich | Harry Potter | `badge` | `Du hast mich verzaubert ✨` | `#6E1823` | `#F7EBD0` |
| `pk-pikachu` | Verliebtes Pikachu | Pokémon | `symbol` | — | `#E8B61F` | — |
| `pk-glumanda` | Verliebtes Glumanda | Pokémon | `symbol` | — | `#EB6E2D` | — |
| `pk-schiggy` | Verliebtes Schiggy | Pokémon | `symbol` | — | `#4AA8D8` | — |
| `pk-bisasam` | Verliebtes Bisasam | Pokémon | `symbol` | — | `#4CA682` | — |
| `pk-evoli` | Kuschel-Evoli | Pokémon | `symbol` | — | `#B97A45` | — |
| `pk-pummeluff` | Süßes Pummeluff | Pokémon | `symbol` | — | `#EE8AB2` | — |
| `pk-liebesball` | Liebes-Pokéball | Pokémon | `symbol` | — | `#DF4873` | — |
| `badge-pk-waehle-dich` | Ich wähle dich! | Pokémon | `badge` | `Ich wähle dich! ♥` | `#FFF7E8` | `#D42A34` |
| `rose-blüte` | Samtrose | Liebe | `symbol` | — | `#8C1D35` | — |
| `doppelherz` | Zwei Herzen | Liebe | `symbol` | — | `#B02543` | — |
| `mond-sterne` | Mondlicht | Liebe | `symbol` | — | `#C59B5F` | — |
| `schluessel-herz` | Herz-Schlüssel | Liebe | `symbol` | — | `#B68A45` | — |
| `kussabdruck` | Kussabdruck | Leidenschaft | `symbol` | — | `#A31B38` | — |
| `flammenherz` | Brennendes Herz | Leidenschaft | `symbol` | — | `#C4283D` | — |
| `kerze` | Kerzenschein | Leidenschaft | `symbol` | — | `#C69249` | — |
| `champagner` | Champagner | Leidenschaft | `symbol` | — | `#B88944` | — |
| `weinglas-kuss` | Rotwein & Kuss | Leidenschaft | `symbol` | — | `#8F1934` | — |
| `erdbeere-schoko` | Schoko-Erdbeere | Leidenschaft | `symbol` | — | `#A61E37` | — |
| `korsett` | Spitzen-Korsett | Lust & Sexy | `symbol` | — | `#8E1734` | — |
| `high-heel` | Roter Stiletto | Lust & Sexy | `symbol` | — | `#B01E3A` | — |
| `augenbinde` | Seiden-Augenbinde | Lust & Sexy | `symbol` | — | `#2D141E` | — |
| `handschellen-seide` | Samt-Fesseln | Lust & Sexy | `symbol` | — | `#7D1930` | — |
| `spitzenband` | Strumpfband | Lust & Sexy | `symbol` | — | `#9E2240` | — |
| `kirschen` | Süße Versuchung | Lust & Sexy | `symbol` | — | `#B21C38` | — |
| `seidenband` | Seidenschleife | Lust & Sexy | `symbol` | — | `#8A1C32` | — |
| `feder` | Zarte Feder | Lust & Sexy | `symbol` | — | `#7D5C49` | — |
| `badge-nur-fuer-dich` | Nur für dich | Botschaft | `badge` | `Nur für dich` | `#7A1F30` | `#FDF5F0` |
| `badge-vermisse-dich` | Ich vermisse dich | Botschaft | `badge` | `Vermisse dich` | `#8A3B28` | `#FAF0E8` |
| `badge-fuer-immer` | Für immer dein | Botschaft | `badge` | `Für immer dein` | `#6E1B2B` | `#FAF1F3` |
| `badge-nur-wir-zwei` | Nur wir zwei | Botschaft | `badge` | `Nur wir zwei` | `#5E232E` | `#F9F0EA` |
| `badge-ganz-mein` | Ganz mein | Botschaft | `badge` | `Ganz mein` | `#FAF0E6` | `#6E182B` |
| `badge-heute-nacht` | Heute Nacht | Leidenschaft | `badge` | `Heute Nacht` | `#F6E8DE` | `#2A1019` |
| `badge-kuss` | Küss mich | Leidenschaft | `badge` | `Küss mich` | `#FFF5F6` | `#9C1F3B` |
| `badge-komm-naeher` | Komm näher | Leidenschaft | `badge` | `Komm näher` | `#F5DFC8` | `#4E1322` |
| `badge-verlangen` | Pures Verlangen | Leidenschaft | `badge` | `Pures Verlangen` | `#E8C58E` | `#211017` |
| `badge-haut-an-haut` | Haut an Haut | Leidenschaft | `badge` | `Haut an Haut` | `#7A1F30` | `#FBF0EE` |
| `badge-lust-auf-dich` | Lust auf dich | Lust & Sexy | `badge` | `Lust auf dich` | `#FFF4F6` | `#A11937` |
| `badge-heiss-auf-dich` | Heiß auf dich | Lust & Sexy | `badge` | `Heiß auf dich` | `#FBE5C8` | `#7D1429` |
| `badge-spaeter-im-bett` | Später im Bett | Lust & Sexy | `badge` | `Später im Bett` | `#F4D8C6` | `#1F0F16` |
| `badge-ohne-regeln` | Ohne Regeln | Lust & Sexy | `badge` | `Ohne Regeln` | `#E6C287` | `#180D12` |
| `badge-verfuehrerisch` | Verführerisch | Lust & Sexy | `badge` | `Verführerisch` | `#FFF2F4` | `#8B1A3A` |
| `badge-geheimnis` | Streng geheim · 18+ | Lust & Sexy | `badge` | `Streng geheim · 18+` | `#E3C188` | `#1D1317` |

*(Note: watch out for the exact non-ASCII ID `rose-blüte` in the upstream `catalog.ts` — keep it verbatim for web parity!)*

---

## 12. Photo Frames (5), Photo Filters (6), Poem Moods (5) & Styles (4)

### Photo Frames
| ID | Name | Subtitle |
| --- | --- | --- |
| `polaroid` | Klassisches Polaroid | Breiter unterer Rand für Handschrift |
| `samt-polaroid` | Nacht-Polaroid | Dunkler Samtrahmen mit Goldschrift |
| `filmstreifen` | 35mm-Film | Analoger Kinolook mit Perforation |
| `gold-atelier` | Gold-Atelier | Feiner Doppellinien-Rahmen auf Bütten |
| `postkarte` | Liebes-Postkarte | Schlanker Rand mit Stempel-Ecke |

### Photo Filters
| ID | Name |
| --- | --- |
| `original` | Natürlich |
| `kerzenlicht` | Kerzenlicht |
| `rose-schimmer` | Rosé-Schimmer |
| `noir` | Sinnliches Noir |
| `samt-abend` | Samt-Abend |
| `nostalgie` | Nostalgie 1978 |

### Poem Moods
1. `Romantisch & zärtlich`
2. `Sinnlich & verführerisch`
3. `Leidenschaftlich & prickelnd`
4. `Sehnsüchtig & tiefgründig`
5. `Verspielt & charmant`

### Poem Styles
1. `Sanft gereimt (Kreuzreim)`
2. `Moderne freie Verse`
3. `Klassisches Liebes-Sonett`
4. `Kurzes sinnliches Flüstern`
