import Link from 'next/link';
import {
  Rocket,
  LayoutDashboard,
  CalendarCheck,
  BookUser,
  Clock,
  UserCheck,
  Users,
  Settings,
  Briefcase,
  ShoppingBag,
  ShoppingCart,
  UtensilsCrossed,
  Receipt,
  ShieldCheck,
  PlayCircle,
  type LucideIcon,
} from 'lucide-react';

interface GuideItem {
  code: string;
  title: string;
  summary: string;
  route: string;
  icon: LucideIcon;
  actions: string[];
  videoUrl?: string;
}

interface GuideSection {
  title: string;
  subtitle: string;
  items: GuideItem[];
}

const QUICK_SETUP_STEPS = [
  'Crea l’account e il tuo primo Hub (puoi aggiungere subito logo, banner e note).',
  'Verifica dati, contatti e moduli attivi in Info & Impostazioni.',
  'Aggiungi il team in Team & Professionisti con ruolo libero, colore agenda e flag admin.',
  'Carica i cataloghi che usi (Servizi, Prodotti, Piatti & Menù).',
  'Se necessario, personalizza prezzi e durate per singolo operatore.',
  'Imposta gli orari di apertura dell’Hub e dei singoli membri dello staff.',
];

const GUIDE_SECTIONS: GuideSection[] = [
  {
    title: 'Accesso & Primi Passi',
    subtitle: 'Creazione account, dashboard e panoramica dell’Hub',
    items: [
      {
        code: '00',
        title: 'Accesso, Dashboard & Nuovo Hub',
        summary: 'Login, recupero password, profilo utente e wizard creazione Hub.',
        route: '/dashboard · /dashboard/hubs/nuovo',
        icon: Rocket,
        actions: [
          'Registrati, accedi o recupera la password via email',
          'Visualizza i tuoi Hub attivi e gestisci il profilo personale',
          'Crea un Hub caricando logo, banner, note e scegliendo i moduli',
        ],
      },
      {
        code: '01',
        title: 'Panoramica Hub',
        summary: 'Punto centrale con link rapido, contatti, logo, banner e note.',
        route: '/dashboard/hubs/[slug]',
        icon: LayoutDashboard,
        actions: [
          'Carica, cambia o rimuovi il logo dell’Hub direttamente dalla testata',
          'Visualizza banner, stato vetrina, indirizzo e note dell’Hub',
          'Copia o condividi il link dell’Hub e accedi a tutti i moduli',
        ],
      },
    ],
  },
  {
    title: 'Operatività Quotidiana',
    subtitle: 'Gli strumenti usati tutti i giorni',
    items: [
      {
        code: '02',
        title: 'Agenda & Prenotazioni',
        summary: 'Calendario appuntamenti per servizi e disponibilità operatori.',
        route: '/dashboard/hubs/[slug]/prenotazioni',
        icon: CalendarCheck,
        actions: [
          'Crea e modifica appuntamenti assegnando cliente, servizio e operatore',
          'Consulta viste giornaliere/settimanali e cambia stato prenotazione',
          'Sposta gli appuntamenti con drag & drop (se sei admin)',
        ],
      },
      {
        code: '03',
        title: 'Rubrica Clienti',
        summary: 'Anagrafica locale con ricerca veloce e storico prenotazioni.',
        route: '/dashboard/hubs/[slug]/rubrica',
        icon: BookUser,
        actions: [
          'Aggiungi, modifica o cerca clienti per nome, telefono o email',
          'Consulta lo storico delle prenotazioni di ciascun cliente',
          'Usa note interne e contatti rapidi (telefono / WhatsApp)',
        ],
      },
    ],
  },
  {
    title: 'Configurazione & Team',
    subtitle: 'Struttura dell’attività, orari, staff e impostazioni',
    items: [
      {
        code: '04',
        title: 'Orari di Apertura',
        summary: 'Fasce orarie e chiusure per l’Hub e per i singoli collaboratori.',
        route: '/dashboard/hubs/[slug]/gestione/orari',
        icon: Clock,
        actions: [
          'Imposta giorni di apertura e turni generali della sede',
          'Definisci orari personalizzati per ciascun professionista',
          'Aggiorna chiusure straordinarie in pochi clic',
        ],
      },
      {
        code: '05',
        title: 'Listini & Staff',
        summary: 'Tariffe e durate dedicate per ogni membro del team.',
        route: '/dashboard/hubs/[slug]/gestione/servizi-professionisti',
        icon: UserCheck,
        actions: [
          'Collega o disattiva specifici servizi per singolo operatore',
          'Personalizza prezzo e durata rispetto al listino base',
          'Gestisci eccezioni rapide senza duplicare il catalogo',
        ],
      },
      {
        code: '06',
        title: 'Team & Professionisti',
        summary: 'Schede collaboratori, ruoli liberi, colore agenda e permessi.',
        route: '/dashboard/hubs/[slug]/professionisti',
        icon: Users,
        actions: [
          'Crea profili staff con foto, colore identificativo e note interne',
          'Scrivi qualsiasi ruolo libero (es. Barbiere, Estetista, Receptionist)',
          'Assegna o togli i permessi tramite il flag Ruolo Amministratore',
        ],
      },
      {
        code: '07',
        title: 'Info & Impostazioni Hub',
        summary: 'Dati generali, banner, note, moduli attivi, stile e fatturazione.',
        route: '/dashboard/hubs/[slug]/gestione/info',
        icon: Settings,
        actions: [
          'Modifica contatti, indirizzo, descrizione e note dell’Hub (max 500 caratteri)',
          'Carica, cambia o rimuovi l’immagine banner ottimizzata in WebP',
          'Attiva/disattiva moduli, visibilità vetrina, tema e dati fiscali',
        ],
      },
    ],
  },
  {
    title: 'Cataloghi & Ordini',
    subtitle: 'Servizi, prodotti, piatti e gestione richieste',
    items: [
      {
        code: '08',
        title: 'Catalogo Servizi',
        summary: 'Listino base dei servizi con prezzi e durate in minuti.',
        route: '/dashboard/hubs/[slug]/servizi',
        icon: Briefcase,
        actions: [
          'Crea e modifica servizi con categoria, durata, prezzo e immagine',
          'Imposta visibilità e disponibilità per le prenotazioni',
        ],
      },
      {
        code: '09',
        title: 'Catalogo Prodotti',
        summary: 'Articoli in vendita, SKU, brand e giacenze di magazzino.',
        route: '/dashboard/hubs/[slug]/prodotti',
        icon: ShoppingBag,
        actions: [
          'Gestisci scheda prodotto, immagini, prezzo e quantità disponibile',
          'Monitora le scorte e aggiorna la disponibilità nel catalogo',
        ],
      },
      {
        code: '10',
        title: 'Carrelli Prodotti',
        summary: 'Gestione ordini prodotti, articoli multipli e ritiro al banco.',
        route: '/dashboard/hubs/[slug]/carrelli',
        icon: ShoppingCart,
        actions: [
          'Registra nuovi carrelli collegati ai clienti in rubrica',
          'Aggiungi articoli dai cataloghi e aggiorna lo stato dell’ordine',
        ],
      },
      {
        code: '11',
        title: 'Menù & Piatti',
        summary: 'Menù digitale con prezzi, ingredienti e allergeni.',
        route: '/dashboard/hubs/[slug]/piatti',
        icon: UtensilsCrossed,
        actions: [
          'Aggiungi piatti o bevande con foto, descrizione e allergeni',
          'Controlla disponibilità giornaliera e visibilità a menù',
        ],
      },
      {
        code: '12',
        title: 'Comande Lounge',
        summary: 'Ordini di sala, poltrona o asporto integrati con i cataloghi.',
        route: '/dashboard/hubs/[slug]/comande',
        icon: Receipt,
        actions: [
          'Apri comande selezionando piatti, bevande o altri articoli',
          'Segui l’avanzamento dalla preparazione fino alla chiusura',
        ],
      },
    ],
  },
];

