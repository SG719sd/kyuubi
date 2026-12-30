export type HubStyleKey =
  | 'default'
  | 'spa'
  | 'artisan'
  | 'retro'
  | 'fiery'
  | 'sport'
  | 'modern';

export type HubPaletteKey =
  | 'default'
  | 'light'
  | 'dark'
  | 'bakery'
  | 'vulcano'
  | 'barber'
  | 'sport';

export interface StyleSuggestion {
  label: string;
  description: string;
  style: HubStyleKey;
  palette: HubPaletteKey;
  swatchClass: string;
  bgSwatchClass: string;
}

export interface SubcategoryOption {
  value: string;
  label: string;
  suggestions?: readonly [StyleSuggestion, StyleSuggestion, StyleSuggestion];
}

export interface CategoryDefinition {
  value: string;
  label: string;
  subcategories: readonly SubcategoryOption[];
  defaultSuggestions: readonly [StyleSuggestion, StyleSuggestion, StyleSuggestion];
}

const SUG = {
  classicoMinimale: {
    label: 'Classico pulito',
    description: 'Indaco su base minimale',
    style: 'default',
    palette: 'default',
    swatchClass: 'bg-indigo-600',
    bgSwatchClass: 'bg-slate-100',
  },
  modernoChiaro: {
    label: 'Moderno luce',
    description: 'Ciano su sfondo chiaro',
    style: 'modern',
    palette: 'light',
    swatchClass: 'bg-cyan-600',
    bgSwatchClass: 'bg-white border border-slate-200',
  },
  modernoNotte: {
    label: 'Tech scuro',
    description: 'Ciano su base scura',
    style: 'modern',
    palette: 'dark',
    swatchClass: 'bg-cyan-500',
    bgSwatchClass: 'bg-slate-900',
  },
  artigianoCrema: {
    label: 'Caldo artigianale',
    description: 'Moka su crema e caffè',
    style: 'artisan',
    palette: 'bakery',
    swatchClass: 'bg-[#8b5a2b]',
    bgSwatchClass: 'bg-[#f4ece0]',
  },
  retroVintage: {
    label: 'Vintage deciso',
    description: 'Oro antico su cuoio',
    style: 'retro',
    palette: 'barber',
    swatchClass: 'bg-[#9a7622]',
    bgSwatchClass: 'bg-[#eee8dc]',
  },
  fuocoVulcano: {
    label: 'Fuoco & brace',
    description: 'Ambra intensa su vulcano',
    style: 'fiery',
    palette: 'vulcano',
    swatchClass: 'bg-orange-600',
    bgSwatchClass: 'bg-stone-900',
  },
  fuocoChiaro: {
    label: 'Caldo vivace',
    description: 'Arancio su sfondo chiaro',
    style: 'fiery',
    palette: 'light',
    swatchClass: 'bg-orange-500',
    bgSwatchClass: 'bg-orange-50',
  },
  relaxLuce: {
    label: 'Salvia relax',
    description: 'Verde salvia su luce',
    style: 'spa',
    palette: 'light',
    swatchClass: 'bg-emerald-700',
    bgSwatchClass: 'bg-emerald-50',
  },
  relaxCrema: {
    label: 'Wellness caldo',
    description: 'Salvia su toni crema',
    style: 'spa',
    palette: 'bakery',
    swatchClass: 'bg-emerald-700',
    bgSwatchClass: 'bg-[#f4ece0]',
  },
  sportEnergia: {
    label: 'Energia lime',
    description: 'Lime ad alto contrasto',
    style: 'sport',
    palette: 'sport',
    swatchClass: 'bg-lime-600',
    bgSwatchClass: 'bg-zinc-900',
  },
  sportChiaro: {
    label: 'Dinamico light',
    description: 'Lime su sfondo pulito',
    style: 'sport',
    palette: 'light',
    swatchClass: 'bg-lime-600',
    bgSwatchClass: 'bg-white border border-slate-200',
  },
  classicoNotte: {
    label: 'Elegante scuro',
    description: 'Indaco su base notte',
    style: 'default',
    palette: 'dark',
    swatchClass: 'bg-indigo-500',
    bgSwatchClass: 'bg-slate-900',
  },
  artigianoVintage: {
    label: 'Bottega retrò',
    description: 'Moka su tono cuoio',
    style: 'artisan',
    palette: 'barber',
    swatchClass: 'bg-[#7c4d25]',
    bgSwatchClass: 'bg-[#eee8dc]',
  },
  retroScuro: {
    label: 'Atelier scuro',
    description: 'Oro su base notte',
    style: 'retro',
    palette: 'dark',
    swatchClass: 'bg-[#b58d2d]',
    bgSwatchClass: 'bg-slate-900',
  },
} satisfies Record<string, StyleSuggestion>;

