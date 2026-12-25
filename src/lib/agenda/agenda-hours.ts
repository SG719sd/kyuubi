import type {
  AgendaListLayout,
  AgendaStatus,
  AgendaViewMode,
} from '@/lib/agenda/module-config';
import type { RangePreset } from '@/components/views/dashboard/agenda-date-range-bar';

export interface OrarioLavoroLite {
  id?: number;
  id_professionista?: number | null;
  giorno_settimana: number; // 0 = Dom .. 6 = Sab
  is_chiuso?: boolean;
  ora_inizio_1?: string | null;
  ora_fine_1?: string | null;
  ora_inizio_2?: string | null;
  ora_fine_2?: string | null;
}

export interface DynamicHoursResult {
  startHour: number;
  endHour: number;
  isClosed: boolean;
  usingFallback: boolean;
  shifts: Array<{ start: string; end: string }>;
  closedReason?: string;
}

function parseTimeToDecimalHour(value?: string | null): number | null {
  if (!value) return null;
  const parts = value.split(':');
  const h = Number(parts[0]);
  const m = Number(parts[1] || 0);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h + m / 60;
}

/**
 * Calcola la fascia oraria dinamica per una data leggendo `orari_lavoro`
 * con margine di sicurezza di 1 ora prima e 1 ora dopo.
 * Se il giorno è chiuso, ritorna `isClosed: true` ma mantiene comunque
 * una griglia prenotabile (fallback tipico Hub ±1h oppure 07:00–21:00).
 */
