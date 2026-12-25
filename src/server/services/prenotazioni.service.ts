import {
  PrenotazioniRepository,
  PrenotazioneWithDetails,
} from '@/server/repositories/prenotazioni.repository';
import {
  upsertPrenotazioneSchema,
  UpsertPrenotazioneInput,
  cambioStatoPrenotazioneSchema,
  reschedulePrenotazioneSchema,
  ReschedulePrenotazioneInput,
  RicercaSlotQueryInput,
  ricercaSlotQuerySchema,
} from '@/lib/validations/prenotazioni.schema';
import { OrariService } from '@/server/services/orari.service';
import { ServiziService } from '@/server/services/servizi.service';
import { ProfessionistiRepository } from '@/server/repositories/professionisti.repository';
import { RubricaRepository } from '@/server/repositories/rubrica.repository';
import { createClient } from '@/utils/supabase/server';

export class PrenotazioniService {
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

  /**
   * Lista delle prenotazioni con filtri opzionali (con limite di sicurezza lato server)
   */
  static async listPrenotazioni(
    hubId: string,
    options?: {
      startDate?: string;
      endDate?: string;
      includeUntimed?: boolean;
      stato?: string;
      id_professionista?: number;
      limit?: number;
    }
  ): Promise<PrenotazioneWithDetails[]> {
    return await PrenotazioniRepository.listByHubId(hubId, options);
  }

  /**
   * Lista iniziale ottimizzata sulla finestra operativa attiva (-7 / +30 giorni + senza orario)
   */
  static async listPrenotazioniWindow(hubId: string) {
    const { startDate, endDate } = this.getDefaultOperationalWindow();
    const [items, syncSignature] = await Promise.all([
      PrenotazioniRepository.listByHubId(hubId, {
        startDate,
        endDate,
        includeUntimed: true,
        limit: 300,
      }),
      PrenotazioniRepository.getSyncSignature(hubId),
    ]);
    return {
      items,
      windowStart: startDate,
      windowEnd: endDate,
      syncSignature,
    };
  }

  /**
   * Verifica se ci sono modifiche alle prenotazioni dell'Hub rispetto alla firma nota;
   * scarica i record solo per la finestra richiesta quando rileva una variazione reale.
   */
  static async syncPrenotazioniIfChanged(
    hubId: string,
    options?: {
      knownSignature?: string | null;
      fullHistory?: boolean;
      windowStart?: string | null;
      windowEnd?: string | null;
    }
  ) {
    const currentSignature = await PrenotazioniRepository.getSyncSignature(hubId);

    if (options?.knownSignature && options.knownSignature === currentSignature) {
      return {
        changed: false as const,
        signature: currentSignature,
      };
    }

    const fallback = this.getDefaultOperationalWindow();
    const hasCustomStart =
      typeof options?.windowStart === 'string' && !Number.isNaN(Date.parse(options.windowStart));
    const hasCustomEnd =
      typeof options?.windowEnd === 'string' && !Number.isNaN(Date.parse(options.windowEnd));

    const startDate = hasCustomStart
      ? new Date(options!.windowStart!).toISOString()
      : fallback.startDate;
    const endDate = hasCustomEnd
      ? new Date(options!.windowEnd!).toISOString()
      : fallback.endDate;

    const items = await PrenotazioniRepository.listByHubId(hubId, {
      startDate,
      endDate,
      includeUntimed: true,
      limit: 500,
    });

    return {
      changed: true as const,
      signature: currentSignature,
      items,
      windowStart: startDate,
      windowEnd: endDate,
    };
  }

