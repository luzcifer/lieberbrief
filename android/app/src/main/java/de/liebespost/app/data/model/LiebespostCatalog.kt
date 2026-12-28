package de.liebespost.app.data.model

/**
 * Complete design catalog for Liebespost (`luzcifer/lieberbrief`),
 * generated directly from `docs/CATALOG_SPEC.md`.
 *
 * Exact counts:
 * - 3 themes
 * - 9 fonts
 * - 17 design presets
 * - 21 papers
 * - 20 backgrounds
 * - 20 frames
 * - 26 stamps
 * - 22 wax seal colors
 * - 28 wax seal motifs (emblems)
 * - 118 stickers (across 16 categories; exact upstream IDs incl. `rose-blüte`)
 * - 5 photo frames, 6 photo filters, 5 poem moods, 4 poem styles
 */

data class CatalogTheme(
    val id: String,
    val name: String,
    val subtitle: String,
    val swatches: List<String>,
)

data class CatalogFont(
    val id: String,
    val name: String,
    val headingFontFamily: String,
    val bodyFontFamily: String,
    val isItalic: Boolean = false,
)

data class CatalogPreset(
    val id: String,
    val name: String,
    val subtitle: String,
    val swatches: List<String>,
    val paperId: String,
    val backgroundId: String,
    val frameId: String,
    val stampId: String,
    val sealColorId: String,
    val sealMotifId: String,
    val fontStyle: String,
    val postmarkCity: String? = null,
)

data class CatalogPaper(
    val id: String,
    val name: String,
    val mood: String,
    val bgColor: String,
    val textColor: String,
    val mutedColor: String,
    val accentColor: String,
    val borderColor: String,
)

data class CatalogBackground(
    val id: String,
    val name: String,
    val description: String,
    val colors: List<String>,
    val isDark: Boolean,
)

data class CatalogFrame(
    val id: String,
    val name: String,
    val subtitle: String,
)

data class CatalogStamp(
    val id: String,
    val name: String,
    val category: String,
    val valueLabel: String,
    val subtitle: String,
    val accentBg: String,
    val accentInk: String,
)

data class CatalogSealColor(
    val id: String,
    val name: String,
    val base: String,
    val highlight: String,
    val shadow: String,
    val emboss: String,
)

data class CatalogSealMotif(
    val id: String,
    val name: String,
)

data class CatalogSticker(
    val id: String,
    val label: String,
    val category: String,
    val kind: String, // "symbol" or "badge"
    val displayText: String? = null,
    val color: String,
    val bg: String? = null,
)

data class CatalogPhotoFrame(
    val id: String,
    val name: String,
    val subtitle: String,
)

data class CatalogPhotoFilter(
    val id: String,
    val name: String,
)

object LiebespostCatalog {

    val themes: List<CatalogTheme> = listOf(
        CatalogTheme("atelier", "Briefpapier-Atelier", "Warmes Creme, Bordeaux & Champagner-Gold", listOf("#FAF6F0", "#7A1F30", "#B89352")),
        CatalogTheme("nacht", "Sinnliches Nacht-Atelier", "Samtschwarz, Tiefrot & Roségold", listOf("#0F0B0D", "#C93356", "#D8A48F")),
        CatalogTheme("editorial", "Zartes Editorial", "Elfenbein, Terrakotta & Tiefe Tinte", listOf("#F7F5F0", "#A84A32", "#1A1715")),
    )

    val fonts: List<CatalogFont> = listOf(
        CatalogFont("serif", "Klassisch Serif", "Cormorant Garamond", "Cormorant Garamond"),
        CatalogFont("italic", "Kursiv Romantisch", "Cormorant Garamond", "Cormorant Garamond", isItalic = true),
        CatalogFont("sans", "Modern Sans", "Plus Jakarta Sans", "Plus Jakarta Sans"),
        CatalogFont("lovecraft", "H.P. Lovecraft / Antik", "IM Fell English", "IM Fell English"),
        CatalogFont("disney", "Disney / Märchen", "Berkshire Swash", "Berkshire Swash"),
        CatalogFont("comic", "Comic", "Bangers", "Comic Neue"),
        CatalogFont("harley", "Motorrad / Mustang", "Rye", "Oswald"),
        CatalogFont("hdr", "Herr der Ringe", "Uncial Antiqua", "Cinzel"),
        CatalogFont("anime", "Anime / Rund", "M PLUS Rounded 1c", "M PLUS Rounded 1c"),
    )

