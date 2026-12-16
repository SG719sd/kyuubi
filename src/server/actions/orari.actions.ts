'use server';

import { revalidatePath } from 'next/cache';
import { OrariService } from '@/server/services/orari.service';
import { OrarioLavoroInput } from '@/lib/validations/orari';
import { requireHubAdmin } from '@/server/auth/guards';

export async function createOrarioAction(data: OrarioLavoroInput, hubSlug: string) {
  try {
    const ctx = await requireHubAdmin(hubSlug);

    const result = await OrariService.createOrario({ ...data, id_hub: ctx.hubId });
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/gestione/orari`);
    return { success: true, data: result };
  } catch (err: any) {
    return { success: false, error: err.message || 'Errore durante la creazione dell\'orario' };
  }
}

export async function updateOrarioAction(
  id: number,
  data: Partial<OrarioLavoroInput>,
  hubSlug: string
) {
  try {
    const ctx = await requireHubAdmin(hubSlug);

    const result = await OrariService.updateOrario(id, data, ctx.hubId);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/gestione/orari`);
    return { success: true, data: result };
  } catch (err: any) {
    return { success: false, error: err.message || 'Errore durante l\'aggiornamento dell\'orario' };
  }
}

export async function deleteOrarioAction(id: number, hubSlug: string) {
  try {
    const ctx = await requireHubAdmin(hubSlug);

    await OrariService.deleteOrario(id, ctx.hubId);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/gestione/orari`);
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Errore durante l\'eliminazione dell\'orario' };
  }
}