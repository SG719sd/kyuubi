'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import {
  CalendarCheck,
  Clock,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  RefreshCw,
  UtensilsCrossed,
  ShoppingBag,
  Wrench,
  User,
  Copy,
} from 'lucide-react';
import { listClienteStoricoAllAction } from '@/server/actions/agenda.actions';
import type { AgendaRecord } from '@/server/repositories/agenda.repository';
import type { AgendaModule } from '@/lib/agenda/module-config';
import { PaginationBar } from '@/components/ui/pagination-bar';

interface ClientBookingsHistoryProps {
  hubId: string;
  rubricaId?: number | null;
  userId?: string | null;
  variant?: 'full' | 'compact';
  excludeBookingId?: number;
  excludeModule?: AgendaModule;
  accentColor?: 'indigo' | 'rose' | 'amber';
  defaultExpanded?: boolean;
  onCopyItems?: (record: AgendaRecord) => void;
  copyableItemTypes?: Array<'servizio' | 'prodotto' | 'piatto'>;
}

type CategoryFilter = 'tutte' | AgendaModule;

function getRecordFinalTotal(b: AgendaRecord): number {
  const itemsSum = (b.items || []).reduce(
    (sum, it) => sum + (Number(it.prezzo) || 0) * (it.quantita || 1),
    0
  );
  if (b.totale !== null && b.totale !== undefined) {
    return Number(b.totale);
  }
  if (b.prezzo !== null && b.prezzo !== undefined && Number(b.prezzo) > 0) {
    return Number(b.prezzo);
  }
  return itemsSum;
}

function getRecordItemsSum(b: AgendaRecord): number {
  const sum = (b.items || []).reduce(
    (acc, it) => acc + (Number(it.prezzo) || 0) * (it.quantita || 1),
    0
  );
  if (sum > 0) return sum;
  return Number(b.prezzo || 0);
}

function getStatusMeta(stato: string) {
  switch (stato) {
    case 'confermata':
      return {
        label: 'Confermata',
        dot: 'bg-blue-500',
        text: 'text-blue-700 dark:text-blue-300',
      };
    case 'completata':
      return {
        label: 'Completata',
        dot: 'bg-emerald-500',
        text: 'text-emerald-700 dark:text-emerald-300',
      };
    case 'cancellata':
      return {
        label: 'Cancellata',
        dot: 'bg-rose-500',
        text: 'text-rose-700 dark:text-rose-300',
      };
    default:
      return {
        label: 'In attesa',
        dot: 'bg-amber-500',
        text: 'text-amber-700 dark:text-amber-300',
      };
  }
}

function getModuleMeta(mod?: AgendaModule) {
  if (mod === 'comandi') {
    return {
      label: 'Comanda',
      badge: 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/70',
      icon: <UtensilsCrossed className="w-3.5 h-3.5 text-rose-500 shrink-0" />,
    };
  }
  if (mod === 'carrelli') {
    return {
      label: 'Carrello',
      badge: 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/70',
      icon: <ShoppingBag className="w-3.5 h-3.5 text-amber-500 shrink-0" />,
    };
  }
  return {
    label: 'Appuntamento',
    badge: 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/70',
    icon: <Wrench className="w-3.5 h-3.5 text-indigo-500 shrink-0" />,
  };
}

