import { createClient } from '@/utils/supabase/server';
import {
  AgendaModule,
  getAgendaModuleConfig,
} from '@/lib/agenda/module-config';

export interface AgendaItemRecord {
  id: number;
  id_hub?: string;
  id_prenotazione?: number;
  id_carrello?: number;
  id_comando?: number;
  id_item: number;
  tipo: string;
  prezzo: number;
  quantita: number;
  totale?: number;
  tempo_minuti: number;
  note: string | null;
  pagamento: boolean;
  nuovo: boolean;
  titolo_item?: string | null;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
  is_active?: boolean;
  stato?: string | null;
}

export interface AgendaRecord {
  id: number;
  id_hub: string;
  id_user: string | null;
  id_rubrica: number | null;
  id_professionista: number | null;
  titolo: string | null;
  descrizione?: string | null;
  stato: string;
  agenda: boolean;
  ordini: boolean;
  tempo_minuti: number;
  prezzo: number;
  parziale?: number;
  totale: number;
  tms_inizio: string | null;
  tms_fine: string | null;
  is_active: boolean;
  note: string | null;
  posizione?: string | null;
  created_at: string;
  updated_at?: string;
  deleted_at?: string | null;
  module?: AgendaModule;
  items: AgendaItemRecord[];
  professionisti?: {
    id: number;
    nome: string;
    ruolo: string;
    colore?: string | null;
    img_url?: string | null;
  } | null;
  rubrica?: {
    id: number;
    id_user?: string | null;
    nome: string;
    cognome: string | null;
    telefono: string | null;
    email: string | null;
  } | null;
}

const ALLOWED_STATES = new Set([
  'pending',
  'confermata',
  'completata',
  'cancellata',
]);

function buildLiteSelect(module: AgendaModule): string {
  const cfg = getAgendaModuleConfig(module);
  return `
    id, id_hub, id_professionista, id_rubrica, id_user, titolo, note, stato, agenda, ordini,
    tms_inizio, tms_fine, tempo_minuti, prezzo, totale, is_active, created_at,
    items:${cfg.itemsTable}(id, ${cfg.foreignKey}, id_item, tipo, prezzo, quantita, tempo_minuti, note, pagamento, nuovo),
    professionisti(id, nome, ruolo, colore),
    rubrica(id, id_user, nome, cognome, telefono, email)
  `;
}

export function isMissingTableError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  if (error.code === '42P01' || error.code === 'PGRST205') return true;
  const msg = (error.message || '').toLowerCase();
  return (
    msg.includes('does not exist') ||
    msg.includes('could not find the table') ||
    msg.includes('schema cache')
  );
}

function formatMissingTableMessage(module: AgendaModule): string {
  const cfg = getAgendaModuleConfig(module);
  return `La tabella "${cfg.headerTable}" non è ancora presente nel database. Esegui lo script docs/utils/05_add_carrelli_comandi_tables.sql su Supabase.`;
}

function sanitizeDateIso(value?: string | null): string | null {
  if (!value || Number.isNaN(Date.parse(value))) return null;
  return new Date(value).toISOString();
}

export interface ListAgendaOptions {
  startDate?: string;
  endDate?: string;
  includeUntimed?: boolean;
  stato?: string;
  id_professionista?: number | 'none' | null;
  limit?: number;
  ascending?: boolean;
}

export interface PaginatedAgendaResult {
  items: AgendaRecord[];
  totalCount: number;
  page: number;
  pageSize: number;
  migrationRequired?: boolean;
  errorHint?: string;
}

