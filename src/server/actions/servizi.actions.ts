'use server';

import { revalidatePath } from 'next/cache';
import { requireHubAdmin } from '@/server/auth/guards';
import { ServiziService } from '@/server/services/servizi.service';
import { ServizioInput } from '@/lib/validations/servizi';

export async function createServizioAction(data: ServizioInput, hubSlug: string) {
  try {
    const ctx = await requireHubAdmin(hubSlug);
    const result = await ServiziService.createServizio({ ...data, id_hub: ctx.hubId });
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/servizi`);
    return { success: true, data: result };
  } catch (err: any) {
    return { success: false, error: err.message || 'Errore durante la creazione del servizio' };
  }
}

export async function updateServizioAction(
  id: number,
  data: Partial<ServizioInput>,
  hubSlug: string
) {
  try {
    const ctx = await requireHubAdmin(hubSlug);
    const result = await ServiziService.updateServizio(id, data, ctx.hubId);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/servizi`);
    return { success: true, data: result };
  } catch (err: any) {
    return { success: false, error: err.message || 'Errore durante l\'aggiornamento del servizio' };
  }
}

export async function updateImmagineServizioAction(id: number, url: string, hubSlug: string) {
  try {
    const ctx = await requireHubAdmin(hubSlug);
    const result = await ServiziService.updateImmagineServizio(id, url, ctx.hubId);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/servizi`);
    return { success: true, data: result };
  } catch (err: any) {
    return { success: false, error: err.message || 'Errore durante l\'aggiornamento dell\'immagine' };
  }
}

export async function deleteServizioAction(id: number, hubSlug: string) {
  try {
    const ctx = await requireHubAdmin(hubSlug);
    await ServiziService.deleteServizio(id, ctx.hubId);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/servizi`);
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Errore durante l\'eliminazione del servizio' };
  }
}