'use server';

import { ZodError } from 'zod';
import { createClient } from '@/utils/supabase/server';
import { CreateHubOrchestrator } from '../orchestrators/create-hub.orchestrator';
import { extractClientIp } from '../auth/request-ip';
import { ActionResponse, CreateHubWizardDTO } from '@/types';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';

export async function createHubWizardAction(
  dto: CreateHubWizardDTO
): Promise<ActionResponse<{ slug: string }>> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: 'Sessione scaduta o utente non autenticato.' };
    }

    const headersList = await headers();
    const userIp = extractClientIp(headersList);

    const newHub = await CreateHubOrchestrator.execute({
      ...dto,
      userId: user.id,
      userIp,
    });

    revalidatePath('/dashboard');
    return {
      success: true,
      message: 'Hub creato con successo!',
      data: { slug: newHub.slug },
    };
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      const firstIssue = error.issues[0];
      const msg = firstIssue
        ? `${firstIssue.path.length ? `${firstIssue.path.join('.')}: ` : ''}${firstIssue.message}`
        : 'Dati non validi. Verifica i campi compilati.';
      return { success: false, error: msg };
    }

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Errore durante la creazione dell'Hub.",
    };
  }
}

export async function getUserHubsAction(): Promise<ActionResponse<any[]>> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: 'Utente non autenticato.' };
    }

    const { HubService } = await import('../services/hub.service');
    const hubs = await HubService.getUserHubs(user.id);
    return { success: true, data: hubs };
  } catch (error: unknown) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Errore durante il caricamento degli Hub.',
      data: [],
    };
  }
}
