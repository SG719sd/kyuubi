'server-only';
'use server';

import { z } from 'zod';
import { createClient } from '@/utils/supabase/server';
import { UserService } from '../services/user.service';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

const updateProfileSchema = z.object({
  nome: z.string().trim().min(1, 'Il nome è obbligatorio').max(100, 'Il nome non può superare 100 caratteri'),
  cognome: z.string().trim().min(1, 'Il cognome è obbligatorio').max(100, 'Il cognome non può superare 100 caratteri'),
  telefono: z
    .string()
    .trim()
    .max(30, 'Il numero di telefono non può superare 30 caratteri')
    .nullable()
    .transform((val) => (val && val.length > 0 ? val : null)),
});

/**
 * Action per aggiornare Nome, Cognome e Telefono
 */
export async function updateProfileAction(formData: FormData) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { error: 'Sessione non valida o utente non autenticato.' };
    }

    const rawTelefono = formData.get('telefono');
    const parsed = updateProfileSchema.safeParse({
      nome: String(formData.get('nome') || ''),
      cognome: String(formData.get('cognome') || ''),
      telefono: typeof rawTelefono === 'string' ? rawTelefono : null,
    });

    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message || 'Dati profilo non validi.' };
    }

    await UserService.updateUserProfile(user.id, {
      nome: parsed.data.nome,
      cognome: parsed.data.cognome,
      telefono: parsed.data.telefono,
    });

    revalidatePath('/dashboard/profilo');
    return { success: 'Profilo aggiornato con successo!' };
  } catch (error: any) {
    return { error: error.message || 'Errore durante l\'aggiornamento del profilo.' };
  }
}

/**
 * Action per Soft Delete dell'account e Logout
 */
export async function deleteAccountAction() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { error: 'Utente non autenticato.' };
    }

    // 1. Esegui la soft delete sulla tabella 'users'
    await UserService.deleteUserProfile(user.id);

    // 2. Chiudi la sessione Supabase Auth
    await supabase.auth.signOut();

  } catch (error: any) {
    return { error: error.message || 'Impossibile disattivare l\'account.' };
  }

  // 3. Reindirizza alla pagina di login
  redirect('/login');
}