export function computeDynamicAgendaHours(
  orari: OrarioLavoroLite[] | undefined,
  date: Date,
  staffId?: number | null
): DynamicHoursResult {
  const dayOfWeek = date.getDay(); // 0 = Dom .. 6 = Sab
  const allOrari = orari || [];

  const getTypicalRange = (): { minH: number; maxH: number } | null => {
    const candidates = allOrari.filter(
      (o) =>
        !o.is_chiuso &&
        (staffId ? Number(o.id_professionista) === Number(staffId) : !o.id_professionista) &&
        o.ora_inizio_1 &&
        o.ora_fine_1
    );
    const pool =
      candidates.length > 0
        ? candidates
        : allOrari.filter((o) => !o.is_chiuso && o.ora_inizio_1 && o.ora_fine_1);
    if (pool.length === 0) return null;

    let minH = 24;
    let maxH = 0;
    for (const o of pool) {
      const s1 = parseTimeToDecimalHour(o.ora_inizio_1);
      const e1 = parseTimeToDecimalHour(o.ora_fine_1);
      const s2 = parseTimeToDecimalHour(o.ora_inizio_2);
      const e2 = parseTimeToDecimalHour(o.ora_fine_2);
      if (s1 !== null) minH = Math.min(minH, s1);
      if (e1 !== null) maxH = Math.max(maxH, e1);
      if (s2 !== null) minH = Math.min(minH, s2);
      if (e2 !== null) maxH = Math.max(maxH, e2);
    }
    if (minH >= maxH) return null;
    return { minH, maxH };
  };

  // Orario specifico del giorno: se filtro per singolo operatore prova prima il suo override
  const staffRow = staffId
    ? allOrari.find(
        (o) =>
          Number(o.id_professionista) === Number(staffId) &&
          o.giorno_settimana === dayOfWeek
      )
    : undefined;
  const hubRow = allOrari.find(
    (o) =>
      (o.id_professionista === null || o.id_professionista === undefined) &&
      o.giorno_settimana === dayOfWeek
  );

  // Se non è filtrato un singolo operatore ma si guarda "Tutti", calcoliamo l'unione degli orari del giorno
  if (!staffId) {
    const dayRows = allOrari.filter(
      (o) => o.giorno_settimana === dayOfWeek && !o.is_chiuso && o.ora_inizio_1 && o.ora_fine_1
    );

    if (dayRows.length > 0) {
      let minH = 24;
      let maxH = 0;
      const hubShifts: Array<{ start: string; end: string }> = [];

      for (const row of dayRows) {
        const s1 = parseTimeToDecimalHour(row.ora_inizio_1);
        const e1 = parseTimeToDecimalHour(row.ora_fine_1);
        const s2 = parseTimeToDecimalHour(row.ora_inizio_2);
        const e2 = parseTimeToDecimalHour(row.ora_fine_2);
        if (s1 !== null) minH = Math.min(minH, s1);
        if (e1 !== null) maxH = Math.max(maxH, e1);
        if (s2 !== null) minH = Math.min(minH, s2);
        if (e2 !== null) maxH = Math.max(maxH, e2);
      }

      if (hubRow && !hubRow.is_chiuso && hubRow.ora_inizio_1 && hubRow.ora_fine_1) {
        hubShifts.push({
          start: hubRow.ora_inizio_1.slice(0, 5),
          end: hubRow.ora_fine_1.slice(0, 5),
        });
        if (hubRow.ora_inizio_2 && hubRow.ora_fine_2) {
          hubShifts.push({
            start: hubRow.ora_inizio_2.slice(0, 5),
            end: hubRow.ora_fine_2.slice(0, 5),
          });
        }
      }

      // Margine di sicurezza ±1 ora
      const startHour = Math.max(0, Math.floor(minH) - 1);
      const endHour = Math.min(24, Math.ceil(maxH) + 1);
      if (endHour > startHour) {
        return {
          startHour,
          endHour,
          isClosed: Boolean(hubRow?.is_chiuso) && dayRows.every((r) => Boolean(r.id_professionista)),
          usingFallback: false,
          shifts: hubShifts,
          closedReason:
            hubRow?.is_chiuso
              ? 'Hub impostato come chiuso in questa giornata (prenotazione libera abilitata).'
              : undefined,
        };
      }
    }
  }

  const chosen = staffRow || hubRow;
  if (chosen && !chosen.is_chiuso && chosen.ora_inizio_1 && chosen.ora_fine_1) {
    const shifts: Array<{ start: string; end: string }> = [
      {
        start: chosen.ora_inizio_1.slice(0, 5),
        end: chosen.ora_fine_1.slice(0, 5),
      },
    ];
    let minH = parseTimeToDecimalHour(chosen.ora_inizio_1) ?? 8;
    let maxH = parseTimeToDecimalHour(chosen.ora_fine_1) ?? 20;

    if (chosen.ora_inizio_2 && chosen.ora_fine_2) {
      shifts.push({
        start: chosen.ora_inizio_2.slice(0, 5),
        end: chosen.ora_fine_2.slice(0, 5),
      });
      const s2 = parseTimeToDecimalHour(chosen.ora_inizio_2);
      const e2 = parseTimeToDecimalHour(chosen.ora_fine_2);
      if (s2 !== null) minH = Math.min(minH, s2);
      if (e2 !== null) maxH = Math.max(maxH, e2);
    }

    return {
      startHour: Math.max(0, Math.floor(minH) - 1),
      endHour: Math.min(24, Math.ceil(maxH) + 1),
      isClosed: false,
      usingFallback: false,
      shifts,
    };
  }

  // Caso chiuso o nessun orario configurato: manteniamo la griglia usabile con margine ±1h
  const typical = getTypicalRange();
  const isClosed = Boolean(chosen?.is_chiuso);
  const startHour = typical ? Math.max(0, Math.floor(typical.minH) - 1) : 7;
  const endHour = typical ? Math.min(24, Math.ceil(typical.maxH) + 1) : 21;

  return {
    startHour,
    endHour: Math.max(endHour, startHour + 6),
    isClosed,
    usingFallback: !isClosed,
    shifts: [],
    closedReason: isClosed
      ? staffRow?.is_chiuso
        ? 'Operatore impostato come non in servizio oggi — prenotazione libera abilitata.'
        : 'Giorno di chiusura configurato — prenotazione libera abilitata.'
      : undefined,
  };
}

/**
 * Calcola la fascia oraria dinamica per una settimana (unione min/max dei 7 giorni ±1h)
 */
