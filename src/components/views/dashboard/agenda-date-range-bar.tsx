'use client';

import { Calendar, Loader2, X, LayoutGrid, List, Table2 } from 'lucide-react';
import type { PaginationAccent } from '@/components/ui/pagination-bar';
import type { AgendaListLayout } from '@/lib/agenda/module-config';

export type RangePreset = 'oggi' | '7gg' | 'ultimi7' | 'mese' | 'finestra' | 'custom';

export function toLocalDateInput(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getPresetDateRange(preset: Exclude<RangePreset, 'custom'>): {
  from: string;
  to: string;
} {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (preset === 'oggi') {
    const s = toLocalDateInput(today);
    return { from: s, to: s };
  }
  if (preset === '7gg') {
    const end = new Date(today);
    end.setDate(end.getDate() + 6);
    return { from: toLocalDateInput(today), to: toLocalDateInput(end) };
  }
  if (preset === 'ultimi7') {
    const start = new Date(today);
    start.setDate(start.getDate() - 6);
    return { from: toLocalDateInput(start), to: toLocalDateInput(today) };
  }
  if (preset === 'mese') {
    const start = new Date(today.getFullYear(), today.getMonth(), 1);
    const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    return { from: toLocalDateInput(start), to: toLocalDateInput(end) };
  }
  // 'finestra': -7 / +30 giorni
  const start = new Date(today);
  start.setDate(start.getDate() - 7);
  const end = new Date(today);
  end.setDate(end.getDate() + 30);
  return { from: toLocalDateInput(start), to: toLocalDateInput(end) };
}

export function localRangeToIsoBounds(from: string, to: string): {
  startIso: string;
  endIso: string;
} | null {
  if (!from || !to) return null;
  const [fy, fm, fd] = from.split('-').map(Number);
  const [ty, tm, td] = to.split('-').map(Number);
  if (!fy || !fm || !fd || !ty || !tm || !td) return null;

  const start = new Date(fy, fm - 1, fd, 0, 0, 0, 0);
  const end = new Date(ty, tm - 1, td, 23, 59, 59, 999);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
  if (start.getTime() > end.getTime()) {
    const swappedStart = new Date(ty, tm - 1, td, 0, 0, 0, 0);
    const swappedEnd = new Date(fy, fm - 1, fd, 23, 59, 59, 999);
    return { startIso: swappedStart.toISOString(), endIso: swappedEnd.toISOString() };
  }
  return { startIso: start.toISOString(), endIso: end.toISOString() };
}

const ACCENT: Record<
  PaginationAccent,
  { activeChip: string; focus: string; icon: string; toggleActive: string }
> = {
  indigo: {
    activeChip: 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
    focus: 'focus:ring-indigo-500/20 focus:border-indigo-500',
    icon: 'text-indigo-500',
    toggleActive: 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-2xs',
  },
  amber: {
    activeChip: 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    focus: 'focus:ring-amber-500/20 focus:border-amber-500',
    icon: 'text-amber-500',
    toggleActive: 'bg-white dark:bg-slate-800 text-amber-600 dark:text-amber-400 shadow-2xs',
  },
  rose: {
    activeChip: 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
    focus: 'focus:ring-rose-500/20 focus:border-rose-500',
    icon: 'text-rose-500',
    toggleActive: 'bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-400 shadow-2xs',
  },
};

const PRESETS: Array<{ id: Exclude<RangePreset, 'custom'>; label: string }> = [
  { id: 'oggi', label: 'Oggi' },
  { id: '7gg', label: 'Prossimi 7 gg' },
  { id: 'ultimi7', label: 'Ultimi 7 gg' },
  { id: 'mese', label: 'Questo mese' },
  { id: 'finestra', label: '-7 / +30 gg' },
];

interface AgendaDateRangeBarProps {
  accentColor: PaginationAccent;
  activePreset: RangePreset;
  dateFrom: string;
  dateTo: string;
  isLoadingRange: boolean;
  groupByDate?: boolean;
  layout?: AgendaListLayout;
  onPresetSelect: (preset: Exclude<RangePreset, 'custom'>) => void;
  onRangeChange: (from: string, to: string) => void;
  onGroupByDateChange?: (grouped: boolean) => void;
  onLayoutChange?: (layout: AgendaListLayout) => void;
  filteredCount: number;
  filteredTotal: number;
  pendingCount: number;
  countLabel: string;
}

export function AgendaDateRangeBar({
  accentColor,
  activePreset,
  dateFrom,
  dateTo,
  isLoadingRange,
  groupByDate = true,
  layout,
  onPresetSelect,
  onRangeChange,
  onGroupByDateChange,
  onLayoutChange,
  filteredCount,
  filteredTotal,
  pendingCount,
  countLabel,
}: AgendaDateRangeBarProps) {
  const accent = ACCENT[accentColor];
  const currentLayout: AgendaListLayout = layout ?? (groupByDate ? 'grouped' : 'list');
  const selectLayout = (next: AgendaListLayout) => {
    if (onLayoutChange) {
      onLayoutChange(next);
    } else if (onGroupByDateChange) {
      onGroupByDateChange(next === 'grouped');
    }
  };

  return (
    <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800 min-w-0">
      {/* Riga preset rapidi + toggle raggruppamento */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap min-w-0">
          {PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onPresetSelect(preset.id)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? accent.activeChip
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Toggle Per data / Lista / Tabella */}
        <div className="inline-flex items-center bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/80 dark:border-slate-800 shrink-0 self-start sm:self-auto max-w-full overflow-x-auto">
          <button
            type="button"
            onClick={() => selectLayout('grouped')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              currentLayout === 'grouped'
                ? accent.toggleActive
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
            title="Raggruppa i risultati per giornata"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Per data</span>
          </button>
          <button
            type="button"
            onClick={() => selectLayout('list')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              currentLayout === 'list'
                ? accent.toggleActive
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
            title="Lista continua compatta"
          >
            <List className="w-3.5 h-3.5" />
            <span>Lista</span>
          </button>
          {onLayoutChange && (
            <button
              type="button"
              onClick={() => selectLayout('table')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                currentLayout === 'table'
                  ? accent.toggleActive
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
              title="Tabella densa allineata (ideale su desktop)"
            >
              <Table2 className="w-3.5 h-3.5" />
              <span>Tabella</span>
            </button>
          )}
        </div>
      </div>

      {/* Riga intervallo personalizzato Dal / Al + riepilogo compatto */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-xs min-w-0">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-semibold shrink-0">
            <Calendar className={`w-3.5 h-3.5 ${accent.icon}`} />
            <span>Dal</span>
          </div>
          <input
            type="date"
            value={dateFrom}
            max={dateTo || undefined}
            aria-label="Data inizio intervallo"
            onChange={(e) => onRangeChange(e.target.value, dateTo || e.target.value)}
            className={`min-w-0 flex-1 sm:flex-initial px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 ${accent.focus} tabular-nums`}
          />

          <span className="text-slate-400 font-semibold shrink-0">al</span>
          <input
            type="date"
            value={dateTo}
            min={dateFrom || undefined}
            aria-label="Data fine intervallo"
            onChange={(e) => onRangeChange(dateFrom || e.target.value, e.target.value)}
            className={`min-w-0 flex-1 sm:flex-initial px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 ${accent.focus} tabular-nums`}
          />

          {activePreset === 'custom' && (
            <button
              type="button"
              onClick={() => onPresetSelect('finestra')}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Ripristina intervallo predefinito (-7 / +30 giorni)"
              aria-label="Ripristina intervallo"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {isLoadingRange && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
              <Loader2 className={`w-3.5 h-3.5 animate-spin ${accent.icon}`} />
              <span>Carico periodo…</span>
            </span>
          )}
        </div>

        {/* Riepilogo KPI del periodo selezionato */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] tabular-nums">
          <span className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
            <strong className="text-slate-900 dark:text-white">{filteredCount}</strong> {countLabel}
          </span>
          {pendingCount > 0 && (
            <span className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 text-amber-700 dark:text-amber-300 font-semibold">
              {pendingCount} in attesa
            </span>
          )}
          {filteredTotal > 0 && (
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 font-bold">
              € {filteredTotal.toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
