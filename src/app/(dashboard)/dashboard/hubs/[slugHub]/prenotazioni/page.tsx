import { notFound } from 'next/navigation';
import { getHubContext } from '@/server/auth/context';
import { PrenotazioniService } from '@/server/services/prenotazioni.service';
import { ProfessionistiService } from '@/server/services/professionisti.service';
import { ProfessionistiServiziService } from '@/server/services/professionisti-servizi.service';
import { RubricaService } from '@/server/services/rubrica.service';
import { ServiziService } from '@/server/services/servizi.service';
import PrenotazioniView from '@/components/views/dashboard/prenotazioni/prenotazioni-view';
import BackButton from '@/components/layout/back-button';
import HubPageWrapper from '@/components/layout/wrapper/HubPageWrapper';

export const dynamic = 'force-dynamic';

export default async function PrenotazioniPage({
  params,
}: {
  params: Promise<{ slugHub: string }>;
}) {
  const { slugHub } = await params;
  const ctx = await getHubContext(slugHub);

  if (!ctx) notFound();

  // Caricamento dati parallelo tramite Services (proiezioni leggere + finestra operativa)
  const [
    prenotazioniWindow,
    professionisti,
    professionistiServizi,
    clienti,
    servizi,
  ] = await Promise.all([
    PrenotazioniService.listPrenotazioniWindow(ctx.hubId),
    ProfessionistiService.listProfessionistiCompact(ctx.hubId),
    ProfessionistiServiziService.listCompactByHub(ctx.hubId),
    RubricaService.listContattiCompact(ctx.hubId),
    ServiziService.listServiziLite(ctx.hubId),
  ]);

  return (
    <HubPageWrapper slugHub={slugHub}>
      {/* Intestazione Compatta ed Elegante */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-6">
        <div className="flex items-center gap-3">
          <BackButton />
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <span>Prenotazioni per i Servizi</span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold border border-indigo-200/60 dark:border-indigo-800/60 hidden sm:inline-block">
                Servizi & Staff
              </span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Gestione appuntamenti, orari e disponibilità operatori
            </p>
          </div>
        </div>
      </div>

      {/* Vista Gestionale (Client Component) */}
      <PrenotazioniView
        prenotazioni={prenotazioniWindow.items}
        initialWindow={{ start: prenotazioniWindow.windowStart, end: prenotazioniWindow.windowEnd }}
        initialSyncSignature={prenotazioniWindow.syncSignature}
        professionisti={professionisti}
        professionistiServizi={professionistiServizi}
        clienti={clienti}
        servizi={servizi}
        prodotti={[]}
        piatti={[]}
        hubId={ctx.hubId}
        hubSlug={slugHub}
        isAdmin={ctx.isAdmin}
      />
    </HubPageWrapper>
  );
}
