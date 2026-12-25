'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

export type PaginationAccent = 'indigo' | 'amber' | 'rose';

interface PaginationBarProps {
  totalItems: number;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: number[];
  itemLabel?: string;
  accentColor?: PaginationAccent;
  disabled?: boolean;
  className?: string;
}

const ACCENT_STYLES: Record<
  PaginationAccent,
  { activeBtn: string; ring: string }
> = {
  indigo: {
    activeBtn: 'bg-indigo-600 text-white shadow-xs',
    ring: 'focus:ring-indigo-500/30',
  },
  amber: {
    activeBtn: 'bg-amber-600 text-white shadow-xs',
    ring: 'focus:ring-amber-500/30',
  },
  rose: {
    activeBtn: 'bg-rose-600 text-white shadow-xs',
    ring: 'focus:ring-rose-500/30',
  },
};

function buildPageList(safePage: number, totalPages: number): (number | '...')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (safePage <= 3) {
    return [1, 2, 3, 4, '...', totalPages];
  }
  if (safePage >= totalPages - 2) {
    return [1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }
  return [1, '...', safePage - 1, safePage, safePage + 1, '...', totalPages];
}

export function PaginationBar({
  totalItems,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [12, 24, 48],
  itemLabel = 'elementi',
  accentColor = 'indigo',
  disabled = false,
  className = '',
}: PaginationBarProps) {
  if (totalItems === 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const showSizeSelect = !!onPageSizeChange && totalItems > Math.min(...pageSizeOptions);

  if (totalPages <= 1 && !showSizeSelect) return null;

  const accent = ACCENT_STYLES[accentColor];
  const pages = buildPageList(safePage, totalPages);

  return (
    <div
      className={`flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-slate-900 px-4 sm:px-5 py-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs w-full min-w-0 ${className}`}
    >
      {/* Riepilogo + Selettore quantità per pagina */}
      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
        <span className="tabular-nums">
          <span className="font-bold text-slate-900 dark:text-white">{startIndex + 1}</span>
          {' - '}
          <span className="font-bold text-slate-900 dark:text-white">{endIndex}</span>
          {' di '}
          <span className="font-bold text-slate-900 dark:text-white">{totalItems}</span>{' '}
          {itemLabel}
        </span>

        {showSizeSelect && (
          <label className="inline-flex items-center gap-1.5 sm:border-l sm:border-slate-200 dark:sm:border-slate-800 sm:pl-2.5">
            <span className="text-[11px] text-slate-400">Mostra</span>
            <select
              value={pageSize}
              disabled={disabled}
              aria-label="Elementi per pagina"
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className={`bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-lg px-2 py-1 focus:outline-none focus:ring-2 ${accent.ring} cursor-pointer disabled:opacity-50`}
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {/* Controlli pagina */}
      {totalPages > 1 && (
        <nav
          aria-label="Paginazione elenco"
          className="flex items-center gap-1.5 shrink-0"
        >
          <button
            type="button"
            onClick={() => onPageChange(safePage - 1)}
            disabled={safePage <= 1 || disabled}
            aria-label="Pagina precedente"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Versione compatta smartphone */}
          <span className="sm:hidden px-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 tabular-nums">
            {safePage} / {totalPages}
          </span>

          {/* Numeri completi tablet/desktop */}
          <div className="hidden sm:flex items-center gap-1">
            {pages.map((pageNum, idx) => {
              if (pageNum === '...') {
                return (
                  <span key={`dots-${idx}`} className="px-1.5 text-xs text-slate-400">
                    …
                  </span>
                );
              }
              const isActive = pageNum === safePage;
              return (
                <button
                  key={`page-${pageNum}`}
                  type="button"
                  onClick={() => onPageChange(pageNum)}
                  disabled={disabled}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-w-[36px] h-9 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center tabular-nums ${
                    isActive
                      ? accent.activeBtn
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onPageChange(safePage + 1)}
            disabled={safePage >= totalPages || disabled}
            aria-label="Pagina successiva"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </nav>
      )}
    </div>
  );
}
