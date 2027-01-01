'use server';

import { revalidatePath } from 'next/cache';
import { requireHubAdmin, requireHubMember } from '@/server/auth/guards';
import { AgendaService } from '@/server/services/agenda.service';
import {
  AgendaModule,
  getAgendaModuleConfig,
  isValidAgendaModule,
} from '@/lib/agenda/module-config';
import {
  UpsertPrenotazioneInput,
  ReschedulePrenotazioneInput,
} from '@/lib/validations/prenotazioni.schema';

function assertModule(module: unknown): AgendaModule {
  if (!isValidAgendaModule(module)) {
    throw new Error('Modulo agenda non valido');
  }
  return module;
}

export async function listAgendaRangeAction(
  module: AgendaModule,
  hubId: string,
  options?: {
    startDate?: string;
    endDate?: string;
    includeUntimed?: boolean;
    stato?: string;
    id_professionista?: number | 'none' | null;
    limit?: number;
  }
) {
  try {
    const safeModule = assertModule(module);
    const ctx = await requireHubMember(hubId);
    const res = await AgendaService.listRange(safeModule, ctx.hubId, options);
    return {
      success: true as const,
      data: res.items,
      truncated: Boolean(res.truncated),
      migrationRequired: Boolean(res.migrationRequired),
    };
  } catch (err: unknown) {
    return {
      success: false as const,
      error: err instanceof Error ? err.message : 'Errore nel caricamento dei dati',
    };
  }
}

export async function listAgendaPageAction(
  module: AgendaModule,
  hubId: string,
  options: {
    startDate?: string;
    endDate?: string;
    includeUntimed?: boolean;
    stato?: string;
    id_professionista?: number | 'none' | null;
    page?: number;
    pageSize?: number;
  }
) {
  try {
    const safeModule = assertModule(module);
    const ctx = await requireHubMember(hubId);
    const data = await AgendaService.listPaginated(safeModule, ctx.hubId, options);
    return { success: true as const, data };
  } catch (err: unknown) {
    return {
      success: false as const,
      error: err instanceof Error ? err.message : 'Errore nel caricamento della pagina',
    };
  }
}

export async function syncAgendaAction(
  module: AgendaModule,
  hubId: string,
  options?: {
    knownSignature?: string | null;
    windowStart?: string | null;
    windowEnd?: string | null;
  }
) {
  try {
    const safeModule = assertModule(module);
    const ctx = await requireHubMember(hubId);
    const result = await AgendaService.syncIfChanged(safeModule, ctx.hubId, options);
    return { success: true as const, ...result };
  } catch (err: unknown) {
    return {
      success: false as const,
      error: err instanceof Error ? err.message : 'Errore durante la sincronizzazione',
    };
  }
}

export async function listClienteStoricoAllAction(
  hubId: string,
  rubricaId?: number | null,
  userId?: string | null
) {
  try {
    const ctx = await requireHubMember(hubId);
    const data = await AgendaService.listByClienteAllModules(ctx.hubId, rubricaId, userId);
    return { success: true as const, data };
  } catch (err: unknown) {
    return {
      success: false as const,
      error: err instanceof Error ? err.message : 'Errore durante il recupero dello storico cliente',
    };
  }
}

export async function upsertAgendaRecordAction(
  module: AgendaModule,
  input: UpsertPrenotazioneInput,
  hubSlug: string
) {
  try {
    const safeModule = assertModule(module);
    const ctx = await requireHubAdmin(hubSlug || input.id_hub);
    if (input.id_hub && input.id_hub !== ctx.hubId) {
      throw new Error('FORBIDDEN: ID Hub non corrispondente');
    }
    const data = await AgendaService.upsert(safeModule, {
      ...input,
      id_hub: ctx.hubId,
    });
    const cfg = getAgendaModuleConfig(safeModule);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/${cfg.pagePath}`);
    return { success: true as const, data };
  } catch (err: unknown) {
    return {
      success: false as const,
      error: err instanceof Error ? err.message : 'Errore durante il salvataggio',
    };
  }
}

export async function cambioStatoAgendaAction(
  module: AgendaModule,
  id: number,
  hubId: string,
  nuovoStato: string,
  hubSlug: string
) {
  try {
    const safeModule = assertModule(module);
    const ctx = await requireHubAdmin(hubSlug || hubId);
    if (hubId && hubId !== ctx.hubId) {
      throw new Error('FORBIDDEN: ID Hub non corrispondente');
    }
    const data = await AgendaService.cambioStato(safeModule, id, ctx.hubId, nuovoStato);
    const cfg = getAgendaModuleConfig(safeModule);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/${cfg.pagePath}`);
    return { success: true as const, data };
  } catch (err: unknown) {
    return {
      success: false as const,
      error: err instanceof Error ? err.message : 'Errore durante il cambio stato',
    };
  }
}

export async function rescheduleAgendaAction(
  module: AgendaModule,
  input: ReschedulePrenotazioneInput,
  hubSlug: string
) {
  try {
    const safeModule = assertModule(module);
    const ctx = await requireHubAdmin(hubSlug || input.id_hub);
    if (input.id_hub && input.id_hub !== ctx.hubId) {
      throw new Error('FORBIDDEN: ID Hub non corrispondente');
    }
    const data = await AgendaService.reschedule(safeModule, {
      ...input,
      id_hub: ctx.hubId,
    });
    const cfg = getAgendaModuleConfig(safeModule);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/${cfg.pagePath}`);
    return { success: true as const, data };
  } catch (err: unknown) {
    return {
      success: false as const,
      error: err instanceof Error ? err.message : 'Errore durante lo spostamento',
    };
  }
}

export async function deleteAgendaRecordAction(
  module: AgendaModule,
  id: number,
  hubId: string,
  hubSlug: string
) {
  try {
    const safeModule = assertModule(module);
    const ctx = await requireHubAdmin(hubSlug || hubId);
    if (hubId && hubId !== ctx.hubId) {
      throw new Error('FORBIDDEN: ID Hub non corrispondente');
    }
    await AgendaService.deleteRecord(safeModule, id, ctx.hubId);
    const cfg = getAgendaModuleConfig(safeModule);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/${cfg.pagePath}`);
    return { success: true as const };
  } catch (err: unknown) {
    return {
      success: false as const,
      error: err instanceof Error ? err.message : "Errore durante l'eliminazione",
    };
  }
}

export async function getAgendaRecordAction(
  module: AgendaModule,
  id: number,
  hubId: string
) {
  try {
    const safeModule = assertModule(module);
    const ctx = await requireHubMember(hubId);
    const data = await AgendaService.getById(safeModule, id, ctx.hubId);
    if (!data) return { success: false as const, error: 'Elemento non trovato' };
    return { success: true as const, data };
  } catch (err: unknown) {
    return {
      success: false as const,
      error: err instanceof Error ? err.message : 'Errore durante il recupero',
    };
  }
}
