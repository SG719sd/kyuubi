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
  suggestions: readonly [StyleSuggestion, StyleSuggestion, StyleSuggestion];
}

export interface CategoryDefinition {
  value: string;
  label: string;
  subcategories: readonly SubcategoryOption[];
  defaultSuggestions: readonly [StyleSuggestion, StyleSuggestion, StyleSuggestion];
}

const STYLE_SWATCH: Record<HubStyleKey, string> = {
  default: 'bg-indigo-600',
  spa: 'bg-emerald-700',
  artisan: 'bg-[#8b5a2b]',
  retro: 'bg-[#9a7622]',
  fiery: 'bg-orange-600',
  sport: 'bg-lime-600',
  modern: 'bg-cyan-600',
};

const PALETTE_BG_SWATCH: Record<HubPaletteKey, string> = {
  default: 'bg-slate-100 border border-slate-300',
  light: 'bg-white border border-slate-200',
  dark: 'bg-slate-900',
  bakery: 'bg-[#f4ece0] border border-[#e2cfb5]',
  vulcano: 'bg-stone-900',
  barber: 'bg-[#eee8dc] border border-[#d6cbb7]',
  sport: 'bg-zinc-900',
};

function s(
  style: HubStyleKey,
  palette: HubPaletteKey,
  label: string,
  description: string,
): StyleSuggestion {
  return {
    label,
    description,
    style,
    palette,
    swatchClass: STYLE_SWATCH[style],
    bgSwatchClass: PALETTE_BG_SWATCH[palette],
  };
}