export function computeDynamicWeekHours(
  orari: OrarioLavoroLite[] | undefined,
  weekDays: Date[],
  staffId?: number | null
): { startHour: number; endHour: number; closedDayKeys: Set<string> } {
  let minH = 24;
  let maxH = 0;
  const closedDayKeys = new Set<string>();

  for (const d of weekDays) {
    const res = computeDynamicAgendaHours(orari, d, staffId);
    minH = Math.min(minH, res.startHour);
    maxH = Math.max(maxH, res.endHour);
    if (res.isClosed) {
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      closedDayKeys.add(key);
    }
  }

  if (minH >= maxH) {
    return { startHour: 7, endHour: 21, closedDayKeys };
  }
  return {
    startHour: Math.max(0, minH),
    endHour: Math.min(24, maxH),
    closedDayKeys,
  };
}

/**
 * Ritorna i minuti di ritardo se un record è ancora in stato 'pending' oltre l'orario previsto.
 */
export function getOverdueMinutes(
  stato: string | null | undefined,
  tmsInizio: string | null | undefined,
  nowMs: number = Date.now()
): number {
  if (stato !== 'pending' || !tmsInizio) return 0;
  const startMs = new Date(tmsInizio).getTime();
  if (Number.isNaN(startMs)) return 0;
  const diffMin = Math.floor((nowMs - startMs) / 60_000);
  return diffMin > 0 ? diffMin : 0;
}

export function formatOverdueLabel(minutes: number): string {
  if (minutes <= 0) return '';
  if (minutes < 60) return `+${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h < 24) return m > 0 ? `+${h}h ${m}m` : `+${h}h`;
  const d = Math.floor(h / 24);
  return `+${d}g`;
}

// =============================================================================
// Validazione sicura query params URL (sincronizzazione filtri/vista/paginazione)
// =============================================================================
export interface AgendaUrlState {
  view?: AgendaViewMode;
  layout?: AgendaListLayout;
  preset?: RangePreset;
  from?: string;
  to?: string;
  stato?: 'all' | AgendaStatus;
  staff?: string;
  q?: string;
  page?: number;
  pageSize?: 10 | 20 | 40;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const VALID_VIEWS = new Set<string>(['agenda', 'elenco']);
const VALID_LAYOUTS = new Set<string>(['grouped', 'list', 'table']);
const VALID_PRESETS = new Set<string>(['oggi', '7gg', 'ultimi7', 'mese', 'finestra', 'custom']);
const VALID_STATES = new Set<string>(['all', 'pending', 'confermata', 'completata', 'cancellata']);
const VALID_PAGE_SIZES = new Set<number>([10, 20, 40]);

function readFirst(
  input: Record<string, string | string[] | undefined>,
  key: string
): string | undefined {
  const val = input[key];
  if (Array.isArray(val)) return val[0];
  return val;
}

export function parseAgendaUrlParams(
  input: Record<string, string | string[] | undefined>
): AgendaUrlState {
  const out: AgendaUrlState = {};

  const view = readFirst(input, 'view');
  if (view && VALID_VIEWS.has(view)) out.view = view as AgendaViewMode;

  const layout = readFirst(input, 'layout');
  if (layout && VALID_LAYOUTS.has(layout)) out.layout = layout as AgendaListLayout;

  const preset = readFirst(input, 'preset');
  if (preset && VALID_PRESETS.has(preset)) out.preset = preset as RangePreset;

  const from = readFirst(input, 'from');
  if (from && DATE_RE.test(from)) out.from = from;

  const to = readFirst(input, 'to');
  if (to && DATE_RE.test(to)) out.to = to;

  const stato = readFirst(input, 'stato');
  if (stato && VALID_STATES.has(stato)) out.stato = stato as 'all' | AgendaStatus;

  const staff = readFirst(input, 'staff');
  if (staff && (staff === 'all' || staff === 'none' || /^\d+$/.test(staff))) {
    out.staff = staff;
  }

  const q = readFirst(input, 'q');
  if (typeof q === 'string' && q.length <= 120) {
    out.q = q;
  }

  const pageRaw = Number(readFirst(input, 'page'));
  if (Number.isFinite(pageRaw) && pageRaw >= 1) {
    out.page = Math.min(Math.trunc(pageRaw), 10_000);
  }

  const sizeRaw = Number(readFirst(input, 'pageSize'));
  if (VALID_PAGE_SIZES.has(sizeRaw)) {
    out.pageSize = sizeRaw as 10 | 20 | 40;
  }

  return out;
}