export const HUB_CATEGORIES: readonly CategoryDefinition[] = [
  {
    value: 'Non Specificata',
    label: 'Non Specificata',
    subcategories: [{ value: 'default', label: 'Generica' }],
    defaultSuggestions: [
      SUG.classicoMinimale,
      SUG.modernoChiaro,
      SUG.classicoNotte,
    ],
  },
  {
    value: 'Ristorazione',
    label: 'Ristorazione & Food',
    subcategories: [
      { value: 'Ristorante', label: 'Ristorante' },
      {
        value: 'Pizzeria',
        label: 'Pizzeria / Forno',
        suggestions: [SUG.fuocoVulcano, SUG.artigianoCrema, SUG.fuocoChiaro],
      },
      { value: 'Trattoria', label: 'Trattoria / Osteria' },
      {
        value: 'Hamburgeria',
        label: 'Hamburgeria / Street Food',
        suggestions: [SUG.fuocoVulcano, SUG.retroScuro, SUG.fuocoChiaro],
      },
      {
        value: 'Sushi',
        label: 'Sushi / Cucina Asiatica',
        suggestions: [SUG.modernoNotte, SUG.classicoNotte, SUG.modernoChiaro],
      },
      { value: 'Pub & Cocktail', label: 'Pub / Wine Bar / Cocktail' },
    ],
    defaultSuggestions: [SUG.fuocoVulcano, SUG.artigianoCrema, SUG.retroVintage],
  },
  {
    value: 'Bakery & Cafè',
    label: 'Bakery & Caffetteria',
    subcategories: [
      { value: 'Bar & Caffetteria', label: 'Bar / Caffetteria' },
      { value: 'Pasticceria', label: 'Pasticceria' },
      { value: 'Panificio', label: 'Panificio / Forneria' },
      {
        value: 'Gelateria',
        label: 'Gelateria / Yogurteria',
        suggestions: [SUG.relaxLuce, SUG.artigianoCrema, SUG.modernoChiaro],
      },
      { value: 'Brunch', label: 'Brunch & Bistrot' },
    ],
    defaultSuggestions: [SUG.artigianoCrema, SUG.fuocoChiaro, SUG.relaxCrema],
  },
  {
    value: 'Barbiere',
    label: 'Barbiere & Capelli',
    subcategories: [
      {
        value: 'Barber Shop',
        label: 'Barber Shop',
        suggestions: [SUG.retroVintage, SUG.artigianoVintage, SUG.retroScuro],
      },
      {
        value: 'Parrucchiere Donna',
        label: 'Parrucchiere Donna',
        suggestions: [SUG.relaxCrema, SUG.classicoMinimale, SUG.artigianoCrema],
      },
      { value: 'Salone Unisex', label: 'Salone Unisex' },
      { value: 'Hair Stylist', label: 'Hair Stylist / Tricologia' },
    ],
    defaultSuggestions: [SUG.retroVintage, SUG.artigianoVintage, SUG.classicoNotte],
  },
  {
    value: 'Salute & Bellezza',
    label: 'Bellezza & Estetica',
    subcategories: [
      { value: 'Centro Estetico', label: 'Centro Estetico' },
      { value: 'Nail Salon', label: 'Nail Salon / Onicotecnica' },
      { value: 'Lash & Brow', label: 'Ciglia & Sopracciglia' },
      {
        value: 'Tatuaggi & Piercing',
        label: 'Tatuaggi & Piercing',
        suggestions: [SUG.retroScuro, SUG.classicoNotte, SUG.fuocoVulcano],
      },
      { value: 'Make-up Artist', label: 'Make-up & Trucco' },
    ],
    defaultSuggestions: [SUG.relaxCrema, SUG.relaxLuce, SUG.classicoMinimale],
  },
  {
    value: 'Wellness & Hotel',
    label: 'Wellness, Spa & Ospitalità',
    subcategories: [
      { value: 'Spa & Massaggi', label: 'Spa / Centro Massaggi' },
      { value: 'Hotel', label: 'Hotel / Resort' },
      { value: 'B&B', label: 'B&B / Casa Vacanze' },
      { value: 'Agriturismo', label: 'Agriturismo' },
      { value: 'Stabilimento Balneare', label: 'Lido / Stabilimento' },
    ],
    defaultSuggestions: [SUG.relaxLuce, SUG.relaxCrema, SUG.artigianoCrema],
  },
  {
    value: 'Sport',
    label: 'Sport & Fitness',
    subcategories: [
      { value: 'Palestra', label: 'Palestra / CrossFit' },
      { value: 'Personal Trainer', label: 'Personal Trainer' },
      {
        value: 'Yoga & Pilates',
        label: 'Yoga / Pilates',
        suggestions: [SUG.relaxLuce, SUG.relaxCrema, SUG.sportChiaro],
      },
      { value: 'Padel & Tennis', label: 'Padel / Tennis / Campi' },
      { value: 'Scuola Danza', label: 'Danza / Arti Marziali' },
    ],
    defaultSuggestions: [SUG.sportEnergia, SUG.sportChiaro, SUG.modernoNotte],
  },
  {
    value: 'Salute & Studi Medici',
    label: 'Salute & Studi Medici',
    subcategories: [
      { value: 'Studio Dentistico', label: 'Studio Dentistico' },
      { value: 'Fisioterapia', label: 'Fisioterapia / Osteopatia' },
      { value: 'Psicologo', label: 'Psicologia / Counseling' },
      { value: 'Nutrizionista', label: 'Nutrizionista / Dietista' },
      { value: 'Studio Medico', label: 'Studio Medico / Poliambulatorio' },
    ],
    defaultSuggestions: [SUG.relaxLuce, SUG.modernoChiaro, SUG.classicoMinimale],
  },
  {
    value: 'Servizi Professionali',
    label: 'Servizi Professionali & Creative',
    subcategories: [
      { value: 'Consulenza', label: 'Consulenza / Agenzia' },
      { value: 'Studio Legale', label: 'Avvocato / Commercialista' },
      { value: 'Immobiliare', label: 'Agenzia Immobiliare' },
      {
        value: 'Fotografia',
        label: 'Fotografo / Videomaker',
        suggestions: [SUG.retroScuro, SUG.classicoNotte, SUG.modernoChiaro],
      },
      { value: 'Formazione', label: 'Formazione / Ripetizioni' },
    ],
    defaultSuggestions: [SUG.classicoMinimale, SUG.modernoChiaro, SUG.classicoNotte],
  },
  {
    value: 'Retail & Shopping',
    label: 'Negozi & Retail',
    subcategories: [
      { value: 'Abbigliamento', label: 'Abbigliamento / Boutique' },
      {
        value: 'Fiorista',
        label: 'Fiorista / Vivaio',
        suggestions: [SUG.relaxLuce, SUG.relaxCrema, SUG.artigianoCrema],
      },
      { value: 'Gioielleria', label: 'Gioielleria / Orologeria' },
      { value: 'Ottico', label: 'Ottico / Accessori' },
      { value: 'Negozio Specializzato', label: 'Concept Store / Alimentari' },
    ],
    defaultSuggestions: [SUG.classicoMinimale, SUG.retroVintage, SUG.artigianoCrema],
  },
  {
    value: 'Casa & Motori',
    label: 'Auto, Casa & Artigiani',
    subcategories: [
      {
        value: 'Auto & Moto',
        label: 'Officina / Autolavaggio',
        suggestions: [SUG.sportEnergia, SUG.modernoNotte, SUG.fuocoVulcano],
      },
      { value: 'Impresa Casa', label: 'Idraulico / Elettricista / Edile' },
      { value: 'Pulizie', label: 'Impresa di Pulizie' },
      { value: 'Riparazioni', label: 'Riparazioni / Sartoria' },
      {
        value: 'Pet Care',
        label: 'Toelettatura / Pet Shop',
        suggestions: [SUG.relaxLuce, SUG.artigianoCrema, SUG.fuocoChiaro],
      },
    ],
    defaultSuggestions: [SUG.modernoNotte, SUG.classicoMinimale, SUG.fuocoVulcano],
  },
] as const;

