'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  Users,
  Loader2,
  CalendarClock,
  AlertTriangle,
  Info,
} from 'lucide-react';
import type { AgendaRecord } from '@/server/repositories/agenda.repository';
import { rescheduleAgendaAction } from '@/server/actions/agenda.actions';
import { useToast } from '@/components/ui/feedback-provider';
import {
  type AgendaModule,
  getAgendaModuleConfig,
} from '@/lib/agenda/module-config';
import {
  computeDynamicAgendaHours,
  computeDynamicWeekHours,
  formatOverdueLabel,
  getOverdueMinutes,
  type OrarioLavoroLite,
} from '@/lib/agenda/agenda-hours';
import {
  DatePickerIT,
  formatJsDateIT,
  parseIsoDate,
} from '@/components/ui/date-picker-it';

interface UnifiedAgendaCalendarProps {
  module: AgendaModule;
  records: AgendaRecord[];
  orari: OrarioLavoroLite[];
  professionisti: any[];
  hubId: string;
  hubSlug: string;
  isAdmin: boolean;
  selectedStaffFilter?: string;
  onStaffFilterChange?: (staffId: string) => void;
  onSelectRecord: (record: AgendaRecord) => void;
  onNewAtSlot: (dateStr: string, timeStr: string, staffId?: number | null) => void;
  onRescheduleSuccess: (updated: Partial<AgendaRecord> & { id: number }) => void;
  onRequestDateRange?: (
    startIso: string,
    endIso: string,
    activeDayStartIso?: string,
    activeDayEndIso?: string
  ) => void;
  isLoadingRange?: boolean;
  onQuickAdvance?: (record: AgendaRecord) => void;
}

const HOUR_HEIGHT = 112;
const QUARTER_SLOTS = [0, 15, 30, 45] as const;
const DAY_SHORT = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];

function toLocalDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getMonday(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatHour(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

function getClientLabel(r: AgendaRecord, fallbackIdLabel: string): string {
  if (r.rubrica) {
    const full = `${r.rubrica.nome || ''} ${r.rubrica.cognome || ''}`.trim();
    if (full) return full;
    if (r.rubrica.telefono) return r.rubrica.telefono;
  }
  return r.titolo || `${fallbackIdLabel} #${r.id}`;
}

function getItemsSummary(r: AgendaRecord): string {
  if (!r.items || r.items.length === 0) return '';
  return r.items
    .map((it) => {
      const q = it.quantita && it.quantita > 1 ? `${it.quantita}× ` : '';
      return `${q}${it.titolo_item || `${it.tipo} #${it.id_item}`}`;
    })
    .join(', ');
}

const ACCENT_THEME = {
  indigo: {
    pillActive: 'bg-indigo-600 text-white border-indigo-600 shadow-sm',
    btnActive: 'bg-indigo-600 text-white shadow-xs',
    todayRing: 'border-indigo-500 text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50',
    stripActive: 'bg-indigo-600 text-white border-indigo-600 shadow-sm',
    slotHover: 'hover:bg-indigo-50/70 dark:hover:bg-indigo-950/30',
    dragOver: 'bg-indigo-100/80 dark:bg-indigo-900/40 ring-2 ring-inset ring-indigo-500/60',
    loadDot: 'bg-indigo-500',
    nowLine: 'bg-indigo-500',
    untimedBadge: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-800/70',
  },
  amber: {
    pillActive: 'bg-amber-500 text-white border-amber-500 shadow-sm',
    btnActive: 'bg-amber-500 text-white shadow-xs',
    todayRing: 'border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50',
    stripActive: 'bg-amber-500 text-white border-amber-500 shadow-sm',
    slotHover: 'hover:bg-amber-50/70 dark:hover:bg-amber-950/30',
    dragOver: 'bg-amber-100/80 dark:bg-amber-900/40 ring-2 ring-inset ring-amber-500/60',
    loadDot: 'bg-amber-500',
    nowLine: 'bg-amber-500',
    untimedBadge: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800/70',
  },
  rose: {
    pillActive: 'bg-rose-600 text-white border-rose-600 shadow-sm',
    btnActive: 'bg-rose-600 text-white shadow-xs',
    todayRing: 'border-rose-500 text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50',
    stripActive: 'bg-rose-600 text-white border-rose-600 shadow-sm',
    slotHover: 'hover:bg-rose-50/70 dark:hover:bg-rose-950/30',
    dragOver: 'bg-rose-100/80 dark:bg-rose-900/40 ring-2 ring-inset ring-rose-500/60',
    loadDot: 'bg-rose-500',
    nowLine: 'bg-rose-500',
    untimedBadge: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800/70',
  },
} as const;

const HEX_COLOR_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

function safeHexToRgba(hex: string | null | undefined, alpha: number): string | undefined {
  if (!hex || !HEX_COLOR_RE.test(hex.trim())) return undefined;
  let clean = hex.trim().slice(1);
  if (clean.length === 3) {
    clean = clean.split('').map((c) => c + c).join('');
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function resolveStaffColor(record: AgendaRecord, staffList: any[]): string | null {
  const direct = (record.professionisti as { colore?: string | null } | null)?.colore;
  if (direct && HEX_COLOR_RE.test(direct.trim())) return direct.trim();
  if (record.id_professionista) {
    const found = staffList.find((p) => Number(p.id) === Number(record.id_professionista));
    if (found?.colore && HEX_COLOR_RE.test(String(found.colore).trim())) {
      return String(found.colore).trim();
    }
  }
  return null;
}

function getStatusDotColor(stato: string): string {
  switch (stato) {
    case 'completata':
      return 'bg-emerald-500';
    case 'confermata':
      return 'bg-blue-500';
    case 'cancellata':
      return 'bg-slate-400';
    default:
      return 'bg-amber-500';
  }
}

function getCardTone(stato: string, overdueMinutes: number, hasStaffColor: boolean) {
  if (stato === 'cancellata') {
    return 'bg-slate-100/90 dark:bg-slate-900/70 border-slate-300 dark:border-slate-700 text-slate-500 line-through opacity-70';
  }
  if (hasStaffColor) {
    return overdueMinutes >= 30
      ? 'border-slate-200/80 dark:border-slate-700/80 ring-1 ring-rose-500/60 text-slate-900 dark:text-slate-100'
      : overdueMinutes > 0
      ? 'border-slate-200/80 dark:border-slate-700/80 ring-1 ring-amber-500/60 text-slate-900 dark:text-slate-100'
      : 'border-slate-200/80 dark:border-slate-700/70 text-slate-900 dark:text-slate-100';
  }
  if (stato === 'completata') {
    return 'bg-emerald-50/95 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100';
  }
  if (stato === 'confermata') {
    return 'bg-blue-50/95 dark:bg-blue-950/55 border-blue-300 dark:border-blue-800 text-blue-950 dark:text-blue-100';
  }
  if (overdueMinutes > 0) {
    return overdueMinutes >= 30
      ? 'bg-rose-50/95 dark:bg-rose-950/60 border-rose-400 dark:border-rose-700 ring-1 ring-rose-400/50 text-rose-950 dark:text-rose-100'
      : 'bg-amber-50/95 dark:bg-amber-950/60 border-amber-400 dark:border-amber-700 ring-1 ring-amber-400/50 text-amber-950 dark:text-amber-100';
  }
  return 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-300/90 dark:border-amber-800/80 text-amber-950 dark:text-amber-100';
}

interface PositionedEvent {
  record: AgendaRecord;
  startMin: number;
  endMin: number;
  lane: number;
  totalLanes: number;
}

function layoutOverlappingEvents(events: AgendaRecord[], dayStartHour: number): PositionedEvent[] {
  const mapped = events
    .map((record) => {
      if (!record.tms_inizio) return null;
      const s = new Date(record.tms_inizio);
      if (Number.isNaN(s.getTime())) return null;
      const startMin = s.getHours() * 60 + s.getMinutes();
      let duration = Number(record.tempo_minuti) || 0;
      if (duration <= 0 && record.tms_fine) {
        const e = new Date(record.tms_fine);
        if (!Number.isNaN(e.getTime())) {
          duration = Math.max(15, Math.round((e.getTime() - s.getTime()) / 60_000));
        }
      }
      if (duration <= 0) duration = 20;
      return {
        record,
        startMin: Math.max(dayStartHour * 60, startMin),
        endMin: Math.max(startMin + duration, startMin + 20),
      };
    })
    .filter((x): x is { record: AgendaRecord; startMin: number; endMin: number } => Boolean(x))
    .sort((a, b) => a.startMin - b.startMin || b.endMin - a.endMin);

  const clusters: Array<Array<{ record: AgendaRecord; startMin: number; endMin: number }>> = [];
  for (const ev of mapped) {
    const lastCluster = clusters[clusters.length - 1];
    if (!lastCluster || lastCluster.every((c) => c.endMin <= ev.startMin)) {
      clusters.push([ev]);
    } else {
      lastCluster.push(ev);
    }
  }

  const out: PositionedEvent[] = [];
  for (const cluster of clusters) {
    const laneEnds: number[] = [];
    const assigned: Array<{ record: AgendaRecord; startMin: number; endMin: number; lane: number }> = [];
    for (const ev of cluster) {
      let laneIdx = laneEnds.findIndex((end) => end <= ev.startMin);
      if (laneIdx === -1) {
        laneIdx = laneEnds.length;
        laneEnds.push(ev.endMin);
      } else {
        laneEnds[laneIdx] = ev.endMin;
      }
      assigned.push({ ...ev, lane: laneIdx });
    }
    const totalLanes = Math.max(1, laneEnds.length);
    for (const a of assigned) {
      out.push({ ...a, totalLanes });
    }
  }
  return out;
}

export function UnifiedAgendaCalendar({
  module,
  records,
  orari,
  professionisti,
  hubId,
  hubSlug,
  isAdmin,
  selectedStaffFilter,
  onStaffFilterChange,
  onSelectRecord,
  onNewAtSlot,
  onRescheduleSuccess,
  onRequestDateRange,
  isLoadingRange = false,
  onQuickAdvance,
}: UnifiedAgendaCalendarProps) {
  const cfg = getAgendaModuleConfig(module);
  const theme = ACCENT_THEME[cfg.accent];

  const [subView, setSubView] = useState<'day' | 'week'>('day');
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [internalStaff, setInternalStaff] = useState<string>('all');
  const activeStaff = selectedStaffFilter ?? internalStaff;
  const setActiveStaff = (val: string) => {
    if (onStaffFilterChange) onStaffFilterChange(val);
    else setInternalStaff(val);
  };

  const toast = useToast();
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [draggedRecord, setDraggedRecord] = useState<AgendaRecord | null>(null);
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);
  const [isRescheduling, setIsRescheduling] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const staffIdNum =
    activeStaff !== 'all' && activeStaff !== 'none' && /^\d+$/.test(activeStaff)
      ? Number(activeStaff)
      : null;

  const activeWeekDays = useMemo(() => {
    const mon = getMonday(selectedDate);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(mon);
      d.setDate(mon.getDate() + i);
      return d;
    });
  }, [selectedDate]);

  // Richiesta lazy dei dati quando l'utente naviga fuori dalla finestra corrente
  // (passa anche i confini del giorno attivo per eventuale fallback se la settimana supera 500 record)
  useEffect(() => {
    if (!onRequestDateRange) return;
    const start = new Date(activeWeekDays[0]);
    start.setHours(0, 0, 0, 0);
    const end = new Date(activeWeekDays[6]);
    end.setHours(23, 59, 59, 999);
    if (subView === 'day') {
      const dayStart = new Date(selectedDate);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(selectedDate);
      dayEnd.setHours(23, 59, 59, 999);
      onRequestDateRange(
        start.toISOString(),
        end.toISOString(),
        dayStart.toISOString(),
        dayEnd.toISOString()
      );
    } else {
      onRequestDateRange(start.toISOString(), end.toISOString());
    }
  }, [activeWeekDays, selectedDate, subView, onRequestDateRange]);

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (activeStaff === 'none') return !r.id_professionista;
      if (staffIdNum !== null) return Number(r.id_professionista) === staffIdNum;
      return true;
    });
  }, [records, activeStaff, staffIdNum]);

  // Conteggi carico giornalieri (pallini + pending) per mini strip data
  const dayLoadMap = useMemo(() => {
    const map = new Map<string, { total: number; pending: number; overdue: number }>();
    for (const r of filteredRecords) {
      if (!r.tms_inizio) continue;
      const d = new Date(r.tms_inizio);
      if (Number.isNaN(d.getTime())) continue;
      const key = toLocalDateStr(d);
      const curr = map.get(key) || { total: 0, pending: 0, overdue: 0 };
      if (r.stato !== 'cancellata') {
        curr.total += 1;
        if (r.stato === 'pending') {
          curr.pending += 1;
          if (getOverdueMinutes(r.stato, r.tms_inizio, nowMs) > 0) {
            curr.overdue += 1;
          }
        }
      }
      map.set(key, curr);
    }
    return map;
  }, [filteredRecords, nowMs]);

  const untimedRecords = useMemo(
    () => filteredRecords.filter((r) => !r.tms_inizio && r.stato !== 'cancellata'),
    [filteredRecords]
  );

  // Calcolo dinamico fascia oraria ±1 ora + gestione giorno chiuso
  const dayHours = useMemo(
    () => computeDynamicAgendaHours(orari, selectedDate, staffIdNum),
    [orari, selectedDate, staffIdNum]
  );

  const weekHours = useMemo(
    () => computeDynamicWeekHours(orari, activeWeekDays, staffIdNum),
    [orari, activeWeekDays, staffIdNum]
  );

  const activeStartHour = subView === 'day' ? dayHours.startHour : weekHours.startHour;
  const activeEndHour = subView === 'day' ? dayHours.endHour : weekHours.endHour;

  // Estendiamo leggermente la fascia se esistono già appuntamenti fuori range
  const { startHour, endHour } = useMemo(() => {
    let minH = activeStartHour;
    let maxH = activeEndHour;
    const daysToCheck = subView === 'day' ? [selectedDate] : activeWeekDays;
    for (const r of filteredRecords) {
      if (!r.tms_inizio) continue;
      const s = new Date(r.tms_inizio);
      if (!daysToCheck.some((d) => isSameDay(d, s))) continue;
      minH = Math.min(minH, s.getHours());
      const eHour = r.tms_fine ? new Date(r.tms_fine).getHours() + 1 : s.getHours() + 1;
      maxH = Math.max(maxH, Math.min(24, eHour));
    }
    return {
      startHour: Math.max(0, minH),
      endHour: Math.min(24, Math.max(maxH, minH + 4)),
    };
  }, [activeStartHour, activeEndHour, filteredRecords, selectedDate, activeWeekDays, subView]);

  const hoursList = useMemo(
    () => Array.from({ length: endHour - startHour }, (_, i) => startHour + i),
    [startHour, endHour]
  );

  const totalHeightPx = hoursList.length * HOUR_HEIGHT;

  const visibleStaffIds = useMemo(
    () => new Set(professionisti.map((p) => Number(p.id))),
    [professionisti]
  );

  // Colonne vista Giorno: operatori selezionati o tutti (più colonna "Non assegnati" se presenti)
  const dayColumns = useMemo(() => {
    const dayKey = toLocalDateStr(selectedDate);
    const hasUnassigned = filteredRecords.some((r) => {
      if (!r.tms_inizio) return false;
      if (toLocalDateStr(new Date(r.tms_inizio)) !== dayKey) return false;
      if (!r.id_professionista) return true;
      return activeStaff === 'all' && !visibleStaffIds.has(Number(r.id_professionista));
    });

    if (activeStaff === 'none') {
      return [{ id: null as number | null, name: cfg.labels.operatorUnassigned, colore: '#64748b' }];
    }
    if (staffIdNum !== null) {
      const p = professionisti.find((x) => Number(x.id) === staffIdNum);
      if (p) {
        return [{ id: Number(p.id), name: `${p.nome} ${p.cognome || ''}`.trim(), colore: p.colore || null }];
      }
    }
    const cols: Array<{ id: number | null; name: string; colore: string | null }> = professionisti.map(
      (p) => ({
        id: Number(p.id),
        name: `${p.nome} ${p.cognome || ''}`.trim(),
        colore: p.colore || null,
      })
    );
    if (hasUnassigned || cols.length === 0) {
      cols.push({ id: null, name: cfg.labels.operatorUnassigned, colore: '#64748b' });
    }
    return cols;
  }, [activeStaff, staffIdNum, professionisti, visibleStaffIds, filteredRecords, selectedDate, cfg.labels.operatorUnassigned]);

  const navigatePeriod = (dir: -1 | 1) => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + (subView === 'week' ? dir * 7 : dir));
    setSelectedDate(next);
  };

  const goToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    setSelectedDate(today);
  };

  const handleDropOnSlot = async (
    targetDate: Date,
    targetHour: number,
    targetMinute: number,
    targetStaffId?: number | null
  ) => {
    setDragOverKey(null);
    if (!draggedRecord || !isAdmin || isRescheduling) return;

    const nextStart = new Date(targetDate);
    nextStart.setHours(targetHour, targetMinute, 0, 0);

    setIsRescheduling(true);
    try {
      const res = await rescheduleAgendaAction(
        module,
        {
          id: draggedRecord.id,
          id_hub: hubId,
          tms_inizio: nextStart.toISOString(),
          id_professionista:
            targetStaffId !== undefined
              ? targetStaffId
              : draggedRecord.id_professionista ?? null,
        },
        hubSlug
      );

      if (res.success && res.data) {
        onRescheduleSuccess(res.data);
        toast.success(
          `Spostato alle ${String(targetHour).padStart(2, '0')}:${String(targetMinute).padStart(2, '0')}`
        );
      } else {
        toast.error(!res.success ? res.error : 'Impossibile spostare');
      }
    } catch (err) {
      toast.error(err, 'Errore di rete durante lo spostamento');
    } finally {
      setIsRescheduling(false);
      setDraggedRecord(null);
    }
  };

  const today = new Date();
  const isTodaySelected = isSameDay(selectedDate, today);
  const nowMinutes = today.getHours() * 60 + today.getMinutes();
  const showNowLine = nowMinutes >= startHour * 60 && nowMinutes <= endHour * 60;
  const nowTopPx = ((nowMinutes - startHour * 60) / 60) * HOUR_HEIGHT;

  const selectedDateLabel = `${DAY_SHORT[selectedDate.getDay()]} ${formatJsDateIT(selectedDate)}`;

  const renderEventBlock = (ev: PositionedEvent, dayKey: string) => {
    const rec = ev.record;
    const overdueMin = getOverdueMinutes(rec.stato, rec.tms_inizio, nowMs);
    const topPx = Math.max(0, ((ev.startMin - startHour * 60) / 60) * HOUR_HEIGHT);
    const heightPx = Math.max(46, ((ev.endMin - ev.startMin) / 60) * HOUR_HEIGHT);
    const widthPct = 100 / ev.totalLanes;
    const leftPct = ev.lane * widthPct;
    const sDate = rec.tms_inizio ? new Date(rec.tms_inizio) : null;
    const timeLabel = sDate
      ? sDate.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
      : '';
    const client = getClientLabel(rec, cfg.labels.singular);
    const summary = getItemsSummary(rec);
    const isCompact = heightPx < 68;
    const quick = cfg.labels.quickAdvance[rec.stato as keyof typeof cfg.labels.quickAdvance];
    const staffColor = rec.stato === 'cancellata' ? null : resolveStaffColor(rec, professionisti);
    const staffBg = safeHexToRgba(staffColor, 0.14);
    const cardTitle = [timeLabel, client, summary].filter(Boolean).join(' · ');

    return (
      <div
        key={`${dayKey}-${rec.id}`}
        title={cardTitle}
        draggable={isAdmin}
        onDragStart={(e) => {
          if (!isAdmin) return;
          setDraggedRecord(rec);
          e.dataTransfer.effectAllowed = 'move';
        }}
        onDragEnd={() => {
          setDraggedRecord(null);
          setDragOverKey(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelectRecord(rec);
        }}
        style={{
          top: `${topPx}px`,
          height: `${heightPx}px`,
          left: `calc(${leftPct}% + 2px)`,
          width: `calc(${widthPct}% - 4px)`,
          ...(staffColor
            ? {
                borderLeftColor: staffColor,
                borderLeftWidth: '4px',
                backgroundColor: staffBg,
              }
            : {}),
        }}
        className={`absolute z-10 rounded-xl border px-2 ${
          isCompact ? 'py-1' : 'py-1.5'
        } text-left shadow-xs transition-all cursor-pointer overflow-hidden flex flex-col justify-between group hover:z-20 hover:shadow-md backdrop-blur-[1px] ${getCardTone(
          rec.stato,
          overdueMin,
          Boolean(staffColor)
        )}`}
      >
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-1 leading-none">
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold tabular-nums shrink-0 opacity-90">
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${getStatusDotColor(rec.stato)}`}
                title={cfg.labels.status[rec.stato as keyof typeof cfg.labels.status] || rec.stato}
              />
              {timeLabel}
            </span>
            <div className="flex items-center gap-1 min-w-0">
              {overdueMin > 0 && (
                <span className="inline-flex items-center gap-0.5 px-1 py-0.2 rounded bg-rose-600 text-white text-[9px] font-black tabular-nums shrink-0">
                  {formatOverdueLabel(overdueMin)}
                </span>
              )}
              {rec.totale !== null && rec.totale !== undefined && Number(rec.totale) > 0 && (
                <span className="text-[10px] font-bold tabular-nums opacity-85 shrink-0">
                  €{Number(rec.totale).toFixed(0)}
                </span>
              )}
            </div>
          </div>
          <div className="text-[11px] font-bold leading-tight truncate mt-0.5">{client}</div>
          {summary && (
            <div
              className={`text-[10px] leading-tight opacity-80 ${
                isCompact ? 'truncate' : 'line-clamp-2 mt-0.5'
              }`}
            >
              {summary}
            </div>
          )}
        </div>

        {isAdmin && onQuickAdvance && quick && heightPx >= 76 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickAdvance(rec);
            }}
            className="self-start mt-1 px-1.5 py-0.5 rounded-md bg-white/90 dark:bg-slate-900/85 border border-slate-300/70 dark:border-slate-700 text-[9px] font-extrabold hover:bg-white transition-colors cursor-pointer"
          >
            {quick.label} →
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden min-w-0">

      {/* Header controlli calendario */}
      <div className="p-3 sm:p-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          {/* Navigazione data */}
          <div className="flex items-center gap-2 min-w-0">
            <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-0.5 shrink-0">
              <button
                type="button"
                onClick={() => navigatePeriod(-1)}
                className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Periodo precedente"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goToday}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  isTodaySelected
                    ? theme.todayRing
                    : 'border-transparent text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'
                }`}
              >
                Oggi
              </button>
              <button
                type="button"
                onClick={() => navigatePeriod(1)}
                className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Periodo successivo"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="min-w-0">
              <DatePickerIT
                value={toLocalDateStr(selectedDate)}
                accentColor={cfg.accent}
                ariaLabel="Scegli giorno o settimana dal calendario"
                displayText={
                  subView === 'day'
                    ? selectedDateLabel
                    : `${formatJsDateIT(activeWeekDays[0])} – ${formatJsDateIT(activeWeekDays[6])}`
                }
                onChange={(iso) => {
                  const parsed = parseIsoDate(iso);
                  if (parsed) setSelectedDate(parsed);
                }}
                className="text-sm sm:text-base font-extrabold bg-slate-50/80 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700 py-1 px-2.5"
              />
              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 tabular-nums mt-0.5 pl-0.5">
                <Clock className="w-3 h-3 shrink-0" />
                <span>
                  Fascia {formatHour(startHour)}–{formatHour(endHour)}
                </span>
                {(isRescheduling || isLoadingRange) && (
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 font-semibold">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    {isRescheduling ? 'Aggiorno...' : 'Carico...'}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Toggle Giorno / Settimana */}
          <div className="inline-flex items-center bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800 self-start sm:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setSubView('day')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                subView === 'day'
                  ? theme.btnActive
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Giorno
            </button>
            <button
              type="button"
              onClick={() => setSubView('week')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                subView === 'week'
                  ? theme.btnActive
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Settimana
            </button>
          </div>
        </div>

        {/* Mini-strip settimanale con indicatori di carico e pallini pending */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 -mx-1 px-1">
          {activeWeekDays.map((day) => {
            const key = toLocalDateStr(day);
            const isSelected = isSameDay(day, selectedDate);
            const isToday = isSameDay(day, today);
            const load = dayLoadMap.get(key);
            const isClosedDay = computeDynamicAgendaHours(orari, day, staffIdNum).isClosed;

            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedDate(day)}
                className={`flex-1 min-w-[48px] py-1.5 px-1.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                  isSelected
                    ? theme.stripActive
                    : isToday
                    ? 'border-slate-300 dark:border-slate-600 bg-slate-100/80 dark:bg-slate-800/80 text-slate-900 dark:text-white'
                    : isClosedDay
                    ? 'border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 text-slate-500 hover:border-slate-300'
                    : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950/60 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span className={`text-[10px] font-semibold uppercase ${isSelected ? 'opacity-90' : 'text-slate-400'}`}>
                  {DAY_SHORT[day.getDay()]}
                </span>
                <span className="text-sm font-black tabular-nums leading-none">
                  {day.getDate()}
                </span>
                <div className="h-3 flex items-center justify-center gap-1 mt-0.5">
                  {load && load.total > 0 ? (
                    <>
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected
                            ? 'bg-white'
                            : load.overdue > 0
                            ? 'bg-rose-500 animate-pulse'
                            : load.pending > 0
                            ? 'bg-amber-500'
                            : theme.loadDot
                        }`}
                      />
                      <span
                        className={`text-[9px] font-extrabold tabular-nums leading-none ${
                          isSelected
                            ? 'text-white/95'
                            : load.overdue > 0
                            ? 'text-rose-600 dark:text-rose-400'
                            : load.pending > 0
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {load.pending > 0 ? `${load.pending}!` : load.total}
                      </span>
                    </>
                  ) : isClosedDay ? (
                    <span className={`text-[8px] font-bold uppercase ${isSelected ? 'text-white/80' : 'text-slate-400'}`}>
                      ch.
                    </span>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>

        {/* Filtro rapido operatori */}
        {professionisti.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 -mx-1 px-1">
            <Users className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-0.5" />
            <button
              type="button"
              onClick={() => setActiveStaff('all')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeStaff === 'all'
                  ? theme.pillActive
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {cfg.labels.operatorAll}
            </button>
            {professionisti.map((p) => {
              const idStr = String(p.id);
              const isAct = activeStaff === idStr;
              return (
                <button
                  key={idStr}
                  type="button"
                  onClick={() => setActiveStaff(idStr)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
                    isAct
                      ? theme.pillActive
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {p.colore && (
                    <span
                      className="w-2 h-2 rounded-full shrink-0 border border-white/50"
                      style={{ backgroundColor: isAct ? '#fff' : p.colore }}
                    />
                  )}
                  <span>{p.nome}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Avviso discreto giorno di chiusura (prenotazione libera comunque abilitata) */}
        {subView === 'day' && dayHours.isClosed && (
          <div className="flex items-start gap-2 px-3 py-2 rounded-xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-[11px] sm:text-xs text-amber-800 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500 mt-0.5" />
            <div className="min-w-0">
              <strong className="font-bold">Giorno di chiusura: </strong>
              <span>
                {dayHours.closedReason ||
                  'Puoi comunque inserire o spostare appuntamenti e ordini in qualsiasi fascia oraria.'}
              </span>
            </div>
          </div>
        )}
        {subView === 'day' && dayHours.usingFallback && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
            <Info className="w-3.5 h-3.5 shrink-0" />
            <span>
              Orari Hub non ancora configurati: griglia standard {formatHour(startHour)}–{formatHour(endHour)}.
            </span>
          </div>
        )}
      </div>

      {/* Griglia Calendario Scrollabile */}
      <div className="overflow-x-auto">
        <div
          className={
            subView === 'day'
              ? dayColumns.length > 2
                ? 'min-w-[680px]'
                : 'min-w-full'
              : 'min-w-[780px]'
          }
        >
          {/* Intestazione colonne */}
          <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/70 sticky top-0 z-20">
            <div className="w-12 sm:w-14 shrink-0 border-r border-slate-200 dark:border-slate-800" />
            {subView === 'day'
              ? dayColumns.map((col) => (
                  <div
                    key={col.id ?? 'unassigned'}
                    className="flex-1 min-w-[140px] py-2 px-2.5 border-r last:border-r-0 border-slate-200 dark:border-slate-800 flex items-center gap-2"
                  >
                    {col.colore && (
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: col.colore }}
                      />
                    )}
                    <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 truncate">
                      {col.name}
                    </span>
                  </div>
                ))
              : activeWeekDays.map((day) => {
                  const key = toLocalDateStr(day);
                  const isToday = isSameDay(day, today);
                  const isClosed = weekHours.closedDayKeys.has(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setSelectedDate(day);
                        setSubView('day');
                      }}
                      className={`flex-1 min-w-[100px] py-2 px-1.5 border-r last:border-r-0 border-slate-200 dark:border-slate-800 text-center cursor-pointer transition-colors hover:bg-white dark:hover:bg-slate-900 ${
                        isClosed ? 'bg-slate-100/70 dark:bg-slate-900/60' : ''
                      }`}
                    >
                      <div className="text-[10px] font-bold uppercase text-slate-400">
                        {DAY_SHORT[day.getDay()]} {isClosed ? '· chiuso' : ''}
                      </div>
                      <div
                        className={`text-xs font-black tabular-nums mt-0.5 inline-flex items-center justify-center w-6 h-6 rounded-full ${
                          isToday ? theme.btnActive : 'text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {day.getDate()}
                      </div>
                    </button>
                  );
                })}
          </div>

          {/* Corpo griglia oraria */}
          <div className="flex relative" style={{ height: `${totalHeightPx}px` }}>
            {/* Colonna ore */}
            <div className="w-12 sm:w-14 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 relative">
              {hoursList.map((hour, idx) => (
                <div
                  key={hour}
                  style={{ top: `${idx * HOUR_HEIGHT}px`, height: `${HOUR_HEIGHT}px` }}
                  className="absolute inset-x-0 border-b border-slate-200/70 dark:border-slate-800/70 px-1 pt-1 text-right"
                >
                  <span className="text-[10px] font-bold text-slate-400 tabular-nums">
                    {formatHour(hour)}
                  </span>
                </div>
              ))}
            </div>

            {/* Colonne contenuti */}
            <div className="flex-1 flex relative">
              {/* Linea "Ora attuale" */}
              {showNowLine &&
                (subView === 'week' || isTodaySelected) && (
                  <div
                    style={{ top: `${nowTopPx}px` }}
                    className={`absolute inset-x-0 h-[2px] z-20 pointer-events-none ${theme.nowLine}`}
                  >
                    <span className={`absolute -left-1 -top-[4px] w-2.5 h-2.5 rounded-full ${theme.nowLine}`} />
                  </div>
                )}

              {subView === 'day'
                ? dayColumns.map((col) => {
                    const dayKey = toLocalDateStr(selectedDate);
                    const colEvents = filteredRecords.filter((r) => {
                      if (!r.tms_inizio) return false;
                      const d = new Date(r.tms_inizio);
                      if (!isSameDay(d, selectedDate)) return false;
                      if (col.id === null) {
                        if (!r.id_professionista) return true;
                        return (
                          activeStaff === 'all' &&
                          !visibleStaffIds.has(Number(r.id_professionista))
                        );
                      }
                      return Number(r.id_professionista) === col.id;
                    });
                    const laidOut = layoutOverlappingEvents(colEvents, startHour);

                    return (
                      <div
                        key={col.id ?? 'unassigned'}
                        className={`flex-1 min-w-[140px] border-r last:border-r-0 border-slate-200 dark:border-slate-800 relative ${
                          dayHours.isClosed ? 'bg-slate-50/40 dark:bg-slate-950/30' : ''
                        }`}
                      >
                        {hoursList.map((hour) =>
                          QUARTER_SLOTS.map((minute) => {
                            const slotKey = `d-${col.id ?? 'u'}-${hour}-${minute}`;
                            const timeStr = `${String(hour).padStart(2, '0')}:${String(
                              minute
                            ).padStart(2, '0')}`;
                            const borderClass =
                              minute === 45
                                ? 'border-slate-200/90 dark:border-slate-800/90'
                                : minute === 15
                                ? 'border-dashed border-slate-200/70 dark:border-slate-800/70'
                                : 'border-dotted border-slate-200/45 dark:border-slate-800/45';
                            return (
                              <div
                                key={slotKey}
                                onClick={() => onNewAtSlot(dayKey, timeStr, col.id)}
                                onDragOver={(e) => {
                                  if (!isAdmin) return;
                                  e.preventDefault();
                                  setDragOverKey(slotKey);
                                }}
                                onDragLeave={() => setDragOverKey((k) => (k === slotKey ? null : k))}
                                onDrop={(e) => {
                                  e.preventDefault();
                                  void handleDropOnSlot(selectedDate, hour, minute, col.id);
                                }}
                                style={{ height: `${HOUR_HEIGHT / 4}px` }}
                                className={`border-b ${borderClass} cursor-pointer group/slot transition-colors relative ${
                                  dragOverKey === slotKey ? theme.dragOver : theme.slotHover
                                }`}
                              >
                                <span className="opacity-0 group-hover/slot:opacity-100 absolute right-1.5 top-0.5 text-[9px] leading-none font-bold text-slate-400 inline-flex items-center gap-0.5 pointer-events-none">
                                  <Plus className="w-2.5 h-2.5" />
                                  {timeStr}
                                </span>
                              </div>
                            );
                          })
                        )}

                        {laidOut.map((ev) => renderEventBlock(ev, dayKey))}
                      </div>
                    );
                  })
                : activeWeekDays.map((day) => {
                    const dayKey = toLocalDateStr(day);
                    const isClosed = weekHours.closedDayKeys.has(dayKey);
                    const dayEvents = filteredRecords.filter((r) => {
                      if (!r.tms_inizio) return false;
                      return isSameDay(new Date(r.tms_inizio), day);
                    });
                    const laidOut = layoutOverlappingEvents(dayEvents, startHour);

                    return (
                      <div
                        key={dayKey}
                        className={`flex-1 min-w-[100px] border-r last:border-r-0 border-slate-200 dark:border-slate-800 relative ${
                          isClosed ? 'bg-slate-50/50 dark:bg-slate-950/35' : ''
                        }`}
                      >
                        {hoursList.map((hour) =>
                          QUARTER_SLOTS.map((minute) => {
                            const slotKey = `w-${dayKey}-${hour}-${minute}`;
                            const timeStr = `${String(hour).padStart(2, '0')}:${String(
                              minute
                            ).padStart(2, '0')}`;
                            const borderClass =
                              minute === 45
                                ? 'border-slate-200/85 dark:border-slate-800/85'
                                : minute === 15
                                ? 'border-dashed border-slate-200/60 dark:border-slate-800/60'
                                : 'border-dotted border-slate-200/40 dark:border-slate-800/40';
                            return (
                              <div
                                key={slotKey}
                                title={timeStr}
                                onClick={() => onNewAtSlot(dayKey, timeStr, staffIdNum)}
                                onDragOver={(e) => {
                                  if (!isAdmin) return;
                                  e.preventDefault();
                                  setDragOverKey(slotKey);
                                }}
                                onDragLeave={() => setDragOverKey((k) => (k === slotKey ? null : k))}
                                onDrop={(e) => {
                                  e.preventDefault();
                                  void handleDropOnSlot(day, hour, minute);
                                }}
                                style={{ height: `${HOUR_HEIGHT / 4}px` }}
                                className={`border-b ${borderClass} cursor-pointer transition-colors ${
                                  dragOverKey === slotKey ? theme.dragOver : theme.slotHover
                                }`}
                              />
                            );
                          })
                        )}

                        {laidOut.map((ev) => renderEventBlock(ev, dayKey))}
                      </div>
                    );
                  })}
            </div>
          </div>
        </div>
      </div>

      {/* Sezione record senza orario pianificato */}
      {untimedRecords.length > 0 && (
        <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
          <div className="flex items-center gap-2 mb-2 text-xs font-extrabold text-slate-700 dark:text-slate-200">
            <CalendarClock className="w-4 h-4 text-slate-400" />
            <span>Senza orario ({untimedRecords.length})</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {untimedRecords.slice(0, 12).map((r) => (
              <button
                key={`untimed-${r.id}`}
                type="button"
                onClick={() => onSelectRecord(r)}
                className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors hover:shadow-xs ${theme.untimedBadge}`}
              >
                <span className="truncate max-w-[160px]">
                  {getClientLabel(r, cfg.labels.singular)}
                </span>
                {Number(r.totale || 0) > 0 && (
                  <span className="tabular-nums opacity-80">€{Number(r.totale).toFixed(2)}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
