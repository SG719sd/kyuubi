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
    start.setDate(start.getDate() - 30);
    start.setHours(0, 0, 0, 0);

    const end = new Date(now);
    end.setDate(end.getDate() + 90);
    end.setHours(23, 59, 59, 999);

    return {
      startDate: start.toISOString(),
      endDate: end.toISOString(),
    };
  }

  /**
   * Lista delle prenotazioni con filtri opzionali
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
   * Lista iniziale ottimizzata sulla finestra operativa attiva (-30 / +90 giorni + senza orario)
   */
  static async listPrenotazioniWindow(hubId: string) {
    const { startDate, endDate } = this.getDefaultOperationalWindow();
    const items = await PrenotazioniRepository.listByHubId(hubId, {
      startDate,
      endDate,
      includeUntimed: true,
      limit: 500,
    });
    return {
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
    const { id_hub, data, id_professionista, id_servizio, durata_minuti_override } = validated;

    // Determina la durata richiesta
    let durata = durata_minuti_override || 30;
    if (!durata_minuti_override && id_servizio) {
      const servizio = await ServiziService.getServizioById(id_servizio, id_hub);
      if (servizio?.tempo_minuti) {
        durata = servizio.tempo_minuti;
      }
    }

    // 1. Recupera gli orari di apertura dell'Hub per quel giorno della settimana
    const targetDate = new Date(data);
    const dayOfWeek = targetDate.getDay(); // 0 = Domenica, 1 = Lunedi, ..., 6 = Sabato
    const orari = await OrariService.listOrari(id_hub);

    let orarioGiorno: (typeof orari)[0] | null = null;

    if (id_professionista) {
      const prof = await ProfessionistiRepository.getById(id_professionista, id_hub);
      if (!prof) {
        throw new Error('Professionista non appartenente a questo Hub');
      }

      // Cerca se esiste un orario configurato specificamente per questo professionista
      const orarioProf = orari.find(
        (o) =>
          Number(o.id_professionista) === Number(id_professionista) &&
          o.giorno_settimana === dayOfWeek
      );

      if (orarioProf) {
        // Se il professionista ha un orario configurato ma è chiuso o senza ore
        if (orarioProf.is_chiuso || !orarioProf.ora_inizio_1 || !orarioProf.ora_fine_1) {
          return {
            aperto: false,
            slotLiberi: [],
            motivo: 'Il professionista selezionato non è in servizio o è chiuso in questa data',
          };
        }
        orarioGiorno = orarioProf;
      }
    }

    // Se non c'è un orario specifico del professionista, ripiega sull'orario generale dell'Hub
    if (!orarioGiorno) {
      const orarioHub = orari.find(
        (o) =>
          (!o.id_professionista || o.id_professionista === null) &&
          o.giorno_settimana === dayOfWeek
      );

      if (!orarioHub || orarioHub.is_chiuso || !orarioHub.ora_inizio_1 || !orarioHub.ora_fine_1) {
        return {
          aperto: false,
          slotLiberi: [],
          motivo: "L'Hub è chiuso nel giorno selezionato",
        };
      }
      orarioGiorno = orarioHub;
    }

    // 2. Recupera prenotazioni occupate per quel giorno
    const dayStartISO = new Date(data + 'T00:00:00.000Z').toISOString();
    const dayEndISO = new Date(data + 'T23:59:59.999Z').toISOString();

    const occupied = await PrenotazioniRepository.findOccupiedSlots(
      id_hub,
      dayStartISO,
      dayEndISO,
      id_professionista
    );

    // Costruisci i turni di apertura (Turno 1 obbligatorio, Turno 2 facoltativo)
    const turni: Array<{ inizio: string; fine: string }> = [];
    if (orarioGiorno.ora_inizio_1 && orarioGiorno.ora_fine_1) {
      turni.push({ inizio: orarioGiorno.ora_inizio_1, fine: orarioGiorno.ora_fine_1 });
    }
    if (orarioGiorno.ora_inizio_2 && orarioGiorno.ora_fine_2) {
      turni.push({ inizio: orarioGiorno.ora_inizio_2, fine: orarioGiorno.ora_fine_2 });
    }

    const slotStepMinutes = 15;
    const slotList: { inizio: string; fine: string; disponibile: boolean }[] = [];
    const pad = (n: number) => String(n).padStart(2, '0');

    for (const turno of turni) {
      const [startHour, startMinute] = turno.inizio.split(':').map(Number);
      const [endHour, endMinute] = turno.fine.split(':').map(Number);

      const shiftStart = new Date(data);
      shiftStart.setHours(startHour, startMinute, 0, 0);

      const shiftEnd = new Date(data);
      shiftEnd.setHours(endHour, endMinute, 0, 0);

      let currentSlotStart = new Date(shiftStart.getTime());

      while (currentSlotStart.getTime() + durata * 60 * 1000 <= shiftEnd.getTime()) {
        const currentSlotEnd = new Date(currentSlotStart.getTime() + durata * 60 * 1000);

        // Verifica se si sovrappone a una prenotazione esistente
        const isOverlap = occupied.some((occ) => {
          if (!occ.tms_inizio || !occ.tms_fine) return false;
          const occStart = new Date(occ.tms_inizio).getTime();
          const occEnd = new Date(occ.tms_fine).getTime();

          return (
            currentSlotStart.getTime() < occEnd &&
            currentSlotEnd.getTime() > occStart
          );
        });

        const startStr = `${pad(currentSlotStart.getHours())}:${pad(currentSlotStart.getMinutes())}`;
        const endStr = `${pad(currentSlotEnd.getHours())}:${pad(currentSlotEnd.getMinutes())}`;

        slotList.push({
          inizio: startStr,
          fine: endStr,
          disponibile: !isOverlap,
        });

        currentSlotStart = new Date(currentSlotStart.getTime() + slotStepMinutes * 60 * 1000);
      }
    }

    return {
      aperto: true,
      durataRichiestaMinuti: durata,
      slotLiberi: slotList.filter((s) => s.disponibile),
      tuttiSlot: slotList,
    };
  }
}
