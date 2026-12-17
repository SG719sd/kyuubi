'use client';

import {
  Power,
  PowerOff,
  Globe,
  EyeOff,
  CheckCircle2,
  XCircle,
  CalendarCheck,
  CalendarOff,
} from 'lucide-react';

interface CatalogFlagsProps {
  isActive?: boolean | null;
  pubblico?: boolean | null;
  isDisponibile?: boolean | null;
  hasDisponibile?: boolean;
  prenotabile?: boolean | null;
  hasPrenotabile?: boolean;
  compact?: boolean;
}

export function CatalogFlags({
  isActive,
  pubblico,
  isDisponibile,
  hasDisponibile = false,
  prenotabile,
  hasPrenotabile = true,
  compact = false,
}: CatalogFlagsProps) {
  const active = Boolean(isActive);
  const isPublic = pubblico !== false;
  const disponibile = Boolean(isDisponibile);
  const isPrenotabile = Boolean(prenotabile);

  const badgeBase = compact
    ? 'inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[10px] font-medium leading-none whitespace-nowrap'
    : 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-semibold leading-tight whitespace-nowrap';

  const iconClass = compact ? 'w-2.5 h-2.5 shrink-0' : 'w-3 h-3 shrink-0';

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {/* Flag Attivo / Disattivo */}
      <span
        className={`${badgeBase} ${
          active
            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200/70 dark:border-emerald-800/50'
            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
        }`}
        title={active ? 'Elemento attivo' : 'Elemento disattivato'}
      >
        {active ? <Power className={iconClass} /> : <PowerOff className={iconClass} />}
        <span>{active ? 'Attivo' : 'Disattivo'}</span>
      </span>

      {/* Flag Pubblico / Privato */}
      <span
        className={`${badgeBase} ${
          isPublic
            ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 border-sky-200/70 dark:border-sky-800/50'
            : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200/70 dark:border-amber-800/50'
        }`}
        title={isPublic ? 'Visibile pubblicamente nella vetrina' : 'Privato (nascosto al pubblico)'}
      >
        {isPublic ? <Globe className={iconClass} /> : <EyeOff className={iconClass} />}
        <span>{isPublic ? 'Pubblico' : 'Privato'}</span>
      </span>

      {/* Flag Disponibile / Esaurito (solo se presente, es. Piatti) */}
      {hasDisponibile && (
        <span
          className={`${badgeBase} ${
            disponibile
              ? 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-400 border-teal-200/70 dark:border-teal-800/50'
              : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200/70 dark:border-rose-800/50'
          }`}
          title={disponibile ? 'Disponibile per ordini' : 'Temporaneamente esaurito'}
        >
          {disponibile ? (
            <CheckCircle2 className={iconClass} />
          ) : (
            <XCircle className={iconClass} />
          )}
          <span>{disponibile ? 'Disponibile' : 'Esaurito'}</span>
        </span>
      )}

      {/* Flag Prenotabile */}
      {hasPrenotabile && (
        <span
          className={`${badgeBase} ${
            isPrenotabile
              ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border-indigo-200/70 dark:border-indigo-800/50'
              : 'bg-slate-100/80 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-slate-200/80 dark:border-slate-700/60'
          }`}
          title={isPrenotabile ? 'Prenotabile / ordinabile online' : 'Non prenotabile'}
        >
          {isPrenotabile ? (
            <CalendarCheck className={iconClass} />
          ) : (
            <CalendarOff className={iconClass} />
          )}
          <span>{isPrenotabile ? 'Prenotabile' : 'Non prenot.'}</span>
        </span>
      )}
    </div>
  );
}
