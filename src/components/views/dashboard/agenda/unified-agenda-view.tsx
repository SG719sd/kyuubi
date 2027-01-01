'use client';

import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  List,
  Plus,
  RefreshCw,
  Search,
  X,
  Phone,
  MessageCircle,
  User,
  Clock,
  AlertTriangle,
  ArrowRight,
  Database,
  Loader2,
  UtensilsCrossed,
  ShoppingBag,
  Wrench,
  Link2,
} from 'lucide-react';
import type { AgendaRecord } from '@/server/repositories/agenda.repository';
import { useToast } from '@/components/ui/feedback-provider';
import {
  listAgendaPageAction,
  listAgendaRangeAction,
  cambioStatoAgendaAction,
} from '@/server/actions/agenda.actions';
import {
  type AgendaModule,
  type AgendaListLayout,
  type AgendaStatus,
  type AgendaViewMode,
  getAgendaModuleConfig,
} from '@/lib/agenda/module-config';
import {
  type AgendaUrlState,
  type OrarioLavoroLite,
  formatOverdueLabel,
  getOverdueMinutes,
} from '@/lib/agenda/agenda-hours';
import {
  AgendaDateRangeBar,
  type RangePreset,
  getPresetDateRange,
  localRangeToIsoBounds,
} from '@/components/views/dashboard/agenda-date-range-bar';
import { PaginationBar } from '@/components/ui/pagination-bar';
import { useAgendaAutoSync } from '@/components/views/dashboard/use-agenda-auto-sync';
import { UnifiedAgendaCalendar } from '@/components/views/dashboard/agenda/unified-agenda-calendar';
import PrenotazioneDrawer from '@/components/views/dashboard/prenotazioni/prenotazione-drawer';
import CarrelloDrawer from '@/components/views/dashboard/carrelli/carrello-drawer';
import ComandaDrawer from '@/components/views/dashboard/comande/comanda-drawer';
import { formatJsDateIT } from '@/components/ui/date-picker-it';

export interface UnifiedAgendaViewProps {
  module: AgendaModule;
  initialRecords: AgendaRecord[];
  initialWindow?: { start: string; end: string };
  initialWindowTruncated?: boolean;
  initialSyncSignature?: string | null;
  initialMigrationRequired?: boolean;
  initialUrlState?: AgendaUrlState;
  orari: OrarioLavoroLite[];
  professionisti: any[];
  professionistiServizi?: any[];
  clienti: any[];
  servizi: any[];
  prodotti?: any[];
  piatti?: any[];
  hubId: string;
  hubSlug: string;
  isAdmin: boolean;
}

const ACCENT_UI = {
  indigo: {
    primaryBtn: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-500/20',
    fab: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/35',
    tabActive: 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs',
    focus: 'focus:ring-indigo-500/20 focus:border-indigo-500',
    advanceBtn: 'bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800/70',
    icon: 'text-indigo-500',
  },
  amber: {
    primaryBtn: 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm shadow-amber-500/20',
    fab: 'bg-amber-500 hover:bg-amber-600 text-white shadow-lg shadow-amber-500/35',
    tabActive: 'bg-white dark:bg-slate-800 text-amber-600 dark:text-amber-400 shadow-xs',
    focus: 'focus:ring-amber-500/20 focus:border-amber-500',
    advanceBtn: 'bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/50 dark:hover:bg-amber-900/50 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/70',
    icon: 'text-amber-500',
  },
  rose: {
    primaryBtn: 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm shadow-rose-500/20',
    fab: 'bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-500/35',
    tabActive: 'bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-400 shadow-xs',
    focus: 'focus:ring-rose-500/20 focus:border-rose-500',
    advanceBtn: 'bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/70',
    icon: 'text-rose-500',
  },
} as const;

function getStatusBadgeClasses(stato: string): { bg: string; dot: string } {
  switch (stato) {
    case 'confermata':
      return {
        bg: 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800/70',
        dot: 'bg-blue-500',
      };
    case 'completata':
      return {
        bg: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/70',
        dot: 'bg-emerald-500',
      };
    case 'cancellata':
      return {
        bg: 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700',
        dot: 'bg-slate-400',
      };
    default:
      return {
        bg: 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/70',
        dot: 'bg-amber-500',
      };
  }
}

function getClientDisplay(r: AgendaRecord, fallbackLabel: string): string {
  if (r.rubrica) {
    const full = `${r.rubrica.nome || ''} ${r.rubrica.cognome || ''}`.trim();
    if (full) return full;
    if (r.rubrica.telefono) return r.rubrica.telefono;
  }
  return r.titolo || `${fallbackLabel} #${r.id}`;
}

function getRecordTotal(r: AgendaRecord): number {
  if (r.totale !== null && r.totale !== undefined) return Number(r.totale);
  if (r.prezzo !== null && r.prezzo !== undefined) return Number(r.prezzo);
  return (r.items || []).reduce(
    (sum, it) => sum + (Number(it.prezzo) || 0) * (it.quantita || 1),
    0
  );
}

function getLocalDayKey(iso: string | null | undefined): string {
  if (!iso) return 'senza-data';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'senza-data';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function formatGroupDateLabel(key: string): string {
  if (key === 'senza-data') return 'Senza data pianificata';
  const [y, m, d] = key.split('-').map(Number);
  if (!y || !m || !d) return key;
  const date = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.round((date.getTime() - today.getTime()) / 86_400_000);
  const weekday = date.toLocaleDateString('it-IT', { weekday: 'short' });
  const base = `${weekday} ${formatJsDateIT(date)}`;
  if (diffDays === 0) return `Oggi · ${base}`;
  if (diffDays === 1) return `Domani · ${base}`;
  if (diffDays === -1) return `Ieri · ${base}`;
  return base;
}

function normalizePhoneForWa(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) return digits.slice(1);
  if (digits.startsWith('00')) return digits.slice(2);
  if (digits.length >= 9 && digits.length <= 10) return `39${digits}`;
  return digits;
}

