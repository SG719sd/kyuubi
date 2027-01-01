'use client';

import { UnifiedAgendaView } from '@/components/views/dashboard/agenda/unified-agenda-view';
import type { AgendaRecord } from '@/server/repositories/agenda.repository';
import type { AgendaUrlState, OrarioLavoroLite } from '@/lib/agenda/agenda-hours';

interface Props {
  comandi: AgendaRecord[];
  initialWindow?: { start: string; end: string };
  initialWindowTruncated?: boolean;
  initialSyncSignature?: string | null;
  initialMigrationRequired?: boolean;
  initialUrlState?: AgendaUrlState;
  orari?: OrarioLavoroLite[];
  professionisti: any[];
  professionistiServizi?: any[];
  clienti: any[];
  servizi: any[];
  prodotti: any[];
  piatti: any[];
  hubId: string;
  hubSlug: string;
  isAdmin: boolean;
}

export default function ComandeView({
  comandi,
  orari = [],
  ...rest
}: Props) {
  return (
    <UnifiedAgendaView
      module="comandi"
      initialRecords={comandi}
      orari={orari}
      {...rest}
    />
  );
}
