'use server';

import { revalidatePath } from 'next/cache';
import { requireHubAdmin, requireHubMember } from '@/server/auth/guards';
import { PrenotazioniService } from '@/server/services/prenotazioni.service';
import {
  UpsertPrenotazioneInput,
  ReschedulePrenotazioneInput,
  RicercaSlotQueryInput,
} from '@/lib/validations/prenotazioni.schema';

export async function listPrenotazioniAction(
  hubId: string,
  options?: {
    startDate?: string;
    endDate?: string;
    includeUntimed?: boolean;
    stato?: string;
    id_professionista?: number;
    limit?: number;
  }
) {
  try {
    const ctx = await requireHubMember(hubId);
    const data = await PrenotazioniService.listPrenotazioni(ctx.hubId, options);
    return { success: true, data };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Errore durante il recupero delle prenotazioni',
    };
  }
}

export async function syncPrenotazioniAction(
  hubId: string,
  options?: {
    knownSignature?: string | null;
    fullHistory?: boolean;
    windowStart?: string | null;
    windowEnd?: string | null;
  }
) {
  try {
    const ctx = await requireHubMember(hubId);
    const result = await PrenotazioniService.syncPrenotazioniIfChanged(ctx.hubId, options);
    return { success: true as const, ...result };
  } catch (err: any) {
    return {
      success: false as const,
      error: err.message || 'Errore durante la sincronizzazione delle prenotazioni',
    };
  }
}

export async function listPrenotazioniClienteAction(
  hubId: string,
  rubricaId?: number | null,
  userId?: string | null
) {
  try {
    const ctx = await requireHubMember(hubId);
    const data = await PrenotazioniService.listPrenotazioniByCliente(
      ctx.hubId,
      rubricaId,
      userId
    );
    return { success: true, data };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Errore durante il recupero dello storico cliente',
    };
  }
}

export async function upsertPrenotazioneAction(
  input: UpsertPrenotazioneInput,
  hubSlug: string
) {
  try {
    const ctx = await requireHubAdmin(hubSlug || input.id_hub);
    if (input.id_hub && input.id_hub !== ctx.hubId) {
      throw new Error('FORBIDDEN: ID Hub non corrispondente');
    }
    const result = await PrenotazioniService.upsertPrenotazione({
      ...input,
      id_hub: ctx.hubId,
    });
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/prenotazioni`);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/comande`);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/carrelli`);
    return { success: true, data: result };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Errore durante il salvataggio della prenotazione',
    };
  }
}

export async function cambioStatoPrenotazioneAction(
  id: number,
  hubId: string,
  nuovoStato: string,
  hubSlug: string
) {
  try {
    const ctx = await requireHubAdmin(hubSlug || hubId);
    if (hubId && hubId !== ctx.hubId) {
      throw new Error('FORBIDDEN: ID Hub non corrispondente');
    }
    const result = await PrenotazioniService.cambioStato(id, ctx.hubId, nuovoStato);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/prenotazioni`);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/comande`);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/carrelli`);
    return { success: true, data: result };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Errore durante il cambio stato della prenotazione',
    };
  }
}

export async function reschedulePrenotazioneAction(
  input: ReschedulePrenotazioneInput,
  hubSlug: string
) {
  try {
    const ctx = await requireHubAdmin(hubSlug || input.id_hub);
    if (input.id_hub && input.id_hub !== ctx.hubId) {
      throw new Error('FORBIDDEN: ID Hub non corrispondente');
    }
    const data = await PrenotazioniService.reschedulePrenotazione({
      ...input,
      id_hub: ctx.hubId,
    });
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/prenotazioni`);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/comande`);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/carrelli`);
    return { success: true, data };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Errore durante lo spostamento della prenotazione',
    };
  }
}

export async function deletePrenotazioneAction(
  id: number,
  hubId: string,
  hubSlug: string
) {
  try {
    const ctx = await requireHubAdmin(hubSlug || hubId);
    if (hubId && hubId !== ctx.hubId) {
      throw new Error('FORBIDDEN: ID Hub non corrispondente');
    }
    await PrenotazioniService.deletePrenotazione(id, ctx.hubId);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/prenotazioni`);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/comande`);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/carrelli`);
    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Errore durante l\'eliminazione della prenotazione',
    };
  }
}

export async function getPrenotazioneAction(id: number, hubId: string) {
  try {
    const ctx = await requireHubMember(hubId);
    const data = await PrenotazioniService.getPrenotazioneById(id, ctx.hubId);
    if (!data) return { success: false, error: 'Prenotazione non trovata' };
    return { success: true, data };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Errore durante il recupero della prenotazione',
    };
  }
}

export async function calcolaSlotDisponibiliAction(query: RicercaSlotQueryInput) {
  try {
    const ctx = await requireHubMember(query.id_hub);
    const result = await PrenotazioniService.calcolaSlotDisponibili({
      ...query,
      id_hub: ctx.hubId,
    });
    return { success: true, data: result };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Errore durante il calcolo degli slot disponibili',
    };
  }
}
