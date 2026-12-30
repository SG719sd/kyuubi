import Link from 'next/link';

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-xl space-y-8">
        
        {/* Header */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6 space-y-3">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200/80 dark:border-sky-800/70">
            Documento Legale · GDPR
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Informativa sulla Privacy &amp; Cookie
          </h1>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Versione 1.0 · Conforme al Regolamento Generale sulla Protezione dei Dati (GDPR - UE 2016/679)
          </p>
        </div>

        {/* Contenuto */}
        <div className="space-y-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          
          <section>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
              1. Titolare del Trattamento dei Dati
            </h2>
            <p className="mb-2">
              Il Titolare del Trattamento dei dati personali per la piattaforma globale è <strong>Eazyhubs Ecosystem / Kyuubi</strong>. Per qualsiasi domanda o esercizio dei diritti, puoi contattarci tramite:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Email:</strong> <a href="mailto:eazyhubs@gmail.com" className="text-sky-600 dark:text-sky-400 hover:underline">eazyhubs@gmail.com</a></li>
              <li><strong>Telefono &amp; WhatsApp:</strong> <a href="https://wa.me/393518216235" target="_blank" rel="noopener noreferrer" className="text-sky-600 dark:text-sky-400 hover:underline">+39 351 821 6235</a></li>
              <li><strong>Informazioni:</strong> <a href="https://eazyhubs.com/chi-siamo" target="_blank" rel="noopener noreferrer" className="text-sky-600 dark:text-sky-400 hover:underline">eazyhubs.com/chi-siamo</a></li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
              2. Tipologia di Dati Raccolti e Architettura dell&apos;Ecosistema
            </h2>
            <p className="mb-2">
              La piattaforma gestisce una struttura multi-tenant composta da utenti registrati (clienti finali) e gestori di attività (Hub):
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Dati di profilo utente:</strong> Nome, Cognome, Indirizzo Email, Numero di Telefono.</li>
              <li><strong>Dati di Audit e Sicurezza:</strong> Indirizzo IP registrato al momento del consenso per fini di verifica e compliance legale GDPR (memorizzato nel log dei consensi).</li>
              <li><strong>Dati dell&apos;Attività (Hub):</strong> Prodotti, menù, listini, servizi, team e orari gestiti dai proprietari degli Hub.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              3. Consensi e Condivisione dei Dati tra Utenti e Singoli Hub
            </h2>
            <p>
              I dati di profilo registrati su EazyHubs rimangono riservati alla piattaforma centrale e non vengono mai condivisi automaticamente con le attività presenti. I consensi effettivamente richiesti nell&apos;app sono:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Termini e Privacy della piattaforma (obbligatorio alla registrazione):</strong> necessario per creare l&apos;account globale EazyHubs e gestire il tuo profilo.
              </li>
              <li>
                <strong>Comunicazioni promozionali della piattaforma (facoltativo alla registrazione):</strong> puoi scegliere liberamente se ricevere aggiornamenti e promozioni da EazyHubs.
              </li>
              <li>
                <strong>Condivisione dati con un singolo Hub (esplicito alla prima prenotazione):</strong> autorizzi la condivisione dei tuoi recapiti unicamente con l&apos;attività presso cui stai prenotando, così da gestire l&apos;appuntamento e collegarti alla sua rubrica clienti.
              </li>
            </ul>
            <p>
              <strong>Ruoli distinti:</strong> per la gestione della propria agenda, rubrica clienti e storico appuntamenti, ciascun Hub agisce come autonomo Titolare del trattamento per i propri clienti; EazyHubs opera come piattaforma tecnica. Nessun altro Hub ha accesso ai tuoi dati.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              4. Finalità, Base Giuridica e Conservazione
            </h2>
            <p>
              I dati personali forniti vengono trattati per:
            </p>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Erogazione della vetrina pubblica, consultazione cataloghi, gestione account e prenotazioni online (Base giuridica: Esecuzione del servizio).</li>
              <li>Adempimento di obblighi di legge e tracciamento storico dei consensi espressi (Base giuridica: Obbligo legale).</li>
              <li>Eventuali comunicazioni promozionali della piattaforma EazyHubs (Base giuridica: Consenso facoltativo).</li>
            </ol>
            <p>
              <strong>Revoca per singolo Hub:</strong> dalle pagine Profilo o I miei Hub puoi scollegare in qualsiasi momento il tuo account EazyHubs da una singola attività e revocare il consenso. Lo scollegamento interrompe gli aggiornamenti e le condivisioni future dal tuo profilo; per gli appuntamenti già effettuati il contatto resta scollegato nello storico agenda dell&apos;attività (che risponde direttamente di eventuali richieste di rimozione definitiva dal proprio registro).
            </p>
            <p>
              <strong>Periodo di Conservazione:</strong> i log dei consensi e gli IP associati vengono conservati per tutta la durata dell&apos;account attivo e per il tempo necessario alla tutela legale. In caso di richiesta di cancellazione dell&apos;account globale, l&apos;account viene disattivato temporaneamente prima della rimozione o anonimizzazione definitiva per permettere la gestione di prenotazioni in corso e verifiche di sicurezza.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
              5. Tecnologie di Infrastruttura e Hosting
            </h2>
            <p className="mb-2">
              La nostra infrastruttura si avvale dei seguenti servizi fornitori di terze parti altamente sicuri:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Supabase:</strong> Gestione del database, autenticazione utenti e isolamento rigido dei dati tramite Row Level Security (RLS).</li>
              <li><strong>Vercel:</strong> Hosting dell&apos;applicazione web Next.js su infrastruttura serverless ed Edge.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
              6. Cookie e Diritti dell&apos;Utente
            </h2>
            <p className="mb-2">
              La piattaforma utilizza <strong>esclusivamente cookie tecnici essenziali</strong> e token di sessione per il login (nessun cookie di profilazione o tracciamento terzi).
            </p>
            <p>
              In quanto interessato, hai il diritto di accedere ai tuoi dati, richiederne la rettifica, revocare i consensi o chiederne la cancellazione definitiva scrivendo a <a href="mailto:eazyhubs@gmail.com" className="text-sky-600 dark:text-sky-400 hover:underline">eazyhubs@gmail.com</a> o via WhatsApp al <a href="https://wa.me/393518216235" target="_blank" rel="noopener noreferrer" className="text-sky-600 dark:text-sky-400 hover:underline">+39 351 821 6235</a>.
            </p>
          </section>

        </div>

        {/* Footer Card */}
        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs text-slate-400">
          <span>Informativa Privacy • Kyuubi Platform</span>
          <div className="flex items-center gap-4">
            <Link href="/termini-servizio" className="hover:underline text-slate-500 dark:text-slate-400">
              Termini di Servizio
            </Link>
            <Link href="/login" className="font-semibold text-sky-600 dark:text-sky-400 hover:underline">
              Torna alla pagina d&apos;accesso
            </Link>
          </div>
        </div>

      </div>
    </main>
  );
}