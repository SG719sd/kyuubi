export type PlanCode = 'card' | 'base' | 'plus' | 'ultra' | 'hub_plus';

export interface PlanLimits {
  catalogItems: number;
  rubricaClients: number;
  monthlyAppointments: number;
}

export interface PlanOption {
  code: PlanCode;
  label: string;
  tagline: string;
  priceHint: string;
  monthlyFirstYear: number;
  annualFirstYear: number;
  monthlyRenewal: number;
  annualRenewal: number;
  includedBookingSeats: number;
  limits: PlanLimits;
  accent: 'emerald' | 'sky' | 'teal' | 'violet' | 'amber';
  hasModules: boolean;
  hasPublicAgenda: boolean;
  badgeClass: string;
  activeCardClass: string;
  dotClass: string;
  ringClass: string;
}

export const PLAN_CODES: readonly PlanCode[] = [
  'card',
  'base',
  'plus',
  'ultra',
  'hub_plus',
] as const;

export const PLAN_OPTIONS: readonly PlanOption[] = [
  {
    code: 'card',
    label: 'Card',
    tagline: 'Biglietto da visita digitale',
    priceHint: '€0/mese',
    monthlyFirstYear: 0,
    annualFirstYear: 0,
    monthlyRenewal: 0,
    annualRenewal: 0,
    includedBookingSeats: 0,
    limits: {
      catalogItems: 0,
      rubricaClients: 0,
      monthlyAppointments: 0,
    },
    accent: 'emerald',
    hasModules: false,
    hasPublicAgenda: false,
    badgeClass:
      'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
    activeCardClass:
      'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-600 ring-1 ring-emerald-400/40',
    dotClass: 'bg-emerald-500',
    ringClass: 'focus:ring-emerald-500',
  },
  {
    code: 'base',
    label: 'Base',
    tagline: 'Per chi inizia',
    priceHint: 'da €8,25/mese',
    monthlyFirstYear: 8.25,
    annualFirstYear: 99,
    monthlyRenewal: 10,
    annualRenewal: 120,
    includedBookingSeats: 0,
    limits: {
      catalogItems: 25,
      rubricaClients: 100,
      monthlyAppointments: 80,
    },
    accent: 'sky',
    hasModules: true,
    hasPublicAgenda: false,
    badgeClass:
      'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25',
    activeCardClass:
      'bg-sky-50/80 dark:bg-sky-950/30 border-sky-400 dark:border-sky-600 ring-1 ring-sky-400/40',
    dotClass: 'bg-sky-500',
    ringClass: 'focus:ring-sky-500',
  },
  {
    code: 'plus',
    label: 'Plus',
    tagline: 'Il giusto equilibrio',
    priceHint: 'da €12,40/mese',
    monthlyFirstYear: 12.4,
    annualFirstYear: 149,
    monthlyRenewal: 15,
    annualRenewal: 180,
    includedBookingSeats: 0,
    limits: {
      catalogItems: 60,
      rubricaClients: 300,
      monthlyAppointments: 200,
    },
    accent: 'teal',
    hasModules: true,
    hasPublicAgenda: false,
    badgeClass:
      'bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/25',
    activeCardClass:
      'bg-teal-50/80 dark:bg-teal-950/30 border-teal-400 dark:border-teal-600 ring-1 ring-teal-400/40',
    dotClass: 'bg-teal-500',
    ringClass: 'focus:ring-teal-500',
  },
  {
    code: 'ultra',
    label: 'Ultra',
    tagline: 'Per attività già avviate',
    priceHint: 'da €16,60/mese',
    monthlyFirstYear: 16.6,
    annualFirstYear: 199,
    monthlyRenewal: 20,
    annualRenewal: 240,
    includedBookingSeats: 0,
    limits: {
      catalogItems: 120,
      rubricaClients: 700,
      monthlyAppointments: 450,
    },
    accent: 'violet',
    hasModules: true,
    hasPublicAgenda: false,
    badgeClass:
      'bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/25',
    activeCardClass:
      'bg-violet-50/80 dark:bg-violet-950/30 border-violet-400 dark:border-violet-600 ring-1 ring-violet-400/40',
    dotClass: 'bg-violet-500',
    ringClass: 'focus:ring-violet-500',
  },
  {
    code: 'hub_plus',
    label: 'Hub+',
    tagline: 'I clienti prenotano da soli',
    priceHint: 'da €24,90/mese',
    monthlyFirstYear: 24.9,
    annualFirstYear: 299,
    monthlyRenewal: 30,
    annualRenewal: 360,
    includedBookingSeats: 2,
    limits: {
      catalogItems: 150,
      rubricaClients: 1500,
      monthlyAppointments: 1000,
    },
    accent: 'amber',
    hasModules: true,
    hasPublicAgenda: true,
    badgeClass:
      'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25',
    activeCardClass:
      'bg-amber-50/80 dark:bg-amber-950/30 border-amber-400 dark:border-amber-600 ring-1 ring-amber-400/40',
    dotClass: 'bg-amber-500',
    ringClass: 'focus:ring-amber-500',
  },
] as const;

export const PLAN_MAP: Record<PlanCode, PlanOption> = {
  card: PLAN_OPTIONS[0],
  base: PLAN_OPTIONS[1],
  plus: PLAN_OPTIONS[2],
  ultra: PLAN_OPTIONS[3],
  hub_plus: PLAN_OPTIONS[4],
};

/**
 * Normalizza il valore proveniente dal DB.
 * Gli hub esistenti senza piano esplicito corrispondono a 'hub_plus'.
 */
export function normalizePlanCode(value?: string | null): PlanCode {
  if (!value) return 'hub_plus';
  const normalized = value.trim().toLowerCase();
  if (
    normalized === 'card' ||
    normalized === 'base' ||
    normalized === 'plus' ||
    normalized === 'ultra' ||
    normalized === 'hub_plus'
  ) {
    return normalized;
  }
  return 'hub_plus';
}

export function getPlanOption(value?: string | null): PlanOption {
  return PLAN_MAP[normalizePlanCode(value)];
}
