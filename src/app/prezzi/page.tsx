import {
  Check,
  Minus,
  QrCode,
  Lock,
  Globe2,
  Wrench,
  Globe,
  RefreshCw,
  Code2,
  ArrowRight,
  Users,
  HelpCircle,
} from 'lucide-react';
import PricingFaqAccordion from '@/components/public/PricingFaqAccordion';

export const metadata = {
  title: 'Prezzi · EazyHubs',
  description:
    'Prezzi mensili chiari con contratto annuale: Vetrina €0, Base, Plus e Ultra da €8,25 a €16,60/mese (agenda privata), Hub+ a €24,90/mese (agenda pubblica).',
};

const PAID_PLANS = [
  {
    name: 'Base',
    tagline: 'Per chi inizia',
    monthly: '€8,25',
    annualNote: '€99 il 1° anno · contratto annuale',
    renewal: 'Poi €10/mese (€120/anno)',
    agendaType: 'private' as const,
    agendaLabel: 'Agenda privata (solo per te)',
    featured: false,
    limits: [
      { label: 'Voci catalogo', value: '25' },
      { label: 'Rubrica clienti', value: '100' },
      { label: 'Appuntamenti / mese', value: '80' },
    ],
    cta: 'Attiva Base',
  },
  {
    name: 'Plus',
    tagline: 'Il giusto equilibrio',
    monthly: '€12,40',
    annualNote: '€149 il 1° anno · contratto annuale',
    renewal: 'Poi €15/mese (€180/anno)',
    agendaType: 'private' as const,
    agendaLabel: 'Agenda privata (solo per te)',
    featured: true,
    badge: 'Più scelto',
    limits: [
      { label: 'Voci catalogo', value: '60' },
      { label: 'Rubrica clienti', value: '300' },
      { label: 'Appuntamenti / mese', value: '200' },
    ],
    cta: 'Attiva Plus',
  },
  {
    name: 'Ultra',
    tagline: 'Per attività già avviate',
    monthly: '€16,60',
    annualNote: '€199 il 1° anno · contratto annuale',
    renewal: 'Poi €20/mese (€240/anno)',
    agendaType: 'private' as const,
    agendaLabel: 'Agenda privata (solo per te)',
    featured: false,
    limits: [
      { label: 'Voci catalogo', value: '120' },
      { label: 'Rubrica clienti', value: '700' },
      { label: 'Appuntamenti / mese', value: '450' },
    ],
    cta: 'Attiva Ultra',
  },
  {
    name: 'Hub+',
    tagline: 'I clienti prenotano da soli',
    monthly: '€24,90',
    annualNote: '€299 il 1° anno · contratto annuale',
    renewal: 'Poi €30/mese (€360/anno)',
    agendaType: 'public' as const,
    agendaLabel: 'Agenda pubblica (2 postazioni)',
    featured: false,
    highlightPublic: true,
    limits: [
      { label: 'Voci catalogo', value: '150' },
      { label: 'Rubrica clienti', value: '1.500' },
      { label: 'Appuntamenti / mese', value: '1.000' },
    ],
    cta: 'Attiva Hub+',
  },
] as const;

type CellValue = boolean | string;

interface ComparisonRow {
  label: string;
  hint?: string;
  values: [CellValue, CellValue, CellValue, CellValue, CellValue];
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    label: 'Pagina pubblica, link e QR Code',
    values: [true, true, true, true, true],
  },
  {
    label: 'Logo, foto copertina, orari e contatti',
    values: [true, true, true, true, true],
  },
  {
    label: 'Catalogo (piatti, prodotti e servizi)',
    hint: 'Totale voci inseribili',
    values: [false, '25 voci', '60 voci', '120 voci', '150 voci'],
  },
  {
    label: 'Schede collaboratori / team',
    values: [false, true, true, true, true],
  },
  {
    label: 'Rubrica clienti',
    hint: 'Contatti salvati',
    values: [false, '100', '300', '700', '1.500'],
  },
  {
    label: 'Appuntamenti registrabili al mese',
    values: [false, '80 / mese', '200 / mese', '450 / mese', '1.000 / mese'],
  },
  {
    label: 'Agenda interna privata',
    hint: 'La vedi e la compili solo tu',
    values: [false, true, true, true, true],
  },
  {
    label: 'Agenda pubblica condivisibile',
    hint: 'I clienti prenotano online da soli',
    values: [false, false, false, false, true],
  },
  {
    label: 'Postazioni prenotabili incluse',
    values: [false, false, false, false, '2 incluse'],
  },
  {
    label: 'Orari diversi per ogni postazione',
    values: [false, false, false, false, true],
  },
];