export class AgendaRepository {
  static async listByHubId(
    module: AgendaModule,
    hubId: string,
    options?: ListAgendaOptions
  ): Promise<{ items: AgendaRecord[]; truncated?: boolean; migrationRequired?: boolean }> {
    const cfg = getAgendaModuleConfig(module);
    const supabase = await createClient();
    const safeLimit = Math.min(Math.max(Math.trunc(Number(options?.limit) || 300), 1), 500);
    const ascending = options?.ascending ?? false;

    let query = supabase
      .from(cfg.headerTable)
      .select(buildLiteSelect(module), { count: 'exact' })
      .eq('id_hub', hubId)
      .is('deleted_at', null)
      .order('tms_inizio', { ascending, nullsFirst: false })
      .order('id', { ascending })
      .limit(safeLimit);

    const safeStart = sanitizeDateIso(options?.startDate);
    const safeEnd = sanitizeDateIso(options?.endDate);

    if (options?.includeUntimed && (safeStart || safeEnd)) {
      if (safeStart && safeEnd) {
        query = query.or(
          `and(tms_inizio.gte.${safeStart},tms_inizio.lte.${safeEnd}),tms_inizio.is.null`
        );
      } else if (safeStart) {
        query = query.or(`tms_inizio.gte.${safeStart},tms_inizio.is.null`);
      } else if (safeEnd) {
        query = query.or(`tms_inizio.lte.${safeEnd},tms_inizio.is.null`);
      }
    } else {
      if (safeStart) query = query.gte('tms_inizio', safeStart);
      if (safeEnd) query = query.lte('tms_inizio', safeEnd);
    }

    if (options?.stato && ALLOWED_STATES.has(options.stato)) {
      query = query.eq('stato', options.stato);
    }

    if (options?.id_professionista === 'none') {
      query = query.is('id_professionista', null);
    } else if (
      typeof options?.id_professionista === 'number' &&
      Number.isFinite(options.id_professionista) &&
      options.id_professionista > 0
    ) {
      query = query.eq('id_professionista', Math.trunc(options.id_professionista));
    }

    const { data, count, error } = await query;
    if (error) {
      if (module !== 'prenotazioni' && isMissingTableError(error)) {
        return { items: [], truncated: false, migrationRequired: true };
      }
      throw new Error(error.message);
    }

    const items = ((data as unknown as AgendaRecord[]) || []).map((row) => ({
      ...row,
      module,
    }));
    const truncated =
      typeof count === 'number' ? items.length < count : items.length >= safeLimit;
    return { items, truncated };
  }

  /**
   * Paginazione reale lato server (LIMIT/OFFSET + count exact) con filtri su range date, stato e staff.
   */
  static async listPaginated(
    module: AgendaModule,
    hubId: string,
    options: ListAgendaOptions & { page?: number; pageSize?: number }
  ): Promise<PaginatedAgendaResult> {
    const cfg = getAgendaModuleConfig(module);
    const supabase = await createClient();

    const safePageSize = [10, 20, 40].includes(Number(options.pageSize))
      ? Number(options.pageSize)
      : 20;
    const safePage = Math.min(Math.max(Math.trunc(Number(options.page) || 1), 1), 10_000);
    const from = (safePage - 1) * safePageSize;
    const to = from + safePageSize - 1;

    let query = supabase
      .from(cfg.headerTable)
      .select(buildLiteSelect(module), { count: 'exact' })
      .eq('id_hub', hubId)
      .is('deleted_at', null)
      .order('tms_inizio', { ascending: false, nullsFirst: false })
      .order('id', { ascending: false })
      .range(from, to);

    const safeStart = sanitizeDateIso(options.startDate);
    const safeEnd = sanitizeDateIso(options.endDate);

    if (options.includeUntimed && (safeStart || safeEnd)) {
      if (safeStart && safeEnd) {
        query = query.or(
          `and(tms_inizio.gte.${safeStart},tms_inizio.lte.${safeEnd}),tms_inizio.is.null`
        );
      } else if (safeStart) {
        query = query.or(`tms_inizio.gte.${safeStart},tms_inizio.is.null`);
      } else if (safeEnd) {
        query = query.or(`tms_inizio.lte.${safeEnd},tms_inizio.is.null`);
      }
    } else {
      if (safeStart) query = query.gte('tms_inizio', safeStart);
      if (safeEnd) query = query.lte('tms_inizio', safeEnd);
    }

    if (options.stato && ALLOWED_STATES.has(options.stato)) {
      query = query.eq('stato', options.stato);
    }

    if (options.id_professionista === 'none') {
      query = query.is('id_professionista', null);
    } else if (
      typeof options.id_professionista === 'number' &&
      Number.isFinite(options.id_professionista) &&
      options.id_professionista > 0
    ) {
      query = query.eq('id_professionista', Math.trunc(options.id_professionista));
    }

    const { data, count, error } = await query;
    if (error) {
      if (module !== 'prenotazioni' && isMissingTableError(error)) {
        return {
          items: [],
          totalCount: 0,
          page: 1,
          pageSize: safePageSize,
          migrationRequired: true,
          errorHint: formatMissingTableMessage(module),
        };
      }
      throw new Error(error.message);
    }

    return {
      items: ((data as unknown as AgendaRecord[]) || []).map((row) => ({
        ...row,
        module,
      })),
      totalCount: count ?? 0,
      page: safePage,
      pageSize: safePageSize,
    };
  }