export default function ClientBookingsHistory({
  hubId,
  rubricaId,
  userId,
  variant = 'full',
  excludeBookingId,
  excludeModule,
  accentColor = 'indigo',
  defaultExpanded = true,
  onCopyItems,
  copyableItemTypes,
}: ClientBookingsHistoryProps) {
  const [bookings, setBookings] = useState<AgendaRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filter, setFilter] = useState<CategoryFilter>('tutte');
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [showAllCompact, setShowAllCompact] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const loadBookings = useCallback(async () => {
    if (!hubId || (!rubricaId && !userId)) {
      setBookings([]);
      setErrorMsg(null);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await listClienteStoricoAllAction(hubId, rubricaId, userId);
      if (res.success && Array.isArray(res.data)) {
        setBookings(res.data);
      } else {
        setErrorMsg(!res.success ? res.error : 'Impossibile caricare lo storico.');
      }
    } catch {
      setErrorMsg('Errore di rete nel recupero dello storico.');
    } finally {
      setLoading(false);
    }
  }, [hubId, rubricaId, userId]);

  useEffect(() => {
    setShowAllCompact(false);
    setFilter('tutte');
    setCurrentPage(1);
    void loadBookings();
  }, [loadBookings]);

  const isExcluded = useCallback(
    (b: AgendaRecord) => {
      if (!excludeBookingId || b.id !== excludeBookingId) return false;
      if (excludeModule && (b.module || 'prenotazioni') !== excludeModule) return false;
      return true;
    },
    [excludeBookingId, excludeModule]
  );

  const baseBookings = useMemo(
    () => bookings.filter((b) => !isExcluded(b)),
    [bookings, isExcluded]
  );

  const visibleBookings = useMemo(() => {
    if (filter === 'tutte') return baseBookings;
    return baseBookings.filter((b) => (b.module || 'prenotazioni') === filter);
  }, [baseBookings, filter]);

  const stats = useMemo(() => {
    const valid = visibleBookings.filter((b) => b.stato !== 'cancellata');
    const totalSpent = valid.reduce((sum, b) => sum + getRecordFinalTotal(b), 0);
    return {
      totalCount: baseBookings.length,
      activeCount: valid.length,
      totalSpent,
    };
  }, [visibleBookings, baseBookings]);

  const accentClasses =
    accentColor === 'rose'
      ? {
          text: 'text-rose-600 dark:text-rose-400',
          border: 'border-rose-200 dark:border-rose-900/50',
          tabActive: 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-2xs',
          copyBtn:
            'border-rose-200 dark:border-rose-800/70 bg-rose-50/80 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60',
        }
      : accentColor === 'amber'
      ? {
          text: 'text-amber-600 dark:text-amber-400',
          border: 'border-amber-200 dark:border-amber-900/50',
          tabActive: 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-2xs',
          copyBtn:
            'border-amber-200 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60',
        }
      : {
          text: 'text-indigo-600 dark:text-indigo-400',
          border: 'border-indigo-200 dark:border-indigo-900/50',
          tabActive: 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs',
          copyBtn:
            'border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60',
        };

  if (!rubricaId && !userId) return null;

  const totalPages = Math.max(1, Math.ceil(visibleBookings.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const itemsToRender =
    variant === 'compact'
      ? showAllCompact
        ? visibleBookings
        : visibleBookings.slice(0, 3)
      : visibleBookings.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div
      className={
        variant === 'compact'
          ? `min-w-0 max-w-full rounded-xl border ${accentClasses.border} bg-white dark:bg-slate-900 overflow-hidden`
          : 'min-w-0 max-w-full space-y-4'
      }
    >
      {variant === 'compact' ? (
        <button
          type="button"
          onClick={() => setIsExpanded((v) => !v)}
          className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer min-h-[44px]"
        >
          <div className="min-w-0 flex items-center gap-2">
            <CalendarCheck className={`w-4 h-4 shrink-0 ${accentClasses.text}`} />
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                Storico Cliente
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums truncate">
                {loading
                  ? 'Caricamento storico...'
                  : `${stats.totalCount} ${stats.totalCount === 1 ? 'registrazione' : 'registrazioni'} · € ${stats.totalSpent.toFixed(2)}`}
              </div>
            </div>
          </div>

          <span className="text-slate-400 shrink-0">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Prenotazioni & Ordini
              </div>
              <div className="text-lg font-extrabold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {loading ? '—' : stats.totalCount}
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Totale Speso
              </div>
              <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">
                {loading ? '—' : `€ ${stats.totalSpent.toFixed(2)}`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
            {([
              { id: 'tutte', label: 'Tutte' },
              { id: 'prenotazioni', label: 'Appuntamenti' },
              { id: 'carrelli', label: 'Carrelli' },
              { id: 'comandi', label: 'Comande' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFilter(tab.id);
                  setCurrentPage(1);
                }}
                className={`flex-1 py-2 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer min-h-[38px] whitespace-nowrap ${
                  filter === tab.id
                    ? accentClasses.tabActive
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {(variant === 'full' || isExpanded) && (
        <div
          className={
            variant === 'compact'
              ? 'border-t border-slate-100 dark:border-slate-800 px-3 py-2.5 space-y-2 bg-slate-50/60 dark:bg-slate-950/40'
              : 'space-y-2.5'
          }
        >
          {loading ? (
            <div className="space-y-2 py-1">
              {[1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="h-14 rounded-xl bg-slate-200/70 dark:bg-slate-800/70 animate-pulse"
                />
              ))}
            </div>
          ) : errorMsg ? (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span className="truncate">{errorMsg}</span>
              </div>
              <button
                type="button"
                onClick={() => void loadBookings()}
                className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800 text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Riprova</span>
              </button>
            </div>
          ) : itemsToRender.length === 0 ? (
            <div className="py-5 px-3 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400">
              {excludeBookingId
                ? 'Nessun altra prenotazione, carrello o comanda precedente per questo cliente.'
                : 'Nessuna registrazione trovata per questo cliente.'}
            </div>
          ) : (
            <div className={variant === 'compact' ? 'space-y-2 max-h-56 overflow-y-auto pr-0.5' : 'space-y-2.5'}>
              {itemsToRender.map((b) => {
                const start = b.tms_inizio ? new Date(b.tms_inizio) : null;
                const dateLabel = start
                  ? start.toLocaleDateString('it-IT', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })
                  : 'Senza data';
                const timeLabel = start
                  ? start.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
                  : '--:--';
                const status = getStatusMeta(b.stato);
                const modMeta = getModuleMeta(b.module);
                const finalTot = getRecordFinalTotal(b);
                const catalogSum = getRecordItemsSum(b);
                const hasCustomPrice =
                  catalogSum > 0 && Math.abs(finalTot - catalogSum) > 0.005;

                return (
                  <div
                    key={`${b.module || 'prenotazioni'}-${b.id}`}
                    className="p-2.5 sm:p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center flex-wrap gap-1.5 min-w-0">
                          {modMeta.icon}
                          <span className="text-xs font-bold text-slate-900 dark:text-white break-words">
                            {b.titolo || `${modMeta.label} #${b.id}`}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded-md border text-[9px] font-extrabold uppercase tracking-wide ${modMeta.badge}`}
                          >
                            {modMeta.label}
                          </span>
                        </div>

                        <div className="flex items-center flex-wrap gap-x-1.5 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                          <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {dateLabel} · {timeLabel}
                          </span>
                          <span>·</span>
                          <span className={`inline-flex items-center gap-1 font-semibold ${status.text}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                            {status.label}
                          </span>
                          {b.professionisti?.nome && (
                            <>
                              <span>·</span>
                              <span className="inline-flex items-center gap-1">
                                <User className="w-3 h-3 text-slate-400" />
                                {b.professionisti.nome}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="text-right shrink-0 tabular-nums">
                        <div className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                          € {finalTot.toFixed(2)}
                        </div>
                        {hasCustomPrice && (
                          <div className="text-[10px] text-slate-400 line-through">
                            € {catalogSum.toFixed(2)}
                          </div>
                        )}
                      </div>
                    </div>

                    {b.items && b.items.length > 0 && (
                      <div className="pt-1 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                        <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug min-w-0">
                          {b.items
                            .map((it) => {
                              const label =
                                it.titolo_item ||
                                (it.tipo === 'piatto'
                                  ? `Piatto #${it.id_item}`
                                  : it.tipo === 'prodotto'
                                  ? `Prodotto #${it.id_item}`
                                  : `Servizio #${it.id_item}`);
                              return `${it.quantita || 1}x ${label}`;
                            })
                            .join(' · ')}
                        </div>

                        {onCopyItems &&
                          (!copyableItemTypes ||
                            b.items.some((it) =>
                              copyableItemTypes.includes(
                                (it.tipo as 'servizio' | 'prodotto' | 'piatto') || 'servizio'
                              )
                            )) && (
                            <button
                              type="button"
                              onClick={() => onCopyItems(b)}
                              title="Carica queste voci mantenendo data e ora selezionate"
                              className={`shrink-0 px-2 py-1 rounded-lg border text-[10px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${accentClasses.copyBtn}`}
                            >
                              <Copy className="w-3 h-3" />
                              <span>Usa servizi</span>
                            </button>
                          )}
                      </div>
                    )}

                    {b.note && (
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 italic truncate">
                        Note: {b.note}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {variant === 'compact' && visibleBookings.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAllCompact((v) => !v)}
              className={`w-full py-2 text-xs font-bold ${accentClasses.text} hover:underline cursor-pointer text-center min-h-[36px]`}
            >
              {showAllCompact
                ? 'Mostra meno'
                : `Mostra tutte (${visibleBookings.length})`}
            </button>
          )}

          {variant === 'full' && (
            <PaginationBar
              totalItems={visibleBookings.length}
              currentPage={safePage}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setCurrentPage(1);
              }}
              pageSizeOptions={[10, 20, 40]}
              itemLabel="voci"
              accentColor={accentColor}
            />
          )}
        </div>
      )}
    </div>
  );
}