const ON_DEMAND_SERVICES = [
  {
    title: 'Ti consegniamo la pagina già pronta',
    eyebrow: 'Paghi una volta sola',
    priceHint: 'da €149',
    description:
      'Non hai tempo o voglia di caricare tutto da solo? Ci passi foto, orari e listini (anche su WhatsApp o da una foto del menu) e ti consegniamo la pagina finita e pronta da condividere o stampare come QR Code.',
    highlights: [
      'Inseriamo noi testi, prezzi, foto e collaboratori',
      'Scegliamo insieme colori e stile della pagina',
      'Te la consegniamo pronta all’uso senza fatica',
    ],
    icon: Wrench,
  },
  {
    title: 'Un sito e un’app col tuo nome',
    eyebrow: 'Paghi una volta sola',
    priceHint: 'da €490',
    description:
      'La tua attività su un indirizzo tutto tuo (come tuonome.it), che i clienti possono salvare sul telefono come un’app. Includiamo gli avvisi diretti sul telefono e le email automatiche per conferme e aggiornamenti.',
    highlights: [
      'Indirizzo personale (es. tuonome.it) e grafica dedicata',
      'Email automatiche ai clienti e avvisi sul telefono',
      'Si salva sulla schermata del cellulare come un’app',
    ],
    note: 'Rinnovo annuale del nome del sito e invii email concordati a parte.',
    icon: Globe,
  },
  {
    title: 'Creazione + gestione continua',
    eyebrow: 'Avvio + supporto',
    priceHint: 'Su preventivo',
    description:
      'Prepariamo tutto all’inizio e poi continuiamo a seguirla noi per te. Quando cambi un prezzo, chiudi per ferie o vuoi aggiungere piatti e servizi nuovi, ci mandi un messaggio e lo aggiorniamo noi.',
    highlights: [
      'Partenza chiavi in mano inclusa',
      'Modifiche ai contenuti quando ne hai bisogno',
      'Controlli tecnici e assistenza diretta nel tempo',
    ],
    icon: RefreshCw,
  },
  {
    title: 'Programmi su misura per il tuo lavoro',
    eyebrow: 'Progetto dedicato',
    priceHint: 'Su preventivo',
    description:
      'Se la tua azienda ha bisogno di qualcosa che i programmi normali non fanno, lo progettiamo insieme da zero intorno a come lavori davvero e lo manteniamo aggiornato per tutto il tempo che lo usi.',
    highlights: [
      'Ascoltiamo come lavori e progettiamo la soluzione giusta',
      'Collegamenti con gli strumenti che usi già',
      'Aggiornamenti e assistenza finché usi il sistema',
    ],
    icon: Code2,
  },
] as const;

function renderCell(val: CellValue, isOnlineCol: boolean) {
  if (val === true) {
    return (
      <span
        className={`inline-flex items-center justify-center w-6 h-6 rounded-full ${
          isOnlineCol
            ? 'bg-teal-100 dark:bg-teal-900/60 text-teal-700 dark:text-teal-300'
            : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
        }`}
      >
        <Check className="w-3.5 h-3.5" aria-label="Incluso" />
      </span>
    );
  }
  if (val === false) {
    return <Minus className="w-4 h-4 text-slate-300 dark:text-slate-600 mx-auto" aria-label="Non incluso" />;
  }
  return (
    <span className={`text-xs sm:text-sm font-bold tabular-nums ${isOnlineCol ? 'text-teal-700 dark:text-teal-300' : 'text-slate-800 dark:text-slate-200'}`}>
      {val}
    </span>
  );
}

const CHI_SIAMO_URL = 'https://eazyhubs.com/chi-siamo';
const DEMO_URL = 'https://eazyhubs.com/hubs/demo';

