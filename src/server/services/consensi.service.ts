import type { SupabaseClient, User } from '@supabase/supabase-js';
import { Database } from '@/types/database.types';
import { TablesInsert } from '@/types';
import { sanitizeStoredIp } from '../auth/request-ip';
import { ConsensiRepoOptions, ConsensiRepository } from '../repositories/consensi.repository';

export const DEFAULT_POLICY_VERSION = 'v1.0';

export type InitialConsentsParams = {
  userId: string;
  ipAddress: string;
  tosAccettato?: boolean;
  marketingAccettato?: boolean;
  versionePolicy?: string;
  createdAt?: string;
  useAdmin?: boolean;
  client?: SupabaseClient<Database>;
};

export class ConsensiService {
  /**
   * Salva i consensi iniziali raccolti al momento della registrazione dell'utente
   * in modo idempotente ('TOS' se accettato, 'MARKETING' se flaggato).
   */
  static async saveInitialConsents({
    userId,
    ipAddress,
    tosAccettato = true,
    marketingAccettato = false,
    versionePolicy = DEFAULT_POLICY_VERSION,
    createdAt,
    useAdmin = false,
    client,
  }: InitialConsentsParams) {
    const repoOptions: ConsensiRepoOptions = { useAdmin, client };
    const safeIp = sanitizeStoredIp(ipAddress);
    const safeVersion = versionePolicy.trim().slice(0, 20) || DEFAULT_POLICY_VERSION;
    const candidateRows: TablesInsert<'consensi_autorizzazioni'>[] = [];

    if (tosAccettato) {
      candidateRows.push({
        id_user: userId,
        tipo_consenso: 'TOS',
        versione_policy: safeVersion,
        stato: 'ACCETTATO',
        ip_address: safeIp,
        ...(createdAt ? { created_at: createdAt } : {}),
      });
    }

    if (marketingAccettato) {
      candidateRows.push({
        id_user: userId,
        tipo_consenso: 'MARKETING',
        versione_policy: safeVersion,
        stato: 'ACCETTATO',
        ip_address: safeIp,
        ...(createdAt ? { created_at: createdAt } : {}),
      });
    }

    if (candidateRows.length === 0) return [];

    // Evita duplicati in caso di retry, trigger DB o backfill al primo accesso
    let existingTypes = new Set<string>();
    try {
      existingTypes = await ConsensiRepository.findExistingInitialTypes(
        userId,
        candidateRows.map((row) => row.tipo_consenso),
        repoOptions
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[ConsensiService] Verifica duplicati non riuscita, procedo con insert:', msg);
    }

    const toInsert = candidateRows.filter((row) => !existingTypes.has(row.tipo_consenso));
    if (toInsert.length === 0) return [];

    return await ConsensiRepository.createMany(toInsert, repoOptions);
  }

  /**
   * Safety-net idempotente eseguito dopo conferma email o login:
   * se i consensi iniziali non sono ancora presenti su DB, li recupera dai metadati
   * salvati in fase di signUp (incluso l'IP validato al momento dell'accettazione).
   */
  static async ensureInitialConsentsFromUser(
    user: User,
    fallbackIp: string,
    client?: SupabaseClient<Database>
  ) {
    const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
    const tosMeta = meta.tos_accettato;
    const tosAccepted = tosMeta === true || tosMeta === 'true';

    // Non inventa consensi per account storici privi di traccia esplicita, ma se
    // presenti nei metadati registra sia TOS sia MARKETING in modo idempotente.
    if (!tosAccepted && meta.marketing_accettato !== true && meta.marketing_accettato !== 'true') {
      return [];
    }

    const marketingAccepted =
      meta.marketing_accettato === true || meta.marketing_accettato === 'true';
    const rawVersion = typeof meta.tos_versione === 'string' ? meta.tos_versione : DEFAULT_POLICY_VERSION;
    const ipAddress = sanitizeStoredIp(meta.consent_ip, fallbackIp);
    const createdAt =
      typeof meta.consent_at === 'string' && !Number.isNaN(Date.parse(meta.consent_at))
        ? meta.consent_at
        : undefined;

    return await this.saveInitialConsents({
      userId: user.id,
      ipAddress,
      tosAccettato: tosAccepted,
      marketingAccettato: marketingAccepted,
      versionePolicy: rawVersion,
      createdAt,
      useAdmin: !client,
      client,
    });
  }
}
