import { createClient } from '@/utils/supabase/server';
import { Database } from '@/types/database.types';

type PrenotazioneRow = Database['public']['Tables']['prenotazioni']['Row'];
type PrenotazioneInsert = Database['public']['Tables']['prenotazioni']['Insert'];
type PrenotazioneUpdate = Database['public']['Tables']['prenotazioni']['Update'];
type PrenotazioneItemInsert = Database['public']['Tables']['prenotazioni_items']['Insert'];
type PrenotazioneItemRow = Database['public']['Tables']['prenotazioni_items']['Row'];

export type PrenotazioneItemWithTitle = PrenotazioneItemRow & {
  titolo_item?: string | null;
};

export interface PrenotazioneWithDetails extends PrenotazioneRow {
  items: PrenotazioneItemWithTitle[];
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

const PRENOTAZIONI_LITE_SELECT = `
  id, id_hub, id_professionista, id_rubrica, id_user, titolo, note, stato, agenda, ordini,
  tms_inizio, tms_fine, tempo_minuti, prezzo, totale, is_active, created_at,
  items:prenotazioni_items(id, id_prenotazione, id_item, tipo, prezzo, quantita, tempo_minuti, note, pagamento, nuovo),
  professionisti(id, nome, ruolo, colore),
  rubrica(id, id_user, nome, cognome, telefono, email)
`;

export class PrenotazioniRepository {
  /**
   * Recupera la lista delle prenotazioni con filtri e join relazionali
   */
  static async listByHubId(
    hubId: string,
    options?: {
      startDate?: string;
      endDate?: string;
      includeUntimed?: boolean;
      stato?: string;
      id_professionista?: number;
      ordini?: boolean;
      limit?: number;
    }
  ): Promise<PrenotazioneWithDetails[]> {
    const supabase = await createClient();

    const safeLimit = Math.min(Math.max(Math.trunc(Number(options?.limit) || 300), 1), 500);
    const allowedStates = new Set(['pending', 'confermata', 'completata', 'cancellata']);

    let query = supabase
      .from('prenotazioni')
      .select(PRENOTAZIONI_LITE_SELECT)
      .eq('id_hub', hubId)
      .is('deleted_at', null)
      .order('tms_inizio', { ascending: false })
      .limit(safeLimit);

    const safeStart =
      options?.startDate && !Number.isNaN(Date.parse(options.startDate))
        ? new Date(options.startDate).toISOString()
        : null;
    const safeEnd =
      options?.endDate && !Number.isNaN(Date.parse(options.endDate))
        ? new Date(options.endDate).toISOString()
        : null;

    if (options?.includeUntimed && (safeStart || safeEnd)) {
      if (safeStart && safeEnd) {
        query = query.or(`and(tms_inizio.gte.${safeStart},tms_inizio.lte.${safeEnd}),tms_inizio.is.null`);
      } else if (safeStart) {
        query = query.or(`tms_inizio.gte.${safeStart},tms_inizio.is.null`);
      } else if (safeEnd) {
        query = query.or(`tms_inizio.lte.${safeEnd},tms_inizio.is.null`);
      }
    } else {
      if (safeStart) {
        query = query.gte('tms_inizio', safeStart);
      }
      if (safeEnd) {
        query = query.lte('tms_inizio', safeEnd);
      }
    }
    if (options?.stato && allowedStates.has(options.stato)) {
      query = query.eq('stato', options.stato);
    }
    if (
      typeof options?.id_professionista === 'number' &&
      Number.isFinite(options.id_professionista) &&
      options.id_professionista > 0
    ) {
      query = query.eq('id_professionista', Math.trunc(options.id_professionista));
    }
    if (options?.ordini !== undefined) {
      query = query.eq('ordini', options.ordini);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data as unknown as PrenotazioneWithDetails[]) || [];
  }

  /**
   * Restituisce una firma leggera (conteggio + ultimo updated_at/id) per rilevare variazioni sul DB
   */
  static async getSyncSignature(hubId: string): Promise<string> {
    const supabase = await createClient();

    const [headerRes, itemsRes] = await Promise.all([
      supabase
        .from('prenotazioni')
        .select('id, updated_at', { count: 'exact' })
        .eq('id_hub', hubId)
        .is('deleted_at', null)
        .order('updated_at', { ascending: false })
        .order('id', { ascending: false })
        .limit(1),
      supabase
        .from('prenotazioni_items')
        .select('id, updated_at', { count: 'exact' })
        .eq('id_hub', hubId)
        .is('deleted_at', null)
        .order('updated_at', { ascending: false })
        .order('id', { ascending: false })
        .limit(1),
    ]);

    if (headerRes.error) throw new Error(headerRes.error.message);
    if (itemsRes.error) throw new Error(itemsRes.error.message);

    const latestHeader = headerRes.data?.[0];
    const latestItem = itemsRes.data?.[0];

    return [
      headerRes.count ?? 0,
      latestHeader?.id ?? 0,
      latestHeader?.updated_at ?? '',
      itemsRes.count ?? 0,
      latestItem?.id ?? 0,
      latestItem?.updated_at ?? '',
    ].join('|');
  }