export default function PricingPage() {
  return (
    <main className="relative min-h-screen bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-slate-100 overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[460px] bg-gradient-to-b from-teal-500/20 via-cyan-400/7 to-transparent blur-[120px] pointer-events-none rounded-full" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 pb-24 space-y-16 sm:space-y-20">
        {/* HERO */}
        <header className="text-center max-w-3xl mx-auto space-y-4">
          <span className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide bg-teal-50/80 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border border-teal-200/70 dark:border-teal-800/70 backdrop-blur-md shadow-sm">
            Prezzi mensili · contratto annuale
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.1] text-slate-950 dark:text-white text-balance">
            Un piano chiaro per ogni{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-cyan-500">
              attività
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl mx-auto text-balance">
            <strong>Base, Plus e Ultra</strong> hanno lo stesso servizio completo (catalogo, rubrica e agenda privata): cambia solo la capienza. Il piano <strong>Hub+</strong> aggiunge l’agenda pubblica così i clienti prenotano da soli.
          </p>
        </header>

        {/* 1. GRIGLIA STANDARD 4 PIANI */}
        <section className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {PAID_PLANS.map((plan) => {
              const isFeatured = plan.featured;
              const isPublic = plan.agendaType === 'public';

              return (
                <article
                  key={plan.name}
                  className={`relative rounded-3xl bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-6 transition-shadow ${
                    isFeatured
                      ? 'border-2 border-teal-600 shadow-xl shadow-teal-600/10'
                      : isPublic
                      ? 'border border-slate-900/20 dark:border-teal-500/40 shadow-md hover:shadow-lg'
                      : 'border border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-md'
                  }`}
                >
                  {'badge' in plan && plan.badge && (
                    <span className="absolute -top-3 right-5 px-3 py-0.5 rounded-full bg-teal-600 text-white text-[11px] font-bold uppercase tracking-wider shadow-sm">
                      {plan.badge}
                    </span>
                  )}

                  <div className="space-y-5">
                    <div className="space-y-1">
                      <h2 className="text-xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                        {plan.name}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {plan.tagline}
                      </p>
                    </div>

                    <div className="pb-5 border-b border-slate-100 dark:border-slate-800 space-y-1">
                      <div className="flex items-baseline gap-1 font-mono tabular-nums">
                        <span className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950 dark:text-white">
                          {plan.monthly}
                        </span>
                        <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                          /mese
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-teal-600 dark:text-teal-400">
                        {plan.annualNote}
                      </p>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500">
                        {plan.renewal}
                      </p>
                    </div>

                    {/* AGENDA BADGE */}
                    <div
                      className={`rounded-xl px-3 py-2 text-xs font-bold flex items-center gap-2 ${
                        isPublic
                          ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200/70 dark:border-teal-800/70'
                          : 'bg-amber-50/80 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 border border-amber-200/70 dark:border-amber-900/60'
                      }`}
                    >
                      {isPublic ? (
                        <Globe2 className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{plan.agendaLabel}</span>
                    </div>

                    {/* 3 LIMITI CHIAVE */}
                    <dl className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                      {plan.limits.map((lim) => (
                        <div
                          key={lim.label}
                          className="py-2.5 flex items-center justify-between gap-2"
                        >
                          <dt className="text-slate-600 dark:text-slate-400 text-xs">
                            {lim.label}
                          </dt>
                          <dd className="font-extrabold font-mono tabular-nums text-slate-950 dark:text-white">
                            {lim.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <a
                    href={CHI_SIAMO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full h-11 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors ${
                      isFeatured
                        ? 'bg-teal-600 hover:bg-teal-700 text-white shadow-sm'
                        : isPublic
                        ? 'bg-slate-900 hover:bg-teal-600 dark:bg-teal-500/20 dark:text-teal-200 dark:hover:bg-teal-600 dark:hover:text-white text-white'
                        : 'bg-slate-100 hover:bg-teal-600 text-slate-900 hover:text-white dark:bg-slate-800 dark:text-white dark:hover:bg-teal-600'
                    }`}
                  >
                    <span>{plan.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </article>
              );
            })}
          </div>

          {/* BANNER PIANO GRATIS €0 */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/60 flex items-center justify-center shrink-0">
                <QrCode className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
                    Vetrina · €0/mese
                  </h3>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60">
                    Gratis per sempre
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Solo pagina di presentazione con logo, foto, indirizzo, orari, contatti, link e QR Code da stampare. Fai tutto tu, senza cataloghi, rubrica né agenda.
                </p>
              </div>
            </div>
            <a
              href={DEMO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-4 rounded-xl bg-slate-100 hover:bg-emerald-600 text-slate-900 hover:text-white dark:bg-slate-800 dark:text-white dark:hover:bg-emerald-600 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors shrink-0"
            >
              <span>Guarda le Demo</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </section>

        {/* 2. TABELLA DI CONFRONTO STANDARD */}
        <section className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-teal-600 dark:text-teal-400">
              Confronto completo
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 dark:text-white">
              Cosa cambia da un piano all’altro
            </h2>
          </div>

          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-x-auto">
            <table className="w-full min-w-[720px] text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
                  <th className="py-4 px-5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 w-[30%]">
                    Funzione / Limite
                  </th>
                  <th className="py-4 px-3 text-center">
                    <div className="text-sm font-extrabold text-slate-950 dark:text-white">Vetrina</div>
                    <div className="text-xs font-mono text-slate-500">€0/mese</div>
                    <div className="text-[10px] font-medium text-slate-400">per sempre</div>
                  </th>
                  <th className="py-4 px-3 text-center">
                    <div className="text-sm font-extrabold text-slate-950 dark:text-white">Base</div>
                    <div className="text-xs font-mono text-teal-600 dark:text-teal-400">da €8,25/mese</div>
                    <div className="text-[10px] font-medium text-slate-400">1° anno · poi €10</div>
                  </th>
                  <th className="py-4 px-3 text-center bg-teal-50/60 dark:bg-teal-950/30">
                    <div className="text-sm font-extrabold text-teal-700 dark:text-teal-300">Plus</div>
                    <div className="text-xs font-mono text-teal-600 dark:text-teal-400">da €12,40/mese</div>
                    <div className="text-[10px] font-medium text-teal-700/70 dark:text-teal-300/70">1° anno · poi €15</div>
                  </th>
                  <th className="py-4 px-3 text-center">
                    <div className="text-sm font-extrabold text-slate-950 dark:text-white">Ultra</div>
                    <div className="text-xs font-mono text-teal-600 dark:text-teal-400">da €16,60/mese</div>
                    <div className="text-[10px] font-medium text-slate-400">1° anno · poi €20</div>
                  </th>
                  <th className="py-4 px-3 text-center bg-slate-900 text-white">
                    <div className="text-sm font-extrabold">Hub+</div>
                    <div className="text-xs font-mono text-teal-300">da €24,90/mese</div>
                    <div className="text-[10px] font-medium text-slate-300">1° anno · poi €30</div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {COMPARISON_ROWS.map((row) => (
                  <tr
                    key={row.label}
                    className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                        {row.label}
                      </div>
                      {row.hint && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {row.hint}
                        </div>
                      )}
                    </td>
                    {row.values.map((val, colIdx) => (
                      <td
                        key={colIdx}
                        className={`py-3.5 px-3 text-center ${
                          colIdx === 2
                            ? 'bg-teal-50/30 dark:bg-teal-950/15'
                            : colIdx === 4
                            ? 'bg-teal-50/40 dark:bg-teal-950/25'
                            : ''
                        }`}
                      >
                        {renderCell(val, colIdx === 4)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-center text-xs text-slate-500 dark:text-slate-400">
            I prezzi mostrati sono riferiti al 1° anno con contratto annuale (€99, €149, €199 e €299). Dal 2° anno: €10, €15, €20 o €30/mese.
          </p>

          {/* NOTA POSTAZIONI 3+ */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                  Siete 3 o più persone prenotabili sul piano Hub+?
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Oltre le 2 postazioni incluse, ogni postazione in più costa{' '}
                  <strong className="text-slate-900 dark:text-white">+€8,25/mese</strong> con contratto annuale (€99 il 1° anno, poi €10/mese). Per team numerosi facciamo un preventivo dedicato.
                </p>
              </div>
            </div>
            <a
              href={CHI_SIAMO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs sm:text-sm font-bold text-teal-600 hover:text-teal-700 dark:text-teal-400 dark:hover:text-teal-300 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>Chiedi un calcolo</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </section>

        {/* 3. SERVIZI SU RICHIESTA */}
        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-teal-600 dark:text-teal-400">
              Se vuoi una mano in più
            </span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-950 dark:text-white">
              Preferisci non pensarci tu?
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Possiamo preparare tutto noi all’inizio, darti un sito col tuo nome o costruire uno strumento fatto apposta per come lavori.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ON_DEMAND_SERVICES.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400 border border-teal-200/50 dark:border-teal-800/40 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {item.eyebrow}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <ul className="space-y-2 pt-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      {item.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>

                    {'note' in item && item.note && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                        {item.note}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                    <span className="text-sm font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                      {item.priceHint}
                    </span>
                    <a
                      href={CHI_SIAMO_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white hover:text-teal-600 dark:hover:text-teal-400 inline-flex items-center gap-1 transition-colors"
                    >
                      <span>Parliamone</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 4. FAQ A TENDINA */}
        <section className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-teal-600 dark:text-teal-400">
              Dubbi prima di iniziare?
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 dark:text-white inline-flex items-center gap-2">
              <HelpCircle className="w-6 h-6 text-teal-600 shrink-0" />
              <span>Domande frequenti</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Clicca su una domanda per aprire la risposta.
            </p>
          </div>

          <PricingFaqAccordion />
        </section>

        {/* CTA FINALE */}
        <section className="rounded-3xl bg-slate-900 text-white p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Hai dubbi su quale piano faccia per te?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Scrivici in due righe che attività hai: ti diciamo subito quale piano ti conviene e ti facciamo vedere come verrebbe la tua pagina.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={DEMO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="h-12 px-5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>Guarda le Demo</span>
            </a>
            <a
              href={CHI_SIAMO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="h-12 px-6 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>Scrivici</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}