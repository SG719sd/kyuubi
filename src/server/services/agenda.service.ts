import {
  AgendaRepository,
  AgendaRecord,
  ListAgendaOptions,
  PaginatedAgendaResult,
} from '@/server/repositories/agenda.repository';
import {
  AgendaModule,
  CatalogItemKind,
  getAgendaModuleConfig,
} from '@/lib/agenda/module-config';
import {
  upsertPrenotazioneSchema,
  UpsertPrenotazioneInput,
  cambioStatoPrenotazioneSchema,
  reschedulePrenotazioneSchema,
  ReschedulePrenotazioneInput,
} from '@/lib/validations/prenotazioni.schema';
import { ProfessionistiRepository } from '@/server/repositories/professionisti.repository';
import { RubricaRepository } from '@/server/repositories/rubrica.repository';
import { createClient } from '@/utils/supabase/server';

export class AgendaService {
  /**
   * Risolve e allega `titolo_item` (nome reale di servizio, piatto o prodotto)
   * alle righe di una lista di record dell'agenda.
   */
  private static async attachItemTitles(
    hubId: string,
    records: AgendaRecord[]
  ): Promise<AgendaRecord[]> {
    if (records.length === 0) return records;

    const servizioIds = new Set<number>();
    const piattoIds = new Set<number>();
    const prodottoIds = new Set<number>();

    for (const rec of records) {
      for (const it of rec.items || []) {
        if (!it.id_item) continue;
        if (it.tipo === 'piatto') piattoIds.add(it.id_item);
        else if (it.tipo === 'prodotto') prodottoIds.add(it.id_item);
        else servizioIds.add(it.id_item);
      }
    }

    if (servizioIds.size === 0 && piattoIds.size === 0 && prodottoIds.size === 0) {
      return records;
    }

    const supabase = await createClient();
    const [serviziRes, piattiRes, prodottiRes] = await Promise.all([
      servizioIds.size > 0
        ? supabase.from('servizi').select('id, titolo').eq('id_hub', hubId).in('id', Array.from(servizioIds))
        : Promise.resolve({ data: [] as { id: number; titolo: string }[] }),
      piattoIds.size > 0
        ? supabase.from('piatti').select('id, titolo').eq('id_hub', hubId).in('id', Array.from(piattoIds))
        : Promise.resolve({ data: [] as { id: number; titolo: string }[] }),
      prodottoIds.size > 0
        ? supabase.from('prodotti').select('id, titolo').eq('id_hub', hubId).in('id', Array.from(prodottoIds))
        : Promise.resolve({ data: [] as { id: number; titolo: string }[] }),
    ]);

    const serviziMap = new Map((serviziRes.data || []).map((r) => [r.id, r.titolo]));
    const piattiMap = new Map((piattiRes.data || []).map((r) => [r.id, r.titolo]));
    const prodottiMap = new Map((prodottiRes.data || []).map((r) => [r.id, r.titolo]));

    return records.map((rec) => ({
      ...rec,
      items: (rec.items || []).map((it) => ({
        ...it,
        titolo_item:
          it.tipo === 'piatto'
            ? piattiMap.get(it.id_item) || null
            : it.tipo === 'prodotto'
            ? prodottiMap.get(it.id_item) || null
            : serviziMap.get(it.id_item) || null,
      })),
    }));
  }

  static getDefaultOperationalWindow() {
    const now = new Date();
    const start = new Date(now);
    start.setDate(start.getDate() - 7);
    start.setHours(0, 0, 0, 0);

    const end = new Date(now);
    end.setDate(end.getDate() + 30);
    end.setHours(23, 59, 59, 999);

    return {
      startDate: start.toISOString(),
      endDate: end.toISOString(),
    };
  }

  static getCurrentWeekWindow() {
    const now = new Date();
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    const day = start.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    start.setDate(start.getDate() + diff);

    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);

