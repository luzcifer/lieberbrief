import type { FontStyleId, ThemeId } from '../types.ts';

export const HERO_STATIONERY_IMAGE =
  '/src/assets/images/hero_atelier_stationery_1797851740289.jpg';

export const VELVET_BG_IMAGE =
  '/src/assets/images/bg_candlelight_velvet_1797851744010.jpg';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  subtitle: string;
  swatches: [string, string, string];
}

export const THEMES: ThemeOption[] = [
  {
    id: 'atelier',
    name: 'Briefpapier-Atelier',
    subtitle: 'Warmes Creme, Bordeaux & Champagner-Gold',
    swatches: ['#FAF6F0', '#7A1F30', '#B89352'],
  },
  {
    id: 'nacht',
    name: 'Sinnliches Nacht-Atelier',
    subtitle: 'Samtschwarz, Tiefrot & Roségold',
    swatches: ['#0F0B0D', '#C93356', '#D8A48F'],
  },
  {
    id: 'editorial',
    name: 'Zartes Editorial',
    subtitle: 'Elfenbein, Terrakotta & Tiefe Tinte',
    swatches: ['#F7F5F0', '#A84A32', '#1A1715'],
  },
];

export interface DesignPreset {
  id: string;
  name: string;
  subtitle: string;
  swatches: [string, string, string];
  paperId: string;
  backgroundId: string;
  frameId: string;
  stampId: string;
  sealColorId: string;
  sealMotifId: string;
  fontStyle: FontStyleId;
  postmarkCity?: string;
}

export const DESIGN_PRESETS: DesignPreset[] = [
  {
    id: 'anime',
    name: 'Anime & Sakura',
    subtitle: 'Kirschblüten-Himmel, Anime-Schrift & Kawaii-Siegel',
    swatches: ['#FFF4F8', '#E24E87', '#5E68B8'],
    paperId: 'anime-sakura',
    backgroundId: 'anime-nachthimmel',
    frameId: 'anime-sternrahmen',
    stampId: 'anime-sakura',
    sealColorId: 'anime-sakura',
    sealMotifId: 'anime-sakura',
    fontStyle: 'anime',
    postmarkCity: 'Tokio',
  },
  {
    id: 'mustang',
    name: 'Ford Mustang',
    subtitle: 'Racing-Stripes, Pony-Siegel & Chrom-Rahmen',
    swatches: ['#F6F7FA', '#B81D24', '#1A2D4F'],
    paperId: 'mustang-racing',
    backgroundId: 'mustang-asphalt',
    frameId: 'mustang-chrom',
    stampId: 'mustang-pony',
    sealColorId: 'mustang-rot',
    sealMotifId: 'mustang-pony',
    fontStyle: 'harley',
    postmarkCity: 'Detroit',
  },
  {
    id: 'motorrad',
    name: 'Motorrad & Route 66',
    subtitle: 'Biker-Leder, Harley-Schrift & Flügelrad-Siegel',
    swatches: ['#1E1A18', '#E06B1F', '#C7A15A'],
    paperId: 'motorrad-leder',
    backgroundId: 'motorrad-highway',
    frameId: 'motorrad-nieten',
    stampId: 'motorrad-chopper',
    sealColorId: 'harley-orange',
    sealMotifId: 'motorrad-fluegel',
    fontStyle: 'harley',
    postmarkCity: 'Route 66',
  },
  {
    id: 'herr-der-ringe',
    name: 'Herr der Ringe',
    subtitle: 'Mittelerde-Pergament, HdR-Schrift & Ring-Siegel',
    swatches: ['#EFE3C4', '#9A6F26', '#2C4A34'],
    paperId: 'hdr-mittelerde',
    backgroundId: 'hdr-auenland',
    frameId: 'hdr-elbenranke',
    stampId: 'hdr-ring',
    sealColorId: 'hdr-ringgold',
    sealMotifId: 'hdr-ring',
    fontStyle: 'hdr',
    postmarkCity: 'Auenland',
  },
  {
    id: 'avatar',
    name: 'Avatar · 4 Elemente',
    subtitle: 'Luft, Wasser, Erde & Feuer im Gleichgewicht',
    swatches: ['#FBF6EA', '#2A7CA8', '#D96B27'],
    paperId: 'avatar-elemente',
    backgroundId: 'avatar-tempel',
    frameId: 'avatar-vier-elemente',
    stampId: 'avatar-elemente',
    sealColorId: 'avatar-luftblau',
    sealMotifId: 'avatar-elemente',
    fontStyle: 'serif',
    postmarkCity: 'Ba Sing Se',
  },
  {
    id: 'disney',
    name: 'Disney · Märchen',
    subtitle: 'Sternenstaub-Papier, Märchen-Schrift & Schloss-Siegel',
    swatches: ['#F8F5FF', '#3A58B8', '#E5B43B'],
    paperId: 'disney-maerchen',
    backgroundId: 'disney-sternenacht',
    frameId: 'disney-sternenstaub',
    stampId: 'disney-schloss',
    sealColorId: 'disney-koenigsblau',
    sealMotifId: 'disney-schloss',
    fontStyle: 'disney',
    postmarkCity: 'Märchenland',
  },
  {
    id: 'lovecraft',
    name: 'H.P. Lovecraft',
    subtitle: 'Arkham-Pergament, Schriftart & Cthulhu-Siegel',
    swatches: ['#E7E2CE', '#1F4D3F', '#23313B'],
    paperId: 'lovecraft-arkham',
    backgroundId: 'lovecraft-rlyeh',
    frameId: 'lovecraft-eldritch',
    stampId: 'lovecraft-cthulhu',
    sealColorId: 'cthulhu-smaragd',
    sealMotifId: 'lovecraft-cthulhu',
    fontStyle: 'lovecraft',
    postmarkCity: 'Arkham',
  },
  {
    id: 'yoga',
    name: 'Yoga & Achtsamkeit',
    subtitle: 'Lotus-Leinen, Salbei & Ruhe-Siegel',
    swatches: ['#F5F6F0', '#4D7B6A', '#D9A773'],
    paperId: 'yoga-lotus',
    backgroundId: 'yoga-morgenruhe',
    frameId: 'yoga-lotusrahmen',
    stampId: 'yoga-lotus',
    sealColorId: 'yoga-salbei',
    sealMotifId: 'yoga-lotus',
    fontStyle: 'serif',
    postmarkCity: 'Namasté',
  },
  {
    id: 'weihnachten',
    name: 'Weihnachten',
    subtitle: 'Tannengruß, Festrahmen & Stern-Siegel',
    swatches: ['#FCF6EC', '#8E1B24', '#1E4F37'],
    paperId: 'weihnachten-tannengruss',
    backgroundId: 'weihnachten-kamin',
    frameId: 'weihnachten-mistel',
    stampId: 'weihnachten-tanne',
    sealColorId: 'tannen-gruen',
    sealMotifId: 'weihnachten-stern',
    fontStyle: 'serif',
    postmarkCity: 'Nordpol',
  },
  {
    id: 'fruehling',
    name: 'Frühling',
    subtitle: 'Kirschblüten-Papier & Blüten-Siegel',
    swatches: ['#FDF5F7', '#C85A7C', '#8AB593'],
    paperId: 'fruehling-kirschbluete',
    backgroundId: 'fruehling-morgentau',
    frameId: 'fruehling-blueten',
    stampId: 'fruehling-bluete',
    sealColorId: 'fruehling-bluetenrosa',
    sealMotifId: 'fruehling-bluete',
    fontStyle: 'italic',
    postmarkCity: 'Blütenhain',
  },
  {
    id: 'sommer',
    name: 'Sommer',
    subtitle: 'Sonnengold, Mittelmeer & Sonnen-Siegel',
    swatches: ['#FFFBF0', '#DE6344', '#F4C142'],
    paperId: 'sommer-sonnenschein',
    backgroundId: 'sommer-meer',
    frameId: 'sommer-sonnenstrahl',
    stampId: 'sommer-sonne',
    sealColorId: 'sommer-koralle',
    sealMotifId: 'sommer-sonne',
    fontStyle: 'sans',
    postmarkCity: 'Sonnenküste',
  },
  {
    id: 'herbst',
    name: 'Herbst',
    subtitle: 'Ahorn-Papier, Goldwald & Kupfer-Siegel',
    swatches: ['#FAF1E4', '#A8491D', '#D99338'],
    paperId: 'herbst-laubgold',
    backgroundId: 'herbst-wald',
    frameId: 'herbst-laubrahmen',
    stampId: 'herbst-blatt',
    sealColorId: 'herbst-kupfer',
    sealMotifId: 'herbst-blatt',
    fontStyle: 'serif',
    postmarkCity: 'Goldwald',
  },
  {
    id: 'winter',
    name: 'Winter',
    subtitle: 'Eisblumen-Papier & Schneekristall-Siegel',
    swatches: ['#F4F8FC', '#3C6F9C', '#1D2D44'],
    paperId: 'winter-schneekristall',
    backgroundId: 'winter-sternennacht',
    frameId: 'winter-eisblume',
    stampId: 'winter-flocke',
    sealColorId: 'winter-eisblau',
    sealMotifId: 'winter-flocke',
    fontStyle: 'serif',
    postmarkCity: 'Wintertal',
  },
  {
    id: 'harry-potter',
    name: 'Harry Potter',
    subtitle: 'Pergament, Eulenpost & Zauber-Siegel',
    swatches: ['#EFE0BC', '#9B1422', '#C59A46'],
    paperId: 'zauberpost-pergament',
    backgroundId: 'zauberschloss-nacht',
    frameId: 'zauber-pergament',
    stampId: 'zauber-eule',
    sealColorId: 'hogwarts-scharlach',
    sealMotifId: 'zauber-wappen',
    fontStyle: 'serif',
    postmarkCity: 'Hogwarts',
  },
  {
    id: 'pokemon',
    name: 'Pokémon',
    subtitle: 'Poké-Liebe Papier, Liebesball & Siegel',
    swatches: ['#FFF7E4', '#D9363E', '#F2C138'],
    paperId: 'poke-liebe-papier',
    backgroundId: 'poke-sternenhimmel',
    frameId: 'poke-herzrahmen',
    stampId: 'poke-liebesball',
    sealColorId: 'poke-rubin',
    sealMotifId: 'poke-herzball',
    fontStyle: 'sans',
    postmarkCity: 'Alabastia',
  },
  {
    id: 'atelier-klassik',
    name: 'Atelier-Klassik',
    subtitle: 'Büttenpapier Creme & Bordeaux-Siegel',
    swatches: ['#FCF8F1', '#7A1F30', '#B89352'],
    paperId: 'buetten-creme',
    backgroundId: 'kerzenlicht-samt',
    frameId: 'gold-doppellinie',
    stampId: 'kuss-rose',
    sealColorId: 'bordeaux',
    sealMotifId: 'herz',
    fontStyle: 'serif',
  },
  {
    id: 'sinnliche-nacht',
    name: 'Sinnliche Nacht',
    subtitle: 'Samtschwarz, Gold & Mitternacht',
    swatches: ['#171114', '#C93356', '#D8A48F'],
    paperId: 'samtschwarz-gold',
    backgroundId: 'mitternacht-wein',
    frameId: 'jugendstil-ecken',
    stampId: 'mondlicht-kuss',
    sealColorId: 'samtschwarz',
    sealMotifId: 'lippen',
    fontStyle: 'italic',
  },
];