export const HUB_CATEGORIES: readonly CategoryDefinition[] = [
  {
    value: 'Non Specificata',
    label: 'Non Specificata',
    defaultSuggestions: [
      s('default', 'default', 'Classico pulito', 'Indaco su base minimale'),
      s('modern', 'light', 'Moderno luce', 'Ciano su sfondo chiaro'),
      s('default', 'dark', 'Elegante scuro', 'Indaco su base notte'),
    ],
    subcategories: [
      {
        value: 'default',
        label: 'Generica',
        suggestions: [
          s('default', 'default', 'Classico pulito', 'Indaco su base minimale'),
          s('modern', 'light', 'Moderno luce', 'Ciano su sfondo chiaro'),
          s('default', 'dark', 'Elegante scuro', 'Indaco su base notte'),
        ],
      },
    ],
  },
  {
    value: 'Ristorazione',
    label: 'Ristorazione & Food',
    defaultSuggestions: [
      s('fiery', 'vulcano', 'Fuoco & brace', 'Ambra intensa su vulcano'),
      s('artisan', 'bakery', 'Caldo artigianale', 'Moka su crema e caffè'),
      s('retro', 'barber', 'Vintage deciso', 'Oro antico su cuoio'),
    ],
    subcategories: [
      {
        value: 'Ristorante',
        label: 'Ristorante',
        suggestions: [
          s('retro', 'dark', 'Bistrot notte', 'Oro su base notte'),
          s('artisan', 'vulcano', 'Tavola calda', 'Moka su pietra scura'),
          s('spa', 'bakery', 'Naturale fine', 'Salvia su toni crema'),
        ],
      },
      {
        value: 'Pizzeria',
        label: 'Pizzeria / Forno',
        suggestions: [
          s('fiery', 'vulcano', 'Forno a legna', 'Ambra su base vulcano'),
          s('fiery', 'bakery', 'Crosta & crema', 'Arancio su crema calda'),
          s('artisan', 'barber', 'Impasto rustico', 'Moka su tono cuoio'),
        ],
      },
      {
        value: 'Trattoria',
        label: 'Trattoria / Osteria',
        suggestions: [
          s('artisan', 'bakery', 'Tradizione calda', 'Moka su crema e caffè'),
          s('retro', 'barber', 'Osteria vintage', 'Oro antico su cuoio'),
          s('fiery', 'default', 'Casereccio vivo', 'Ambra su base minimale'),
        ],
      },
      {
        value: 'Hamburgeria',
        label: 'Hamburgeria / Street Food',
        suggestions: [
          s('fiery', 'sport', 'Smash & griglia', 'Ambra ad alto contrasto'),
          s('sport', 'vulcano', 'Street energy', 'Lime su base vulcano'),
          s('retro', 'vulcano', 'Diner scuro', 'Oro su pietra scura'),
        ],
      },
      {
        value: 'Sushi',
        label: 'Sushi / Cucina Asiatica',
        suggestions: [
          s('modern', 'dark', 'Zen notturno', 'Ciano su base notte'),
          s('default', 'vulcano', 'Minimal Tokyo', 'Indaco su base vulcano'),
          s('spa', 'light', 'Fresco essenziale', 'Salvia su luce pura'),
        ],
      },
      {
        value: 'Pub & Cocktail',
        label: 'Pub / Wine Bar / Cocktail',
        suggestions: [
          s('retro', 'barber', 'Speakeasy', 'Oro antico su cuoio'),
          s('default', 'dark', 'Lounge notte', 'Indaco su base notte'),
          s('fiery', 'dark', 'Cocktail ambrato', 'Ambra su base scura'),
        ],
      },
    ],
  },
  {
    value: 'Bakery & Cafè',
    label: 'Bakery & Caffetteria',
    defaultSuggestions: [
      s('artisan', 'bakery', 'Caldo artigianale', 'Moka su crema e caffè'),
      s('fiery', 'light', 'Caldo vivace', 'Arancio su sfondo chiaro'),
      s('spa', 'bakery', 'Wellness caldo', 'Salvia su toni crema'),
    ],
    subcategories: [
      {
        value: 'Bar & Caffetteria',
        label: 'Bar / Caffetteria',
        suggestions: [
          s('artisan', 'dark', 'Espresso scuro', 'Moka su base notte'),
          s('artisan', 'bakery', 'Caffè & brioche', 'Moka su crema calda'),
          s('modern', 'default', 'Coffee bar urban', 'Ciano su base minimale'),
        ],
      },
      {
        value: 'Pasticceria',
        label: 'Pasticceria',
        suggestions: [
          s('retro', 'bakery', 'Alta pasticceria', 'Oro su crema e caffè'),
          s('artisan', 'light', 'Zucchero & luce', 'Moka su sfondo chiaro'),
          s('fiery', 'bakery', 'Caramello caldo', 'Ambra su base crema'),
        ],
      },
      {
        value: 'Panificio',
        label: 'Panificio / Forneria',
        suggestions: [
          s('artisan', 'barber', 'Forno storico', 'Moka su tono cuoio'),
          s('fiery', 'vulcano', 'Crosta & brace', 'Ambra su base vulcano'),
          s('retro', 'bakery', 'Spiga antica', 'Oro su crema calda'),
        ],
      },
      {
        value: 'Gelateria',
        label: 'Gelateria / Yogurteria',
        suggestions: [
          s('modern', 'light', 'Sorbetto fresco', 'Ciano su sfondo chiaro'),
          s('spa', 'bakery', 'Pistacchio crema', 'Salvia su toni crema'),
          s('default', 'light', 'Pastello pulito', 'Indaco su luce pura'),
        ],
      },
      {
        value: 'Brunch',
        label: 'Brunch & Bistrot',
        suggestions: [
          s('spa', 'bakery', 'Avocado & crema', 'Salvia su toni crema'),
          s('artisan', 'default', 'Bistrot mattino', 'Moka su base minimale'),
          s('fiery', 'light', 'Sunny brunch', 'Ambra su sfondo chiaro'),
        ],
      },
    ],
  },
  {
    value: 'Barbiere',
    label: 'Barbiere & Capelli',
    defaultSuggestions: [
      s('retro', 'barber', 'Vintage deciso', 'Oro antico su cuoio'),
      s('artisan', 'barber', 'Bottega retrò', 'Moka su tono cuoio'),
      s('default', 'dark', 'Elegante scuro', 'Indaco su base notte'),
    ],
    subcategories: [
      {
        value: 'Barber Shop',
        label: 'Barber Shop',
        suggestions: [
          s('retro', 'barber', 'Old school', 'Oro antico su cuoio'),
          s('artisan', 'vulcano', 'Legno & ferro', 'Moka su pietra scura'),
          s('retro', 'dark', 'Barber club', 'Oro su base notte'),
        ],
      },
      {
        value: 'Parrucchiere Donna',
        label: 'Parrucchiere Donna',
        suggestions: [
          s('spa', 'bakery', 'Chic naturale', 'Salvia su toni crema'),
          s('default', 'light', 'Atelier luce', 'Indaco su sfondo chiaro'),
          s('retro', 'bakery', 'Raffinato oro', 'Oro su crema calda'),
        ],
      },
      {
        value: 'Salone Unisex',
        label: 'Salone Unisex',
        suggestions: [
          s('modern', 'default', 'Taglio pulito', 'Ciano su base minimale'),
          s('default', 'barber', 'Minimal caldo', 'Indaco su tono cuoio'),
          s('artisan', 'light', 'Neutral salon', 'Moka su sfondo chiaro'),
        ],
      },
      {
        value: 'Hair Stylist',
        label: 'Hair Stylist / Tricologia',
        suggestions: [
          s('modern', 'dark', 'Studio fashion', 'Ciano su base notte'),
          s('spa', 'light', 'Cura & equilibrio', 'Salvia su luce pura'),
          s('default', 'sport', 'Contrast pro', 'Indaco ad alto contrasto'),
        ],
      },
    ],
  },
  {
    value: 'Salute & Bellezza',
    label: 'Bellezza & Estetica',
    defaultSuggestions: [
      s('spa', 'bakery', 'Wellness caldo', 'Salvia su toni crema'),
      s('spa', 'light', 'Salvia relax', 'Verde salvia su luce'),
      s('default', 'default', 'Classico pulito', 'Indaco su base minimale'),
    ],
    subcategories: [
      {
        value: 'Centro Estetico',
        label: 'Centro Estetico',
        suggestions: [
          s('spa', 'bakery', 'Benessere caldo', 'Salvia su toni crema'),
          s('spa', 'default', 'Pulito rilassante', 'Salvia su base minimale'),
          s('retro', 'bakery', 'Estetica luxury', 'Oro su base crema'),
        ],
      },
      {
        value: 'Nail Salon',
        label: 'Nail Salon / Onicotecnica',
        suggestions: [
          s('fiery', 'bakery', 'Smalto caldo', 'Ambra su toni crema'),
          s('default', 'light', 'Clean studio', 'Indaco su luce pura'),
          s('modern', 'bakery', 'Glam morbido', 'Ciano su base crema'),
        ],
      },
      {
        value: 'Lash & Brow',
        label: 'Ciglia & Sopracciglia',
        suggestions: [
          s('retro', 'light', 'Sguardo d’oro', 'Oro su sfondo chiaro'),
          s('artisan', 'bakery', 'Nude elegante', 'Moka su crema calda'),
          s('default', 'bakery', 'Soft studio', 'Indaco su base crema'),
        ],
      },
      {
        value: 'Tatuaggi & Piercing',
        label: 'Tatuaggi & Piercing',
        suggestions: [
          s('retro', 'dark', 'Inchiostro & oro', 'Oro su base notte'),
          s('fiery', 'vulcano', 'Underground', 'Ambra su base vulcano'),
          s('modern', 'sport', 'Neo-ink', 'Ciano ad alto contrasto'),
        ],
      },
      {
        value: 'Make-up Artist',
        label: 'Make-up & Trucco',
        suggestions: [
          s('artisan', 'barber', 'Palette terra', 'Moka su tono cuoio'),
          s('retro', 'default', 'Backstage chic', 'Oro su base minimale'),
          s('default', 'dark', 'Evening glam', 'Indaco su base notte'),
        ],
      },
    ],
  },
  {
    value: 'Wellness & Hotel',
    label: 'Wellness, Spa & Ospitalità',
    defaultSuggestions: [
      s('spa', 'light', 'Salvia relax', 'Verde salvia su luce'),
      s('spa', 'bakery', 'Wellness caldo', 'Salvia su toni crema'),
      s('artisan', 'bakery', 'Caldo artigianale', 'Moka su crema e caffè'),
    ],
    subcategories: [
      {
        value: 'Spa & Massaggi',
        label: 'Spa / Centro Massaggi',
        suggestions: [
          s('spa', 'light', 'Oasi di luce', 'Salvia su luce pura'),
          s('spa', 'dark', 'Notte termale', 'Salvia su base notte'),
          s('artisan', 'bakery', 'Legno & oli', 'Moka su crema calda'),
        ],
      },
      {
        value: 'Hotel',
        label: 'Hotel / Resort',
        suggestions: [
          s('retro', 'dark', 'Grand hotel', 'Oro su base notte'),
          s('retro', 'light', 'Boutique luce', 'Oro su sfondo chiaro'),
          s('default', 'barber', 'Reception calda', 'Indaco su tono cuoio'),
        ],
      },
      {
        value: 'B&B',
        label: 'B&B / Casa Vacanze',
        suggestions: [
          s('spa', 'bakery', 'Casa accogliente', 'Salvia su toni crema'),
          s('artisan', 'light', 'Soggiorno chiaro', 'Moka su luce pura'),
          s('modern', 'bakery', 'Host moderno', 'Ciano su base crema'),
        ],
      },
      {
        value: 'Agriturismo',
        label: 'Agriturismo',
        suggestions: [
          s('artisan', 'barber', 'Natura & legno', 'Moka su tono cuoio'),
          s('spa', 'barber', 'Verde rustico', 'Salvia su tono cuoio'),
          s('fiery', 'bakery', 'Sole di campagna', 'Ambra su base crema'),
        ],
      },
      {
        value: 'Stabilimento Balneare',
        label: 'Lido / Stabilimento',
        suggestions: [
          s('modern', 'light', 'Mare & cielo', 'Ciano su luce pura'),
          s('fiery', 'light', 'Tramonto estate', 'Ambra su sfondo chiaro'),
          s('modern', 'bakery', 'Sabbia & onda', 'Ciano su base crema'),
        ],
      },
    ],
  },
  {
    value: 'Sport',
    label: 'Sport & Fitness',
    defaultSuggestions: [
      s('sport', 'sport', 'Energia lime', 'Lime ad alto contrasto'),
      s('sport', 'light', 'Dinamico light', 'Lime su sfondo pulito'),
      s('modern', 'dark', 'Tech scuro', 'Ciano su base scura'),
    ],
    subcategories: [
      {
        value: 'Palestra',
        label: 'Palestra / CrossFit',
        suggestions: [
          s('sport', 'sport', 'Alta intensità', 'Lime ad alto contrasto'),
          s('fiery', 'sport', 'Power training', 'Ambra ad alto contrasto'),
          s('sport', 'vulcano', 'Box & ghisa', 'Lime su base vulcano'),
        ],
      },
      {
        value: 'Personal Trainer',
        label: 'Personal Trainer',
        suggestions: [
          s('sport', 'dark', 'Coach scuro', 'Lime su base notte'),
          s('modern', 'sport', 'Performance pro', 'Ciano ad alto contrasto'),
          s('default', 'sport', 'Metodo & ritmo', 'Indaco ad alto contrasto'),
        ],
      },
      {
        value: 'Yoga & Pilates',
        label: 'Yoga / Pilates',
        suggestions: [
          s('spa', 'light', 'Respiro & luce', 'Salvia su sfondo chiaro'),
          s('spa', 'bakery', 'Armonia calda', 'Salvia su toni crema'),
          s('sport', 'bakery', 'Movimento soft', 'Lime su base crema'),
        ],
      },
      {
        value: 'Padel & Tennis',
        label: 'Padel / Tennis / Campi',
        suggestions: [
          s('sport', 'light', 'Campo aperto', 'Lime su sfondo chiaro'),
          s('modern', 'default', 'Club azzurro', 'Ciano su base minimale'),
          s('fiery', 'default', 'Terra rossa', 'Ambra su base minimale'),
        ],
      },
      {
        value: 'Scuola Danza',
        label: 'Danza / Arti Marziali',
        suggestions: [
          s('default', 'dark', 'Palco scuro', 'Indaco su base notte'),
          s('fiery', 'vulcano', 'Dojo & fuoco', 'Ambra su base vulcano'),
          s('retro', 'default', 'Accademia', 'Oro su base minimale'),
        ],
      },
    ],
  },
  {
    value: 'Salute & Studi Medici',
    label: 'Salute & Studi Medici',
    defaultSuggestions: [
      s('spa', 'light', 'Salvia relax', 'Verde salvia su luce'),
      s('modern', 'light', 'Moderno luce', 'Ciano su sfondo chiaro'),
      s('default', 'default', 'Classico pulito', 'Indaco su base minimale'),
    ],
    subcategories: [
      {
        value: 'Studio Dentistico',
        label: 'Studio Dentistico',
        suggestions: [
          s('modern', 'light', 'Clinica luce', 'Ciano su luce pura'),
          s('modern', 'default', 'Pulizia clinica', 'Ciano su base minimale'),
          s('default', 'light', 'Sorriso chiaro', 'Indaco su sfondo chiaro'),
        ],
      },
      {
        value: 'Fisioterapia',
        label: 'Fisioterapia / Osteopatia',
        suggestions: [
          s('spa', 'default', 'Equilibrio attivo', 'Salvia su base minimale'),
          s('sport', 'light', 'Recupero & tono', 'Lime su sfondo chiaro'),
          s('modern', 'light', 'Terapia chiara', 'Ciano su luce pura'),
        ],
      },
      {
        value: 'Psicologo',
        label: 'Psicologia / Counseling',
        suggestions: [
          s('spa', 'bakery', 'Ascolto caldo', 'Salvia su toni crema'),
          s('artisan', 'bakery', 'Ambiente calmo', 'Moka su crema calda'),
          s('default', 'bakery', 'Studio sereno', 'Indaco su base crema'),
        ],
      },
      {
        value: 'Nutrizionista',
        label: 'Nutrizionista / Dietista',
        suggestions: [
          s('spa', 'light', 'Fresco naturale', 'Salvia su luce pura'),
          s('sport', 'default', 'Vitalità bilanciata', 'Lime su base minimale'),
          s('fiery', 'bakery', 'Gusto sano', 'Ambra su toni crema'),
        ],
      },
      {
        value: 'Studio Medico',
        label: 'Studio Medico / Poliambulatorio',
        suggestions: [
          s('default', 'default', 'Istituzionale', 'Indaco su base minimale'),
          s('modern', 'default', 'Medical tech', 'Ciano su base minimale'),
          s('spa', 'light', 'Cura & fiducia', 'Salvia su luce pura'),
        ],
      },
    ],
  },
  {
    value: 'Servizi Professionali',
    label: 'Servizi Professionali & Creative',
    defaultSuggestions: [
      s('default', 'default', 'Classico pulito', 'Indaco su base minimale'),
      s('modern', 'light', 'Moderno luce', 'Ciano su sfondo chiaro'),
      s('default', 'dark', 'Elegante scuro', 'Indaco su base notte'),
    ],
    subcategories: [
      {
        value: 'Consulenza',
        label: 'Consulenza / Agenzia',
        suggestions: [
          s('default', 'default', 'Business pulito', 'Indaco su base minimale'),
          s('modern', 'dark', 'Digital agency', 'Ciano su base notte'),
          s('default', 'light', 'Executive light', 'Indaco su luce pura'),
        ],
      },
      {
        value: 'Studio Legale',
        label: 'Avvocato / Commercialista',
        suggestions: [
          s('retro', 'barber', 'Studio storico', 'Oro antico su cuoio'),
          s('default', 'dark', 'Autorevole scuro', 'Indaco su base notte'),
          s('artisan', 'barber', 'Carta & legno', 'Moka su tono cuoio'),
        ],
      },
      {
        value: 'Immobiliare',
        label: 'Agenzia Immobiliare',
        suggestions: [
          s('retro', 'light', 'Prestige casa', 'Oro su sfondo chiaro'),
          s('modern', 'default', 'Vetrina nitida', 'Ciano su base minimale'),
          s('artisan', 'default', 'Interni caldi', 'Moka su base minimale'),
        ],
      },
      {
        value: 'Fotografia',
        label: 'Fotografo / Videomaker',
        suggestions: [
          s('retro', 'vulcano', 'Camera oscura', 'Oro su base vulcano'),
          s('default', 'vulcano', 'Cinema scuro', 'Indaco su pietra scura'),
          s('modern', 'light', 'Gallery bianca', 'Ciano su luce pura'),
        ],
      },
      {
        value: 'Formazione',
        label: 'Formazione / Ripetizioni',
        suggestions: [
          s('modern', 'default', 'Campus chiaro', 'Ciano su base minimale'),
          s('spa', 'default', 'Focus sereno', 'Salvia su base minimale'),
          s('fiery', 'default', 'Energia studio', 'Ambra su base minimale'),
        ],
      },
    ],
  },
  {
    value: 'Retail & Shopping',
    label: 'Negozi & Retail',
    defaultSuggestions: [
      s('default', 'default', 'Classico pulito', 'Indaco su base minimale'),
      s('retro', 'barber', 'Vintage deciso', 'Oro antico su cuoio'),
      s('artisan', 'bakery', 'Caldo artigianale', 'Moka su crema e caffè'),
    ],
    subcategories: [
      {
        value: 'Abbigliamento',
        label: 'Abbigliamento / Boutique',
        suggestions: [
          s('default', 'dark', 'Showroom notte', 'Indaco su base notte'),
          s('retro', 'barber', 'Sartoria chic', 'Oro antico su cuoio'),
          s('artisan', 'light', 'Minimal moda', 'Moka su luce pura'),
        ],
      },
      {
        value: 'Fiorista',
        label: 'Fiorista / Vivaio',
        suggestions: [
          s('spa', 'light', 'Botanico fresco', 'Salvia su luce pura'),
          s('spa', 'bakery', 'Fiori & lino', 'Salvia su toni crema'),
          s('artisan', 'bakery', 'Terra cotta', 'Moka su crema calda'),
        ],
      },
      {
        value: 'Gioielleria',
        label: 'Gioielleria / Orologeria',
        suggestions: [
          s('retro', 'dark', 'Oro su velluto', 'Oro su base notte'),
          s('retro', 'light', 'Vetrina luce', 'Oro su sfondo chiaro'),
          s('default', 'dark', 'Diamante notte', 'Indaco su base notte'),
        ],
      },
      {
        value: 'Ottico',
        label: 'Ottico / Accessori',
        suggestions: [
          s('modern', 'light', 'Lente nitida', 'Ciano su luce pura'),
          s('modern', 'default', 'Design ottico', 'Ciano su base minimale'),
          s('retro', 'default', 'Montatura oro', 'Oro su base minimale'),
        ],
      },
      {
        value: 'Negozio Specializzato',
        label: 'Concept Store / Alimentari',
        suggestions: [
          s('artisan', 'barber', 'Bottega scelta', 'Moka su tono cuoio'),
          s('fiery', 'bakery', 'Dispensa calda', 'Ambra su toni crema'),
          s('spa', 'default', 'Selezione bio', 'Salvia su base minimale'),
        ],
      },
    ],
  },
  {
    value: 'Casa & Motori',
    label: 'Auto, Casa & Artigiani',
    defaultSuggestions: [
      s('modern', 'dark', 'Tech scuro', 'Ciano su base scura'),
      s('default', 'default', 'Classico pulito', 'Indaco su base minimale'),
      s('fiery', 'vulcano', 'Fuoco & brace', 'Ambra intensa su vulcano'),
    ],
    subcategories: [
      {
        value: 'Auto & Moto',
        label: 'Officina / Autolavaggio',
        suggestions: [
          s('sport', 'sport', 'Garage turbo', 'Lime ad alto contrasto'),
          s('fiery', 'vulcano', 'Motore & acciaio', 'Ambra su base vulcano'),
          s('modern', 'sport', 'Detailing pro', 'Ciano ad alto contrasto'),
        ],
      },
      {
        value: 'Impresa Casa',
        label: 'Idraulico / Elettricista / Edile',
        suggestions: [
          s('fiery', 'default', 'Cantiere nitido', 'Ambra su base minimale'),
          s('modern', 'dark', 'Impianti tech', 'Ciano su base notte'),
          s('artisan', 'default', 'Artigiano casa', 'Moka su base minimale'),
        ],
      },
      {
        value: 'Pulizie',
        label: 'Impresa di Pulizie',
        suggestions: [
          s('modern', 'light', 'Brillantezza', 'Ciano su luce pura'),
          s('spa', 'light', 'Igiene green', 'Salvia su sfondo chiaro'),
          s('default', 'light', 'Ordine chiaro', 'Indaco su luce pura'),
        ],
      },
      {
        value: 'Riparazioni',
        label: 'Riparazioni / Sartoria',
        suggestions: [
          s('artisan', 'barber', 'Laboratorio', 'Moka su tono cuoio'),
          s('retro', 'barber', 'Mano esperta', 'Oro antico su cuoio'),
          s('modern', 'default', 'Fix rapido', 'Ciano su base minimale'),
        ],
      },
      {
        value: 'Pet Care',
        label: 'Toelettatura / Pet Shop',
        suggestions: [
          s('spa', 'bakery', 'Amici & cura', 'Salvia su toni crema'),
          s('fiery', 'light', 'Zampe vivaci', 'Ambra su sfondo chiaro'),
          s('artisan', 'light', 'Natura pet', 'Moka su luce pura'),
        ],
      },
    ],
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
      (subItem) => subItem.value.toLowerCase() === subKey,
    );
    if (sub) {
      return sub.suggestions;
    }
  }
  return cat.subcategories[0]?.suggestions ?? cat.defaultSuggestions;
}