export default function GuidaPage() {
  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-10">
        {/* Header */}
        <header className="text-center space-y-3">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            Guida Rapida · Riferimento Funzionalità
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Cosa puoi fare con Kyuubi
          </h1>
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Riepilogo veloce di tutte le sezioni e delle azioni principali, pensato come indice pratico e scaletta per i video tutorial.
          </p>
        </header>

        {/* Ordine rapido di setup */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Configurazione iniziale in 6 passi
          </h2>
          <ol className="grid sm:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {QUICK_SETUP_STEPS.map((step, index) => (
              <li
                key={index}
                className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800"
              >
                <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  {index + 1}
                </span>
                <span className="leading-snug">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Sezioni guida */}
        <div className="space-y-10">
          {GUIDE_SECTIONS.map((section) => (
            <section key={section.title} className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {section.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  {section.subtitle}
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <article
                      key={item.code}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50 flex items-center justify-center shrink-0">
                              <Icon className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <span className="text-[11px] font-mono font-bold text-indigo-600 dark:text-indigo-400">
                                #{item.code}
                              </span>
                              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-tight">
                                {item.title}
                              </h3>
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {item.summary}
                        </p>

                        <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                          {item.actions.map((action, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-indigo-500 font-bold leading-4">•</span>
                              <span className="leading-snug">{action}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <code className="text-slate-500 dark:text-slate-400 font-mono truncate">
                          {item.route}
                        </code>

                        {item.videoUrl ? (
                          <a
                            href={item.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
                          >
                            <PlayCircle className="w-3.5 h-3.5" />
                            <span>Guarda il video</span>
                          </a>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-slate-400 shrink-0">
                            <PlayCircle className="w-3.5 h-3.5" />
                            <span>Video in arrivo</span>
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {/* Nota Permessi */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex items-start gap-4">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="space-y-1 text-xs sm:text-sm">
            <h2 className="font-bold text-slate-900 dark:text-white">
              Permessi: Flag Amministratore vs Membro
            </h2>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Il campo <strong>Ruolo</strong> è puramente descrittivo (puoi scrivere qualsiasi etichetta). I permessi completi di modifica dipendono unicamente dal flag <strong>Ruolo Amministratore</strong> (o dalla proprietà dell&apos;Hub): chi non ha il flag accede in sola lettura senza essere escluso dall&apos;Hub.
            </p>
          </div>
        </section>

        {/* Footer nav */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-400">
          <span>Guida Rapida · Kyuubi Platform</span>
          <div className="flex items-center gap-4">
            <Link href="/supporto" className="hover:underline">
              Supporto
            </Link>
            <Link href="/dashboard" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              Vai alla Dashboard
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
