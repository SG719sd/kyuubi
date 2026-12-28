'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

export type DatePickerAccent = 'indigo' | 'amber' | 'rose';

const MONTH_NAMES = [
  'Gennaio',
  'Febbraio',
  'Marzo',
  'Aprile',
  'Maggio',
  'Giugno',
  'Luglio',
  'Agosto',
  'Settembre',
  'Ottobre',
  'Novembre',
  'Dicembre',
];

const WEEKDAYS_IT = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];

const ACCENT_STYLES: Record<
  DatePickerAccent,
  {
    icon: string;
    focus: string;
    selected: string;
    today: string;
    todayBtn: string;
  }
> = {
  indigo: {
    icon: 'text-indigo-500',
    focus: 'focus-visible:ring-indigo-500/25 focus-visible:border-indigo-500',
    selected: 'bg-indigo-600 text-white hover:bg-indigo-700 font-extrabold shadow-xs',
    today: 'border border-indigo-500 text-indigo-700 dark:text-indigo-300 font-bold',
    todayBtn: 'text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50',
  },
  amber: {
    icon: 'text-amber-500',
    focus: 'focus-visible:ring-amber-500/25 focus-visible:border-amber-500',
    selected: 'bg-amber-500 text-white hover:bg-amber-600 font-extrabold shadow-xs',
    today: 'border border-amber-500 text-amber-700 dark:text-amber-300 font-bold',
    todayBtn: 'text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/50',
  },
  rose: {
    icon: 'text-rose-500',
    focus: 'focus-visible:ring-rose-500/25 focus-visible:border-rose-500',
    selected: 'bg-rose-600 text-white hover:bg-rose-700 font-extrabold shadow-xs',
    today: 'border border-rose-500 text-rose-700 dark:text-rose-300 font-bold',
    todayBtn: 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50',
  },
};