  /**
   * Recupera lo storico delle prenotazioni/ordini di un cliente specifico (per id_rubrica e/o id_user)
   */
  static async listByCliente(
    hubId: string,
    rubricaId?: number | null,
    userId?: string | null,
    limit = 100
  ): Promise<PrenotazioneWithDetails[]> {
    const validRubricaId =
      typeof rubricaId === 'number' && Number.isFinite(rubricaId) && rubricaId > 0
        ? Math.trunc(rubricaId)
        : null;
    const validUserId =
      typeof userId === 'string' &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId.trim())
        ? userId.trim()
        : null;

    if (!validRubricaId && !validUserId) {
      return [];
    }

    const supabase = await createClient();

    let query = supabase
      .from('prenotazioni')
      .select(PRENOTAZIONI_LITE_SELECT)
      .eq('id_hub', hubId)
      .is('deleted_at', null)
      .order('tms_inizio', { ascending: false })
      .limit(limit);

    if (validRubricaId && validUserId) {
      query = query.or(`id_rubrica.eq.${validRubricaId},id_user.eq.${validUserId}`);
    } else if (validRubricaId) {
      query = query.eq('id_rubrica', validRubricaId);
    } else if (validUserId) {
      query = query.eq('id_user', validUserId);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data as unknown as PrenotazioneWithDetails[]) || [];
  }

  /**
   * Recupera una singola prenotazione per ID
   */
  static async getById(id: number, hubId: string): Promise<PrenotazioneWithDetails | null> {
    const numId = Number(id);
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('prenotazioni')
      .select(PRENOTAZIONI_LITE_SELECT)
      .eq('id', numId)
      .eq('id_hub', hubId)
      .is('deleted_at', null)
      .maybeSingle();

    if (error || !data) return null;
    return data as unknown as PrenotazioneWithDetails;
  }

  /**
   * Recupera solo i riferimenti temporali essenziali per uno spostamento rapido
   */
  static async getTimingById(id: number, hubId: string) {
    const numId = Number(id);
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('prenotazioni')
      .select('id, tms_inizio, tms_fine, tempo_minuti')
      .eq('id', numId)
      .eq('id_hub', hubId)
      .is('deleted_at', null)
      .maybeSingle();

    if (error || !data) return null;
    return data;
  }

  /**
   * Crea una nuova prenotazione con i relativi items
   */
  static async create(
    header: PrenotazioneInsert,
    items: Omit<PrenotazioneItemInsert, 'id_prenotazione'>[]
  ): Promise<PrenotazioneWithDetails> {
    const supabase = await createClient();

    const { data: createdHeader, error: headerError } = await supabase
      .from('prenotazioni')
      .insert([header])
      .select()
      .maybeSingle();

    if (headerError || !createdHeader) {
      throw new Error(`Errore creazione testata prenotazione: ${headerError?.message || 'Permessi insufficienti o risposta vuota'}`);
    }

    const itemsToInsert: PrenotazioneItemInsert[] = items.map((item) => ({
      ...item,
      id_prenotazione: createdHeader.id,
      id_hub: header.id_hub,
    }));

    if (itemsToInsert.length > 0) {
      const { error: itemsError } = await supabase
        .from('prenotazioni_items')
        .insert(itemsToInsert);

      if (itemsError) {
        // Rollback logico eliminando la testata appena creata
        await supabase
          .from('prenotazioni')
          .delete()
          .eq('id', createdHeader.id)
          .eq('id_hub', header.id_hub);
        throw new Error(`Errore creazione items prenotazione: ${itemsError.message}`);
      }
    }

    const fullRecord = await this.getById(createdHeader.id, header.id_hub);
    if (!fullRecord) throw new Error('Impossibile recuperare la prenotazione creata');
    return fullRecord;
  }