export interface PaperOption {
  id: string;
  name: string;
  mood: string;
  bgColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  borderColor: string;
  textureGradient: string;
}

export const PAPERS: PaperOption[] = [
  {
    id: 'buetten-creme',
    name: 'Büttenpapier Creme',
    mood: 'Klassisch & warm',
    bgColor: '#FCF8F1',
    textColor: '#261C19',
    mutedColor: '#76635B',
    accentColor: '#7A1F30',
    borderColor: '#E5D7C3',
    textureGradient:
      'radial-gradient(circle at 18% 15%, rgba(255,255,255,0.7), transparent 60%), linear-gradient(180deg, #FCF8F1 0%, #F7EFE2 100%)',
  },
  {
    id: 'zartes-rose',
    name: 'Zartes Rosé-Seidenpapier',
    mood: 'Zärtlich & poetisch',
    bgColor: '#FBF1F2',
    textColor: '#2E1A1E',
    mutedColor: '#7E5A62',
    accentColor: '#9E2A44',
    borderColor: '#EBD3D8',
    textureGradient:
      'radial-gradient(circle at 80% 10%, rgba(255,255,255,0.65), transparent 55%), linear-gradient(180deg, #FCF2F4 0%, #F7E5E9 100%)',
  },
  {
    id: 'samtschwarz-gold',
    name: 'Samtschwarz & Gold',
    mood: 'Sinnlich & geheimnisvoll',
    bgColor: '#171114',
    textColor: '#F5ECE4',
    mutedColor: '#B8A39B',
    accentColor: '#D8A48F',
    borderColor: '#3D2B33',
    textureGradient:
      'radial-gradient(circle at 20% 20%, rgba(201,51,86,0.12), transparent 55%), linear-gradient(180deg, #1A1216 0%, #110C0E 100%)',
  },
  {
    id: 'bordeaux-samt',
    name: 'Bordeaux-Samt',
    mood: 'Leidenschaftlich',
    bgColor: '#2C1118',
    textColor: '#FBF2EB',
    mutedColor: '#D4B4B8',
    accentColor: '#E2BE84',
    borderColor: '#562431',
    textureGradient:
      'radial-gradient(circle at 80% 20%, rgba(226,190,132,0.14), transparent 55%), linear-gradient(180deg, #32131B 0%, #220D12 100%)',
  },
  {
    id: 'leinen-elfenbein',
    name: 'Naturleinen Elfenbein',
    mood: 'Minimal & klar',
    bgColor: '#F8F7F3',
    textColor: '#1B1917',
    mutedColor: '#66605A',
    accentColor: '#A84A32',
    borderColor: '#DED9CE',
    textureGradient:
      'linear-gradient(180deg, #FAF9F6 0%, #F2EFE8 100%)',
  },
  {
    id: 'terrakotta-hauch',
    name: 'Terrakotta-Abendsonne',
    mood: 'Warm & mediterran',
    bgColor: '#F9EFE8',
    textColor: '#2A1B16',
    mutedColor: '#7B5E52',
    accentColor: '#A3432B',
    borderColor: '#E7CFC0',
    textureGradient:
      'radial-gradient(circle at 15% 85%, rgba(168,74,50,0.08), transparent 60%), linear-gradient(180deg, #FAF1EA 0%, #F4E3D7 100%)',
  },
  {
    id: 'lovecraft-arkham',
    name: 'H.P. Lovecraft · Arkham',
    mood: 'Antik-Manuskript & Tiefsee',
    bgColor: '#E7E2CE',
    textColor: '#1A221D',
    mutedColor: '#4D5C53',
    accentColor: '#1F4D3F',
    borderColor: '#989F84',
    textureGradient:
      'radial-gradient(circle at 50% 45%, rgba(244,240,224,0.72) 0%, rgba(214,210,188,0.4) 68%, rgba(41,68,58,0.2) 100%), linear-gradient(180deg, #ECE8D6 0%, #D9D4BC 100%)',
  },
  {
    id: 'yoga-lotus',
    name: 'Yoga · Lotus-Leinen',
    mood: 'Ruhig, sanft & achtsam',
    bgColor: '#F5F6F0',
    textColor: '#23302A',
    mutedColor: '#5D7066',
    accentColor: '#4D7B6A',
    borderColor: '#C8D8CE',
    textureGradient:
      'radial-gradient(circle at 82% 16%, rgba(145,191,170,0.16), transparent 50%), radial-gradient(circle at 15% 85%, rgba(217,167,115,0.14), transparent 52%), linear-gradient(180deg, #F8F9F4 0%, #EEF2EB 100%)',
  },
  {
    id: 'weihnachten-tannengruss',
    name: 'Weihnachten · Tannengruß',
    mood: 'Festlich, warm & golden',
    bgColor: '#FCF6EC',
    textColor: '#261816',
    mutedColor: '#6E554B',
    accentColor: '#8E1B24',
    borderColor: '#D4B47C',
    textureGradient:
      'radial-gradient(circle at 18% 15%, rgba(212,180,124,0.22), transparent 52%), radial-gradient(circle at 86% 88%, rgba(30,79,55,0.12), transparent 50%), linear-gradient(180deg, #FDF8F0 0%, #F4E8D5 100%)',
  },
  {
    id: 'fruehling-kirschbluete',
    name: 'Frühling · Kirschblüte',
    mood: 'Zart, blühend & leicht',
    bgColor: '#FDF5F7',
    textColor: '#2D1D24',
    mutedColor: '#7D5C6B',
    accentColor: '#C85A7C',
    borderColor: '#EDC9D6',
    textureGradient:
      'radial-gradient(circle at 85% 15%, rgba(242,169,193,0.22), transparent 50%), radial-gradient(circle at 14% 86%, rgba(162,212,175,0.2), transparent 50%), linear-gradient(180deg, #FFF9FB 0%, #F9EBF0 100%)',
  },
  {
    id: 'sommer-sonnenschein',
    name: 'Sommer · Sonnengold',
    mood: 'Warm, hell & strahlend',
    bgColor: '#FFFBF0',
    textColor: '#2E2216',
    mutedColor: '#80684E',
    accentColor: '#D97222',
    borderColor: '#F0D5A8',
    textureGradient:
      'radial-gradient(circle at 86% 12%, rgba(255,212,92,0.26), transparent 48%), radial-gradient(circle at 15% 88%, rgba(92,192,235,0.14), transparent 52%), linear-gradient(180deg, #FFFDF5 0%, #FDF2DA 100%)',
  },
  {
    id: 'herbst-laubgold',
    name: 'Herbst · Ahorngold',
    mood: 'Gemütlich & bernsteinwarm',
    bgColor: '#FAF1E4',
    textColor: '#2D1B12',
    mutedColor: '#785541',
    accentColor: '#A8491D',
    borderColor: '#DFBF9E',
    textureGradient:
      'radial-gradient(circle at 20% 18%, rgba(227,156,74,0.22), transparent 52%), radial-gradient(circle at 85% 85%, rgba(168,73,29,0.14), transparent 52%), linear-gradient(180deg, #FCF5EA 0%, #F2E1CA 100%)',
  },
  {
    id: 'winter-schneekristall',
    name: 'Winter · Eisblume',
    mood: 'Klar, frostig & geborgen',
    bgColor: '#F4F8FC',
    textColor: '#1B2A3A',
    mutedColor: '#566E85',
    accentColor: '#3A6E9E',
    borderColor: '#C5D9EB',
    textureGradient:
      'radial-gradient(circle at 82% 16%, rgba(166,207,242,0.26), transparent 52%), radial-gradient(circle at 18% 84%, rgba(212,230,247,0.34), transparent 52%), linear-gradient(180deg, #F8FBFF 0%, #EAF2FA 100%)',
  },
  {
    id: 'zauberpost-pergament',
    name: 'Harry Potter · Pergament',
    mood: 'Magisch & antik-gold',
    bgColor: '#EFE0BC',
    textColor: '#2B1B12',
    mutedColor: '#6E523A',
    accentColor: '#8F1922',
    borderColor: '#C5A267',
    textureGradient:
      'radial-gradient(circle at 50% 45%, rgba(255,248,225,0.68) 0%, rgba(235,214,170,0.3) 65%, rgba(173,132,74,0.22) 100%), linear-gradient(180deg, #F5E8C8 0%, #E7D2A4 100%)',
  },
  {
    id: 'poke-liebe-papier',
    name: 'Pokémon · Poké-Liebe',
    mood: 'Verspielt & zuckersüß',
    bgColor: '#FFFDF5',
    textColor: '#25212C',
    mutedColor: '#6F6174',
    accentColor: '#D9363E',
    borderColor: '#EBBEBC',
    textureGradient:
      'radial-gradient(circle at 86% 14%, rgba(255,213,79,0.22), transparent 45%), radial-gradient(circle at 12% 88%, rgba(244,143,177,0.18), transparent 48%), linear-gradient(180deg, #FFFDF7 0%, #FFF3E0 100%)',
  },
  {
    id: 'anime-sakura',
    name: 'Anime · Sakura-Traum',
    mood: 'Verträumt, kawaii & pastell',
    bgColor: '#FFF5F9',
    textColor: '#2B1F38',
    mutedColor: '#765D88',
    accentColor: '#DF4884',
    borderColor: '#F1BDD4',
    textureGradient:
      'radial-gradient(circle at 85% 15%, rgba(255,168,208,0.28), transparent 46%), radial-gradient(circle at 14% 86%, rgba(144,162,245,0.2), transparent 50%), linear-gradient(180deg, #FFF9FC 0%, #FCEEF6 100%)',
  },
  {
    id: 'mustang-racing',
    name: 'Ford Mustang · GT-Edition',
    mood: 'Sportlich, ikonisch & kraftvoll',
    bgColor: '#F5F7FA',
    textColor: '#17202E',
    mutedColor: '#56647A',
    accentColor: '#B81D24',
    borderColor: '#BCC8DA',
    textureGradient:
      'linear-gradient(90deg, transparent 0%, transparent 45%, rgba(26,45,79,0.06) 45%, rgba(26,45,79,0.06) 48.5%, transparent 48.5%, transparent 51.5%, rgba(26,45,79,0.06) 51.5%, rgba(26,45,79,0.06) 55%, transparent 55%), linear-gradient(180deg, #FAFBFE 0%, #EDF1F7 100%)',
  },
  {
    id: 'motorrad-leder',
    name: 'Motorrad · Biker-Leder',
    mood: 'Freiheit, Asphalt & Chrom',
    bgColor: '#1E1A18',
    textColor: '#F5ECE2',
    mutedColor: '#B8A695',
    accentColor: '#E57424',
    borderColor: '#4A3C32',
    textureGradient:
      'radial-gradient(circle at 18% 16%, rgba(229,116,36,0.16), transparent 50%), linear-gradient(180deg, #25201D 0%, #161311 100%)',
  },
  {
    id: 'hdr-mittelerde',
    name: 'Herr der Ringe · Mittelerde',
    mood: 'Episch, antik & goldverziert',
    bgColor: '#F0E4C7',
    textColor: '#2A1D12',
    mutedColor: '#6E573E',
    accentColor: '#9A6F26',
    borderColor: '#C9AD74',
    textureGradient:
      'radial-gradient(circle at 50% 45%, rgba(255,249,229,0.72), rgba(224,200,152,0.28) 68%, rgba(154,111,38,0.2) 100%), linear-gradient(180deg, #F6ECD4 0%, #E7D4AB 100%)',
  },
  {
    id: 'avatar-elemente',
    name: 'Avatar · Vier Elemente',
    mood: 'Harmonisch, elementar & klar',
    bgColor: '#FBF7EE',
    textColor: '#23272A',
    mutedColor: '#66635A',
    accentColor: '#2A7CA8',
    borderColor: '#D6C7A8',
    textureGradient:
      'radial-gradient(circle at 14% 14%, rgba(102,190,224,0.18), transparent 44%), radial-gradient(circle at 86% 14%, rgba(235,126,56,0.16), transparent 44%), radial-gradient(circle at 14% 88%, rgba(114,168,94,0.16), transparent 44%), linear-gradient(180deg, #FDFBF4 0%, #F4ECDC 100%)',
  },
  {
    id: 'disney-maerchen',
    name: 'Disney · Sternenstaub',
    mood: 'Märchenhaft, zauberhaft & königlich',
    bgColor: '#F8F5FF',
    textColor: '#1E2242',
    mutedColor: '#636894',
    accentColor: '#3A58B8',
    borderColor: '#C9C4EB',
    textureGradient:
      'radial-gradient(circle at 82% 14%, rgba(242,198,84,0.24), transparent 45%), radial-gradient(circle at 18% 85%, rgba(132,162,245,0.2), transparent 50%), linear-gradient(180deg, #FDFCFF 0%, #EFEBF9 100%)',
  },
];