    val presets: List<CatalogPreset> = listOf(
        CatalogPreset("anime", "Anime & Sakura", "Kirschblüten-Himmel, Anime-Schrift & Kawaii-Siegel", listOf("#FFF4F8", "#E24E87", "#5E68B8"), "anime-sakura", "anime-nachthimmel", "anime-sternrahmen", "anime-sakura", "anime-sakura", "anime-sakura", "anime", "Tokio"),
        CatalogPreset("mustang", "Ford Mustang", "Racing-Stripes, Pony-Siegel & Chrom-Rahmen", listOf("#F6F7FA", "#B81D24", "#1A2D4F"), "mustang-racing", "mustang-asphalt", "mustang-chrom", "mustang-pony", "mustang-rot", "mustang-pony", "harley", "Detroit"),
        CatalogPreset("motorrad", "Motorrad & Route 66", "Biker-Leder, Harley-Schrift & Flügelrad-Siegel", listOf("#1E1A18", "#E06B1F", "#C7A15A"), "motorrad-leder", "motorrad-highway", "motorrad-nieten", "motorrad-chopper", "harley-orange", "motorrad-fluegel", "harley", "Route 66"),
        CatalogPreset("herr-der-ringe", "Herr der Ringe", "Mittelerde-Pergament, HdR-Schrift & Ring-Siegel", listOf("#EFE3C4", "#9A6F26", "#2C4A34"), "hdr-mittelerde", "hdr-auenland", "hdr-elbenranke", "hdr-ring", "hdr-ringgold", "hdr-ring", "hdr", "Auenland"),
        CatalogPreset("avatar", "Avatar · 4 Elemente", "Luft, Wasser, Erde & Feuer im Gleichgewicht", listOf("#FBF6EA", "#2A7CA8", "#D96B27"), "avatar-elemente", "avatar-tempel", "avatar-vier-elemente", "avatar-elemente", "avatar-luftblau", "avatar-elemente", "serif", "Ba Sing Se"),
        CatalogPreset("disney", "Disney · Märchen", "Sternenstaub-Papier, Märchen-Schrift & Schloss-Siegel", listOf("#F8F5FF", "#3A58B8", "#E5B43B"), "disney-maerchen", "disney-sternenacht", "disney-sternenstaub", "disney-schloss", "disney-koenigsblau", "disney-schloss", "disney", "Märchenland"),
        CatalogPreset("lovecraft", "H.P. Lovecraft", "Arkham-Pergament, Schriftart & Cthulhu-Siegel", listOf("#E7E2CE", "#1F4D3F", "#23313B"), "lovecraft-arkham", "lovecraft-rlyeh", "lovecraft-eldritch", "lovecraft-cthulhu", "cthulhu-smaragd", "lovecraft-cthulhu", "lovecraft", "Arkham"),
        CatalogPreset("yoga", "Yoga & Achtsamkeit", "Lotus-Leinen, Salbei & Ruhe-Siegel", listOf("#F5F6F0", "#4D7B6A", "#D9A773"), "yoga-lotus", "yoga-morgenruhe", "yoga-lotusrahmen", "yoga-lotus", "yoga-salbei", "yoga-lotus", "serif", "Namasté"),
        CatalogPreset("weihnachten", "Weihnachten", "Tannengruß, Festrahmen & Stern-Siegel", listOf("#FCF6EC", "#8E1B24", "#1E4F37"), "weihnachten-tannengruss", "weihnachten-kamin", "weihnachten-mistel", "weihnachten-tanne", "tannen-gruen", "weihnachten-stern", "serif", "Nordpol"),
        CatalogPreset("fruehling", "Frühling", "Kirschblüten-Papier & Blüten-Siegel", listOf("#FDF5F7", "#C85A7C", "#8AB593"), "fruehling-kirschbluete", "fruehling-morgentau", "fruehling-blueten", "fruehling-bluete", "fruehling-bluetenrosa", "fruehling-bluete", "italic", "Blütenhain"),
        CatalogPreset("sommer", "Sommer", "Sonnengold, Mittelmeer & Sonnen-Siegel", listOf("#FFFBF0", "#DE6344", "#F4C142"), "sommer-sonnenschein", "sommer-meer", "sommer-sonnenstrahl", "sommer-sonne", "sommer-koralle", "sommer-sonne", "sans", "Sonnenküste"),
        CatalogPreset("herbst", "Herbst", "Ahorn-Papier, Goldwald & Kupfer-Siegel", listOf("#FAF1E4", "#A8491D", "#D99338"), "herbst-laubgold", "herbst-wald", "herbst-laubrahmen", "herbst-blatt", "herbst-kupfer", "herbst-blatt", "serif", "Goldwald"),
        CatalogPreset("winter", "Winter", "Eisblumen-Papier & Schneekristall-Siegel", listOf("#F4F8FC", "#3C6F9C", "#1D2D44"), "winter-schneekristall", "winter-sternennacht", "winter-eisblume", "winter-flocke", "winter-eisblau", "winter-flocke", "serif", "Wintertal"),
        CatalogPreset("harry-potter", "Harry Potter", "Pergament, Eulenpost & Zauber-Siegel", listOf("#EFE0BC", "#9B1422", "#C59A46"), "zauberpost-pergament", "zauberschloss-nacht", "zauber-pergament", "zauber-eule", "hogwarts-scharlach", "zauber-wappen", "serif", "Hogwarts"),
        CatalogPreset("pokemon", "Pokémon", "Poké-Liebe Papier, Liebesball & Siegel", listOf("#FFF7E4", "#D9363E", "#F2C138"), "poke-liebe-papier", "poke-sternenhimmel", "poke-herzrahmen", "poke-liebesball", "poke-rubin", "poke-herzball", "sans", "Alabastia"),
        CatalogPreset("atelier-klassik", "Atelier-Klassik", "Büttenpapier Creme & Bordeaux-Siegel", listOf("#FCF8F1", "#7A1F30", "#B89352"), "buetten-creme", "kerzenlicht-samt", "gold-doppellinie", "kuss-rose", "bordeaux", "herz", "serif", null),
        CatalogPreset("sinnliche-nacht", "Sinnliche Nacht", "Samtschwarz, Gold & Mitternacht", listOf("#171114", "#C93356", "#D8A48F"), "samtschwarz-gold", "mitternacht-wein", "jugendstil-ecken", "mondlicht-kuss", "samtschwarz", "lippen", "italic", null),
    )

    val papers: List<CatalogPaper> = listOf(
        CatalogPaper("buetten-creme", "Büttenpapier Creme", "Klassisch & warm", "#FCF8F1", "#261C19", "#76635B", "#7A1F30", "#E5D7C3"),
        CatalogPaper("zartes-rose", "Zartes Rosé-Seidenpapier", "Zärtlich & poetisch", "#FBF1F2", "#2E1A1E", "#7E5A62", "#9E2A44", "#EBD3D8"),
        CatalogPaper("samtschwarz-gold", "Samtschwarz & Gold", "Sinnlich & geheimnisvoll", "#171114", "#F5ECE4", "#B8A39B", "#D8A48F", "#3D2B33"),
        CatalogPaper("bordeaux-samt", "Bordeaux-Samt", "Leidenschaftlich", "#2C1118", "#FBF2EB", "#D4B4B8", "#E2BE84", "#562431"),
        CatalogPaper("leinen-elfenbein", "Naturleinen Elfenbein", "Minimal & klar", "#F8F7F3", "#1B1917", "#66605A", "#A84A32", "#DED9CE"),
        CatalogPaper("terrakotta-hauch", "Terrakotta-Abendsonne", "Warm & mediterran", "#F9EFE8", "#2A1B16", "#7B5E52", "#A3432B", "#E7CFC0"),
        CatalogPaper("lovecraft-arkham", "H.P. Lovecraft · Arkham", "Antik-Manuskript & Tiefsee", "#E7E2CE", "#1A221D", "#4D5C53", "#1F4D3F", "#989F84"),
        CatalogPaper("yoga-lotus", "Yoga · Lotus-Leinen", "Ruhig, sanft & achtsam", "#F5F6F0", "#23302A", "#5D7066", "#4D7B6A", "#C8D8CE"),
        CatalogPaper("weihnachten-tannengruss", "Weihnachten · Tannengruß", "Festlich, warm & golden", "#FCF6EC", "#261816", "#6E554B", "#8E1B24", "#D4B47C"),
        CatalogPaper("fruehling-kirschbluete", "Frühling · Kirschblüte", "Zart, blühend & leicht", "#FDF5F7", "#2D1D24", "#7D5C6B", "#C85A7C", "#EDC9D6"),
        CatalogPaper("sommer-sonnenschein", "Sommer · Sonnengold", "Warm, hell & strahlend", "#FFFBF0", "#2E2216", "#80684E", "#D97222", "#F0D5A8"),
        CatalogPaper("herbst-laubgold", "Herbst · Ahorngold", "Gemütlich & bernsteinwarm", "#FAF1E4", "#2D1B12", "#785541", "#A8491D", "#DFBF9E"),
        CatalogPaper("winter-schneekristall", "Winter · Eisblume", "Klar, frostig & geborgen", "#F4F8FC", "#1B2A3A", "#566E85", "#3A6E9E", "#C5D9EB"),
        CatalogPaper("zauberpost-pergament", "Harry Potter · Pergament", "Magisch & antik-gold", "#EFE0BC", "#2B1B12", "#6E523A", "#8F1922", "#C5A267"),
        CatalogPaper("poke-liebe-papier", "Pokémon · Poké-Liebe", "Verspielt & zuckersüß", "#FFFDF5", "#25212C", "#6F6174", "#D9363E", "#EBBEBC"),
        CatalogPaper("anime-sakura", "Anime · Sakura-Traum", "Verträumt, kawaii & pastell", "#FFF5F9", "#2B1F38", "#765D88", "#DF4884", "#F1BDD4"),
        CatalogPaper("mustang-racing", "Ford Mustang · GT-Edition", "Sportlich, ikonisch & kraftvoll", "#F5F7FA", "#17202E", "#56647A", "#B81D24", "#BCC8DA"),
        CatalogPaper("motorrad-leder", "Motorrad · Biker-Leder", "Freiheit, Asphalt & Chrom", "#1E1A18", "#F5ECE2", "#B8A695", "#E57424", "#4A3C32"),
        CatalogPaper("hdr-mittelerde", "Herr der Ringe · Mittelerde", "Episch, antik & goldverziert", "#F0E4C7", "#2A1D12", "#6E573E", "#9A6F26", "#C9AD74"),
        CatalogPaper("avatar-elemente", "Avatar · Vier Elemente", "Harmonisch, elementar & klar", "#FBF7EE", "#23272A", "#66635A", "#2A7CA8", "#D6C7A8"),
        CatalogPaper("disney-maerchen", "Disney · Sternenstaub", "Märchenhaft, zauberhaft & königlich", "#F8F5FF", "#1E2242", "#636894", "#3A58B8", "#C9C4EB"),
    )

