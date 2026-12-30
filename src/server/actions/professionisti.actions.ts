'use server';

import { revalidatePath } from 'next/cache';
import { requireHubAdmin } from '@/server/auth/guards';
import { ProfessionistiService } from '@/server/services/professionisti.service';
import { ProfessionistaInput } from '@/lib/validations/professionisti';

function revalidateProfessionistaPaths(hubSlug: string) {
  revalidatePath(`/dashboard/hubs/${hubSlug}/professionisti`);
  revalidatePath(`/dashboard/hubs/${hubSlug}/prenotazioni`);
  revalidatePath(`/dashboard/hubs/${hubSlug}/carrelli`);
  revalidatePath(`/dashboard/hubs/${hubSlug}/comande`);
}

export async function createProfessionistaAction(data: ProfessionistaInput, hubSlug: string) {
  try {
    const ctx = await requireHubAdmin(hubSlug);
    const result = await ProfessionistiService.createProfessionista({ ...data, id_hub: ctx.hubId });
    revalidateProfessionistaPaths(ctx.hubSlug);
    return { success: true, data: result };
  } catch (err: any) {
    return { success: false, error: err.message || 'Errore durante la creazione' };
  }
}

export async function updateProfessionistaAction(
  id: number,
  data: Partial<ProfessionistaInput>,
  hubSlug: string
) {
  try {
    const ctx = await requireHubAdmin(hubSlug);
    const result = await ProfessionistiService.updateProfessionista(id, data, ctx.hubId);
    revalidateProfessionistaPaths(ctx.hubSlug);
    return { success: true, data: result };
  } catch (err: any) {
    return { success: false, error: err.message || 'Errore durante l\'aggiornamento' };
  }
}

export async function updateImmagineProfessionistaAction(id: number, url: string, hubSlug: string) {
  try {
    const ctx = await requireHubAdmin(hubSlug);
    const result = await ProfessionistiService.updateImmagineProfessionista(id, url, ctx.hubId);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/professionisti`);
    return { success: true, data: result };
  } catch (err: any) {
    return { success: false, error: err.message || 'Errore durante l\'aggiornamento dell\'immagine' };
  }
}

export async function deleteProfessionistaAction(id: number, hubSlug: string) {
  try {
    const ctx = await requireHubAdmin(hubSlug);
    await ProfessionistiService.deleteProfessionista(id, ctx.hubId);
    revalidateProfessionistaPaths(ctx.hubSlug);
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Errore durante l\'eliminazione' };
  }
}