export interface BackgroundOption {
  id: string;
  name: string;
  description: string;
  styleBg: string;
  imageUrl?: string;
  isDark: boolean;
}

export const BACKGROUNDS: BackgroundOption[] = [
  {
    id: 'kerzenlicht-samt',
    name: 'Kerzenlicht auf Samt',
    description: 'Dunkler Bordeaux-Samt im warmen Kerzenschein',
    styleBg: 'linear-gradient(145deg, #1b0d12 0%, #2d121a 55%, #12090b 100%)',
    imageUrl: VELVET_BG_IMAGE,
    isDark: true,
  },
  {
    id: 'morgenlicht-leinen',
    name: 'Morgenlicht & Leinen',
    description: 'Sanftes warmes Tageslicht auf Naturpapier',
    styleBg: 'linear-gradient(145deg, #f5eee4 0%, #ebe0d1 100%)',
    isDark: false,
  },
  {
    id: 'mitternacht-wein',
    name: 'Mitternacht & Rotwein',
    description: 'Tiefes Nachtschwarz mit sanftem Bordeaux-Schimmer',
    styleBg: 'radial-gradient(circle at 25% 20%, #3b1322 0%, #120a0d 65%, #090608 100%)',
    isDark: true,
  },
  {
    id: 'marmor-gold',
    name: 'Travertin & Goldschimmer',
    description: 'Heller Naturstein mit zarter Wärme',
    styleBg: 'radial-gradient(circle at 80% 15%, #f2e4ce 0%, #e7ddd0 55%, #dfd3c3 100%)',
    isDark: false,
  },
  {
    id: 'rose-seide',
    name: 'Rosé-Seidentuch',
    description: 'Sinnliches Puderröschen mit weichem Verlauf',
    styleBg: 'linear-gradient(145deg, #f2dde1 0%, #e7c9d0 55%, #dfbcc5 100%)',
    isDark: false,
  },
  {
    id: 'lovecraft-rlyeh',
    name: 'H.P. Lovecraft · Tiefsee-R’lyeh',
    description: 'Kosmisches Smaragd-Nachtblau mit uraltem Sternenglanz',
    styleBg:
      'radial-gradient(circle at 20% 18%, rgba(56,142,118,0.28) 0%, transparent 42%), radial-gradient(circle at 82% 80%, rgba(92,66,130,0.22) 0%, transparent 46%), linear-gradient(150deg, #091716 0%, #0E2326 52%, #070F13 100%)',
    isDark: true,
  },
  {
    id: 'yoga-morgenruhe',
    name: 'Yoga · Morgen-Atem',
    description: 'Sanfter Salbei-Nebel mit warmem Sonnenaufgang',
    styleBg:
      'radial-gradient(circle at 82% 18%, rgba(235,197,140,0.34) 0%, transparent 45%), linear-gradient(145deg, #D9E5DC 0%, #E8ECE2 52%, #EEDEC8 100%)',
    isDark: false,
  },
  {
    id: 'weihnachten-kamin',
    name: 'Weihnachten · Tannen & Gold',
    description: 'Tiefes Tannengrün mit festlichem Kerzenglanz',
    styleBg:
      'radial-gradient(circle at 22% 20%, rgba(226,184,96,0.28) 0%, transparent 40%), radial-gradient(circle at 80% 78%, rgba(142,27,36,0.34) 0%, transparent 45%), linear-gradient(150deg, #102B1E 0%, #183A2A 55%, #0D1E16 100%)',
    isDark: true,
  },
  {
    id: 'fruehling-morgentau',
    name: 'Frühling · Blütenwiese',
    description: 'Zartes Kirschblütenrosa und frisches Frühlingsgrün',
    styleBg:
      'radial-gradient(circle at 20% 22%, rgba(244,174,199,0.42) 0%, transparent 48%), linear-gradient(145deg, #F6E6EC 0%, #EAF4EC 58%, #E1EFE6 100%)',
    isDark: false,
  },
  {
    id: 'sommer-meer',
    name: 'Sommer · Mittelmeer',
    description: 'Sonniges Azurblau mit goldenem Sommerlicht',
    styleBg:
      'radial-gradient(circle at 82% 16%, rgba(255,216,107,0.48) 0%, transparent 44%), linear-gradient(145deg, #1E7BA3 0%, #48A8C9 52%, #EED4A6 100%)',
    isDark: true,
  },
  {
    id: 'herbst-wald',
    name: 'Herbst · Goldener Wald',
    description: 'Warmes Kastanienbraun, Bernstein und Abendlicht',
    styleBg:
      'radial-gradient(circle at 24% 20%, rgba(235,160,68,0.32) 0%, transparent 45%), linear-gradient(145deg, #4A2116 0%, #7C381D 52%, #331710 100%)',
    isDark: true,
  },
  {
    id: 'winter-sternennacht',
    name: 'Winter · Frostnacht',
    description: 'Klares Eisblau und verschneite Winternacht',
    styleBg:
      'radial-gradient(circle at 78% 18%, rgba(186,222,250,0.3) 0%, transparent 44%), linear-gradient(150deg, #102033 0%, #1F3C5B 54%, #0E1B2B 100%)',
    isDark: true,
  },
  {
    id: 'zauberschloss-nacht',
    name: 'Harry Potter · Sternenhalle',
    description: 'Verzauberte Nacht mit goldenem Kerzenschimmer',
    styleBg:
      'radial-gradient(circle at 22% 18%, rgba(245,196,105,0.22) 0%, transparent 38%), radial-gradient(circle at 82% 24%, rgba(155,20,34,0.24) 0%, transparent 42%), linear-gradient(150deg, #10152B 0%, #1C1630 52%, #0D0B18 100%)',
    isDark: true,
  },
  {
    id: 'poke-sternenhimmel',
    name: 'Pokémon · Pastell-Himmel',
    description: 'Verträumter Abendhimmel in Lavendel & Rosé',
    styleBg:
      'radial-gradient(circle at 80% 18%, rgba(255,221,115,0.34) 0%, transparent 45%), linear-gradient(145deg, #323E6E 0%, #6A4985 48%, #E68FA3 100%)',
    isDark: true,
  },
  {
    id: 'anime-nachthimmel',
    name: 'Anime · Sternen-Sakura',
    description: 'Indigo-Nachthimmel mit Sternschnuppen & Kirschblüten-Glanz',
    styleBg:
      'radial-gradient(circle at 20% 20%, rgba(244,126,180,0.34) 0%, transparent 44%), radial-gradient(circle at 82% 76%, rgba(124,158,255,0.28) 0%, transparent 46%), linear-gradient(150deg, #161838 0%, #2C2454 54%, #1A1633 100%)',
    isDark: true,
  },
  {
    id: 'mustang-asphalt',
    name: 'Ford Mustang · Mitternachts-Asphalt',
    description: 'Dunkler Rennstrecken-Asphalt mit Rot- & Chrom-Schimmer',
    styleBg:
      'radial-gradient(circle at 22% 18%, rgba(184,29,36,0.32) 0%, transparent 44%), radial-gradient(circle at 80% 80%, rgba(44,76,128,0.32) 0%, transparent 46%), linear-gradient(150deg, #10151F 0%, #1B2433 55%, #0C1018 100%)',
    isDark: true,
  },
  {
    id: 'motorrad-highway',
    name: 'Motorrad · Sonnenuntergang Route 66',
    description: 'Glühender Abendhimmel über dem endlosen Highway',
    styleBg:
      'radial-gradient(circle at 78% 18%, rgba(235,122,38,0.38) 0%, transparent 46%), linear-gradient(150deg, #1A1210 0%, #3E2115 50%, #140F0E 100%)',
    isDark: true,
  },
  {
    id: 'hdr-auenland',
    name: 'Herr der Ringe · Mittelerde-Wald',
    description: 'Tiefes Elben-Waldgrün mit warmem Ringgold-Schimmer',
    styleBg:
      'radial-gradient(circle at 25% 18%, rgba(212,168,72,0.28) 0%, transparent 44%), linear-gradient(150deg, #101F17 0%, #1D3426 52%, #0C1711 100%)',
    isDark: true,
  },
  {
    id: 'avatar-tempel',
    name: 'Avatar · Harmonie der Elemente',
    description: 'Sanftes Himmelsblau, Morgenlicht & goldene Wolken',
    styleBg:
      'radial-gradient(circle at 22% 18%, rgba(242,158,76,0.32) 0%, transparent 44%), radial-gradient(circle at 80% 78%, rgba(56,158,198,0.34) 0%, transparent 46%), linear-gradient(150deg, #153447 0%, #245770 52%, #1B3B45 100%)',
    isDark: true,
  },
  {
    id: 'disney-sternenacht',
    name: 'Disney · Zauberschloss-Nacht',
    description: 'Königliches Märchenblau mit goldenem Feuerwerk-Glanz',
    styleBg:
      'radial-gradient(circle at 50% 14%, rgba(247,208,96,0.34) 0%, transparent 42%), radial-gradient(circle at 82% 82%, rgba(146,104,224,0.3) 0%, transparent 45%), linear-gradient(150deg, #121D4F 0%, #233782 52%, #141942 100%)',
    isDark: true,
  },
];

