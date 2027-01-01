import { notFound } from 'next/navigation';
import { getHubContext } from '@/server/auth/context';
import { AgendaService } from '@/server/services/agenda.service';
import { OrariService } from '@/server/services/orari.service';
import { ProfessionistiService } from '@/server/services/professionisti.service';
import { ProfessionistiServiziService } from '@/server/services/professionisti-servizi.service';
import { RubricaService } from '@/server/services/rubrica.service';
import { ServiziService } from '@/server/services/servizi.service';
import { ProdottiService } from '@/server/services/prodotti.service';
import { PiattiService } from '@/server/services/piatti.service';
import { parseAgendaUrlParams } from '@/lib/agenda/agenda-hours';
import ComandeView from '@/components/views/dashboard/comande/comande-view';
import BackButton from '@/components/layout/back-button';
import HubPageWrapper from '@/components/layout/wrapper/HubPageWrapper';

export const dynamic = 'force-dynamic';

export default async function ComandePage({
  params,
  searchParams,
}: {
  params: Promise<{ slugHub: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ slugHub }, rawSearchParams] = await Promise.all([params, searchParams]);
  const ctx = await getHubContext(slugHub);

  if (!ctx) notFound();

  const initialUrlState = parseAgendaUrlParams(rawSearchParams);

  // Caricamento parallelo dedicato alla tabella `comandi` (tutti i cataloghi) + orari apertura Hub
  const [
    agendaWindow,
    orari,
    professionisti,
    professionistiServizi,
    clienti,
    servizi,
    prodotti,
    piatti,
  ] = await Promise.all([
    AgendaService.listWindow('comandi', ctx.hubId),
    OrariService.listOrari(ctx.hubId),
    ProfessionistiService.listProfessionistiCompact(ctx.hubId),
    ProfessionistiServiziService.listCompactByHub(ctx.hubId),
    RubricaService.listContattiCompact(ctx.hubId),
    ServiziService.listServiziLite(ctx.hubId),
    ProdottiService.listProdottiLite(ctx.hubId),
    PiattiService.listPiattiLite(ctx.hubId),
  ]);

  return (
    <HubPageWrapper slugHub={slugHub}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-6">
        <div className="flex items-center gap-3">
          <BackButton />
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <span>Comande per i Piatti</span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 font-bold border border-rose-200/60 dark:border-rose-800/60 hidden sm:inline-block">
                Cucina & Sala
              </span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Gestione ordini di sala e asporto, stato cucina e voci da tutti i cataloghi
            </p>
          </div>
        </div>
      </div>

      <ComandeView
        comandi={agendaWindow.items}
        initialWindow={{ start: agendaWindow.windowStart, end: agendaWindow.windowEnd }}
        initialWindowTruncated={agendaWindow.windowTruncated}
        initialSyncSignature={agendaWindow.syncSignature}
        initialMigrationRequired={agendaWindow.migrationRequired}
        initialUrlState={initialUrlState}
        orari={orari}
        professionisti={professionisti}
        professionistiServizi={professionistiServizi}
        clienti={clienti}
        servizi={servizi}
        prodotti={prodotti}
        piatti={piatti}
        hubId={ctx.hubId}
        hubSlug={slugHub}
        isAdmin={ctx.isAdmin}
      />
    </HubPageWrapper>
  );
}