  static async getSyncSignature(module: AgendaModule, hubId: string): Promise<string> {
    const cfg = getAgendaModuleConfig(module);
    const supabase = await createClient();

    const [headerRes, itemsRes] = await Promise.all([
      supabase
        .from(cfg.headerTable)
        .select('id, updated_at', { count: 'exact' })
        .eq('id_hub', hubId)
        .is('deleted_at', null)
        .order('updated_at', { ascending: false })
        .order('id', { ascending: false })
        .limit(1),
      supabase
        .from(cfg.itemsTable)
        .select('id, updated_at', { count: 'exact' })
        .eq('id_hub', hubId)
        .is('deleted_at', null)
        .order('updated_at', { ascending: false })
        .order('id', { ascending: false })
        .limit(1),
    ]);

    if (headerRes.error) {
      if (module !== 'prenotazioni' && isMissingTableError(headerRes.error)) {
        return 'migration-pending';
      }
      throw new Error(headerRes.error.message);
    }
    if (itemsRes.error) {
      if (module !== 'prenotazioni' && isMissingTableError(itemsRes.error)) {
        return 'migration-pending';
      }
      throw new Error(itemsRes.error.message);
    }

    const latestHeader = headerRes.data?.[0];
    const latestItem = itemsRes.data?.[0];

    return [
      module,
      headerRes.count ?? 0,
      latestHeader?.id ?? 0,
      latestHeader?.updated_at ?? '',
      itemsRes.count ?? 0,
      latestItem?.id ?? 0,
      latestItem?.updated_at ?? '',
    ].join('|');
  }

  static async listByCliente(
    module: AgendaModule,
    hubId: string,
    rubricaId?: number | null,
    userId?: string | null,
    limit = 60
  ): Promise<AgendaRecord[]> {
    const validRubricaId =
      typeof rubricaId === 'number' && Number.isFinite(rubricaId) && rubricaId > 0
        ? Math.trunc(rubricaId)
        : null;
    const validUserId =
      typeof userId === 'string' &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId.trim())
        ? userId.trim()
        : null;

    if (!validRubricaId && !validUserId) return [];

    const cfg = getAgendaModuleConfig(module);
    const supabase = await createClient();
    const safeLimit = Math.min(Math.max(Math.trunc(limit), 1), 100);

    let query = supabase
      .from(cfg.headerTable)
      .select(buildLiteSelect(module))
      .eq('id_hub', hubId)
      .is('deleted_at', null)
      .order('tms_inizio', { ascending: false, nullsFirst: false })
      .limit(safeLimit);

    if (validRubricaId && validUserId) {
      query = query.or(`id_rubrica.eq.${validRubricaId},id_user.eq.${validUserId}`);
    } else if (validRubricaId) {
      query = query.eq('id_rubrica', validRubricaId);
    } else if (validUserId) {
      query = query.eq('id_user', validUserId);
    }