    val backgrounds: List<CatalogBackground> = listOf(
        CatalogBackground("kerzenlicht-samt", "Kerzenlicht auf Samt", "Dunkler Bordeaux-Samt im warmen Kerzenschein", listOf("#1B0D12", "#2D121A", "#12090B"), true),
        CatalogBackground("morgenlicht-leinen", "Morgenlicht & Leinen", "Sanftes warmes Tageslicht auf Naturpapier", listOf("#F5EEE4", "#EBE0D1"), false),
        CatalogBackground("mitternacht-wein", "Mitternacht & Rotwein", "Tiefes Nachtschwarz mit sanftem Bordeaux-Schimmer", listOf("#3B1322", "#120A0D", "#090608"), true),
        CatalogBackground("marmor-gold", "Travertin & Goldschimmer", "Heller Naturstein mit zarter Wärme", listOf("#F2E4CE", "#E7DDD0", "#DFD3C3"), false),
        CatalogBackground("rose-seide", "Rosé-Seidentuch", "Sinnliches Puderröschen mit weichem Verlauf", listOf("#F2DDE1", "#E7C9D0", "#DFBCC5"), false),
        CatalogBackground("lovecraft-rlyeh", "H.P. Lovecraft · Tiefsee-R’lyeh", "Kosmisches Smaragd-Nachtblau mit uraltem Sternenglanz", listOf("#091716", "#0E2326", "#070F13"), true),
        CatalogBackground("yoga-morgenruhe", "Yoga · Morgen-Atem", "Sanfter Salbei-Nebel mit warmem Sonnenaufgang", listOf("#D9E5DC", "#E8ECE2", "#EEDEC8"), false),
        CatalogBackground("weihnachten-kamin", "Weihnachten · Tannen & Gold", "Tiefes Tannengrün mit festlichem Kerzenglanz", listOf("#102B1E", "#183A2A", "#0D1E16"), true),
        CatalogBackground("fruehling-morgentau", "Frühling · Blütenwiese", "Zartes Kirschblütenrosa und frisches Frühlingsgrün", listOf("#F6E6EC", "#EAF4EC", "#E1EFE6"), false),
        CatalogBackground("sommer-meer", "Sommer · Mittelmeer", "Sonniges Azurblau mit goldenem Sommerlicht", listOf("#1E7BA3", "#48A8C9", "#EED4A6"), true),
        CatalogBackground("herbst-wald", "Herbst · Goldener Wald", "Warmes Kastanienbraun, Bernstein und Abendlicht", listOf("#4A2116", "#7C381D", "#331710"), true),
        CatalogBackground("winter-sternennacht", "Winter · Frostnacht", "Klares Eisblau und verschneite Winternacht", listOf("#102033", "#1F3C5B", "#0E1B2B"), true),
        CatalogBackground("zauberschloss-nacht", "Harry Potter · Sternenhalle", "Verzauberte Nacht mit goldenem Kerzenschimmer", listOf("#10152B", "#1C1630", "#0D0B18"), true),
        CatalogBackground("poke-sternenhimmel", "Pokémon · Pastell-Himmel", "Verträumter Abendhimmel in Lavendel & Rosé", listOf("#323E6E", "#6A4985", "#E68FA3"), true),
        CatalogBackground("anime-nachthimmel", "Anime · Sternen-Sakura", "Indigo-Nachthimmel mit Sternschnuppen & Kirschblüten-Glanz", listOf("#161838", "#2C2454", "#1A1633"), true),
        CatalogBackground("mustang-asphalt", "Ford Mustang · Mitternachts-Asphalt", "Dunkler Rennstrecken-Asphalt mit Rot- & Chrom-Schimmer", listOf("#10151F", "#1B2433", "#0C1018"), true),
        CatalogBackground("motorrad-highway", "Motorrad · Sonnenuntergang Route 66", "Glühender Abendhimmel über dem endlosen Highway", listOf("#1A1210", "#3E2115", "#140F0E"), true),
        CatalogBackground("hdr-auenland", "Herr der Ringe · Mittelerde-Wald", "Tiefes Elben-Waldgrün mit warmem Ringgold-Schimmer", listOf("#101F17", "#1D3426", "#0C1711"), true),
        CatalogBackground("avatar-tempel", "Avatar · Harmonie der Elemente", "Sanftes Himmelsblau, Morgenlicht & goldene Wolken", listOf("#153447", "#245770", "#1B3B45"), true),
        CatalogBackground("disney-sternenacht", "Disney · Zauberschloss-Nacht", "Königliches Märchenblau mit goldenem Feuerwerk-Glanz", listOf("#121D4F", "#233782", "#141942"), true),
    )