export const HUB_CATEGORY_OPTIONS = HUB_CATEGORIES.map((cat) => ({
  value: cat.value,
  label: cat.label,
}));

export function findCategoryDefinition(
  categoria?: string | null,
): CategoryDefinition {
  const normalized = (categoria || '').trim().toLowerCase();
  if (!normalized || normalized === 'nc' || normalized === 'default') {
    return HUB_CATEGORIES[0];
  }
  return (
    HUB_CATEGORIES.find((cat) => cat.value.toLowerCase() === normalized) ||
    HUB_CATEGORIES[0]
  );
}

export function getSubcategoriesForCategory(
  categoria?: string | null,
): readonly SubcategoryOption[] {
  return findCategoryDefinition(categoria).subcategories;
}

export function getStyleSuggestions(
  categoria?: string | null,
  sottocategoria?: string | null,
): readonly [StyleSuggestion, StyleSuggestion, StyleSuggestion] {
  const cat = findCategoryDefinition(categoria);
  const subKey = (sottocategoria || '').trim().toLowerCase();
  if (subKey && subKey !== 'default') {
    const sub = cat.subcategories.find(
      (s) => s.value.toLowerCase() === subKey,
    );
    if (sub?.suggestions) {
      return sub.suggestions;
    }
  }
  return cat.defaultSuggestions;
}