    const { data, error } = await query;
    if (error) {
      if (module !== 'prenotazioni' && isMissingTableError(error)) {
        return [];
      }
      throw new Error(error.message);
    }
    return ((data as unknown as AgendaRecord[]) || []).map((row) => ({
      ...row,
      module,
    }));
  }

  static async getById(
    module: AgendaModule,
    id: number,
    hubId: string
  ): Promise<AgendaRecord | null> {
    const cfg = getAgendaModuleConfig(module);
    const supabase = await createClient();

    const { data, error } = await supabase
      .from(cfg.headerTable)
      .select(buildLiteSelect(module))
      .eq('id', Number(id))
      .eq('id_hub', hubId)
      .is('deleted_at', null)
      .maybeSingle();

    if (error || !data) return null;
    return { ...(data as unknown as AgendaRecord), module };
  }

  static async getTimingById(module: AgendaModule, id: number, hubId: string) {
    const cfg = getAgendaModuleConfig(module);
    const supabase = await createClient();

    const { data, error } = await supabase
      .from(cfg.headerTable)
      .select('id, tms_inizio, tms_fine, tempo_minuti')
      .eq('id', Number(id))
      .eq('id_hub', hubId)
      .is('deleted_at', null)
      .maybeSingle();

    if (error || !data) return null;
    return data as {
      id: number;
      tms_inizio: string | null;
      tms_fine: string | null;
      tempo_minuti: number;
    };
  }

  static async create(
    module: AgendaModule,
    header: Record<string, unknown>,
    items: Array<Record<string, unknown>>
  ): Promise<AgendaRecord> {
    const cfg = getAgendaModuleConfig(module);
    const supabase = await createClient();
    const hubId = String(header.id_hub);

    const { data: createdHeader, error: headerError } = await supabase
      .from(cfg.headerTable)
      .insert([header as never])
      .select('id')
      .maybeSingle();

    if (headerError || !createdHeader) {
      if (module !== 'prenotazioni' && isMissingTableError(headerError)) {
        throw new Error(formatMissingTableMessage(module));
      }
      throw new Error(
        `Errore creazione ${cfg.labels.singular.toLowerCase()}: ${
          headerError?.message || 'Permessi insufficienti o risposta vuota'
        }`
      );
    }

    const headerId = Number((createdHeader as { id: number }).id);
    if (items.length > 0) {
      const itemsToInsert = items.map((item) => ({
        ...item,
        [cfg.foreignKey]: headerId,
        id_hub: hubId,
      }));

      const { error: itemsError } = await supabase
        .from(cfg.itemsTable)
        .insert(itemsToInsert as never[]);

      if (itemsError) {
        await supabase
          .from(cfg.headerTable)
          .delete()
          .eq('id', headerId)
          .eq('id_hub', hubId);
        throw new Error(
          `Errore creazione righe ${cfg.labels.singular.toLowerCase()}: ${itemsError.message}`
        );
      }
    }

    const fullRecord = await this.getById(module, headerId, hubId);
    if (!fullRecord) {
      throw new Error(`Impossibile recuperare il record creato (#${headerId})`);
    }
    return fullRecord;
  }

  static async update(
    module: AgendaModule,
    id: number,
    hubId: string,
    header: Record<string, unknown>,
    items?: Array<Record<string, unknown>>
  ): Promise<AgendaRecord> {
    const cfg = getAgendaModuleConfig(module);
    const numId = Number(id);
    const supabase = await createClient();

    const updateFields: Record<string, unknown> = { ...header };
    delete updateFields.id;
    delete updateFields.id_hub;
    delete updateFields.created_at;
    updateFields.updated_at = new Date().toISOString();

    const { data: updatedRows, error: updateError } = await supabase
      .from(cfg.headerTable)
      .update(updateFields as never)
      .eq('id', numId)
      .eq('id_hub', hubId)
      .select('id');

    if (updateError) {
      if (module !== 'prenotazioni' && isMissingTableError(updateError)) {
        throw new Error(formatMissingTableMessage(module));
      }
      throw new Error(
        `Errore aggiornamento ${cfg.labels.singular.toLowerCase()}: ${updateError.message}`
      );
    }

    if (!updatedRows || updatedRows.length === 0) {
      const existing = await this.getById(module, numId, hubId);
      if (!existing) {
        throw new Error(`${cfg.labels.singular} #${numId} non trovato per questo Hub.`);
      }
      throw new Error(
        `Impossibile aggiornare ${cfg.labels.singular.toLowerCase()} #${numId}: verifica i permessi.`
      );
    }

    if (items !== undefined) {
      await (supabase.from(cfg.itemsTable) as ReturnType<typeof supabase.from>)
        .delete()
        .eq(cfg.foreignKey as never, numId)
        .eq('id_hub', hubId);

      if (items.length > 0) {
        const itemsToInsert = items.map((item) => ({
          ...item,
          [cfg.foreignKey]: numId,
          id_hub: hubId,
        }));

        const { error: insertItemsError } = await supabase
          .from(cfg.itemsTable)
          .insert(itemsToInsert as never[]);

        if (insertItemsError) {
          throw new Error(
            `Errore aggiornamento righe ${cfg.labels.singular.toLowerCase()}: ${insertItemsError.message}`
          );
        }
      }
    }

    const fullRecord = await this.getById(module, numId, hubId);
    if (!fullRecord) {
      throw new Error(`Impossibile recuperare ${cfg.labels.singular.toLowerCase()} aggiornato`);
    }
    return fullRecord;
  }

  static async updateStato(
    module: AgendaModule,
    id: number,
    hubId: string,
    stato: string
  ) {
    const cfg = getAgendaModuleConfig(module);
    const supabase = await createClient();
    const { data, error } = await supabase
      .from(cfg.headerTable)
      .update({ stato, updated_at: new Date().toISOString() } as never)
      .eq('id', Number(id))
      .eq('id_hub', hubId)
      .select('id, stato');

    if (error) {
      if (module !== 'prenotazioni' && isMissingTableError(error)) {
        throw new Error(formatMissingTableMessage(module));
      }
      throw new Error(error.message);
    }
    return data && data.length > 0 ? data[0] : null;
  }

  static async reschedule(
    module: AgendaModule,
    id: number,
    hubId: string,
    tmsInizio: string,
    tmsFine: string,
    idProfessionista?: number | null
  ) {
    const cfg = getAgendaModuleConfig(module);
    const supabase = await createClient();
    const updatePayload: Record<string, unknown> = {
      tms_inizio: tmsInizio,
      tms_fine: tmsFine,
      updated_at: new Date().toISOString(),
    };
    if (idProfessionista !== undefined) {
      updatePayload.id_professionista = idProfessionista;
    }

    const { data, error } = await supabase
      .from(cfg.headerTable)
      .update(updatePayload as never)
      .eq('id', Number(id))
      .eq('id_hub', hubId)
      .is('deleted_at', null)
      .select('id, tms_inizio, tms_fine, id_professionista');

    if (error) {
      if (module !== 'prenotazioni' && isMissingTableError(error)) {
        throw new Error(formatMissingTableMessage(module));
      }
      throw new Error(error.message);
    }
    return data && data.length > 0 ? data[0] : null;
  }

  static async softDelete(
    module: AgendaModule,
    id: number,
    hubId: string
  ): Promise<boolean> {
    const cfg = getAgendaModuleConfig(module);
    const supabase = await createClient();
    const now = new Date().toISOString();

    const { error: headerError } = await supabase
      .from(cfg.headerTable)
      .update({ deleted_at: now, is_active: false } as never)
      .eq('id', Number(id))
      .eq('id_hub', hubId);

    if (headerError) {
      if (module !== 'prenotazioni' && isMissingTableError(headerError)) {
        throw new Error(formatMissingTableMessage(module));
      }
      throw new Error(headerError.message);
    }

    await (supabase.from(cfg.itemsTable) as ReturnType<typeof supabase.from>)
      .update({ deleted_at: now, is_active: false } as never)
      .eq(cfg.foreignKey as never, Number(id))
      .eq('id_hub', hubId);

    return true;
  }
}