    val frames: List<CatalogFrame> = listOf(
        CatalogFrame("gold-doppellinie", "Goldene Doppellinie", "Feiner Atelier-Rahmen"),
        CatalogFrame("jugendstil-ecken", "Ornament-Ecken", "Romantische Eckverzierungen"),
        CatalogFrame("samt-borduere", "Sinnliche Bordüre", "Zarte Punktreihe & Innenrahmen"),
        CatalogFrame("botanik-linie", "Zarte Rosen-Linie", "Schlanker Rahmen mit Kopf-Ornament"),
        CatalogFrame("lovecraft-eldritch", "H.P. Lovecraft · Arkham", "Kosmische Sterne & antiker Rahmen"),
        CatalogFrame("yoga-lotusrahmen", "Yoga · Lotus-Rahmen", "Harmonische Linien mit Lotus-Zierde"),
        CatalogFrame("weihnachten-mistel", "Weihnachten · Festrahmen", "Goldene Sterne & Fest-Bordüre"),
        CatalogFrame("fruehling-blueten", "Frühling · Blütenrahmen", "Zarte Kirschblüten in den Ecken"),
        CatalogFrame("sommer-sonnenstrahl", "Sommer · Sonnenrahmen", "Warme Sonnen-Ornamente"),
        CatalogFrame("herbst-laubrahmen", "Herbst · Laubrahmen", "Kupferlinien mit Herbstblättern"),
        CatalogFrame("winter-eisblume", "Winter · Eisblume", "Frostige Schneekristall-Ecken"),
        CatalogFrame("zauber-pergament", "Harry Potter · Zauberrahmen", "Goldene Sterne & magische Ecken"),
        CatalogFrame("poke-herzrahmen", "Pokémon · Herzrahmen", "Süße Poké-Herzen in allen Ecken"),
        CatalogFrame("anime-sternrahmen", "Anime · Sternen-Sakura", "Glitzersterne & zarte Blüten-Ecken"),
        CatalogFrame("mustang-chrom", "Ford Mustang · Chrom-Linie", "Sportliche Rennstreifen & Doppelchrom"),
        CatalogFrame("motorrad-nieten", "Motorrad · Biker-Nieten", "Robuster Leder- & Chromnieten-Rahmen"),
        CatalogFrame("hdr-elbenranke", "Herr der Ringe · Elbenranke", "Goldene Elben-Ornamente & Ring-Zierde"),
        CatalogFrame("avatar-vier-elemente", "Avatar · Vier Elemente", "Luft, Wasser, Erde & Feuer in den Ecken"),
        CatalogFrame("disney-sternenstaub", "Disney · Sternenstaub", "Märchenhafte Funkelsterne & Goldbogen"),
        CatalogFrame("rahmenlos", "Rahmenlos Minimal", "Pures Papier, voller Fokus auf Worte"),
    )

    val stamps: List<CatalogStamp> = listOf(
        CatalogStamp("kuss-rose", "Kuss & Samtrose", "Sinnlich", "100 ♥", "Kupferstich-Kunst auf Bütten", "#F4E8D8", "#7A1F30"),
        CatalogStamp("mondlicht-kuss", "Mondlicht-Umarmung", "Romantisch", "00:00", "Mitternacht & Goldsichel", "#1C1119", "#E4C185"),
        CatalogStamp("champagner-seide", "Champagner & Seide", "Leidenschaft", "PRIVE", "Kerzenlicht & rotes Seidenband", "#F7F1E7", "#8C1D35"),
        CatalogStamp("lovecraft-cthulhu", "Arkham-Post", "H.P. Lovecraft", "1928", "Süßer Tiefsee-Cthulhu unter Sternen", "#102825", "#C8DFC6"),
        CatalogStamp("lovecraft-necronomicon", "Miskatonic", "H.P. Lovecraft", "ARKHAM", "Uraltes Liebes-Grimoire", "#231E26", "#DFCAA0"),
        CatalogStamp("yoga-lotus", "Lotus-Ruhe", "Yoga", "OM ♥", "Aufgehende Lotusblüte im Morgenlicht", "#EAF1EC", "#355E4E"),
        CatalogStamp("weihnachten-tanne", "Weihnachtspost", "Weihnachten", "24.12", "Geschmückte Tanne & Weihnachtsstern", "#173B2A", "#F5D68B"),
        CatalogStamp("fruehling-bluete", "Frühlingspost", "Jahreszeiten", "MAI ♥", "Zarte rosa Kirschblüte", "#FDF0F4", "#B8476A"),
        CatalogStamp("sommer-sonne", "Sommerpost", "Jahreszeiten", "SONNE", "Strahlende Sommersonne & Meer", "#FFF4D4", "#C86416"),
        CatalogStamp("herbst-blatt", "Herbstpost", "Jahreszeiten", "OKT ♥", "Goldenes Ahornblatt im Herbstwind", "#F9EAD9", "#9A3D17"),
        CatalogStamp("winter-flocke", "Winterpost", "Jahreszeiten", "FROST", "Feiner Schneekristall im Eisblau", "#18334E", "#D8EEFF"),
        CatalogStamp("herzschlag-puls", "Herzschlag", "Romantisch", "120 ♥", "Feine Goldlinie auf Bordeaux", "#6B1829", "#F5DFC2"),
        CatalogStamp("verbotene-frucht", "Süße Versuchung", "Sinnlich", "18+", "Kirschen & rote Seide", "#241219", "#E27A8E"),
        CatalogStamp("verschlungene-haende", "Berührung", "Romantisch", "DU&ICH", "Minimalistische Linienzeichnung", "#EFE7DC", "#3A231E"),
        CatalogStamp("mitternacht-kerze", "Heute Nacht", "Leidenschaft", "NACHT", "Flamme im Samtdunkel", "#1D1215", "#E4BA78"),
        CatalogStamp("geheimer-schluessel", "Geheimes Verlangen", "Sinnlich", "PRIVAT", "Schlüsselloch & Goldranke", "#3D1521", "#F1D4A7"),
        CatalogStamp("zauber-eule", "Eulenpost", "Harry Potter", "9 ¾", "Schnee-Eule mit versiegeltem Brief", "#1D1833", "#F5D68B"),
        CatalogStamp("zauber-liebestrank", "Amortentia", "Harry Potter", "MAGIE", "Funkelnder Liebestrank voller Herzen", "#5D1528", "#FBD1DF"),
        CatalogStamp("poke-liebesball", "Liebes-Pokéball", "Pokémon", "LV.99", "Rosa Sympathieball mit Herz-Glanz", "#FFF1F4", "#D12F4B"),
        CatalogStamp("poke-pikachu", "Pikachu-Post", "Pokémon", "♥ PIKA", "Verliebtes Pikachu mit roten Wangen", "#FFF7D4", "#7A4809"),
        CatalogStamp("anime-sakura", "Sakura-Anime", "Anime", "恋 ♥", "Kirschblüten & Sternschnuppen-Post", "#231D46", "#FFB6D3"),
        CatalogStamp("mustang-pony", "Mustang GT", "Autos", "V8 ♥", "Wildpferd & Rennstreifen-Marke", "#162542", "#F0F4FA"),
        CatalogStamp("motorrad-chopper", "Biker-Post", "Motorrad", "RT 66", "Klassischer Chopper & Freiheit", "#1C1715", "#F0903C"),
        CatalogStamp("hdr-ring", "Der Eine Ring", "Herr der Ringe", "MITTEL", "Goldener Ring & Elbensterne", "#1C2E22", "#F0CC74"),
        CatalogStamp("avatar-elemente", "Vier Elemente", "Avatar", "AVATAR", "Luft, Wasser, Erde & Feuer vereint", "#193748", "#F5E4C3"),
        CatalogStamp("disney-schloss", "Märchenpost", "Disney", "★ WISH", "Zauberschloss unter Sternschnuppe", "#182866", "#F7D774"),
    )