export interface FrameOption {
  id: string;
  name: string;
  subtitle: string;
}

export const FRAMES: FrameOption[] = [
  { id: 'gold-doppellinie', name: 'Goldene Doppellinie', subtitle: 'Feiner Atelier-Rahmen' },
  { id: 'jugendstil-ecken', name: 'Ornament-Ecken', subtitle: 'Romantische Eckverzierungen' },
  { id: 'samt-borduere', name: 'Sinnliche Bordüre', subtitle: 'Zarte Punktreihe & Innenrahmen' },
  { id: 'botanik-linie', name: 'Zarte Rosen-Linie', subtitle: 'Schlanker Rahmen mit Kopf-Ornament' },
  { id: 'lovecraft-eldritch', name: 'H.P. Lovecraft · Arkham', subtitle: 'Kosmische Sterne & antiker Rahmen' },
  { id: 'yoga-lotusrahmen', name: 'Yoga · Lotus-Rahmen', subtitle: 'Harmonische Linien mit Lotus-Zierde' },
  { id: 'weihnachten-mistel', name: 'Weihnachten · Festrahmen', subtitle: 'Goldene Sterne & Fest-Bordüre' },
  { id: 'fruehling-blueten', name: 'Frühling · Blütenrahmen', subtitle: 'Zarte Kirschblüten in den Ecken' },
  { id: 'sommer-sonnenstrahl', name: 'Sommer · Sonnenrahmen', subtitle: 'Warme Sonnen-Ornamente' },
  { id: 'herbst-laubrahmen', name: 'Herbst · Laubrahmen', subtitle: 'Kupferlinien mit Herbstblättern' },
  { id: 'winter-eisblume', name: 'Winter · Eisblume', subtitle: 'Frostige Schneekristall-Ecken' },
  { id: 'zauber-pergament', name: 'Harry Potter · Zauberrahmen', subtitle: 'Goldene Sterne & magische Ecken' },
  { id: 'poke-herzrahmen', name: 'Pokémon · Herzrahmen', subtitle: 'Süße Poké-Herzen in allen Ecken' },
  { id: 'anime-sternrahmen', name: 'Anime · Sternen-Sakura', subtitle: 'Glitzersterne & zarte Blüten-Ecken' },
  { id: 'mustang-chrom', name: 'Ford Mustang · Chrom-Linie', subtitle: 'Sportliche Rennstreifen & Doppelchrom' },
  { id: 'motorrad-nieten', name: 'Motorrad · Biker-Nieten', subtitle: 'Robuster Leder- & Chromnieten-Rahmen' },
  { id: 'hdr-elbenranke', name: 'Herr der Ringe · Elbenranke', subtitle: 'Goldene Elben-Ornamente & Ring-Zierde' },
  { id: 'avatar-vier-elemente', name: 'Avatar · Vier Elemente', subtitle: 'Luft, Wasser, Erde & Feuer in den Ecken' },
  { id: 'disney-sternenstaub', name: 'Disney · Sternenstaub', subtitle: 'Märchenhafte Funkelsterne & Goldbogen' },
  { id: 'rahmenlos', name: 'Rahmenlos Minimal', subtitle: 'Pures Papier, voller Fokus auf Worte' },
];

export interface StampOption {
  id: string;
  name: string;
  category:
    | 'Sinnlich'
    | 'Romantisch'
    | 'Leidenschaft'
    | 'Harry Potter'
    | 'Pokémon'
    | 'H.P. Lovecraft'
    | 'Yoga'
    | 'Weihnachten'
    | 'Jahreszeiten'
    | 'Anime'
    | 'Autos'
    | 'Motorrad'
    | 'Herr der Ringe'
    | 'Avatar'
    | 'Disney';
  valueLabel: string;
  subtitle: string;
  imageUrl?: string;
  svgKey?:
    | 'heartbeat'
    | 'forbidden'
    | 'hands'
    | 'candle'
    | 'keyhole'
    | 'hp-owl'
    | 'hp-potion'
    | 'pk-loveball'
    | 'pk-pikachu'
    | 'lc-cthulhu'
    | 'lc-book'
    | 'yg-lotus'
    | 'xm-tree'
    | 'sn-spring'
    | 'sn-summer'
    | 'sn-autumn'
    | 'sn-winter'
    | 'an-sakura'
    | 'mu-pony'
    | 'mo-chopper'
    | 'hr-ring'
    | 'av-elements'
    | 'ds-castle';
  accentBg: string;
  accentInk: string;
}

