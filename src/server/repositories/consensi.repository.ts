import type { SupabaseClient } from '@supabase/supabase-js';
import { createAdminClient, createClient } from '@/utils/supabase/server';
import { Database } from '@/types/database.types';
import { TablesInsert } from '@/types';

export type ConsensiRepoOptions = {
  useAdmin?: boolean;
  client?: SupabaseClient<Database>;
};

async function resolveClient(options?: ConsensiRepoOptions): Promise<SupabaseClient<Database>> {
  if (options?.client) return options.client;
  if (options?.useAdmin) {
    const admin = createAdminClient();
    if (admin) return admin;
  }
  return await createClient();
}

export class ConsensiRepository {
  /**
   * Restituisce i tipi di consenso globale (id_hub IS NULL) già registrati per l'utente
   */
  static async findExistingInitialTypes(
    userId: string,
    types: string[],
    options?: ConsensiRepoOptions
  ): Promise<Set<string>> {
    if (types.length === 0) return new Set();

    const supabase = await resolveClient(options);
    const { data, error } = await supabase
      .from('consensi_autorizzazioni')
      .select('tipo_consenso')
      .eq('id_user', userId)
      .is('id_hub', null)
      .in('tipo_consenso', types);

    if (error) {
      throw new Error(`Errore durante la verifica dei consensi: ${error.message}`);
    }

    return new Set((data ?? []).map((row) => row.tipo_consenso));
  }

  /**
   * Inserisce uno o più consensi nella tabella consensi_autorizzazioni
   */
  static async createMany(
    consensi: TablesInsert<'consensi_autorizzazioni'>[],
    options?: ConsensiRepoOptions
  ) {
    if (consensi.length === 0) return [];

    const supabase = await resolveClient(options);

    const { data, error } = await supabase
      .from('consensi_autorizzazioni')
      .insert(consensi as any)
      .select();

    if (error) {
      throw new Error(`Errore durante il salvataggio dei consensi: ${error.message}`);
    }

    return data;
  }
}