    val sealColors: List<CatalogSealColor> = listOf(
        CatalogSealColor("bordeaux", "Bordeauxrot", "#8A1C32", "#BA3650", "#530D1B", "#F6DFC9"),
        CatalogSealColor("samtschwarz", "Samtschwarz", "#211A1D", "#3E3237", "#0D090B", "#DEC094"),
        CatalogSealColor("champagner-gold", "Champagner-Gold", "#B68E4C", "#DCB978", "#7C5D29", "#FFF7E6"),
        CatalogSealColor("rosegold", "Roségold", "#B97876", "#DDA19E", "#834B4A", "#FFF2F0"),
        CatalogSealColor("nachtviolett", "Nacht-Pflaume", "#4C1D3D", "#753360", "#2B0D22", "#F2D6E6"),
        CatalogSealColor("elfenbein", "Perlen-Elfenbein", "#DFD4C3", "#F4EDE1", "#ADA08C", "#6C5646"),
        CatalogSealColor("cthulhu-smaragd", "Lovecraft · Smaragd", "#17473B", "#2B7260", "#0B261F", "#D5E8C8"),
        CatalogSealColor("yoga-salbei", "Yoga · Salbei-Jade", "#4C7564", "#71A18D", "#2C4A3D", "#F3F7F0"),
        CatalogSealColor("tannen-gruen", "Weihnachten · Tanne", "#1E4F37", "#347A58", "#0F2E1F", "#F7DF9C"),
        CatalogSealColor("fruehling-bluetenrosa", "Frühling · Blüte", "#D6708E", "#F09BB4", "#99405B", "#FFF7F9"),
        CatalogSealColor("sommer-koralle", "Sommer · Koralle", "#DE6344", "#F68D6F", "#9A3B22", "#FFF6E8"),
        CatalogSealColor("herbst-kupfer", "Herbst · Kupfer", "#A64B23", "#D17042", "#6B2B10", "#FCEBD5"),
        CatalogSealColor("winter-eisblau", "Winter · Eisblau", "#3C6F9C", "#679BC9", "#1F4466", "#EEF7FF"),
        CatalogSealColor("hogwarts-scharlach", "Zauber-Scharlach", "#9B1422", "#CB2E3E", "#5C0811", "#F9E0A2"),
        CatalogSealColor("poke-rubin", "Poké-Rubinrot", "#D42A34", "#F05660", "#8A141C", "#FFF6DE"),
        CatalogSealColor("pikachu-gold", "Pikachu-Gold", "#E2AE1E", "#F8D460", "#9B6F08", "#4A2B0A"),
        CatalogSealColor("anime-sakura", "Anime · Sakura-Pink", "#DF5A94", "#F788B8", "#992D5D", "#FFF5FA"),
        CatalogSealColor("mustang-rot", "Mustang · Race-Red", "#B81D24", "#E34048", "#730D12", "#F2F5FA"),
        CatalogSealColor("harley-orange", "Motorrad · Biker-Orange", "#D66418", "#F58A42", "#8A3B08", "#1E1612"),
        CatalogSealColor("hdr-ringgold", "Herr der Ringe · Ringgold", "#B88928", "#E6BD5A", "#755310", "#FFF7DF"),
        CatalogSealColor("avatar-luftblau", "Avatar · Luftnomaden-Blau", "#2D82B5", "#5EB2E2", "#174C6E", "#F7F2E4"),
        CatalogSealColor("disney-koenigsblau", "Disney · Märchenblau", "#2B48A8", "#5273DB", "#162766", "#FBE08B"),
    )

    val sealMotifs: List<CatalogSealMotif> = listOf(
        CatalogSealMotif("herz", "Herz"),
        CatalogSealMotif("lippen", "Kusslippen"),
        CatalogSealMotif("rose", "Rose"),
        CatalogSealMotif("flamme", "Leidenschaft"),
        CatalogSealMotif("schluessel", "Geheimnis"),
        CatalogSealMotif("unendlich", "Für immer"),
        CatalogSealMotif("initialen", "Eigene Initialen"),
        CatalogSealMotif("anime-sakura", "Anime · Sakura & Stern"),
        CatalogSealMotif("mustang-pony", "Ford Mustang · Wildpferd"),
        CatalogSealMotif("motorrad-fluegel", "Motorrad · Flügelrad"),
        CatalogSealMotif("hdr-ring", "Herr der Ringe · Der Ring"),
        CatalogSealMotif("avatar-elemente", "Avatar · Vier Elemente"),
        CatalogSealMotif("disney-schloss", "Disney · Märchenschloss"),
        CatalogSealMotif("lovecraft-cthulhu", "Lovecraft · Cthulhu"),
        CatalogSealMotif("lovecraft-stern", "Lovecraft · Älteres Zeichen"),
        CatalogSealMotif("yoga-lotus", "Yoga · Lotusblüte"),
        CatalogSealMotif("yoga-om", "Yoga · Om-Zeichen"),
        CatalogSealMotif("weihnachten-stern", "Weihnachten · Stern"),
        CatalogSealMotif("weihnachten-tanne", "Weihnachten · Tannenbaum"),
        CatalogSealMotif("fruehling-bluete", "Frühling · Kirschblüte"),
        CatalogSealMotif("sommer-sonne", "Sommer · Sonne"),
        CatalogSealMotif("herbst-blatt", "Herbst · Ahornblatt"),
        CatalogSealMotif("winter-flocke", "Winter · Schneeflocke"),
        CatalogSealMotif("zauber-wappen", "Harry Potter · Wappen"),
        CatalogSealMotif("zauber-brille", "Harry · Blitz & Brille"),
        CatalogSealMotif("zauber-herz", "Zauber-Heiligtümer"),
        CatalogSealMotif("poke-herzball", "Pokémon · Herz-Ball"),
        CatalogSealMotif("poke-pikachu", "Pokémon · Pikachu-Herz"),
    )

