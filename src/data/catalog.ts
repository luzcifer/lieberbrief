import type { ThemeId } from '../types.ts';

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
  fontStyle: 'serif' | 'italic' | 'sans';
  postmarkCity?: string;
}

export const DESIGN_PRESETS: DesignPreset[] = [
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
  { id: 'zauber-pergament', name: 'Harry Potter · Zauberrahmen', subtitle: 'Goldene Sterne & magische Ecken' },
  { id: 'poke-herzrahmen', name: 'Pokémon · Herzrahmen', subtitle: 'Süße Poké-Herzen in allen Ecken' },
  { id: 'rahmenlos', name: 'Rahmenlos Minimal', subtitle: 'Pures Papier, voller Fokus auf Worte' },
];

export interface StampOption {
  id: string;
  name: string;
  category: 'Sinnlich' | 'Romantisch' | 'Leidenschaft' | 'Harry Potter' | 'Pokémon';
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
    | 'pk-pikachu';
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
  { id: 'zauber-wappen', name: 'Harry Potter · Wappen' },
  { id: 'zauber-brille', name: 'Harry · Blitz & Brille' },
  { id: 'zauber-herz', name: 'Zauber-Heiligtümer' },
  { id: 'poke-herzball', name: 'Pokémon · Herz-Ball' },
  { id: 'poke-pikachu', name: 'Pokémon · Pikachu-Herz' },
];

export type StickerCategory =
  | 'Liebe'
  | 'Lust & Sexy'
  | 'Leidenschaft'
  | 'Harry Potter'
  | 'Pokémon'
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