const HEX_COLOR_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

function resolveStaffColor(rec: AgendaRecord, staffList: any[]): string | null {
  const direct = (rec.professionisti as { colore?: string | null } | null)?.colore;
  if (direct && HEX_COLOR_RE.test(direct.trim())) return direct.trim();
  if (rec.id_professionista) {
    const found = staffList.find((p) => Number(p.id) === Number(rec.id_professionista));
    if (found?.colore && HEX_COLOR_RE.test(String(found.colore).trim())) {
      return String(found.colore).trim();
    }
  }
  return null;
}

function ItemTypeIcon({ tipo }: { tipo: string }) {
  if (tipo === 'piatto') return <UtensilsCrossed className="w-3 h-3 text-rose-500 shrink-0" />;
  if (tipo === 'prodotto') return <ShoppingBag className="w-3 h-3 text-amber-500 shrink-0" />;
  return <Wrench className="w-3 h-3 text-indigo-500 shrink-0" />;
}

const EMPTY_LIST: any[] = [];

export function UnifiedAgendaView({
  module,
  initialRecords,
  initialWindow,
  initialWindowTruncated = false,
  initialSyncSignature,
  initialMigrationRequired = false,
  initialUrlState,
  orari,
  professionisti,
  professionistiServizi = EMPTY_LIST,
  clienti,
  servizi,
  prodotti = EMPTY_LIST,
  piatti = EMPTY_LIST,
  hubId,
  hubSlug,
  isAdmin,
}: UnifiedAgendaViewProps) {
  const router = useRouter();
  const cfg = getAgendaModuleConfig(module);
  const ui = ACCENT_UI[cfg.accent];

  const defaultRange = useMemo(() => getPresetDateRange('finestra'), []);
  const resolvedInitialPreset: RangePreset =
    initialUrlState?.preset ?? (initialUrlState?.from && initialUrlState?.to ? 'custom' : 'finestra');
  const resolvedInitialFrom =
    initialUrlState?.from ||
    (resolvedInitialPreset !== 'custom' ? getPresetDateRange(resolvedInitialPreset).from : defaultRange.from);
  const resolvedInitialTo =
    initialUrlState?.to ||
    (resolvedInitialPreset !== 'custom' ? getPresetDateRange(resolvedInitialPreset).to : defaultRange.to);

  // Stato vista e filtri (sincronizzato con URL query params)
  const [viewMode, setViewMode] = useState<AgendaViewMode>(
    initialUrlState?.view ?? cfg.defaultView
  );
  const [layout, setLayout] = useState<AgendaListLayout>(
    initialUrlState?.layout ?? cfg.defaultLayout
  );
  const [activePreset, setActivePreset] = useState<RangePreset>(resolvedInitialPreset);
  const [dateFrom, setDateFrom] = useState<string>(resolvedInitialFrom);
  const [dateTo, setDateTo] = useState<string>(resolvedInitialTo);
  const [statusFilter, setStatusFilter] = useState<'all' | AgendaStatus>(
    initialUrlState?.stato ?? 'all'
  );
  const [staffFilter, setStaffFilter] = useState<string>(initialUrlState?.staff ?? 'all');
  const [searchQuery, setSearchQuery] = useState<string>(initialUrlState?.q ?? '');
  const [currentPage, setCurrentPage] = useState<number>(initialUrlState?.page ?? 1);
  const [pageSize, setPageSize] = useState<number>(initialUrlState?.pageSize ?? 20);

  // Stato dati calendario + pagina server-side elenco
  const [calendarRecords, setCalendarRecords] = useState<AgendaRecord[]>(initialRecords);
  const [loadedWindow, setLoadedWindow] = useState<{ start: string; end: string } | null>(
    initialWindow ?? null
  );
  const [migrationRequired, setMigrationRequired] = useState<boolean>(initialMigrationRequired);

  const [pagedRecords, setPagedRecords] = useState<AgendaRecord[]>([]);
  const [serverTotalCount, setServerTotalCount] = useState<number>(initialRecords.length);
  const [isLoadingPage, setIsLoadingPage] = useState<boolean>(false);
  const [hasFetchedPageOnce, setHasFetchedPageOnce] = useState<boolean>(false);

  // Stato Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<AgendaRecord | null>(null);
  const [drawerInitDate, setDrawerInitDate] = useState<string | undefined>(undefined);
  const [drawerInitTime, setDrawerInitTime] = useState<string | undefined>(undefined);
  const [drawerInitStaffId, setDrawerInitStaffId] = useState<number | null | undefined>(undefined);

  // Stato avanzamento rapido + timer ritardi
  const toast = useToast();
  const [advancingId, setAdvancingId] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [isLoadingRange, setIsLoadingRange] = useState<boolean>(false);
  const rangeFetchLockRef = useRef<Set<string>>(new Set());
  const activeRangeRef = useRef<{
    startIso: string;
    endIso: string;
    dayStartIso?: string;
    dayEndIso?: string;
  } | null>(null);
  const coveredRangesRef = useRef<Array<{ start: number; end: number }>>(
    initialWindow && !initialWindowTruncated
      ? [{ start: Date.parse(initialWindow.start), end: Date.parse(initialWindow.end) }]
      : []
  );
  const requestedWeekKeysRef = useRef<Set<string>>(new Set());

  const addCoveredRange = useCallback((startIso: string, endIso: string) => {
    const start = Date.parse(startIso);
    const end = Date.parse(endIso);
    if (Number.isNaN(start) || Number.isNaN(end)) return;
    const merged = [...coveredRangesRef.current, { start, end }].sort((a, b) => a.start - b.start);
    const out: Array<{ start: number; end: number }> = [];
    for (const seg of merged) {
      const prev = out[out.length - 1];
      if (!prev || seg.start > prev.end + 1000) {
        out.push({ ...seg });
      } else {
        prev.end = Math.max(prev.end, seg.end);
      }
    }
    coveredRangesRef.current = out;
  }, []);

  const isRangeCovered = useCallback((startMs: number, endMs: number) => {
    return coveredRangesRef.current.some((r) => r.start <= startMs && r.end >= endMs);
  }, []);

  useEffect(() => {
    if (drawerOpen) return;
    const t = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(t);
  }, [drawerOpen]);

  const handleCopyViewLink = useCallback(async () => {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Link della vista copiato negli appunti');
    } catch {
      toast.error('Impossibile copiare automaticamente il link');
    }
  }, [toast]);

  const fetchRangeSlice = useCallback(
    async (startIso: string, endIso: string, force = false): Promise<boolean> => {
      const sReq = Date.parse(startIso);
      const eReq = Date.parse(endIso);
      if (Number.isNaN(sReq) || Number.isNaN(eReq)) return false;
      if (!force && isRangeCovered(sReq, eReq)) return false;

      const key = `${startIso}_${endIso}`;
      if (rangeFetchLockRef.current.has(key)) return false;
      if (!force && requestedWeekKeysRef.current.has(key)) return false;
      rangeFetchLockRef.current.add(key);
      setIsLoadingRange(true);

      try {
        const res = await listAgendaRangeAction(module, hubId, {
          startDate: startIso,
          endDate: endIso,
          includeUntimed: false,
          limit: 500,
        });
        if (res.success) {
          setMigrationRequired(Boolean(res.migrationRequired));
          setCalendarRecords((prev) => {
            const byId = new Map<number, AgendaRecord>();
            for (const r of prev) {
              if (!res.truncated && r.tms_inizio) {
                const t = Date.parse(r.tms_inizio);
                if (!Number.isNaN(t) && t >= sReq && t <= eReq) continue;
              }
              byId.set(r.id, r);
            }
            for (const item of res.data) byId.set(item.id, item);
            return Array.from(byId.values());
          });
          requestedWeekKeysRef.current.add(key);
          if (!res.truncated) {
            addCoveredRange(startIso, endIso);
            return false;
          }
          return true;
        }
        return false;
      } catch {
        // Silenzioso: ritenta al prossimo cambio data o refresh manuale
        return false;
      } finally {
        rangeFetchLockRef.current.delete(key);
        if (rangeFetchLockRef.current.size === 0) {
          setIsLoadingRange(false);
        }
      }
    },
    [module, hubId, isRangeCovered, addCoveredRange]
  );

  // Caricamento lazy mirato per settimana non coperta, con fallback automatico sul singolo giorno
  // se una settimana supera il tetto di 500 record.
  const handleCalendarRequestRange = useCallback(
    async (
      startIso: string,
      endIso: string,
      activeDayStartIso?: string,
      activeDayEndIso?: string,
      force = false
    ) => {
      activeRangeRef.current = {
        startIso,
        endIso,
        dayStartIso: activeDayStartIso,
        dayEndIso: activeDayEndIso,
      };
      const sReq = Date.parse(startIso);
      const eReq = Date.parse(endIso);
      if (Number.isNaN(sReq) || Number.isNaN(eReq)) return;
      if (!force && isRangeCovered(sReq, eReq)) return;

      const weekKey = `${startIso}_${endIso}`;
      const weekAlreadyRequested = !force && requestedWeekKeysRef.current.has(weekKey);
      let weekTruncated = weekAlreadyRequested;

      if (!weekAlreadyRequested) {
        weekTruncated = await fetchRangeSlice(startIso, endIso, force);
      }

      if (weekTruncated && activeDayStartIso && activeDayEndIso) {
        await fetchRangeSlice(activeDayStartIso, activeDayEndIso, force);
      }
    },
    [isRangeCovered, fetchRangeSlice]
  );

  // Allinea i record se i server props vengono aggiornati dopo revalidatePath / router.refresh
  useEffect(() => {
    setCalendarRecords((prev) => {
      const active = activeRangeRef.current;
      const inInitial =
        active &&
        initialWindow &&
        !initialWindowTruncated &&
        Date.parse(active.startIso) >= Date.parse(initialWindow.start) &&
        Date.parse(active.endIso) <= Date.parse(initialWindow.end);
      if (inInitial || !active) return initialRecords;
      const byId = new Map<number, AgendaRecord>(prev.map((r) => [r.id, r]));
      for (const item of initialRecords) byId.set(item.id, item);
      return Array.from(byId.values());
    });
    setMigrationRequired(initialMigrationRequired);
    requestedWeekKeysRef.current.clear();
    if (initialWindow) {
      setLoadedWindow(initialWindow);
      coveredRangesRef.current = initialWindowTruncated
        ? []
        : [{ start: Date.parse(initialWindow.start), end: Date.parse(initialWindow.end) }];
    } else {
      coveredRangesRef.current = [];
    }
    const active = activeRangeRef.current;
    if (active) {
      const sReq = Date.parse(active.startIso);
      const eReq = Date.parse(active.endIso);
      if (!coveredRangesRef.current.some((r) => r.start <= sReq && r.end >= eReq)) {
        void handleCalendarRequestRange(
          active.startIso,
          active.endIso,
          active.dayStartIso,
          active.dayEndIso,
          true
        );
      }
    }
  }, [initialRecords, initialMigrationRequired, initialWindow, initialWindowTruncated, handleCalendarRequestRange]);

  // Sincronizzazione URL query params (senza reload di pagina)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    if (viewMode !== cfg.defaultView) params.set('view', viewMode);
    if (layout !== cfg.defaultLayout) params.set('layout', layout);
    if (activePreset !== 'finestra') params.set('preset', activePreset);
    if (dateFrom !== defaultRange.from || activePreset === 'custom') params.set('from', dateFrom);
    if (dateTo !== defaultRange.to || activePreset === 'custom') params.set('to', dateTo);
    if (statusFilter !== 'all') params.set('stato', statusFilter);
    if (staffFilter !== 'all') params.set('staff', staffFilter);
    if (searchQuery.trim()) params.set('q', searchQuery.trim().slice(0, 120));
    if (currentPage > 1) params.set('page', String(currentPage));
    if (pageSize !== 20) params.set('pageSize', String(pageSize));

    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    if (nextUrl !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [
    viewMode,
    layout,
    activePreset,
    dateFrom,
    dateTo,
    statusFilter,
    staffFilter,
    searchQuery,
    currentPage,
    pageSize,
    cfg.defaultView,
    cfg.defaultLayout,
    defaultRange.from,
    defaultRange.to,
  ]);

  const parsedStaffFilter: number | 'none' | null = useMemo(() => {
    if (staffFilter === 'none') return 'none';
    if (/^\d+$/.test(staffFilter)) return Number(staffFilter);
    return null;
  }, [staffFilter]);

  // Paginazione reale lato server per la vista Elenco
  const fetchServerPage = useCallback(async () => {
    const bounds = localRangeToIsoBounds(dateFrom, dateTo);
    if (!bounds) return;

    setIsLoadingPage(true);
    try {
      const res = await listAgendaPageAction(module, hubId, {
        startDate: bounds.startIso,
        endDate: bounds.endIso,
        includeUntimed: true,
        stato: statusFilter,
        id_professionista: parsedStaffFilter,
        page: currentPage,
        pageSize,
      });

      if (res.success && res.data) {
        setPagedRecords(res.data.items);
        setServerTotalCount(res.data.totalCount);
        setMigrationRequired(Boolean(res.data.migrationRequired));
        setHasFetchedPageOnce(true);
      } else if (!res.success) {
        toast.error(res.error);
      }
    } catch (err) {
      toast.error(err, 'Errore di rete nel caricamento della pagina');
    } finally {
      setIsLoadingPage(false);
    }
  }, [module, hubId, dateFrom, dateTo, statusFilter, parsedStaffFilter, currentPage, pageSize, toast]);

  useEffect(() => {
    if (viewMode === 'elenco') {
      void fetchServerPage();
    }
  }, [viewMode, fetchServerPage]);

  // Auto-sync periodico lato server (leggero via signature)
  const { isSyncing, syncNow } = useAgendaAutoSync({
    module,
    hubId,
    initialSignature: initialSyncSignature,
    windowStart: loadedWindow?.start ?? initialWindow?.start,
    windowEnd: loadedWindow?.end ?? initialWindow?.end,
    isPaused: drawerOpen,
    onMigrationRequired: setMigrationRequired,
    onSyncSuccess: ({ items, windowStart, windowEnd, windowTruncated }) => {
      const active = activeRangeRef.current;
      const activeInSyncWindow =
        !windowTruncated &&
        active &&
        windowStart &&
        windowEnd &&
        Date.parse(active.startIso) >= Date.parse(windowStart) &&
        Date.parse(active.endIso) <= Date.parse(windowEnd);

      requestedWeekKeysRef.current.clear();

      if (activeInSyncWindow || !active) {
        setCalendarRecords(items);
        if (windowStart && windowEnd) {
          setLoadedWindow({ start: windowStart, end: windowEnd });
          coveredRangesRef.current = windowTruncated
            ? []
            : [{ start: Date.parse(windowStart), end: Date.parse(windowEnd) }];
        }
      } else {
        setCalendarRecords((prev) => {
          const byId = new Map<number, AgendaRecord>(prev.map((r) => [r.id, r]));
          for (const item of items) byId.set(item.id, item);
          return Array.from(byId.values());
        });
        coveredRangesRef.current =
          !windowTruncated && windowStart && windowEnd
            ? [{ start: Date.parse(windowStart), end: Date.parse(windowEnd) }]
            : [];
        void handleCalendarRequestRange(
          active.startIso,
          active.endIso,
          active.dayStartIso,
          active.dayEndIso,
          true
        );
      }

      if (viewMode === 'elenco') {
        void fetchServerPage();
      }
    },
  });

  // Filtro testuale istantaneo sui record della pagina corrente
  const filteredPageRecords = useMemo(() => {
    const activeListBase = hasFetchedPageOnce ? pagedRecords : [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeListBase;
    return activeListBase.filter((r) => {
      const client = getClientDisplay(r, cfg.labels.singular).toLowerCase();
      const phone = (r.rubrica?.telefono || '').toLowerCase();
      const note = (r.note || '').toLowerCase();
      const title = (r.titolo || '').toLowerCase();
      const idStr = `#${r.id}`;
      const profName = (r.professionisti?.nome || '').toLowerCase();
      const itemsText = (r.items || [])
        .map((it) => `${it.titolo_item || ''} ${it.note || ''}`)
        .join(' ')
        .toLowerCase();
      return (
        client.includes(q) ||
        phone.includes(q) ||
        note.includes(q) ||
        title.includes(q) ||
        idStr.includes(q) ||
        profName.includes(q) ||
        itemsText.includes(q)
      );
    });
  }, [hasFetchedPageOnce, pagedRecords, searchQuery, cfg.labels.singular]);

  const listKpis = useMemo(() => {
    let pending = 0;
    let total = 0;
    for (const r of filteredPageRecords) {
      if (r.stato === 'pending') pending += 1;
      if (r.stato !== 'cancellata') total += getRecordTotal(r);
    }
    return { pending, total };
  }, [filteredPageRecords]);

  // Raggruppamento per data per layout `grouped`
  const groupedRecords = useMemo(() => {
    const map = new Map<string, AgendaRecord[]>();
    for (const r of filteredPageRecords) {
      const key = getLocalDayKey(r.tms_inizio);
      const list = map.get(key) || [];
      list.push(r);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [filteredPageRecords]);

  const openNewDrawer = (dateStr?: string, timeStr?: string, staffId?: number | null) => {
    setEditingRecord(null);
    setDrawerInitDate(dateStr);
    setDrawerInitTime(timeStr ?? cfg.defaultTime);
    setDrawerInitStaffId(staffId ?? null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (rec: AgendaRecord) => {
    setEditingRecord(rec);
    setDrawerInitDate(undefined);
    setDrawerInitTime(undefined);
    setDrawerInitStaffId(undefined);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setEditingRecord(null);
    if (viewMode === 'elenco') {
      void fetchServerPage();
    }
    void syncNow();
  };

  const handleQuickAdvance = async (rec: AgendaRecord) => {
    const nextCfg = cfg.labels.quickAdvance[rec.stato as keyof typeof cfg.labels.quickAdvance];
    if (!nextCfg || !isAdmin || advancingId === rec.id) return;

    setAdvancingId(rec.id);
    try {
      const res = await cambioStatoAgendaAction(module, rec.id, hubId, nextCfg.next, hubSlug);
      if (res.success) {
        setCalendarRecords((prev) =>
          prev.map((x) => (x.id === rec.id ? { ...x, stato: nextCfg.next } : x))
        );
        setPagedRecords((prev) =>
          prev.map((x) => (x.id === rec.id ? { ...x, stato: nextCfg.next } : x))
        );
        toast.success(`${cfg.labels.singular} #${rec.id} → ${cfg.labels.status[nextCfg.next]}`);
        router.refresh();
      } else {
        toast.error(res.error);
      }
    } catch (err) {
      toast.error(err, 'Errore di rete durante il cambio stato');
    } finally {
      setAdvancingId(null);
    }
  };

  const handlePresetSelect = (preset: Exclude<RangePreset, 'custom'>) => {
    const next = getPresetDateRange(preset);
    setActivePreset(preset);
    setDateFrom(next.from);
    setDateTo(next.to);
    setCurrentPage(1);
  };

  const handleRangeChange = (from: string, to: string) => {
    setActivePreset('custom');
    setDateFrom(from);
    setDateTo(to);
    setCurrentPage(1);
  };

  const renderCard = (rec: AgendaRecord) => {
    const client = getClientDisplay(rec, cfg.labels.singular);
    const sDate = rec.tms_inizio ? new Date(rec.tms_inizio) : null;
    const timeStr = sDate
      ? sDate.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
      : '--:--';
    const dateShort = sDate ? formatJsDateIT(sDate) : 'Senza data';
    const statusStyle = getStatusBadgeClasses(rec.stato);
    const overdueMin = getOverdueMinutes(rec.stato, rec.tms_inizio, nowMs);
    const total = getRecordTotal(rec);
    const quick = cfg.labels.quickAdvance[rec.stato as keyof typeof cfg.labels.quickAdvance];
    const phone = rec.rubrica?.telefono || '';
    const staffColor = resolveStaffColor(rec, professionisti);

    return (
      <div
        key={rec.id}
        onClick={() => openEditDrawer(rec)}
        style={staffColor ? { borderLeftColor: staffColor, borderLeftWidth: '4px' } : undefined}
        className={`group rounded-2xl border p-3.5 sm:p-4 bg-white dark:bg-slate-900 transition-all cursor-pointer hover:shadow-md ${
          overdueMin >= 30
            ? `${staffColor ? '' : 'border-l-4 border-l-rose-500 '}border-rose-200 dark:border-rose-800/70`
            : overdueMin > 0
            ? `${staffColor ? '' : 'border-l-4 border-l-amber-500 '}border-amber-200 dark:border-amber-800/70`
            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
          {/* Sinistra: Ora + Cliente + Articoli */}
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="shrink-0 w-14 text-center rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 py-1.5 px-1 tabular-nums">
              <div className="text-sm font-black text-slate-900 dark:text-white leading-none">
                {timeStr}
              </div>
              <div className="text-[10px] font-semibold text-slate-400 mt-1 truncate">
                {dateShort}
              </div>
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-sm font-extrabold text-slate-900 dark:text-white break-words">
                  {client}
                </span>
                <span className="text-[10px] font-bold text-slate-400 tabular-nums">#{rec.id}</span>
                {overdueMin > 0 && (
                  <span
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-black tabular-nums ${
                      overdueMin >= 30
                        ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                        : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    <AlertTriangle className="w-3 h-3" />
                    {cfg.labels.overdueHint} {formatOverdueLabel(overdueMin)}
                  </span>
                )}
              </div>

              {/* Articoli completi senza troncamento aggressivo */}
              {rec.items && rec.items.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  {rec.items.map((it) => (
                    <span
                      key={it.id}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300"
                    >
                      <ItemTypeIcon tipo={it.tipo} />
                      <span className="break-words">
                        {it.quantita && it.quantita > 1 ? `${it.quantita}× ` : ''}
                        {it.titolo_item || `${it.tipo} #${it.id_item}`}
                      </span>
                    </span>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                {rec.professionisti?.nome && (
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    {staffColor ? (
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: staffColor }}
                      />
                    ) : (
                      <User className="w-3 h-3" />
                    )}
                    {rec.professionisti.nome}
                  </span>
                )}
                {rec.tempo_minuti > 0 && (
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="w-3 h-3" />
                    {rec.tempo_minuti} min
                  </span>
                )}
                {rec.note && (
                  <span className="italic text-slate-500 dark:text-slate-400 break-words">
                    &ldquo;{rec.note}&rdquo;
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Destra: Stato + Totale + Azioni rapide */}
          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold ${statusStyle.bg}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                {cfg.labels.status[rec.stato as AgendaStatus] || rec.stato}
              </span>
              {total > 0 && (
                <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                  € {total.toFixed(2)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {phone && (
                <>
                  <a
                    href={`tel:${phone}`}
                    onClick={(e) => e.stopPropagation()}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    aria-label="Chiama cliente"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={`https://wa.me/${normalizePhoneForWa(phone)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                    aria-label="Scrivi su WhatsApp"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                  </a>
                </>
              )}

              {isAdmin && quick && (
                <button
                  type="button"
                  disabled={advancingId === rec.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    void handleQuickAdvance(rec);
                  }}
                  className={`px-3 py-1.5 rounded-xl border text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors disabled:opacity-60 ${ui.advanceBtn}`}
                >
                  {advancingId === rec.id ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <>
                      <span>{quick.label}</span>
                      <ArrowRight className="w-3 h-3" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderDenseTable = () => (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[780px]">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <th className="py-2.5 px-3 w-[108px]">{cfg.labels.timeHeader}</th>
              <th className="py-2.5 px-3">{cfg.labels.clientHeader}</th>
              <th className="py-2.5 px-3">{cfg.labels.itemsHeader}</th>
              <th className="py-2.5 px-3 w-[140px]">{cfg.labels.operatorHeader}</th>
              <th className="py-2.5 px-3 w-[140px]">Stato</th>
              <th className="py-2.5 px-3 w-[92px] text-right">Totale</th>
              <th className="py-2.5 px-3 w-[150px] text-right">Azioni</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
            {filteredPageRecords.map((rec) => {
              const sDate = rec.tms_inizio ? new Date(rec.tms_inizio) : null;
              const timeStr = sDate
                ? sDate.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
                : '--:--';
              const dateShort = sDate ? formatJsDateIT(sDate) : '—';
              const overdueMin = getOverdueMinutes(rec.stato, rec.tms_inizio, nowMs);
              const statusStyle = getStatusBadgeClasses(rec.stato);
              const total = getRecordTotal(rec);
              const quick = cfg.labels.quickAdvance[rec.stato as keyof typeof cfg.labels.quickAdvance];
              const phone = rec.rubrica?.telefono || '';
              const staffColor = resolveStaffColor(rec, professionisti);

              return (
                <tr
                  key={rec.id}
                  onClick={() => openEditDrawer(rec)}
                  className={`cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                    overdueMin >= 30
                      ? 'bg-rose-50/40 dark:bg-rose-950/20'
                      : overdueMin > 0
                      ? 'bg-amber-50/40 dark:bg-amber-950/20'
                      : ''
                  }`}
                >
                  <td
                    style={staffColor ? { borderLeftColor: staffColor, borderLeftWidth: '3px' } : undefined}
                    className="py-2.5 px-3 align-middle whitespace-nowrap tabular-nums"
                  >
                    <div className="font-black text-slate-900 dark:text-white">{timeStr}</div>
                    <div className="text-[10px] text-slate-400 flex items-center gap-1">
                      <span>{dateShort}</span>
                      {overdueMin > 0 && (
                        <span className="font-black text-rose-600 dark:text-rose-400">
                          {formatOverdueLabel(overdueMin)}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-2.5 px-3 align-middle">
                    <div className="font-bold text-slate-900 dark:text-white break-words">
                      {getClientDisplay(rec, cfg.labels.singular)}
                    </div>
                    <div className="text-[10px] text-slate-400 tabular-nums">
                      #{rec.id}
                      {phone ? ` · ${phone}` : ''}
                    </div>
                  </td>

                  <td className="py-2.5 px-3 align-middle max-w-[260px]">
                    {rec.items && rec.items.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {rec.items.map((it) => (
                          <span
                            key={it.id}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100/90 dark:bg-slate-800 text-[10px] font-medium text-slate-700 dark:text-slate-300"
                          >
                            {it.quantita && it.quantita > 1 ? `${it.quantita}× ` : ''}
                            {it.titolo_item || `${it.tipo} #${it.id_item}`}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>

                  <td className="py-2.5 px-3 align-middle text-slate-600 dark:text-slate-300">
                    {rec.professionisti?.nome ? (
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        {staffColor && (
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: staffColor }}
                          />
                        )}
                        <span>{rec.professionisti.nome}</span>
                      </span>
                    ) : (
                      <span className="text-slate-400">{cfg.labels.operatorUnassigned}</span>
                    )}
                  </td>

                  <td className="py-2.5 px-3 align-middle whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold ${statusStyle.bg}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                      {cfg.labels.status[rec.stato as AgendaStatus] || rec.stato}
                    </span>
                  </td>

                  <td className="py-2.5 px-3 align-middle text-right font-black text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                    {total > 0 ? `€ ${total.toFixed(2)}` : '—'}
                  </td>

                  <td className="py-2.5 px-3 align-middle text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      {phone && (
                        <a
                          href={`tel:${phone}`}
                          onClick={(e) => e.stopPropagation()}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                          aria-label="Chiama"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {isAdmin && quick && (
                        <button
                          type="button"
                          disabled={advancingId === rec.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleQuickAdvance(rec);
                          }}
                          className={`px-2 py-1 rounded-lg border text-[10px] font-extrabold inline-flex items-center gap-1 cursor-pointer ${ui.advanceBtn}`}
                        >
                          {advancingId === rec.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <>
                              <span>{quick.label}</span>
                              <ArrowRight className="w-2.5 h-2.5" />
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="space-y-4 pb-24 sm:pb-4 min-w-0">
      {/* Banner migrazione DB mancante (non bloccante) */}
      {migrationRequired && (
        <div className="rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50/95 dark:bg-amber-950/40 p-3.5 sm:p-4 flex items-start gap-3">
          <Database className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="min-w-0 text-xs sm:text-sm text-amber-900 dark:text-amber-100 space-y-1">
            <div className="font-extrabold">
              Tabelle separate non ancora create per {cfg.labels.plural}
            </div>
            <p className="text-xs text-amber-800/90 dark:text-amber-200/90 leading-relaxed">
              Per attivare la nuova separazione lato database, esegui su Supabase lo script SQL pronto in{' '}
              <code className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/60 font-mono text-[11px] font-bold">
                docs/utils/05_add_carrelli_comandi_tables.sql
              </code>{' '}
              (tabelle <code className="font-mono text-[11px] font-semibold">{cfg.headerTable}</code> e{' '}
              <code className="font-mono text-[11px] font-semibold">{cfg.itemsTable}</code>).
            </p>
          </div>
        </div>
      )}

      {/* Toolbar superiore unificata */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 sm:p-4 shadow-xs space-y-3 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          {/* Switch Agenda / Elenco */}
          <div className="inline-flex items-center bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/80 dark:border-slate-800 self-start">
            <button
              type="button"
              onClick={() => setViewMode('agenda')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'agenda'
                  ? ui.tabActive
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>{cfg.labels.agendaTab}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('elenco')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'elenco'
                  ? ui.tabActive
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>{cfg.labels.listTab}</span>
            </button>
          </div>

          {/* Azioni desktop: Copia link + Aggiorna + Nuovo */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => void handleCopyViewLink()}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Copia link vista con filtri attivi"
              aria-label="Copia link vista"
            >
              <Link2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                void syncNow();
                if (viewMode === 'elenco') void fetchServerPage();
              }}
              disabled={isSyncing || isLoadingPage}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
              title="Aggiorna dati"
              aria-label="Aggiorna dati"
            >
              <RefreshCw
                className={`w-4 h-4 ${isSyncing || isLoadingPage ? 'animate-spin' : ''}`}
              />
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => openNewDrawer()}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-all cursor-pointer ${ui.primaryBtn}`}
              >
                <Plus className="w-4 h-4" />
                <span>{cfg.labels.newButton}</span>
              </button>
            )}
          </div>
        </div>

        {/* Filtri Elenco (ricerca, stato, staff, range date) */}
        {viewMode === 'elenco' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
              <div className="relative md:col-span-6">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={cfg.labels.searchPlaceholder}
                  className={`w-full pl-9 pr-8 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${ui.focus}`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Pulisci ricerca"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as 'all' | AgendaStatus);
                  setCurrentPage(1);
                }}
                aria-label="Filtra per stato"
                className={`md:col-span-3 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 ${ui.focus}`}
              >
                <option value="all">Tutti gli stati</option>
                <option value="pending">{cfg.labels.status.pending}</option>
                <option value="confermata">{cfg.labels.status.confermata}</option>
                <option value="completata">{cfg.labels.status.completata}</option>
                <option value="cancellata">{cfg.labels.status.cancellata}</option>
              </select>

              <select
                value={staffFilter}
                onChange={(e) => {
                  setStaffFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filtra per operatore"
                className={`md:col-span-3 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 ${ui.focus}`}
              >
                <option value="all">{cfg.labels.operatorAll}</option>
                <option value="none">{cfg.labels.operatorUnassigned}</option>
                {professionisti.map((p) => (
                  <option key={p.id} value={String(p.id)}>
                    {p.nome} {p.cognome || ''}
                  </option>
                ))}
              </select>
            </div>

            <AgendaDateRangeBar
              accentColor={cfg.accent}
              activePreset={activePreset}
              dateFrom={dateFrom}
              dateTo={dateTo}
              isLoadingRange={isLoadingPage}
              layout={layout}
              onPresetSelect={handlePresetSelect}
              onRangeChange={handleRangeChange}
              onLayoutChange={setLayout}
              filteredCount={searchQuery.trim() ? filteredPageRecords.length : serverTotalCount}
              filteredTotal={listKpis.total}
              pendingCount={listKpis.pending}
              countLabel={cfg.labels.countLabel}
            />
          </>
        )}
      </div>

      {/* Contenuto principale */}
      {viewMode === 'agenda' ? (
        <UnifiedAgendaCalendar
          module={module}
          records={calendarRecords}
          orari={orari}
          professionisti={professionisti}
          hubId={hubId}
          hubSlug={hubSlug}
          isAdmin={isAdmin}
          selectedStaffFilter={staffFilter}
          onStaffFilterChange={setStaffFilter}
          onSelectRecord={openEditDrawer}
          onNewAtSlot={(dateStr, timeStr, staffId) => openNewDrawer(dateStr, timeStr, staffId)}
          onRescheduleSuccess={(updated) => {
            setCalendarRecords((prev) =>
              prev.map((x) => (x.id === updated.id ? { ...x, ...updated } : x))
            );
          }}
          onRequestDateRange={handleCalendarRequestRange}
          isLoadingRange={isLoadingRange}
          onQuickAdvance={isAdmin ? (rec) => void handleQuickAdvance(rec) : undefined}
        />
      ) : (
        <div className="space-y-4">
          {isLoadingPage && !hasFetchedPageOnce ? (
            <div className="space-y-2.5">
              {[1, 2, 3].map((s) => (
                <div
                  key={s}
                  className="h-24 rounded-2xl bg-slate-200/70 dark:bg-slate-800/60 animate-pulse"
                />
              ))}
            </div>
          ) : filteredPageRecords.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-8 sm:p-10 text-center space-y-2">
              <div className="text-sm font-extrabold text-slate-800 dark:text-slate-200">
                {cfg.labels.emptyTitle}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                {searchQuery.trim()
                  ? 'Nessun risultato nella pagina corrente per questa ricerca. Prova a svuotare il filtro o cambiare pagina.'
                  : cfg.labels.emptyHint}
              </p>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => openNewDrawer()}
                  className={`mt-3 px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${ui.primaryBtn}`}
                >
                  <Plus className="w-4 h-4" />
                  <span>{cfg.labels.newButton}</span>
                </button>
              )}
            </div>
          ) : layout === 'table' ? (
            renderDenseTable()
          ) : layout === 'grouped' ? (
            <div className="space-y-5">
              {groupedRecords.map(([dayKey, items]) => {
                const dayTotal = items.reduce(
                  (sum, r) => (r.stato === 'cancellata' ? sum : sum + getRecordTotal(r)),
                  0
                );
                return (
                  <section key={dayKey} className="space-y-2.5">
                    <div className="sticky top-0 z-10 flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-slate-100/95 dark:bg-slate-900/95 backdrop-blur-xs border border-slate-200/80 dark:border-slate-800">
                      <span className="text-xs font-black capitalize text-slate-800 dark:text-slate-100">
                        {formatGroupDateLabel(dayKey)}
                      </span>
                      <div className="flex items-center gap-2 text-[11px] tabular-nums">
                        <span className="font-bold text-slate-500 dark:text-slate-400">
                          {items.length}
                        </span>
                        {dayTotal > 0 && (
                          <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                            € {dayTotal.toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2.5">{items.map(renderCard)}</div>
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2.5">{filteredPageRecords.map(renderCard)}</div>
          )}

          {searchQuery.trim() && serverTotalCount > pageSize && (
            <div className="text-[11px] text-slate-500 dark:text-slate-400 px-1">
              La ricerca rapida filtra gli elementi della pagina corrente ({pageSize} per pagina su{' '}
              {serverTotalCount} totali nel periodo).
            </div>
          )}

          <PaginationBar
            totalItems={serverTotalCount}
            currentPage={currentPage}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setCurrentPage(1);
            }}
            pageSizeOptions={[10, 20, 40]}
            itemLabel={cfg.labels.countLabel}
            accentColor={cfg.accent}
          />
        </div>
      )}

      {/* Pulsante Floating "+" sticky solo su mobile */}
      {isAdmin && (
        <button
          type="button"
          onClick={() => openNewDrawer()}
          aria-label={cfg.labels.fabLabel}
          className={`sm:hidden fixed bottom-5 right-4 z-40 w-14 h-14 rounded-full flex items-center justify-center transition-transform active:scale-95 cursor-pointer ${ui.fab}`}
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      {/* Drawer modulo specifico */}
      {module === 'prenotazioni' && (
        <PrenotazioneDrawer
          isOpen={drawerOpen}
          onClose={handleCloseDrawer}
          hubId={hubId}
          hubSlug={hubSlug}
          isAdmin={isAdmin}
          initialData={editingRecord}
          initialDate={drawerInitDate}
          initialTime={drawerInitTime}
          initialStaffId={drawerInitStaffId}
          professionisti={professionisti}
          professionistiServizi={professionistiServizi}
          clienti={clienti}
          servizi={servizi}
          prodotti={EMPTY_LIST}
          piatti={EMPTY_LIST}
          mode="prenotazione"
        />
      )}

      {module === 'carrelli' && (
        <CarrelloDrawer
          isOpen={drawerOpen}
          onClose={handleCloseDrawer}
          hubId={hubId}
          hubSlug={hubSlug}
          isAdmin={isAdmin}
          initialData={editingRecord}
          initialDate={drawerInitDate}
          initialTime={drawerInitTime}
          initialStaffId={drawerInitStaffId}
          professionisti={professionisti}
          professionistiServizi={professionistiServizi}
          clienti={clienti}
          prodotti={prodotti}
          piatti={piatti}
          servizi={servizi}
        />
      )}

      {module === 'comandi' && (
        <ComandaDrawer
          isOpen={drawerOpen}
          onClose={handleCloseDrawer}
          hubId={hubId}
          hubSlug={hubSlug}
          isAdmin={isAdmin}
          initialData={editingRecord}
          initialDate={drawerInitDate}
          initialTime={drawerInitTime}
          initialStaffId={drawerInitStaffId}
          professionisti={professionisti}
          professionistiServizi={professionistiServizi}
          clienti={clienti}
          piatti={piatti}
          prodotti={prodotti}
          servizi={servizi}
        />
      )}
    </div>
  );
}