export function toIsoDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseIsoDate(iso?: string | null): Date | null {
  if (!iso || typeof iso !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const day = Number(match[3]);
  const d = new Date(y, m - 1, day);
  if (Number.isNaN(d.getTime()) || d.getFullYear() !== y || d.getMonth() !== m - 1 || d.getDate() !== day) {
    return null;
  }
  d.setHours(0, 0, 0, 0);
  return d;
}

export function formatJsDateIT(d: Date): string {
  const day = String(d.getDate()).padStart(2, '0');
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const y = d.getFullYear();
  return `${day}/${m}/${y}`;
}

export function formatDateIT(iso?: string | null): string {
  const parsed = parseIsoDate(iso);
  if (!parsed) return '';
  return formatJsDateIT(parsed);
}

interface DatePickerITProps {
  value: string;
  onChange: (nextIso: string) => void;
  min?: string;
  max?: string;
  accentColor?: DatePickerAccent;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
  disabled?: boolean;
  id?: string;
  showIcon?: boolean;
  displayText?: string;
}

interface PopoverPos {
  top: number;
  left: number;
  width: number;
}

const POPOVER_WIDTH = 280;
const POPOVER_EST_HEIGHT = 316;

export function DatePickerIT({
  value,
  onChange,
  min,
  max,
  accentColor = 'indigo',
  placeholder = 'gg/mm/aaaa',
  className = '',
  ariaLabel = 'Seleziona data',
  disabled = false,
  id,
  showIcon = true,
  displayText,
}: DatePickerITProps) {
  const accent = ACCENT_STYLES[accentColor];
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<PopoverPos>({ top: 0, left: 0, width: POPOVER_WIDTH });

  const todayIso = useMemo(() => toIsoDateString(new Date()), []);
  const selectedDate = useMemo(() => parseIsoDate(value), [value]);

  const [viewYear, setViewYear] = useState(() => (selectedDate ?? new Date()).getFullYear());
  const [viewMonth, setViewMonth] = useState(() => (selectedDate ?? new Date()).getMonth());

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(POPOVER_WIDTH, vw - 16);

    let left = rect.left;
    if (left + width > vw - 8) {
      left = Math.max(8, rect.right - width);
    }
    if (left < 8) left = 8;

    const spaceBelow = vh - rect.bottom - 8;
    const top =
      spaceBelow >= POPOVER_EST_HEIGHT || rect.top < POPOVER_EST_HEIGHT
        ? Math.min(vh - POPOVER_EST_HEIGHT - 8, rect.bottom + 6)
        : Math.max(8, rect.top - POPOVER_EST_HEIGHT - 6);

    setPos({ top: Math.max(8, top), left, width });
  }, []);

  const handleToggle = () => {
    if (disabled) return;
    if (!open) {
      const base = selectedDate ?? new Date();
      setViewYear(base.getFullYear());
      setViewMonth(base.getMonth());
      updatePosition();
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (popoverRef.current?.contains(target)) return;
      setOpen(false);
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleScrollOrResize = () => updatePosition();

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [open, updatePosition]);

  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstOfMonth.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrev = new Date(viewYear, viewMonth, 0).getDate();

    const cells: Array<{ iso: string; day: number; inMonth: boolean }> = [];
    for (let i = startOffset - 1; i >= 0; i--) {
      const d = new Date(viewYear, viewMonth - 1, daysInPrev - i);
      cells.push({ iso: toIsoDateString(d), day: d.getDate(), inMonth: false });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(viewYear, viewMonth, day);
      cells.push({ iso: toIsoDateString(d), day, inMonth: true });
    }
    const remaining = (7 - (cells.length % 7)) % 7;
    for (let day = 1; day <= remaining; day++) {
      const d = new Date(viewYear, viewMonth + 1, day);
      cells.push({ iso: toIsoDateString(d), day: d.getDate(), inMonth: false });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const isDisabledDay = (iso: string) => {
    if (min && iso < min) return true;
    if (max && iso > max) return true;
    return false;
  };

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelect = (iso: string) => {
    if (isDisabledDay(iso)) return;
    onChange(iso);
    setOpen(false);
  };

  const displayLabel = displayText ?? (selectedDate ? formatJsDateIT(selectedDate) : placeholder);
  const todayDisabled = isDisabledDay(todayIso);

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        onClick={handleToggle}
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`inline-flex items-center justify-between gap-2 px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold tabular-nums transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 ${accent.focus} ${
          selectedDate
            ? 'text-slate-900 dark:text-white'
            : 'text-slate-400 dark:text-slate-500'
        } ${className}`}
      >
        <span className="inline-flex items-center gap-1.5 min-w-0">
          {showIcon && <Calendar className={`w-3.5 h-3.5 shrink-0 ${accent.icon}`} />}
          <span className="truncate">{displayLabel}</span>
        </span>
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label="Calendario selezione data"
            style={{ top: pos.top, left: pos.left, width: pos.width }}
            className="fixed z-[9999] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-3 space-y-2.5 text-slate-900 dark:text-slate-100"
          >
            {/* Header mese/anno */}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label="Mese precedente"
                className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-extrabold tracking-tight">
                {MONTH_NAMES[viewMonth]} {viewYear}
              </span>
              <button
                type="button"
                onClick={goNextMonth}
                aria-label="Mese successivo"
                className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Intestazioni giorni settimana */}
            <div className="grid grid-cols-7 gap-1 text-center">
              {WEEKDAYS_IT.map((wd) => (
                <div
                  key={wd}
                  className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500 py-0.5"
                >
                  {wd}
                </div>
              ))}
            </div>

            {/* Griglia giorni */}
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((cell) => {
                const isSelected = cell.iso === value;
                const isToday = cell.iso === todayIso;
                const isDisabled = isDisabledDay(cell.iso);

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => handleSelect(cell.iso)}
                    className={`h-8 rounded-lg text-xs tabular-nums transition-colors flex items-center justify-center ${
                      isDisabled
                        ? 'opacity-30 cursor-not-allowed'
                        : 'cursor-pointer'
                    } ${
                      isSelected
                        ? accent.selected
                        : isToday
                        ? `${accent.today} hover:bg-slate-100 dark:hover:bg-slate-800`
                        : cell.inMonth
                        ? 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium'
                        : 'text-slate-400 dark:text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>

            {/* Footer */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={todayDisabled}
                onClick={() => handleSelect(todayIso)}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${accent.todayBtn}`}
              >
                Oggi ({formatDateIT(todayIso)})
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-2 py-1 rounded-lg text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
              >
                Chiudi
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
