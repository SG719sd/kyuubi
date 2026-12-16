'use server';

import { revalidatePath } from 'next/cache';
import { RubricaService } from '@/server/services/rubrica.service';
import { RubricaInput } from '@/lib/validations/rubrica';
import { requireHubAdmin, requireHubMember } from '@/server/auth/guards';

export async function listRubricaPaginatedAction(
  hubId: string,
  options?: {
    search?: string;
    page?: number;
    pageSize?: number;
  }
) {
  try {
    const ctx = await requireHubMember(hubId);
    const data = await RubricaService.listContattiPaginated(ctx.hubId, options);
    return { success: true, data };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Errore durante il caricamento della rubrica',
    };
  }
}

export async function searchRubricaAction(
  hubId: string,
  search?: string,
  limit = 20
) {
  try {
    const ctx = await requireHubMember(hubId);
    const data = await RubricaService.searchContattiCompact(ctx.hubId, search, limit);
    return { success: true, data };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Errore durante la ricerca clienti in rubrica',
    };
  }
}

export async function createRubricaAction(data: RubricaInput, hubSlug: string) {
  try {
    const ctx = await requireHubMember(hubSlug);
    const result = await RubricaService.createContatto({ ...data, id_hub: ctx.hubId });
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/rubrica`);
    return { success: true, data: result };
  } catch (err: any) {
    return { success: false, error: err.message || 'Errore durante la creazione del contatto' };
  }
}

export async function updateRubricaAction(
  id: number,
  data: Partial<RubricaInput>,
  hubSlug: string
) {
  try {
    const ctx = await requireHubMember(hubSlug);
    const result = await RubricaService.updateContatto(id, data, ctx.hubId);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/rubrica`);
    return { success: true, data: result };
  } catch (err: any) {
    return { success: false, error: err.message || 'Errore durante l\'aggiornamento del contatto' };
  }
}

export async function deleteRubricaAction(id: number, hubSlug: string) {
  try {
    const ctx = await requireHubAdmin(hubSlug);
    await RubricaService.deleteContatto(id, ctx.hubId);
    revalidatePath(`/dashboard/hubs/${ctx.hubSlug}/rubrica`);
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Errore durante l\'eliminazione del contatto' };
  }
}