    // Note: preserves exact upstream sticker ID `rose-blüte` (non-ASCII `ü`) for web parity.
    val stickers: List<CatalogSticker> = listOf(
        CatalogSticker("an-chibi-herz", "Chibi-Herz", "Anime", "symbol", null, "#E24E87"),
        CatalogSticker("an-torii", "Sakura-Torii", "Anime", "symbol", null, "#C92B3E"),
        CatalogSticker("an-ramen", "Liebes-Ramen", "Anime", "symbol", null, "#D96B27"),
        CatalogSticker("an-katze", "Glückskatze Neko", "Anime", "symbol", null, "#E29838"),
        CatalogSticker("badge-an-daisuki", "Daisuki ♥", "Anime", "badge", "Daisuki! ♥ (Ich liebe dich)", "#FFF4F8", "#C93874"),
        CatalogSticker("mu-mustang", "Ford Mustang Fastback", "Autos", "symbol", null, "#B81D24"),
        CatalogSticker("mu-pony", "Mustang-Wildpferd", "Autos", "symbol", null, "#1E345A"),
        CatalogSticker("mu-tacho", "Vollgas-Tacho", "Autos", "symbol", null, "#C62828"),
        CatalogSticker("mu-v8", "V8-Herz", "Autos", "symbol", null, "#24344D"),
        CatalogSticker("badge-mu-mustang", "Mein Traumwagen", "Autos", "badge", "Herz auf 8 Zylindern ♥", "#F4F7FC", "#162542"),
        CatalogSticker("mo-chopper", "Classic Chopper", "Motorrad", "symbol", null, "#D66418"),
        CatalogSticker("mo-helm", "Biker-Helm", "Motorrad", "symbol", null, "#2B2522"),
        CatalogSticker("mo-fluegelrad", "Flügelrad", "Motorrad", "symbol", null, "#C9953B"),
        CatalogSticker("mo-route66", "Route 66 Schild", "Motorrad", "symbol", null, "#1F1B1A"),
        CatalogSticker("badge-mo-ride", "Ride Together", "Motorrad", "badge", "Ride Together Forever ♥", "#FDE9D2", "#211915"),
        CatalogSticker("hr-ring", "Der Eine Ring", "Herr der Ringe", "symbol", null, "#C9962B"),
        CatalogSticker("hr-baum", "Weißer Baum", "Herr der Ringe", "symbol", null, "#3E5B48"),
        CatalogSticker("hr-auenland", "Hobbit-Tür", "Herr der Ringe", "symbol", null, "#3B7A4A"),
        CatalogSticker("hr-blatt", "Elben-Brosche", "Herr der Ringe", "symbol", null, "#2F6F4E"),
        CatalogSticker("badge-hr-einring", "Mein Schatz", "Herr der Ringe", "badge", "Ein Herz, sie zu binden ♥", "#FCE9B8", "#243628"),
        CatalogSticker("av-elemente", "4-Elemente-Kreis", "Avatar", "symbol", null, "#2A7CA8"),
        CatalogSticker("av-bison", "Himmelsbison", "Avatar", "symbol", null, "#7D6852"),
        CatalogSticker("av-lotus", "Weißer Lotus", "Avatar", "symbol", null, "#B5893E"),
        CatalogSticker("av-pfeil", "Luftbändiger-Pfeil", "Avatar", "symbol", null, "#2E98D4"),
        CatalogSticker("badge-av-elemente", "Mein Gleichgewicht", "Avatar", "badge", "Du bist mein Gleichgewicht ✦", "#FFF7E8", "#215B78"),
        CatalogSticker("ds-schloss", "Märchenschloss", "Disney", "symbol", null, "#3A58B8"),
        CatalogSticker("ds-rose", "Verzauberte Rose", "Disney", "symbol", null, "#C62442"),
        CatalogSticker("ds-krone", "Märchen-Krone", "Disney", "symbol", null, "#D9A426"),
        CatalogSticker("ds-schuh", "Gläserner Schuh", "Disney", "symbol", null, "#5FA6DE"),
        CatalogSticker("badge-ds-traum", "Wie im Märchen", "Disney", "badge", "Und sie lebten glücklich … ♥", "#FCE79C", "#1D2F73"),
        CatalogSticker("lc-cthulhu", "Verliebter Cthulhu", "H.P. Lovecraft", "symbol", null, "#246B57"),
        CatalogSticker("lc-necronomicon", "Liebes-Grimoire", "H.P. Lovecraft", "symbol", null, "#3E2D24"),
        CatalogSticker("lc-tentakel-herz", "Tentakel-Herz", "H.P. Lovecraft", "symbol", null, "#1F5C4E"),
        CatalogSticker("lc-laterne", "Arkham-Laterne", "H.P. Lovecraft", "symbol", null, "#B58B3B"),
        CatalogSticker("lc-sternenauge", "Kosmisches Auge", "H.P. Lovecraft", "symbol", null, "#2D5A52"),
        CatalogSticker("badge-lc-tiefsee", "Aus den Tiefen", "H.P. Lovecraft", "badge", "Aus den Tiefen meines Herzens", "#D7E8CF", "#112E28"),
        CatalogSticker("badge-lc-sterne", "Wenn die Sterne stehen", "H.P. Lovecraft", "badge", "Wenn die Sterne richtig stehen ♥", "#1B3A31", "#EAE4CF"),
        CatalogSticker("yg-lotus", "Lotusblüte", "Yoga", "symbol", null, "#4E7D6A"),
        CatalogSticker("yg-meditation", "Achtsamkeit", "Yoga", "symbol", null, "#5A7B6B"),
        CatalogSticker("yg-om", "Om-Symbol", "Yoga", "symbol", null, "#B88446"),
        CatalogSticker("yg-sonne-mond", "Sonne & Mond", "Yoga", "symbol", null, "#C68F46"),
        CatalogSticker("badge-yg-namaste", "Namasté", "Yoga", "badge", "Namasté, mein Herz", "#2F5446", "#EEF4EF"),
        CatalogSticker("badge-yg-atem", "Du bist meine Ruhe", "Yoga", "badge", "Du bist meine Ruhe ✦", "#F5F7F2", "#456D5C"),
        CatalogSticker("xm-mistelzweig", "Mistelzweig", "Weihnachten", "symbol", null, "#235E3C"),
        CatalogSticker("xm-tanne", "Weihnachtsbaum", "Weihnachten", "symbol", null, "#1E5636"),
        CatalogSticker("xm-lebkuchen", "Lebkuchenherz", "Weihnachten", "symbol", null, "#9E5B32"),
        CatalogSticker("xm-rentier", "Süßes Rentier", "Weihnachten", "symbol", null, "#8C5430"),
        CatalogSticker("xm-geschenk", "Liebesgeschenk", "Weihnachten", "symbol", null, "#A31F2C"),
        CatalogSticker("badge-xm-frohe", "Frohe Weihnachten", "Weihnachten", "badge", "Frohe Weihnachten ♥", "#FBF0D4", "#8E1B24"),
        CatalogSticker("badge-xm-mistel", "Unterm Mistelzweig", "Weihnachten", "badge", "Kuss unterm Mistelzweig", "#F4E4BA", "#1B4A32"),
        CatalogSticker("sn-kirschbluete", "Kirschblüte (Frühling)", "Jahreszeiten", "symbol", null, "#E0789C"),
        CatalogSticker("sn-schmetterling", "Schmetterling (Frühling)", "Jahreszeiten", "symbol", null, "#D46E9B"),
        CatalogSticker("sn-tulpe", "Tulpe (Frühling)", "Jahreszeiten", "symbol", null, "#D94B72"),
        CatalogSticker("sn-sonne", "Sonne (Sommer)", "Jahreszeiten", "symbol", null, "#EFA320"),
        CatalogSticker("sn-muschel", "Herz-Muschel (Sommer)", "Jahreszeiten", "symbol", null, "#E38A78"),
        CatalogSticker("sn-eis", "Sommer-Eis (Sommer)", "Jahreszeiten", "symbol", null, "#F0759A"),
        CatalogSticker("sn-ahornblatt", "Ahornblatt (Herbst)", "Jahreszeiten", "symbol", null, "#C45320"),
        CatalogSticker("sn-kuerbis", "Kuschel-Kürbis (Herbst)", "Jahreszeiten", "symbol", null, "#DF6E24"),
        CatalogSticker("sn-herbsttee", "Herbst-Tee (Herbst)", "Jahreszeiten", "symbol", null, "#9E4B28"),
        CatalogSticker("sn-schneeflocke", "Schneeflocke (Winter)", "Jahreszeiten", "symbol", null, "#4E8AC2"),
        CatalogSticker("sn-schneemann", "Schneemann (Winter)", "Jahreszeiten", "symbol", null, "#3B6F9C"),
        CatalogSticker("sn-faeustlinge", "Fäustlinge (Winter)", "Jahreszeiten", "symbol", null, "#C6384B"),
        CatalogSticker("badge-sn-fruehling", "Frühlingsgefühle", "Jahreszeiten", "badge", "Frühlingsgefühle mit dir", "#A33E62", "#FDF0F5"),
        CatalogSticker("badge-sn-sommer", "Mein Sonnenschein", "Jahreszeiten", "badge", "Mein Sonnenschein ☀", "#8A480E", "#FFF4D4"),
        CatalogSticker("badge-sn-herbst", "Goldene Zeit", "Jahreszeiten", "badge", "Goldene Herbstzeit ♥", "#FAF0E2", "#9C421A"),
        CatalogSticker("badge-sn-winter", "Du wärmst mein Herz", "Jahreszeiten", "badge", "Du wärmst mein Herz ❄", "#F2F8FF", "#2B567D"),
        CatalogSticker("hp-harry", "Verliebter Harry", "Harry Potter", "symbol", null, "#8F1922"),
        CatalogSticker("hp-hermine", "Verliebte Hermine", "Harry Potter", "symbol", null, "#7D3A28"),
        CatalogSticker("hp-ron", "Verliebter Ron", "Harry Potter", "symbol", null, "#C7522A"),
        CatalogSticker("hp-hedwig", "Liebes-Hedwig", "Harry Potter", "symbol", null, "#5A4738"),
        CatalogSticker("hp-dobby", "Süßer Dobby", "Harry Potter", "symbol", null, "#8A6B52"),
        CatalogSticker("hp-luna", "Verträumte Luna", "Harry Potter", "symbol", null, "#B5487A"),
        CatalogSticker("hp-liebestrank", "Amortentia", "Harry Potter", "symbol", null, "#D63D72"),
        CatalogSticker("hp-schnatz", "Herz-Schnatz", "Harry Potter", "symbol", null, "#C7962E"),
        CatalogSticker("badge-hp-immer", "Immer. ♥", "Harry Potter", "badge", "Nach all dieser Zeit? Immer. ♥", "#F7E2AA", "#5B111C"),
        CatalogSticker("badge-hp-verzaubert", "Du verzauberst mich", "Harry Potter", "badge", "Du hast mich verzaubert ✨", "#6E1823", "#F7EBD0"),
        CatalogSticker("pk-pikachu", "Verliebtes Pikachu", "Pokémon", "symbol", null, "#E8B61F"),
        CatalogSticker("pk-glumanda", "Verliebtes Glumanda", "Pokémon", "symbol", null, "#EB6E2D"),
        CatalogSticker("pk-schiggy", "Verliebtes Schiggy", "Pokémon", "symbol", null, "#4AA8D8"),
        CatalogSticker("pk-bisasam", "Verliebtes Bisasam", "Pokémon", "symbol", null, "#4CA682"),
        CatalogSticker("pk-evoli", "Kuschel-Evoli", "Pokémon", "symbol", null, "#B97A45"),
        CatalogSticker("pk-pummeluff", "Süßes Pummeluff", "Pokémon", "symbol", null, "#EE8AB2"),
        CatalogSticker("pk-liebesball", "Liebes-Pokéball", "Pokémon", "symbol", null, "#DF4873"),
        CatalogSticker("badge-pk-waehle-dich", "Ich wähle dich!", "Pokémon", "badge", "Ich wähle dich! ♥", "#FFF7E8", "#D42A34"),
        CatalogSticker("rose-blüte", "Samtrose", "Liebe", "symbol", null, "#8C1D35"),
        CatalogSticker("doppelherz", "Zwei Herzen", "Liebe", "symbol", null, "#B02543"),
        CatalogSticker("mond-sterne", "Mondlicht", "Liebe", "symbol", null, "#C59B5F"),
        CatalogSticker("schluessel-herz", "Herz-Schlüssel", "Liebe", "symbol", null, "#B68A45"),
        CatalogSticker("kussabdruck", "Kussabdruck", "Leidenschaft", "symbol", null, "#A31B38"),
        CatalogSticker("flammenherz", "Brennendes Herz", "Leidenschaft", "symbol", null, "#C4283D"),
        CatalogSticker("kerze", "Kerzenschein", "Leidenschaft", "symbol", null, "#C69249"),
        CatalogSticker("champagner", "Champagner", "Leidenschaft", "symbol", null, "#B88944"),
        CatalogSticker("weinglas-kuss", "Rotwein & Kuss", "Leidenschaft", "symbol", null, "#8F1934"),
        CatalogSticker("erdbeere-schoko", "Schoko-Erdbeere", "Leidenschaft", "symbol", null, "#A61E37"),
        CatalogSticker("korsett", "Spitzen-Korsett", "Lust & Sexy", "symbol", null, "#8E1734"),
        CatalogSticker("high-heel", "Roter Stiletto", "Lust & Sexy", "symbol", null, "#B01E3A"),
        CatalogSticker("augenbinde", "Seiden-Augenbinde", "Lust & Sexy", "symbol", null, "#2D141E"),
        CatalogSticker("handschellen-seide", "Samt-Fesseln", "Lust & Sexy", "symbol", null, "#7D1930"),
        CatalogSticker("spitzenband", "Strumpfband", "Lust & Sexy", "symbol", null, "#9E2240"),
        CatalogSticker("kirschen", "Süße Versuchung", "Lust & Sexy", "symbol", null, "#B21C38"),
        CatalogSticker("seidenband", "Seidenschleife", "Lust & Sexy", "symbol", null, "#8A1C32"),
        CatalogSticker("feder", "Zarte Feder", "Lust & Sexy", "symbol", null, "#7D5C49"),
        CatalogSticker("badge-nur-fuer-dich", "Nur für dich", "Botschaft", "badge", "Nur für dich", "#7A1F30", "#FDF5F0"),
        CatalogSticker("badge-vermisse-dich", "Ich vermisse dich", "Botschaft", "badge", "Vermisse dich", "#8A3B28", "#FAF0E8"),
        CatalogSticker("badge-fuer-immer", "Für immer dein", "Botschaft", "badge", "Für immer dein", "#6E1B2B", "#FAF1F3"),
        CatalogSticker("badge-nur-wir-zwei", "Nur wir zwei", "Botschaft", "badge", "Nur wir zwei", "#5E232E", "#F9F0EA"),
        CatalogSticker("badge-ganz-mein", "Ganz mein", "Botschaft", "badge", "Ganz mein", "#FAF0E6", "#6E182B"),
        CatalogSticker("badge-heute-nacht", "Heute Nacht", "Leidenschaft", "badge", "Heute Nacht", "#F6E8DE", "#2A1019"),
        CatalogSticker("badge-kuss", "Küss mich", "Leidenschaft", "badge", "Küss mich", "#FFF5F6", "#9C1F3B"),
        CatalogSticker("badge-komm-naeher", "Komm näher", "Leidenschaft", "badge", "Komm näher", "#F5DFC8", "#4E1322"),
        CatalogSticker("badge-verlangen", "Pures Verlangen", "Leidenschaft", "badge", "Pures Verlangen", "#E8C58E", "#211017"),
        CatalogSticker("badge-haut-an-haut", "Haut an Haut", "Leidenschaft", "badge", "Haut an Haut", "#7A1F30", "#FBF0EE"),
        CatalogSticker("badge-lust-auf-dich", "Lust auf dich", "Lust & Sexy", "badge", "Lust auf dich", "#FFF4F6", "#A11937"),
        CatalogSticker("badge-heiss-auf-dich", "Heiß auf dich", "Lust & Sexy", "badge", "Heiß auf dich", "#FBE5C8", "#7D1429"),
        CatalogSticker("badge-spaeter-im-bett", "Später im Bett", "Lust & Sexy", "badge", "Später im Bett", "#F4D8C6", "#1F0F16"),
        CatalogSticker("badge-ohne-regeln", "Ohne Regeln", "Lust & Sexy", "badge", "Ohne Regeln", "#E6C287", "#180D12"),
        CatalogSticker("badge-verfuehrerisch", "Verführerisch", "Lust & Sexy", "badge", "Verführerisch", "#FFF2F4", "#8B1A3A"),
        CatalogSticker("badge-geheimnis", "Streng geheim · 18+", "Lust & Sexy", "badge", "Streng geheim · 18+", "#E3C188", "#1D1317"),
    )