export const STAMPS: StampOption[] = [
  {
    id: 'kuss-rose',
    name: 'Kuss & Samtrose',
    category: 'Sinnlich',
    valueLabel: '100 ♥',
    subtitle: 'Kupferstich-Kunst auf Bütten',
    imageUrl: '/src/assets/images/stamp_art_kiss_1797851742695.jpg',
    accentBg: '#F4E8D8',
    accentInk: '#7A1F30',
  },
  {
    id: 'mondlicht-kuss',
    name: 'Mondlicht-Umarmung',
    category: 'Romantisch',
    valueLabel: '00:00',
    subtitle: 'Mitternacht & Goldsichel',
    imageUrl: '/src/assets/images/stamp_art_moonlight_1797851742623.jpg',
    accentBg: '#1C1119',
    accentInk: '#E4C185',
  },
  {
    id: 'champagner-seide',
    name: 'Champagner & Seide',
    category: 'Leidenschaft',
    valueLabel: 'PRIVE',
    subtitle: 'Kerzenlicht & rotes Seidenband',
    imageUrl: '/src/assets/images/stamp_art_champagne_1797851742501.jpg',
    accentBg: '#F7F1E7',
    accentInk: '#8C1D35',
  },
  {
    id: 'lovecraft-cthulhu',
    name: 'Arkham-Post',
    category: 'H.P. Lovecraft',
    valueLabel: '1928',
    subtitle: 'Süßer Tiefsee-Cthulhu unter Sternen',
    svgKey: 'lc-cthulhu',
    accentBg: '#102825',
    accentInk: '#C8DFC6',
  },
  {
    id: 'lovecraft-necronomicon',
    name: 'Miskatonic',
    category: 'H.P. Lovecraft',
    valueLabel: 'ARKHAM',
    subtitle: 'Uraltes Liebes-Grimoire',
    svgKey: 'lc-book',
    accentBg: '#231E26',
    accentInk: '#DFCAA0',
  },
  {
    id: 'yoga-lotus',
    name: 'Lotus-Ruhe',
    category: 'Yoga',
    valueLabel: 'OM ♥',
    subtitle: 'Aufgehende Lotusblüte im Morgenlicht',
    svgKey: 'yg-lotus',
    accentBg: '#EAF1EC',
    accentInk: '#355E4E',
  },
  {
    id: 'weihnachten-tanne',
    name: 'Weihnachtspost',
    category: 'Weihnachten',
    valueLabel: '24.12',
    subtitle: 'Geschmückte Tanne & Weihnachtsstern',
    svgKey: 'xm-tree',
    accentBg: '#173B2A',
    accentInk: '#F5D68B',
  },
  {
    id: 'fruehling-bluete',
    name: 'Frühlingspost',
    category: 'Jahreszeiten',
    valueLabel: 'MAI ♥',
    subtitle: 'Zarte rosa Kirschblüte',
    svgKey: 'sn-spring',
    accentBg: '#FDF0F4',
    accentInk: '#B8476A',
  },
  {
    id: 'sommer-sonne',
    name: 'Sommerpost',
    category: 'Jahreszeiten',
    valueLabel: 'SONNE',
    subtitle: 'Strahlende Sommersonne & Meer',
    svgKey: 'sn-summer',
    accentBg: '#FFF4D4',
    accentInk: '#C86416',
  },
  {
    id: 'herbst-blatt',
    name: 'Herbstpost',
    category: 'Jahreszeiten',
    valueLabel: 'OKT ♥',
    subtitle: 'Goldenes Ahornblatt im Herbstwind',
    svgKey: 'sn-autumn',
    accentBg: '#F9EAD9',
    accentInk: '#9A3D17',
  },
  {
    id: 'winter-flocke',
    name: 'Winterpost',
    category: 'Jahreszeiten',
    valueLabel: 'FROST',
    subtitle: 'Feiner Schneekristall im Eisblau',
    svgKey: 'sn-winter',
    accentBg: '#18334E',
    accentInk: '#D8EEFF',
  },
  {
    id: 'herzschlag-puls',
    name: 'Herzschlag',
    category: 'Romantisch',
    valueLabel: '120 ♥',
    subtitle: 'Feine Goldlinie auf Bordeaux',
    svgKey: 'heartbeat',
    accentBg: '#6B1829',
    accentInk: '#F5DFC2',
  },
  {
    id: 'verbotene-frucht',
    name: 'Süße Versuchung',
    category: 'Sinnlich',
    valueLabel: '18+',
    subtitle: 'Kirschen & rote Seide',
    svgKey: 'forbidden',
    accentBg: '#241219',
    accentInk: '#E27A8E',
  },
  {
    id: 'verschlungene-haende',
    name: 'Berührung',
    category: 'Romantisch',
    valueLabel: 'DU&ICH',
    subtitle: 'Minimalistische Linienzeichnung',
    svgKey: 'hands',
    accentBg: '#EFE7DC',
    accentInk: '#3A231E',
  },
  {
    id: 'mitternacht-kerze',
    name: 'Heute Nacht',
    category: 'Leidenschaft',
    valueLabel: 'NACHT',
    subtitle: 'Flamme im Samtdunkel',
    svgKey: 'candle',
    accentBg: '#1D1215',
    accentInk: '#E4BA78',
  },
  {
    id: 'geheimer-schluessel',
    name: 'Geheimes Verlangen',
    category: 'Sinnlich',
    valueLabel: 'PRIVAT',
    subtitle: 'Schlüsselloch & Goldranke',
    svgKey: 'keyhole',
    accentBg: '#3D1521',
    accentInk: '#F1D4A7',
  },
  {
    id: 'zauber-eule',
    name: 'Eulenpost',
    category: 'Harry Potter',
    valueLabel: '9 ¾',
    subtitle: 'Schnee-Eule mit versiegeltem Brief',
    svgKey: 'hp-owl',
    accentBg: '#1D1833',
    accentInk: '#F5D68B',
  },
  {
    id: 'zauber-liebestrank',
    name: 'Amortentia',
    category: 'Harry Potter',
    valueLabel: 'MAGIE',
    subtitle: 'Funkelnder Liebestrank voller Herzen',
    svgKey: 'hp-potion',
    accentBg: '#5D1528',
    accentInk: '#FBD1DF',
  },
  {
    id: 'poke-liebesball',
    name: 'Liebes-Pokéball',
    category: 'Pokémon',
    valueLabel: 'LV.99',
    subtitle: 'Rosa Sympathieball mit Herz-Glanz',
    svgKey: 'pk-loveball',
    accentBg: '#FFF1F4',
    accentInk: '#D12F4B',
  },
  {
    id: 'poke-pikachu',
    name: 'Pikachu-Post',
    category: 'Pokémon',
    valueLabel: '♥ PIKA',
    subtitle: 'Verliebtes Pikachu mit roten Wangen',
    svgKey: 'pk-pikachu',
    accentBg: '#FFF7D4',
    accentInk: '#7A4809',
  },
  {
    id: 'anime-sakura',
    name: 'Sakura-Anime',
    category: 'Anime',
    valueLabel: '恋 ♥',
    subtitle: 'Kirschblüten & Sternschnuppen-Post',
    svgKey: 'an-sakura',
    accentBg: '#231D46',
    accentInk: '#FFB6D3',
  },
  {
    id: 'mustang-pony',
    name: 'Mustang GT',
    category: 'Autos',
    valueLabel: 'V8 ♥',
    subtitle: 'Wildpferd & Rennstreifen-Marke',
    svgKey: 'mu-pony',
    accentBg: '#162542',
    accentInk: '#F0F4FA',
  },
  {
    id: 'motorrad-chopper',
    name: 'Biker-Post',
    category: 'Motorrad',
    valueLabel: 'RT 66',
    subtitle: 'Klassischer Chopper & Freiheit',
    svgKey: 'mo-chopper',
    accentBg: '#1C1715',
    accentInk: '#F0903C',
  },
  {
    id: 'hdr-ring',
    name: 'Der Eine Ring',
    category: 'Herr der Ringe',
    valueLabel: 'MITTEL',
    subtitle: 'Goldener Ring & Elbensterne',
    svgKey: 'hr-ring',
    accentBg: '#1C2E22',
    accentInk: '#F0CC74',
  },
  {
    id: 'avatar-elemente',
    name: 'Vier Elemente',
    category: 'Avatar',
    valueLabel: 'AVATAR',
    subtitle: 'Luft, Wasser, Erde & Feuer vereint',
    svgKey: 'av-elements',
    accentBg: '#193748',
    accentInk: '#F5E4C3',
  },
  {
    id: 'disney-schloss',
    name: 'Märchenpost',
    category: 'Disney',
    valueLabel: '★ WISH',
    subtitle: 'Zauberschloss unter Sternschnuppe',
    svgKey: 'ds-castle',
    accentBg: '#182866',
    accentInk: '#F7D774',
  },
];

export interface SealColorOption {
  id: string;
  name: string;
  base: string;
  highlight: string;
  shadow: string;
  emboss: string;
}

export const SEAL_COLORS: SealColorOption[] = [
  {
    id: 'bordeaux',
    name: 'Bordeauxrot',
    base: '#8A1C32',
    highlight: '#BA3650',
    shadow: '#530D1B',
    emboss: '#F6DFC9',
  },
  {
    id: 'samtschwarz',
    name: 'Samtschwarz',
    base: '#211A1D',
    highlight: '#3E3237',
    shadow: '#0D090B',
    emboss: '#DEC094',
  },
  {
    id: 'champagner-gold',
    name: 'Champagner-Gold',
    base: '#B68E4C',
    highlight: '#DCB978',
    shadow: '#7C5D29',
    emboss: '#FFF7E6',
  },
  {
    id: 'rosegold',
    name: 'Roségold',
    base: '#B97876',
    highlight: '#DDA19E',
    shadow: '#834B4A',
    emboss: '#FFF2F0',
  },
  {
    id: 'nachtviolett',
    name: 'Nacht-Pflaume',
    base: '#4C1D3D',
    highlight: '#753360',
    shadow: '#2B0D22',
    emboss: '#F2D6E6',
  },
  {
    id: 'elfenbein',
    name: 'Perlen-Elfenbein',
    base: '#DFD4C3',
    highlight: '#F4EDE1',
    shadow: '#ADA08C',
    emboss: '#6C5646',
  },
  {
    id: 'cthulhu-smaragd',
    name: 'Lovecraft · Smaragd',
    base: '#17473B',
    highlight: '#2B7260',
    shadow: '#0B261F',
    emboss: '#D5E8C8',
  },
  {
    id: 'yoga-salbei',
    name: 'Yoga · Salbei-Jade',
    base: '#4C7564',
    highlight: '#71A18D',
    shadow: '#2C4A3D',
    emboss: '#F3F7F0',
  },
  {
    id: 'tannen-gruen',
    name: 'Weihnachten · Tanne',
    base: '#1E4F37',
    highlight: '#347A58',
    shadow: '#0F2E1F',
    emboss: '#F7DF9C',
  },
  {
    id: 'fruehling-bluetenrosa',
    name: 'Frühling · Blüte',
    base: '#D6708E',
    highlight: '#F09BB4',
    shadow: '#99405B',
    emboss: '#FFF7F9',
  },
  {
    id: 'sommer-koralle',
    name: 'Sommer · Koralle',
    base: '#DE6344',
    highlight: '#F68D6F',
    shadow: '#9A3B22',
    emboss: '#FFF6E8',
  },
  {
    id: 'herbst-kupfer',
    name: 'Herbst · Kupfer',
    base: '#A64B23',
    highlight: '#D17042',
    shadow: '#6B2B10',
    emboss: '#FCEBD5',
  },
  {
    id: 'winter-eisblau',
    name: 'Winter · Eisblau',
    base: '#3C6F9C',
    highlight: '#679BC9',
    shadow: '#1F4466',
    emboss: '#EEF7FF',
  },
  {
    id: 'hogwarts-scharlach',
    name: 'Zauber-Scharlach',
    base: '#9B1422',
    highlight: '#CB2E3E',
    shadow: '#5C0811',
    emboss: '#F9E0A2',
  },
  {
    id: 'poke-rubin',
    name: 'Poké-Rubinrot',
    base: '#D42A34',
    highlight: '#F05660',
    shadow: '#8A141C',
    emboss: '#FFF6DE',
  },
  {
    id: 'pikachu-gold',
    name: 'Pikachu-Gold',
    base: '#E2AE1E',
    highlight: '#F8D460',
    shadow: '#9B6F08',
    emboss: '#4A2B0A',
  },
  {
    id: 'anime-sakura',
    name: 'Anime · Sakura-Pink',
    base: '#DF5A94',
    highlight: '#F788B8',
    shadow: '#992D5D',
    emboss: '#FFF5FA',
  },
  {
    id: 'mustang-rot',
    name: 'Mustang · Race-Red',
    base: '#B81D24',
    highlight: '#E34048',
    shadow: '#730D12',
    emboss: '#F2F5FA',
  },
  {
    id: 'harley-orange',
    name: 'Motorrad · Biker-Orange',
    base: '#D66418',
    highlight: '#F58A42',
    shadow: '#8A3B08',
    emboss: '#1E1612',
  },
  {
    id: 'hdr-ringgold',
    name: 'Herr der Ringe · Ringgold',
    base: '#B88928',
    highlight: '#E6BD5A',
    shadow: '#755310',
    emboss: '#FFF7DF',
  },
  {
    id: 'avatar-luftblau',
    name: 'Avatar · Luftnomaden-Blau',
    base: '#2D82B5',
    highlight: '#5EB2E2',
    shadow: '#174C6E',
    emboss: '#F7F2E4',
  },
  {
    id: 'disney-koenigsblau',
    name: 'Disney · Märchenblau',
    base: '#2B48A8',
    highlight: '#5273DB',
    shadow: '#162766',
    emboss: '#FBE08B',
  },
];