  /**
   * Aggiorna una prenotazione e sincronizza gli items
   */
  static async update(
    id: number,
    hubId: string,
    header: PrenotazioneUpdate,
    items?: Omit<PrenotazioneItemInsert, 'id_prenotazione'>[]
  ): Promise<PrenotazioneWithDetails> {
    const numId = Number(id);
    const supabase = await createClient();

    // Rimuoviamo id, id_hub, created_at dal payload di update per evitare conflitti o blocchi RLS
    const updateFields = { ...(header as Record<string, any>) };
    delete updateFields.id;
    delete updateFields.id_hub;
    delete updateFields.created_at;

    const updatePayload = {
      ...updateFields,
      updated_at: new Date().toISOString(),
    };

    const { data: updatedRows, error: updateError } = await supabase
      .from('prenotazioni')
      .update(updatePayload)
      .eq('id', numId)
      .eq('id_hub', hubId)
      .select();

    if (updateError) {
      throw new Error(`Errore aggiornamento prenotazione: ${updateError.message}`);
    }

    if (!updatedRows || updatedRows.length === 0) {
      const existing = await this.getById(numId, hubId);
      if (!existing) {
        throw new Error(`Prenotazione #${numId} non trovata per questo Hub.`);
      }
      throw new Error(`Impossibile aggiornare la prenotazione #${numId}: verifica i permessi di accesso.`);
    }

    // Se sono forniti nuovi items, sincronizziamo gli items per questa prenotazione
    if (items !== undefined) {
      await supabase
        .from('prenotazioni_items')
        .delete()
        .eq('id_prenotazione', numId)
        .eq('id_hub', hubId);

      if (items.length > 0) {
        const itemsToInsert: PrenotazioneItemInsert[] = items.map((item) => ({
          ...item,
          id_prenotazione: numId,
          id_hub: hubId,
        }));

        const { error: insertItemsError } = await supabase
          .from('prenotazioni_items')
          .insert(itemsToInsert);

        if (insertItemsError) {
          throw new Error(`Errore aggiornamento items prenotazione: ${insertItemsError.message}`);
        }
      }
    }

    const fullRecord = await this.getById(numId, hubId);
    if (!fullRecord) throw new Error('Impossibile recuperare la prenotazione aggiornata');
    return fullRecord;
  }

  /**
   * Cambio stato rapido
   */
  static async updateStato(id: number, hubId: string, stato: string) {
    const numId = Number(id);
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('prenotazioni')
      .update({ stato, updated_at: new Date().toISOString() })
      .eq('id', numId)
      .eq('id_hub', hubId)
      .select();

    if (error) throw new Error(error.message);
    return data && data.length > 0 ? data[0] : null;
  }

  /**
   * Spostamento rapido orario/operatore senza toccare gli items
   */
  static async reschedule(
    id: number,
    hubId: string,
    tmsInizio: string,
    tmsFine: string,
    idProfessionista?: number | null
  ) {
    const numId = Number(id);
    const supabase = await createClient();
    const updatePayload: PrenotazioneUpdate = {
      tms_inizio: tmsInizio,
      tms_fine: tmsFine,
      updated_at: new Date().toISOString(),
    };

    if (idProfessionista !== undefined) {
      updatePayload.id_professionista = idProfessionista;
    }

    const { data, error } = await supabase
      .from('prenotazioni')
      .update(updatePayload)
      .eq('id', numId)
      .eq('id_hub', hubId)
      .is('deleted_at', null)
      .select('id, tms_inizio, tms_fine, id_professionista');

    if (error) throw new Error(error.message);
    return data && data.length > 0 ? data[0] : null;
  }

  /**
   * Soft delete di una prenotazione
   */
  static async softDelete(id: number, hubId: string): Promise<boolean> {
    const supabase = await createClient();
    const now = new Date().toISOString();

    const { error: headerError } = await supabase
      .from('prenotazioni')
      .update({ deleted_at: now, is_active: false })
      .eq('id', id)
      .eq('id_hub', hubId);

    if (headerError) throw new Error(headerError.message);

    // Soft delete items associati
    await supabase
      .from('prenotazioni_items')
      .update({ deleted_at: now, is_active: false })
      .eq('id_prenotazione', id)
      .eq('id_hub', hubId);

    return true;
  }

  /**
   * Ricerca slot occupati per calcolo disponibilità
   */
  static async findOccupiedSlots(
    hubId: string,
    startDate: string,
    endDate: string,
    id_professionista?: number
  ) {
    const supabase = await createClient();

    let query = supabase
      .from('prenotazioni')
      .select('id, tms_inizio, tms_fine, tempo_minuti, id_professionista, stato, ordini')
      .eq('id_hub', hubId)
      .neq('stato', 'cancellata')
      .is('deleted_at', null)
      .gte('tms_inizio', startDate)
      .lte('tms_inizio', endDate);

    if (id_professionista) {
      query = query.eq('id_professionista', id_professionista);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data || [];
  }
}