  /**
   * Lista completa delle prenotazioni/ordini di un cliente con titoli degli elementi risolti
   */
  static async listPrenotazioniByCliente(
    hubId: string,
    rubricaId?: number | null,
    userId?: string | null
  ): Promise<PrenotazioneWithDetails[]> {
    const bookings = await PrenotazioniRepository.listByCliente(hubId, rubricaId, userId);
    if (bookings.length === 0) return [];

    const servizioIds = new Set<number>();
    const piattoIds = new Set<number>();
    const prodottoIds = new Set<number>();

    for (const b of bookings) {
      for (const it of b.items || []) {
        if (!it.id_item) continue;
        if (it.tipo === 'piatto') piattoIds.add(it.id_item);
        else if (it.tipo === 'prodotto') prodottoIds.add(it.id_item);
        else servizioIds.add(it.id_item);
      }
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

    return bookings.map((b) => ({
      ...b,
      items: (b.items || []).map((it) => ({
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

  /**
   * Dettaglio singola prenotazione
   */
  static async getPrenotazioneById(
    id: number,
    hubId: string
  ): Promise<PrenotazioneWithDetails | null> {
    return await PrenotazioniRepository.getById(id, hubId);
  }

  /**
   * Crea o aggiorna una prenotazione con calcolo automatico di totali, durate e orario di fine
   */
  static async upsertPrenotazione(
    input: UpsertPrenotazioneInput
  ): Promise<PrenotazioneWithDetails> {
    const validated = upsertPrenotazioneSchema.parse(input);

    // Verifica coerenza multi-tenant dei riferimenti opzionali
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

    // Calcolo totale prezzo e durata totale in minuti
    let totalePrezzo = 0;
    let durataTotaleMinuti = 0;

    const itemsPayload = validated.items.map((item) => {
      const qta = item.quantita || 1;
      const subtotal = (item.prezzo || 0) * qta;
      const duration = (item.tempo_minuti || 0) * qta;

      totalePrezzo += subtotal;
      durataTotaleMinuti += duration;

      return {
        id_hub: validated.id_hub,
        id_item: item.id_item,
        tipo: item.tipo,
        prezzo: item.prezzo,
        quantita: qta,
        totale: subtotal,
        tempo_minuti: item.tempo_minuti || 0,
        pagamento: item.pagamento ?? false,
        nuovo: item.nuovo ?? true,
        note: item.note || null,
        stato: 'attivo',
        is_active: true,
      };
    });

    // Calcolo tms_fine in base all'inizio e alla durata
    const startDate = new Date(validated.tms_inizio);
    const durationMs = Math.max(durataTotaleMinuti, 15) * 60 * 1000; // Minimo 15 minuti
    const endDate = new Date(startDate.getTime() + durationMs);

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
      ordini: validated.ordini,
      tms_inizio: startDate.toISOString(),
      tms_fine: endDate.toISOString(),
      tempo_minuti: durataTotaleMinuti,
      prezzo: totalePrezzo,
      parziale: 0,
      totale: totaleFinale,
      is_active: true,
    };

    if (validated.id) {
      return await PrenotazioniRepository.update(
        validated.id,
        validated.id_hub,
        headerPayload,
        itemsPayload
      );
    } else {
      return await PrenotazioniRepository.create(headerPayload, itemsPayload);
    }
  }

  /**
   * Modifica rapida dello stato (pending -> confermata -> completata -> cancellata)
   */
  static async cambioStato(id: number, hubId: string, nuovoStato: string) {
    const validated = cambioStatoPrenotazioneSchema.parse({
      id_prenotazione: id,
      id_hub: hubId,
      nuovo_stato: nuovoStato,
    });
    return await PrenotazioniRepository.updateStato(
      validated.id_prenotazione,
      validated.id_hub,
      validated.nuovo_stato
    );
  }

  /**
   * Spostamento rapido di orario e/o operatore senza riscrivere prenotazioni_items
   */
  static async reschedulePrenotazione(input: ReschedulePrenotazioneInput) {
    const validated = reschedulePrenotazioneSchema.parse(input);

    const existing = await PrenotazioniRepository.getTimingById(validated.id, validated.id_hub);
    if (!existing) {
      throw new Error(`Prenotazione #${validated.id} non trovata per questo Hub`);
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

    let durationMin = existing.tempo_minuti && existing.tempo_minuti > 0 ? existing.tempo_minuti : 0;
    if (durationMin <= 0 && existing.tms_inizio && existing.tms_fine) {
      const diff = Math.round(
        (new Date(existing.tms_fine).getTime() - new Date(existing.tms_inizio).getTime()) / 60000
      );
      if (diff > 0) durationMin = diff;
    }
    if (durationMin <= 0) durationMin = 30;

    const newStart = new Date(validated.tms_inizio);
    const newEnd = new Date(newStart.getTime() + Math.max(durationMin, 15) * 60000);

    const updated = await PrenotazioniRepository.reschedule(
      validated.id,
      validated.id_hub,
      newStart.toISOString(),
      newEnd.toISOString(),
      validated.id_professionista
    );

    if (!updated) {
      throw new Error(`Impossibile aggiornare la prenotazione #${validated.id}`);
    }

    return updated;
  }

  /**
   * Eliminazione soft-delete della prenotazione
   */
  static async deletePrenotazione(id: number, hubId: string) {
    return await PrenotazioniRepository.softDelete(id, hubId);
  }

  /**
   * Calcolo slot orari disponibili per una determinata data
   */
  static async calcolaSlotDisponibili(query: RicercaSlotQueryInput) {
    const validated = ricercaSlotQuerySchema.parse(query);
    const {
      id_hub,
      data,
      id_professionista,
      id_servizio,
      durata_minuti_override,
      exclude_prenotazione_id,
      tz_offset_minutes = -60,
    } = validated;

    // Determina la durata richiesta
    let durata = durata_minuti_override || 30;
    if (!durata_minuti_override && id_servizio) {
      const servizio = await ServiziService.getServizioById(id_servizio, id_hub);
      if (servizio?.tempo_minuti) {
        durata = servizio.tempo_minuti;
      }
    }

    // Parsing sicuro YYYY-MM-DD indipendente dal fuso orario del server
    const [year, month, day] = data.split('-').map(Number);
    const dayOfWeek = new Date(Date.UTC(year, month - 1, day)).getUTCDay(); // 0 = Domenica .. 6 = Sabato
    const orari = await OrariService.listOrari(id_hub);

    let orarioGiorno: {
      ora_inizio_1: string | null;
      ora_fine_1: string | null;
      ora_inizio_2: string | null;
      ora_fine_2: string | null;
      is_chiuso?: boolean;
    } | null = null;
    let usingDefaultHours = false;

    if (id_professionista) {
      const prof = await ProfessionistiRepository.getById(id_professionista, id_hub);
      if (!prof) {
        throw new Error('Professionista non appartenente a questo Hub');
      }

      const orarioProf = orari.find(
        (o) =>
          Number(o.id_professionista) === Number(id_professionista) &&
          o.giorno_settimana === dayOfWeek
      );

      if (orarioProf) {
        if (orarioProf.is_chiuso || !orarioProf.ora_inizio_1 || !orarioProf.ora_fine_1) {
          return {
            aperto: false,
            slotLiberi: [],
            motivo: 'Il professionista selezionato non è in servizio o è chiuso in questa data.',
          };
        }
        orarioGiorno = orarioProf;
      }
    }

    // Ripiega sull'orario generale dell'Hub
    if (!orarioGiorno) {
      const orarioHub = orari.find(
        (o) =>
          (!o.id_professionista || o.id_professionista === null) &&
          o.giorno_settimana === dayOfWeek
      );

      if (orarioHub) {
        if (orarioHub.is_chiuso || !orarioHub.ora_inizio_1 || !orarioHub.ora_fine_1) {
          return {
            aperto: false,
            slotLiberi: [],
            motivo: "L'Hub risulta chiuso nel giorno selezionato.",
          };
        }
        orarioGiorno = orarioHub;
      } else {
        // Nessun orario configurato per questo giorno: usa fascia operativa standard 08:00-20:00
        usingDefaultHours = true;
        orarioGiorno = {
          ora_inizio_1: '08:00',
          ora_fine_1: '20:00',
          ora_inizio_2: null,
          ora_fine_2: null,
        };
      }
    }

    // Converte ora locale del client -> millisecondi UTC usando tz_offset_minutes (UTC - Local)
    const offsetMs = tz_offset_minutes * 60 * 1000;
    const localToUtcMs = (h: number, m: number) =>
      Date.UTC(year, month - 1, day, h, m, 0, 0) + offsetMs;

    const queryStartISO = new Date(localToUtcMs(0, 0) - 12 * 60 * 60 * 1000).toISOString();
    const queryEndISO = new Date(localToUtcMs(23, 59) + 60 * 1000).toISOString();

    const occupiedRaw = await PrenotazioniRepository.findOccupiedSlots(
      id_hub,
      queryStartISO,
      queryEndISO,
      id_professionista
    );

    const occupied = occupiedRaw.filter((occ) => {
      if (exclude_prenotazione_id && occ.id === exclude_prenotazione_id) return false;
      if (!occ.tms_inizio) return false;
      if (occ.ordini === true && (!occ.tempo_minuti || occ.tempo_minuti === 0)) return false;
      return true;
    });

    // Costruisci i turni di apertura
    const turni: Array<{ inizio: string; fine: string }> = [];
    if (orarioGiorno.ora_inizio_1 && orarioGiorno.ora_fine_1) {
      turni.push({ inizio: orarioGiorno.ora_inizio_1, fine: orarioGiorno.ora_fine_1 });
    }
    if (orarioGiorno.ora_inizio_2 && orarioGiorno.ora_fine_2) {
      turni.push({ inizio: orarioGiorno.ora_inizio_2, fine: orarioGiorno.ora_fine_2 });
    }

    const slotStepMinutes = 15;
    const durataMs = durata * 60 * 1000;
    const slotList: { inizio: string; fine: string; disponibile: boolean }[] = [];
    const pad = (n: number) => String(n).padStart(2, '0');
    const formatLocalFromUtcMs = (utcMs: number) => {
      const d = new Date(utcMs - offsetMs);
      return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
    };

    for (const turno of turni) {
      const [startHour, startMinute] = turno.inizio.split(':').map(Number);
      const [endHour, endMinute] = turno.fine.split(':').map(Number);

      const shiftStartMs = localToUtcMs(startHour || 0, startMinute || 0);
      const shiftEndMs = localToUtcMs(endHour || 0, endMinute || 0);

      let currentSlotStartMs = shiftStartMs;

      while (currentSlotStartMs + durataMs <= shiftEndMs) {
        const currentSlotEndMs = currentSlotStartMs + durataMs;

        const isOverlap = occupied.some((occ) => {
          const occStart = new Date(occ.tms_inizio!).getTime();
          if (Number.isNaN(occStart)) return false;
          const occEnd = occ.tms_fine
            ? new Date(occ.tms_fine).getTime()
            : occStart + Math.max(occ.tempo_minuti || 30, 15) * 60 * 1000;

          return currentSlotStartMs < occEnd && currentSlotEndMs > occStart;
        });

        slotList.push({
          inizio: formatLocalFromUtcMs(currentSlotStartMs),
          fine: formatLocalFromUtcMs(currentSlotEndMs),
          disponibile: !isOverlap,
        });

        currentSlotStartMs += slotStepMinutes * 60 * 1000;
      }
    }

    const slotLiberi = slotList.filter((s) => s.disponibile);

    return {
      aperto: true,
      durataRichiestaMinuti: durata,
      usandoOrariDefault: usingDefaultHours,
      motivo: usingDefaultHours
        ? 'Orari non ancora configurati in Gestione Orari: fascia standard 08:00–20:00.'
        : slotLiberi.length === 0
        ? 'Tutti gli slot risultano occupati per questa data e durata.'
        : undefined,
      slotLiberi,
      tuttiSlot: slotList,
    };
  }
}