export interface SealMotifOption {
  id: string;
  name: string;
}

export const SEAL_MOTIFS: SealMotifOption[] = [
  { id: 'herz', name: 'Herz' },
  { id: 'lippen', name: 'Kusslippen' },
  { id: 'rose', name: 'Rose' },
  { id: 'flamme', name: 'Leidenschaft' },
  { id: 'schluessel', name: 'Geheimnis' },
  { id: 'unendlich', name: 'Für immer' },
  { id: 'initialen', name: 'Eigene Initialen' },
  { id: 'anime-sakura', name: 'Anime · Sakura & Stern' },
  { id: 'mustang-pony', name: 'Ford Mustang · Wildpferd' },
  { id: 'motorrad-fluegel', name: 'Motorrad · Flügelrad' },
  { id: 'hdr-ring', name: 'Herr der Ringe · Der Ring' },
  { id: 'avatar-elemente', name: 'Avatar · Vier Elemente' },
  { id: 'disney-schloss', name: 'Disney · Märchenschloss' },
  { id: 'lovecraft-cthulhu', name: 'Lovecraft · Cthulhu' },
  { id: 'lovecraft-stern', name: 'Lovecraft · Älteres Zeichen' },
  { id: 'yoga-lotus', name: 'Yoga · Lotusblüte' },
  { id: 'yoga-om', name: 'Yoga · Om-Zeichen' },
  { id: 'weihnachten-stern', name: 'Weihnachten · Stern' },
  { id: 'weihnachten-tanne', name: 'Weihnachten · Tannenbaum' },
  { id: 'fruehling-bluete', name: 'Frühling · Kirschblüte' },
  { id: 'sommer-sonne', name: 'Sommer · Sonne' },
  { id: 'herbst-blatt', name: 'Herbst · Ahornblatt' },
  { id: 'winter-flocke', name: 'Winter · Schneeflocke' },
  { id: 'zauber-wappen', name: 'Harry Potter · Wappen' },
  { id: 'zauber-brille', name: 'Harry · Blitz & Brille' },
  { id: 'zauber-herz', name: 'Zauber-Heiligtümer' },
  { id: 'poke-herzball', name: 'Pokémon · Herz-Ball' },
  { id: 'poke-pikachu', name: 'Pokémon · Pikachu-Herz' },
];

export type StickerCategory =
  | 'Anime'
  | 'Autos'
  | 'Motorrad'
  | 'Herr der Ringe'
  | 'Avatar'
  | 'Disney'
  | 'H.P. Lovecraft'
  | 'Yoga'
  | 'Weihnachten'
  | 'Jahreszeiten'
  | 'Harry Potter'
  | 'Pokémon'
  | 'Liebe'
  | 'Lust & Sexy'
  | 'Leidenschaft'
  | 'Botschaft';

export interface StickerOption {
  id: string;
  label: string;
  category: StickerCategory;
  kind: 'badge' | 'symbol';
  displayText?: string;
  color: string;
  bg?: string;
}