    val photoFrames: List<CatalogPhotoFrame> = listOf(
        CatalogPhotoFrame("polaroid", "Klassisches Polaroid", "Breiter unterer Rand für Handschrift"),
        CatalogPhotoFrame("samt-polaroid", "Nacht-Polaroid", "Dunkler Samtrahmen mit Goldschrift"),
        CatalogPhotoFrame("filmstreifen", "35mm-Film", "Analoger Kinolook mit Perforation"),
        CatalogPhotoFrame("gold-atelier", "Gold-Atelier", "Feiner Doppellinien-Rahmen auf Bütten"),
        CatalogPhotoFrame("postkarte", "Liebes-Postkarte", "Schlanker Rand mit Stempel-Ecke"),
    )

    val photoFilters: List<CatalogPhotoFilter> = listOf(
        CatalogPhotoFilter("original", "Natürlich"),
        CatalogPhotoFilter("kerzenlicht", "Kerzenlicht"),
        CatalogPhotoFilter("rose-schimmer", "Rosé-Schimmer"),
        CatalogPhotoFilter("noir", "Sinnliches Noir"),
        CatalogPhotoFilter("samt-abend", "Samt-Abend"),
        CatalogPhotoFilter("nostalgie", "Nostalgie 1978"),
    )

    val poemMoods: List<String> = listOf(
        "Romantisch & zärtlich",
        "Sinnlich & verführerisch",
        "Leidenschaftlich & prickelnd",
        "Sehnsüchtig & tiefgründig",
        "Verspielt & charmant",
    )