    return {
      startDate: start.toISOString(),
      endDate: end.toISOString(),
    };
  }

  static async listWindow(module: AgendaModule, hubId: string) {
    const { startDate, endDate } = this.getDefaultOperationalWindow();
    const [listRes, syncSignature] = await Promise.all([
      AgendaRepository.listByHubId(module, hubId, {
        startDate,
        endDate,
        includeUntimed: true,
        ascending: true,
        limit: 300,
      }),
      AgendaRepository.getSyncSignature(module, hubId),
    ]);

    let combinedRows = listRes.items;
    const windowTruncated = Boolean(listRes.truncated);

    // Se la finestra -7/+30 supera il limite, garantiamo comunque il caricamento
    // completo della settimana corrente in cui atterra l'utente.
    if (windowTruncated && !listRes.migrationRequired) {
      const week = this.getCurrentWeekWindow();
      const weekRes = await AgendaRepository.listByHubId(module, hubId, {
        startDate: week.startDate,
        endDate: week.endDate,
        includeUntimed: false,
        ascending: true,
        limit: 500,
      });
      const byId = new Map<number, AgendaRecord>(combinedRows.map((r) => [r.id, r]));
      for (const row of weekRes.items) byId.set(row.id, row);
      combinedRows = Array.from(byId.values());
    }

    const items = await this.attachItemTitles(hubId, combinedRows);

    return {
      items,
      migrationRequired: Boolean(listRes.migrationRequired),
      windowTruncated,
      windowStart: startDate,
      windowEnd: endDate,
      syncSignature,
    };
  }

  static async listRange(
    module: AgendaModule,
    hubId: string,
    options?: ListAgendaOptions
  ): Promise<{ items: AgendaRecord[]; truncated?: boolean; migrationRequired?: boolean }> {
    const res = await AgendaRepository.listByHubId(module, hubId, {
      ...options,
      ascending: options?.ascending ?? true,
      limit: Math.min(options?.limit ?? 500, 500),
    });
    return {
      ...res,
      items: await this.attachItemTitles(hubId, res.items),
    };
  }

  static async listPaginated(
    module: AgendaModule,
    hubId: string,
    options: ListAgendaOptions & { page?: number; pageSize?: number }
  ): Promise<PaginatedAgendaResult> {
    const res = await AgendaRepository.listPaginated(module, hubId, options);
    return {
      ...res,
      items: await this.attachItemTitles(hubId, res.items),
    };
  }

  static async syncIfChanged(
    module: AgendaModule,
    hubId: string,
    options?: {
      knownSignature?: string | null;
      windowStart?: string | null;
      windowEnd?: string | null;
    }
  ) {
    const currentSignature = await AgendaRepository.getSyncSignature(module, hubId);
    if (currentSignature === 'migration-pending') {
      return {
        changed: false as const,
        signature: currentSignature,
        migrationRequired: true,
      };
    }

    if (options?.knownSignature && options.knownSignature === currentSignature) {
      return {
        changed: false as const,
        signature: currentSignature,
      };
    }

    const fallback = this.getDefaultOperationalWindow();
    const startDate =
      typeof options?.windowStart === 'string' && !Number.isNaN(Date.parse(options.windowStart))
        ? new Date(options.windowStart).toISOString()
        : fallback.startDate;
    const endDate =
      typeof options?.windowEnd === 'string' && !Number.isNaN(Date.parse(options.windowEnd))
        ? new Date(options.windowEnd).toISOString()
        : fallback.endDate;

    const listRes = await AgendaRepository.listByHubId(module, hubId, {
      startDate,
      endDate,
      includeUntimed: true,
      ascending: true,
      limit: 300,
    });

    const items = await this.attachItemTitles(hubId, listRes.items);

    return {
      changed: true as const,
      signature: currentSignature,
      items,
      windowStart: startDate,
      windowEnd: endDate,
      windowTruncated: Boolean(listRes.truncated),
      migrationRequired: Boolean(listRes.migrationRequired),
    };
  }

  /**
   * Storico cliente aggregato tra prenotazioni, carrelli e comandi con titoli risolti
   */
  static async listByClienteAllModules(
    hubId: string,
    rubricaId?: number | null,
    userId?: string | null
  ): Promise<AgendaRecord[]> {
    const [pren, carr, cmd] = await Promise.all([
      AgendaRepository.listByCliente('prenotazioni', hubId, rubricaId, userId, 60),
      AgendaRepository.listByCliente('carrelli', hubId, rubricaId, userId, 60),
      AgendaRepository.listByCliente('comandi', hubId, rubricaId, userId, 60),
    ]);

    const combined = [...pren, ...carr, ...cmd].sort((a, b) => {
      const ta = a.tms_inizio ? new Date(a.tms_inizio).getTime() : 0;
      const tb = b.tms_inizio ? new Date(b.tms_inizio).getTime() : 0;
      return tb - ta;
    });

    return await this.attachItemTitles(hubId, combined);
  }

  static async getById(
    module: AgendaModule,
    id: number,
    hubId: string
  ): Promise<AgendaRecord | null> {
    const rec = await AgendaRepository.getById(module, id, hubId);
    if (!rec) return null;
    const [enriched] = await this.attachItemTitles(hubId, [rec]);
    return enriched;
  }

  static async upsert(
    module: AgendaModule,
    input: UpsertPrenotazioneInput
  ): Promise<AgendaRecord> {
    const cfg = getAgendaModuleConfig(module);
    const validated = upsertPrenotazioneSchema.parse(input);

    // Vincolo di modulo: `prenotazioni` accetta solo `servizio`; `carrelli` e `comandi` tutti i cataloghi
    const allowedSet = new Set<CatalogItemKind>(cfg.allowedItemTypes);
    for (const item of validated.items) {
      if (!allowedSet.has(item.tipo)) {
        throw new Error(
          module === 'prenotazioni'
            ? 'Le Prenotazioni accettano solo Servizi. Usa Carrelli per prodotti o Comande per piatti.'
            : `Tipo articolo non consentito nel modulo ${cfg.labels.plural}.`
        );
      }
    }

    if (validated.id_professionista) {
      const prof = await ProfessionistiRepository.getById(
        validated.id_professionista,
        validated.id_hub
      );
      if (!prof) {
        throw new Error('Professionista non appartenente a questo Hub');
      }
    }

    if (validated.id_rubrica) {
      const contatto = await RubricaRepository.getById(
        validated.id_rubrica,
        validated.id_hub
      );
      if (!contatto) {
        throw new Error('Contatto rubrica non appartenente a questo Hub');
      }
    }

    let totalePrezzo = 0;
    let durataTotaleMinuti = 0;

    const itemsPayload = validated.items.map((item) => {
      const qta = Math.max(1, Math.trunc(item.quantita || 1));
      const subtotal = (Number(item.prezzo) || 0) * qta;
      const duration = (Number(item.tempo_minuti) || 0) * qta;

      totalePrezzo += subtotal;
      durataTotaleMinuti += duration;

      return {
        id_hub: validated.id_hub,
        id_item: item.id_item,
        tipo: item.tipo,
        prezzo: Number(item.prezzo) || 0,
        quantita: qta,
        totale: subtotal,
        tempo_minuti: Number(item.tempo_minuti) || 0,
        pagamento: item.pagamento ?? false,
        nuovo: item.nuovo ?? true,
        note: item.note || null,
        stato: 'attivo',
        is_active: true,
      };
    });

    const startDate = new Date(validated.tms_inizio);
    const minDuration = Math.max(durataTotaleMinuti, cfg.defaultDurationMinutes);
    const endDate = new Date(startDate.getTime() + minDuration * 60 * 1000);

    const totaleFinale =
      validated.totale !== undefined && validated.totale !== null
        ? Number(validated.totale)
        : totalePrezzo;

    const headerPayload = {
      id_hub: validated.id_hub,
      id_professionista: validated.id_professionista || null,
      id_rubrica: validated.id_rubrica || null,
      id_user: validated.id_user || null,
      titolo: validated.titolo || null,
      descrizione: validated.descrizione || null,
      note: validated.note || null,
      stato: validated.stato,
      agenda: validated.agenda,
      ordini: cfg.ordiniDefault,
      tms_inizio: startDate.toISOString(),
      tms_fine: endDate.toISOString(),
      tempo_minuti: durataTotaleMinuti,
      prezzo: totalePrezzo,
      parziale: 0,
      totale: totaleFinale,
      is_active: true,
    };

    const saved = validated.id
      ? await AgendaRepository.update(
          module,
          validated.id,
          validated.id_hub,
          headerPayload,
          itemsPayload
        )
      : await AgendaRepository.create(module, headerPayload, itemsPayload);
    const [enriched] = await this.attachItemTitles(validated.id_hub, [saved]);
    return enriched;
  }

  static async cambioStato(
    module: AgendaModule,
    id: number,
    hubId: string,
    nuovoStato: string
  ) {
    const validated = cambioStatoPrenotazioneSchema.parse({
      id_prenotazione: id,
      id_hub: hubId,
      nuovo_stato: nuovoStato,
    });
    return await AgendaRepository.updateStato(
      module,
      validated.id_prenotazione,
      validated.id_hub,
      validated.nuovo_stato
    );
  }

  static async reschedule(
    module: AgendaModule,
    input: ReschedulePrenotazioneInput
  ) {
    const cfg = getAgendaModuleConfig(module);
    const validated = reschedulePrenotazioneSchema.parse(input);

    const existing = await AgendaRepository.getTimingById(
      module,
      validated.id,
      validated.id_hub
    );
    if (!existing) {
      throw new Error(`${cfg.labels.singular} #${validated.id} non trovato per questo Hub`);
    }

    if (validated.id_professionista) {
      const prof = await ProfessionistiRepository.getById(
        validated.id_professionista,
        validated.id_hub
      );
      if (!prof) {
        throw new Error('Professionista non appartenente a questo Hub');
      }
    }

    let durationMin =
      existing.tempo_minuti && existing.tempo_minuti > 0 ? existing.tempo_minuti : 0;
    if (durationMin <= 0 && existing.tms_inizio && existing.tms_fine) {
      const diff = Math.round(
        (new Date(existing.tms_fine).getTime() - new Date(existing.tms_inizio).getTime()) /
          60000
      );
      if (diff > 0) durationMin = diff;
    }
    if (durationMin <= 0) durationMin = cfg.defaultDurationMinutes;

    const newStart = new Date(validated.tms_inizio);
    const newEnd = new Date(newStart.getTime() + Math.max(durationMin, 15) * 60000);

    const updated = await AgendaRepository.reschedule(
      module,
      validated.id,
      validated.id_hub,
      newStart.toISOString(),
      newEnd.toISOString(),
      validated.id_professionista
    );

    if (!updated) {
      throw new Error(`Impossibile spostare ${cfg.labels.singular.toLowerCase()} #${validated.id}`);
    }
    return updated;
  }

  static async deleteRecord(module: AgendaModule, id: number, hubId: string) {
    return await AgendaRepository.softDelete(module, id, hubId);
  }
}