export const STICKERS: StickerOption[] = [
  // Anime — Kawaii, Sakura & Sternenlicht
  { id: 'an-chibi-herz', label: 'Chibi-Herz', category: 'Anime', kind: 'symbol', color: '#E24E87' },
  { id: 'an-torii', label: 'Sakura-Torii', category: 'Anime', kind: 'symbol', color: '#C92B3E' },
  { id: 'an-ramen', label: 'Liebes-Ramen', category: 'Anime', kind: 'symbol', color: '#D96B27' },
  { id: 'an-katze', label: 'Glückskatze Neko', category: 'Anime', kind: 'symbol', color: '#E29838' },
  { id: 'badge-an-daisuki', label: 'Daisuki ♥', category: 'Anime', kind: 'badge', displayText: 'Daisuki! ♥ (Ich liebe dich)', color: '#FFF4F8', bg: '#C93874' },

  // Autos (Ford Mustang) — Classic Pony-Car
  { id: 'mu-mustang', label: 'Ford Mustang Fastback', category: 'Autos', kind: 'symbol', color: '#B81D24' },
  { id: 'mu-pony', label: 'Mustang-Wildpferd', category: 'Autos', kind: 'symbol', color: '#1E345A' },
  { id: 'mu-tacho', label: 'Vollgas-Tacho', category: 'Autos', kind: 'symbol', color: '#C62828' },
  { id: 'mu-v8', label: 'V8-Herz', category: 'Autos', kind: 'symbol', color: '#24344D' },
  { id: 'badge-mu-mustang', label: 'Mein Traumwagen', category: 'Autos', kind: 'badge', displayText: 'Herz auf 8 Zylindern ♥', color: '#F4F7FC', bg: '#162542' },

  // Motorrad — Biker & Freiheit
  { id: 'mo-chopper', label: 'Classic Chopper', category: 'Motorrad', kind: 'symbol', color: '#D66418' },
  { id: 'mo-helm', label: 'Biker-Helm', category: 'Motorrad', kind: 'symbol', color: '#2B2522' },
  { id: 'mo-fluegelrad', label: 'Flügelrad', category: 'Motorrad', kind: 'symbol', color: '#C9953B' },
  { id: 'mo-route66', label: 'Route 66 Schild', category: 'Motorrad', kind: 'symbol', color: '#1F1B1A' },
  { id: 'badge-mo-ride', label: 'Ride Together', category: 'Motorrad', kind: 'badge', displayText: 'Ride Together Forever ♥', color: '#FDE9D2', bg: '#211915' },

  // Herr der Ringe — Mittelerde
  { id: 'hr-ring', label: 'Der Eine Ring', category: 'Herr der Ringe', kind: 'symbol', color: '#C9962B' },
  { id: 'hr-baum', label: 'Weißer Baum', category: 'Herr der Ringe', kind: 'symbol', color: '#3E5B48' },
  { id: 'hr-auenland', label: 'Hobbit-Tür', category: 'Herr der Ringe', kind: 'symbol', color: '#3B7A4A' },
  { id: 'hr-blatt', label: 'Elben-Brosche', category: 'Herr der Ringe', kind: 'symbol', color: '#2F6F4E' },
  { id: 'badge-hr-einring', label: 'Mein Schatz', category: 'Herr der Ringe', kind: 'badge', displayText: 'Ein Herz, sie zu binden ♥', color: '#FCE9B8', bg: '#243628' },

  // Avatar — Herr der Elemente
  { id: 'av-elemente', label: '4-Elemente-Kreis', category: 'Avatar', kind: 'symbol', color: '#2A7CA8' },
  { id: 'av-bison', label: 'Himmelsbison', category: 'Avatar', kind: 'symbol', color: '#7D6852' },
  { id: 'av-lotus', label: 'Weißer Lotus', category: 'Avatar', kind: 'symbol', color: '#B5893E' },
  { id: 'av-pfeil', label: 'Luftbändiger-Pfeil', category: 'Avatar', kind: 'symbol', color: '#2E98D4' },
  { id: 'badge-av-elemente', label: 'Mein Gleichgewicht', category: 'Avatar', kind: 'badge', displayText: 'Du bist mein Gleichgewicht ✦', color: '#FFF7E8', bg: '#215B78' },

  // Disney — Märchenhaft & Verliebt
  { id: 'ds-schloss', label: 'Märchenschloss', category: 'Disney', kind: 'symbol', color: '#3A58B8' },
  { id: 'ds-rose', label: 'Verzauberte Rose', category: 'Disney', kind: 'symbol', color: '#C62442' },
  { id: 'ds-krone', label: 'Märchen-Krone', category: 'Disney', kind: 'symbol', color: '#D9A426' },
  { id: 'ds-schuh', label: 'Gläserner Schuh', category: 'Disney', kind: 'symbol', color: '#5FA6DE' },
  { id: 'badge-ds-traum', label: 'Wie im Märchen', category: 'Disney', kind: 'badge', displayText: 'Und sie lebten glücklich … ♥', color: '#FCE79C', bg: '#1D2F73' },

  // H.P. Lovecraft — Kosmisch & Verliebt
  { id: 'lc-cthulhu', label: 'Verliebter Cthulhu', category: 'H.P. Lovecraft', kind: 'symbol', color: '#246B57' },
  { id: 'lc-necronomicon', label: 'Liebes-Grimoire', category: 'H.P. Lovecraft', kind: 'symbol', color: '#3E2D24' },
  { id: 'lc-tentakel-herz', label: 'Tentakel-Herz', category: 'H.P. Lovecraft', kind: 'symbol', color: '#1F5C4E' },
  { id: 'lc-laterne', label: 'Arkham-Laterne', category: 'H.P. Lovecraft', kind: 'symbol', color: '#B58B3B' },
  { id: 'lc-sternenauge', label: 'Kosmisches Auge', category: 'H.P. Lovecraft', kind: 'symbol', color: '#2D5A52' },
  { id: 'badge-lc-tiefsee', label: 'Aus den Tiefen', category: 'H.P. Lovecraft', kind: 'badge', displayText: 'Aus den Tiefen meines Herzens', color: '#D7E8CF', bg: '#112E28' },
  { id: 'badge-lc-sterne', label: 'Wenn die Sterne stehen', category: 'H.P. Lovecraft', kind: 'badge', displayText: 'Wenn die Sterne richtig stehen ♥', color: '#1B3A31', bg: '#EAE4CF' },

  // Yoga — Ruhe & Herzenswärme
  { id: 'yg-lotus', label: 'Lotusblüte', category: 'Yoga', kind: 'symbol', color: '#4E7D6A' },
  { id: 'yg-meditation', label: 'Achtsamkeit', category: 'Yoga', kind: 'symbol', color: '#5A7B6B' },
  { id: 'yg-om', label: 'Om-Symbol', category: 'Yoga', kind: 'symbol', color: '#B88446' },
  { id: 'yg-sonne-mond', label: 'Sonne & Mond', category: 'Yoga', kind: 'symbol', color: '#C68F46' },
  { id: 'badge-yg-namaste', label: 'Namasté', category: 'Yoga', kind: 'badge', displayText: 'Namasté, mein Herz', color: '#2F5446', bg: '#EEF4EF' },
  { id: 'badge-yg-atem', label: 'Du bist meine Ruhe', category: 'Yoga', kind: 'badge', displayText: 'Du bist meine Ruhe ✦', color: '#F5F7F2', bg: '#456D5C' },

  // Weihnachten — Festlich & Kuschelig
  { id: 'xm-mistelzweig', label: 'Mistelzweig', category: 'Weihnachten', kind: 'symbol', color: '#235E3C' },
  { id: 'xm-tanne', label: 'Weihnachtsbaum', category: 'Weihnachten', kind: 'symbol', color: '#1E5636' },
  { id: 'xm-lebkuchen', label: 'Lebkuchenherz', category: 'Weihnachten', kind: 'symbol', color: '#9E5B32' },
  { id: 'xm-rentier', label: 'Süßes Rentier', category: 'Weihnachten', kind: 'symbol', color: '#8C5430' },
  { id: 'xm-geschenk', label: 'Liebesgeschenk', category: 'Weihnachten', kind: 'symbol', color: '#A31F2C' },
  { id: 'badge-xm-frohe', label: 'Frohe Weihnachten', category: 'Weihnachten', kind: 'badge', displayText: 'Frohe Weihnachten ♥', color: '#FBF0D4', bg: '#8E1B24' },
  { id: 'badge-xm-mistel', label: 'Unterm Mistelzweig', category: 'Weihnachten', kind: 'badge', displayText: 'Kuss unterm Mistelzweig', color: '#F4E4BA', bg: '#1B4A32' },

  // Jahreszeiten — Frühling, Sommer, Herbst & Winter
  { id: 'sn-kirschbluete', label: 'Kirschblüte (Frühling)', category: 'Jahreszeiten', kind: 'symbol', color: '#E0789C' },
  { id: 'sn-schmetterling', label: 'Schmetterling (Frühling)', category: 'Jahreszeiten', kind: 'symbol', color: '#D46E9B' },
  { id: 'sn-tulpe', label: 'Tulpe (Frühling)', category: 'Jahreszeiten', kind: 'symbol', color: '#D94B72' },
  { id: 'sn-sonne', label: 'Sonne (Sommer)', category: 'Jahreszeiten', kind: 'symbol', color: '#EFA320' },
  { id: 'sn-muschel', label: 'Herz-Muschel (Sommer)', category: 'Jahreszeiten', kind: 'symbol', color: '#E38A78' },
  { id: 'sn-eis', label: 'Sommer-Eis (Sommer)', category: 'Jahreszeiten', kind: 'symbol', color: '#F0759A' },
  { id: 'sn-ahornblatt', label: 'Ahornblatt (Herbst)', category: 'Jahreszeiten', kind: 'symbol', color: '#C45320' },
  { id: 'sn-kuerbis', label: 'Kuschel-Kürbis (Herbst)', category: 'Jahreszeiten', kind: 'symbol', color: '#DF6E24' },
  { id: 'sn-herbsttee', label: 'Herbst-Tee (Herbst)', category: 'Jahreszeiten', kind: 'symbol', color: '#9E4B28' },
  { id: 'sn-schneeflocke', label: 'Schneeflocke (Winter)', category: 'Jahreszeiten', kind: 'symbol', color: '#4E8AC2' },
  { id: 'sn-schneemann', label: 'Schneemann (Winter)', category: 'Jahreszeiten', kind: 'symbol', color: '#3B6F9C' },
  { id: 'sn-faeustlinge', label: 'Fäustlinge (Winter)', category: 'Jahreszeiten', kind: 'symbol', color: '#C6384B' },
  { id: 'badge-sn-fruehling', label: 'Frühlingsgefühle', category: 'Jahreszeiten', kind: 'badge', displayText: 'Frühlingsgefühle mit dir', color: '#A33E62', bg: '#FDF0F5' },
  { id: 'badge-sn-sommer', label: 'Mein Sonnenschein', category: 'Jahreszeiten', kind: 'badge', displayText: 'Mein Sonnenschein ☀', color: '#8A480E', bg: '#FFF4D4' },
  { id: 'badge-sn-herbst', label: 'Goldene Zeit', category: 'Jahreszeiten', kind: 'badge', displayText: 'Goldene Herbstzeit ♥', color: '#FAF0E2', bg: '#9C421A' },
  { id: 'badge-sn-winter', label: 'Du wärmst mein Herz', category: 'Jahreszeiten', kind: 'badge', displayText: 'Du wärmst mein Herz ❄', color: '#F2F8FF', bg: '#2B567D' },

  // Harry Potter — Süß & Verliebt
  { id: 'hp-harry', label: 'Verliebter Harry', category: 'Harry Potter', kind: 'symbol', color: '#8F1922' },
  { id: 'hp-hermine', label: 'Verliebte Hermine', category: 'Harry Potter', kind: 'symbol', color: '#7D3A28' },
  { id: 'hp-ron', label: 'Verliebter Ron', category: 'Harry Potter', kind: 'symbol', color: '#C7522A' },
  { id: 'hp-hedwig', label: 'Liebes-Hedwig', category: 'Harry Potter', kind: 'symbol', color: '#5A4738' },
  { id: 'hp-dobby', label: 'Süßer Dobby', category: 'Harry Potter', kind: 'symbol', color: '#8A6B52' },
  { id: 'hp-luna', label: 'Verträumte Luna', category: 'Harry Potter', kind: 'symbol', color: '#B5487A' },
  { id: 'hp-liebestrank', label: 'Amortentia', category: 'Harry Potter', kind: 'symbol', color: '#D63D72' },
  { id: 'hp-schnatz', label: 'Herz-Schnatz', category: 'Harry Potter', kind: 'symbol', color: '#C7962E' },
  { id: 'badge-hp-immer', label: 'Immer. ♥', category: 'Harry Potter', kind: 'badge', displayText: 'Nach all dieser Zeit? Immer. ♥', color: '#F7E2AA', bg: '#5B111C' },
  { id: 'badge-hp-verzaubert', label: 'Du verzauberst mich', category: 'Harry Potter', kind: 'badge', displayText: 'Du hast mich verzaubert ✨', color: '#6E1823', bg: '#F7EBD0' },

  // Pokémon — Süß & Verliebt
  { id: 'pk-pikachu', label: 'Verliebtes Pikachu', category: 'Pokémon', kind: 'symbol', color: '#E8B61F' },
  { id: 'pk-glumanda', label: 'Verliebtes Glumanda', category: 'Pokémon', kind: 'symbol', color: '#EB6E2D' },
  { id: 'pk-schiggy', label: 'Verliebtes Schiggy', category: 'Pokémon', kind: 'symbol', color: '#4AA8D8' },
  { id: 'pk-bisasam', label: 'Verliebtes Bisasam', category: 'Pokémon', kind: 'symbol', color: '#4CA682' },
  { id: 'pk-evoli', label: 'Kuschel-Evoli', category: 'Pokémon', kind: 'symbol', color: '#B97A45' },
  { id: 'pk-pummeluff', label: 'Süßes Pummeluff', category: 'Pokémon', kind: 'symbol', color: '#EE8AB2' },
  { id: 'pk-liebesball', label: 'Liebes-Pokéball', category: 'Pokémon', kind: 'symbol', color: '#DF4873' },
  { id: 'badge-pk-waehle-dich', label: 'Ich wähle dich!', category: 'Pokémon', kind: 'badge', displayText: 'Ich wähle dich! ♥', color: '#FFF7E8', bg: '#D42A34' },

  // Symbole — Liebe
  { id: 'rose-blüte', label: 'Samtrose', category: 'Liebe', kind: 'symbol', color: '#8C1D35' },
  { id: 'doppelherz', label: 'Zwei Herzen', category: 'Liebe', kind: 'symbol', color: '#B02543' },
  { id: 'mond-sterne', label: 'Mondlicht', category: 'Liebe', kind: 'symbol', color: '#C59B5F' },
  { id: 'schluessel-herz', label: 'Herz-Schlüssel', category: 'Liebe', kind: 'symbol', color: '#B68A45' },

  // Symbole — Leidenschaft
  { id: 'kussabdruck', label: 'Kussabdruck', category: 'Leidenschaft', kind: 'symbol', color: '#A31B38' },
  { id: 'flammenherz', label: 'Brennendes Herz', category: 'Leidenschaft', kind: 'symbol', color: '#C4283D' },
  { id: 'kerze', label: 'Kerzenschein', category: 'Leidenschaft', kind: 'symbol', color: '#C69249' },
  { id: 'champagner', label: 'Champagner', category: 'Leidenschaft', kind: 'symbol', color: '#B88944' },
  { id: 'weinglas-kuss', label: 'Rotwein & Kuss', category: 'Leidenschaft', kind: 'symbol', color: '#8F1934' },
  { id: 'erdbeere-schoko', label: 'Schoko-Erdbeere', category: 'Leidenschaft', kind: 'symbol', color: '#A61E37' },

  // Symbole — Lust & Sexy
  { id: 'korsett', label: 'Spitzen-Korsett', category: 'Lust & Sexy', kind: 'symbol', color: '#8E1734' },
  { id: 'high-heel', label: 'Roter Stiletto', category: 'Lust & Sexy', kind: 'symbol', color: '#B01E3A' },
  { id: 'augenbinde', label: 'Seiden-Augenbinde', category: 'Lust & Sexy', kind: 'symbol', color: '#2D141E' },
  { id: 'handschellen-seide', label: 'Samt-Fesseln', category: 'Lust & Sexy', kind: 'symbol', color: '#7D1930' },
  { id: 'spitzenband', label: 'Strumpfband', category: 'Lust & Sexy', kind: 'symbol', color: '#9E2240' },
  { id: 'kirschen', label: 'Süße Versuchung', category: 'Lust & Sexy', kind: 'symbol', color: '#B21C38' },
  { id: 'seidenband', label: 'Seidenschleife', category: 'Lust & Sexy', kind: 'symbol', color: '#8A1C32' },
  { id: 'feder', label: 'Zarte Feder', category: 'Lust & Sexy', kind: 'symbol', color: '#7D5C49' },

  // Botschaften — Liebe & Zärtlichkeit
  { id: 'badge-nur-fuer-dich', label: 'Nur für dich', category: 'Botschaft', kind: 'badge', displayText: 'Nur für dich', color: '#7A1F30', bg: '#FDF5F0' },
  { id: 'badge-vermisse-dich', label: 'Ich vermisse dich', category: 'Botschaft', kind: 'badge', displayText: 'Vermisse dich', color: '#8A3B28', bg: '#FAF0E8' },
  { id: 'badge-fuer-immer', label: 'Für immer dein', category: 'Botschaft', kind: 'badge', displayText: 'Für immer dein', color: '#6E1B2B', bg: '#FAF1F3' },
  { id: 'badge-nur-wir-zwei', label: 'Nur wir zwei', category: 'Botschaft', kind: 'badge', displayText: 'Nur wir zwei', color: '#5E232E', bg: '#F9F0EA' },
  { id: 'badge-ganz-mein', label: 'Ganz mein', category: 'Botschaft', kind: 'badge', displayText: 'Ganz mein', color: '#FAF0E6', bg: '#6E182B' },

  // Botschaften — Leidenschaft
  { id: 'badge-heute-nacht', label: 'Heute Nacht', category: 'Leidenschaft', kind: 'badge', displayText: 'Heute Nacht', color: '#F6E8DE', bg: '#2A1019' },
  { id: 'badge-kuss', label: 'Küss mich', category: 'Leidenschaft', kind: 'badge', displayText: 'Küss mich', color: '#FFF5F6', bg: '#9C1F3B' },
  { id: 'badge-komm-naeher', label: 'Komm näher', category: 'Leidenschaft', kind: 'badge', displayText: 'Komm näher', color: '#F5DFC8', bg: '#4E1322' },
  { id: 'badge-verlangen', label: 'Pures Verlangen', category: 'Leidenschaft', kind: 'badge', displayText: 'Pures Verlangen', color: '#E8C58E', bg: '#211017' },
  { id: 'badge-haut-an-haut', label: 'Haut an Haut', category: 'Leidenschaft', kind: 'badge', displayText: 'Haut an Haut', color: '#7A1F30', bg: '#FBF0EE' },

  // Botschaften — Lust & Sexy
  { id: 'badge-lust-auf-dich', label: 'Lust auf dich', category: 'Lust & Sexy', kind: 'badge', displayText: 'Lust auf dich', color: '#FFF4F6', bg: '#A11937' },
  { id: 'badge-heiss-auf-dich', label: 'Heiß auf dich', category: 'Lust & Sexy', kind: 'badge', displayText: 'Heiß auf dich', color: '#FBE5C8', bg: '#7D1429' },
  { id: 'badge-spaeter-im-bett', label: 'Später im Bett', category: 'Lust & Sexy', kind: 'badge', displayText: 'Später im Bett', color: '#F4D8C6', bg: '#1F0F16' },
  { id: 'badge-ohne-regeln', label: 'Ohne Regeln', category: 'Lust & Sexy', kind: 'badge', displayText: 'Ohne Regeln', color: '#E6C287', bg: '#180D12' },
  { id: 'badge-verfuehrerisch', label: 'Verführerisch', category: 'Lust & Sexy', kind: 'badge', displayText: 'Verführerisch', color: '#FFF2F4', bg: '#8B1A3A' },
  { id: 'badge-geheimnis', label: 'Streng geheim · 18+', category: 'Lust & Sexy', kind: 'badge', displayText: 'Streng geheim · 18+', color: '#E3C188', bg: '#1D1317' },
];