    val poemStyles: List<String> = listOf(
        "Sanft gereimt (Kreuzreim)",
        "Moderne freie Verse",
        "Klassisches Liebes-Sonett",
        "Kurzes sinnliches Flüstern",
    )

    val stickerCategories: List<String> by lazy {
        stickers.map { it.category }.distinct()
    }

    private val paperMap by lazy { papers.associateBy { it.id } }
    private val backgroundMap by lazy { backgrounds.associateBy { it.id } }
    private val frameMap by lazy { frames.associateBy { it.id } }
    private val fontMap by lazy { fonts.associateBy { it.id } }
    private val stampMap by lazy { stamps.associateBy { it.id } }
    private val sealColorMap by lazy { sealColors.associateBy { it.id } }
    private val sealMotifMap by lazy { sealMotifs.associateBy { it.id } }
    private val stickerMap by lazy { stickers.associateBy { it.id } }
    private val presetMap by lazy { presets.associateBy { it.id } }

    fun paperById(id: String): CatalogPaper = paperMap[id] ?: papers.first()
    fun backgroundById(id: String): CatalogBackground = backgroundMap[id] ?: backgrounds.first()
    fun frameById(id: String): CatalogFrame = frameMap[id] ?: frames.first()
    fun fontById(id: String): CatalogFont = fontMap[id] ?: fonts.first()
    fun stampById(id: String): CatalogStamp = stampMap[id] ?: stamps.first()
    fun sealColorById(id: String): CatalogSealColor = sealColorMap[id] ?: sealColors.first()
    fun sealMotifById(id: String): CatalogSealMotif = sealMotifMap[id] ?: sealMotifs.first()
    fun stickerById(id: String): CatalogSticker? = stickerMap[id]
    fun presetById(id: String): CatalogPreset? = presetMap[id]

    fun applyPreset(current: LetterDesign, preset: CatalogPreset): LetterDesign = current.copy(
        paperId = preset.paperId,
        backgroundId = preset.backgroundId,
        frameId = preset.frameId,
        stampId = preset.stampId,
        sealColorId = preset.sealColorId,
        sealMotifId = preset.sealMotifId,
        fontStyle = preset.fontStyle,
        postmarkCity = preset.postmarkCity ?: current.postmarkCity,
    ).sanitized()
}

val VALID_THEME_IDS: Set<String> = setOf("atelier", "nacht", "editorial")
val VALID_FONT_STYLE_IDS: Set<String> = setOf(
    "serif", "italic", "sans", "lovecraft", "disney", "comic", "harley", "hdr", "anime"
)

fun PlacedSticker.sanitized(): PlacedSticker = copy(
    id = id.take(60),
    stickerId = stickerId.take(60),
    x = x.coerceIn(0.0, 100.0),
    y = y.coerceIn(0.0, 100.0),
    scale = scale.coerceIn(0.5, 2.2),
    rotation = rotation.coerceIn(-180.0, 180.0),
)

fun LetterDesign.sanitized(): LetterDesign = copy(
    themeId = if (themeId in VALID_THEME_IDS) themeId else "atelier",
    paperId = paperId.take(60),
    backgroundId = backgroundId.take(60),
    frameId = frameId.take(60),
    stampId = stampId.take(60),
    postmarkCity = postmarkCity.take(40),
    sealColorId = sealColorId.take(40),
    sealMotifId = sealMotifId.take(40),
    sealInitials = sealInitials.take(6),
    fontStyle = if (fontStyle in VALID_FONT_STYLE_IDS) fontStyle else "serif",
    closingText = closingText.take(120),
    stickers = stickers.take(24).map { it.sanitized() },
    envelopeStickers = envelopeStickers.take(24).map { it.sanitized() },
    photoIds = photoIds.take(6).map { it.take(80) },
    audioAttachment = audioAttachment,
    scratchSecret = scratchSecret?.let { s ->
        s.copy(
            label = s.label.take(100),
            secretText = s.secretText.take(600),
            theme = if (s.theme in setOf("gold", "rose", "midnight")) s.theme else "gold",
        )
    },
)