export interface PhotoFramePreset {
  id: string;
  name: string;
  subtitle: string;
}

export const PHOTO_FRAMES: PhotoFramePreset[] = [
  { id: 'polaroid', name: 'Klassisches Polaroid', subtitle: 'Breiter unterer Rand für Handschrift' },
  { id: 'samt-polaroid', name: 'Nacht-Polaroid', subtitle: 'Dunkler Samtrahmen mit Goldschrift' },
  { id: 'filmstreifen', name: '35mm-Film', subtitle: 'Analoger Kinolook mit Perforation' },
  { id: 'gold-atelier', name: 'Gold-Atelier', subtitle: 'Feiner Doppellinien-Rahmen auf Bütten' },
  { id: 'postkarte', name: 'Liebes-Postkarte', subtitle: 'Schlanker Rand mit Stempel-Ecke' },
];

export interface PhotoFilterPreset {
  id: string;
  name: string;
  cssFilter: string;
  tintColor?: string;
}

export const PHOTO_FILTERS: PhotoFilterPreset[] = [
  { id: 'original', name: 'Natürlich', cssFilter: 'none' },
  { id: 'kerzenlicht', name: 'Kerzenlicht', cssFilter: 'contrast(1.06) saturate(1.12) sepia(0.18) brightness(0.98)', tintColor: 'rgba(196, 128, 66, 0.12)' },
  { id: 'rose-schimmer', name: 'Rosé-Schimmer', cssFilter: 'contrast(1.02) saturate(1.08) brightness(1.03)', tintColor: 'rgba(186, 68, 98, 0.14)' },
  { id: 'noir', name: 'Sinnliches Noir', cssFilter: 'grayscale(1) contrast(1.22) brightness(0.95)' },
  { id: 'samt-abend', name: 'Samt-Abend', cssFilter: 'contrast(1.16) saturate(0.9) brightness(0.9)', tintColor: 'rgba(92, 20, 42, 0.16)' },
  { id: 'nostalgie', name: 'Nostalgie 1978', cssFilter: 'sepia(0.32) contrast(0.96) saturate(0.92) brightness(1.02)', tintColor: 'rgba(218, 186, 138, 0.12)' },
];

export const WRITING_PROMPTS: Array<{ label: string; text: string }> = [
  {
    label: 'Was ich an dir liebe',
    text: 'Es sind die leisen Augenblicke mit dir, die meinen ganzen Tag heller machen. Wenn du lachst, vergesse ich alles um uns herum – und ich will dir heute einfach sagen, wie unglaublich kostbar du für mich bist.\n\n',
  },
  {
    label: 'Unsere nächste Nacht',
    text: 'Ich kann kaum aufhören, an heute Abend zu denken. Kerzenlicht, deine Haut ganz nah an meiner und alle Zeit der Welt nur für uns beide. Lass den Alltag heute vor der Tür – heute Nacht gehörst du mir.\n\n',
  },
  {
    label: 'Sehnsucht nach dir',
    text: 'Schon ein paar Stunden ohne dich fühlen sich zu lang an. Ich vermisse deine Stimme, deine Berührung und das Gefühl, in deinen Armen endlich anzukommen. Zähle schon die Minuten, bis ich dich wieder küssen darf.\n\n',
  },
  {
    label: 'Geheime Einladung',
    text: 'Dies ist eine streng vertrauliche Einladung zu einem Abend nur für uns zwei: ein gutes Glas Wein, leise Musik, geschlossene Vorhänge und genau das, worauf wir beide schon die ganze Woche warten.\n\n',
  },
];

export const POEM_MOODS = [
  'Romantisch & zärtlich',
  'Sinnlich & verführerisch',
  'Leidenschaftlich & prickelnd',
  'Sehnsüchtig & tiefgründig',
  'Verspielt & charmant',
];

export const POEM_STYLES = [
  'Sanft gereimt (Kreuzreim)',
  'Moderne freie Verse',
  'Klassisches Liebes-Sonett',
  'Kurzes sinnliches Flüstern',
];

export function getPaperById(id: string): PaperOption {
  return PAPERS.find((p) => p.id === id) || PAPERS[0];
}

export function getBackgroundById(id: string): BackgroundOption {
  return BACKGROUNDS.find((b) => b.id === id) || BACKGROUNDS[0];
}

export function getStampById(id: string): StampOption {
  return STAMPS.find((s) => s.id === id) || STAMPS[0];
}

export function getSealColorById(id: string): SealColorOption {
  return SEAL_COLORS.find((c) => c.id === id) || SEAL_COLORS[0];
}

export function getStickerById(id: string): StickerOption | undefined {
  return STICKERS.find((s) => s.id === id);
}
