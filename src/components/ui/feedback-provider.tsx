'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
} from 'lucide-react';
import { getFriendlyErrorMessage } from '@/lib/errors/friendly-error';

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: number;
  variant: ToastVariant;
  message: string;
  durationMs: number;
}

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

interface ToastApi {
  show: (variant: ToastVariant, message: string, durationMs?: number) => void;
  success: (message: string, durationMs?: number) => void;
  error: (err: unknown, fallback?: string) => void;
  info: (message: string, durationMs?: number) => void;
  warning: (message: string, durationMs?: number) => void;
  dismiss: (id: number) => void;
}

interface FeedbackContextValue {
  toast: ToastApi;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

const MAX_TOASTS = 3;

const VARIANT_STYLES: Record<
  ToastVariant,
  { wrap: string; icon: React.ReactNode; bar: string }
> = {
  success: {
    wrap: 'bg-white/95 dark:bg-slate-900/95 border-emerald-200 dark:border-emerald-800/80 text-slate-900 dark:text-slate-100',
    icon: <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />,
    bar: 'bg-emerald-500',
  },
  error: {
    wrap: 'bg-white/95 dark:bg-slate-900/95 border-rose-200 dark:border-rose-800/80 text-slate-900 dark:text-slate-100',
    icon: <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />,
    bar: 'bg-rose-500',
  },
  warning: {
    wrap: 'bg-white/95 dark:bg-slate-900/95 border-amber-200 dark:border-amber-800/80 text-slate-900 dark:text-slate-100',
    icon: <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />,
    bar: 'bg-amber-500',
  },
  info: {
    wrap: 'bg-white/95 dark:bg-slate-900/95 border-indigo-200 dark:border-indigo-800/80 text-slate-900 dark:text-slate-100',
    icon: <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />,
    bar: 'bg-indigo-500',
  },
};

function ToastCard({
  item,
  onDismiss,
}: {
  item: ToastItem;
  onDismiss: (id: number) => void;
}) {
  const [paused, setPaused] = useState(false);
  const style = VARIANT_STYLES[item.variant];

  useEffect(() => {
    if (paused) return;
    const t = window.setTimeout(() => onDismiss(item.id), item.durationMs);
    return () => window.clearTimeout(t);
  }, [item.id, item.durationMs, onDismiss, paused]);

  return (
    <div
      role={item.variant === 'error' ? 'alert' : 'status'}
      aria-live={item.variant === 'error' ? 'assertive' : 'polite'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`pointer-events-auto relative overflow-hidden w-full sm:w-[340px] max-w-[calc(100vw-2rem)] rounded-2xl border backdrop-blur-md shadow-xl shadow-slate-900/10 dark:shadow-black/40 p-3 pr-2.5 flex items-start gap-2.5 transition-all animate-in fade-in-0 slide-in-from-bottom-2 duration-150 ${style.wrap}`}
    >
      <span className={`absolute left-0 top-0 bottom-0 w-1 ${style.bar}`} />
      {style.icon}
      <p className="text-xs font-semibold leading-snug flex-1 min-w-0 break-words pt-0.5">
        {item.message}
      </p>
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        aria-label="Chiudi notifica"
        className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextIdRef = useRef(1);

  const [confirmState, setConfirmState] = useState<{
    options: ConfirmOptions;
    resolve: (value: boolean) => void;
  } | null>(null);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const show = useCallback((variant: ToastVariant, message: string, durationMs?: number) => {
    const clean = message.trim();
    if (!clean) return;
    const id = nextIdRef.current++;
    const duration =
      durationMs ?? (variant === 'error' ? 5500 : variant === 'warning' ? 4500 : 3400);

    setToasts((prev) => {
      // Evita duplicati identici già visibili
      const deduped = prev.filter((t) => !(t.variant === variant && t.message === clean));
      const next = [...deduped, { id, variant, message: clean, durationMs: duration }];
      return next.slice(-MAX_TOASTS);
    });
  }, []);

  const toast = useMemo<ToastApi>(
    () => ({
      show,
      success: (msg, ms) => show('success', msg, ms),
      error: (err, fallback) => show('error', getFriendlyErrorMessage(err, fallback), 5500),
      info: (msg, ms) => show('info', msg, ms),
      warning: (msg, ms) => show('warning', msg, ms),
      dismiss,
    }),
    [show, dismiss]
  );

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setConfirmState({ options, resolve });
    });
  }, []);

  const closeConfirm = useCallback((answer: boolean) => {
    setConfirmState((curr) => {
      curr?.resolve(answer);
      return null;
    });
  }, []);

  // Supporto tasto Esc per chiudere la modale di conferma
  useEffect(() => {
    if (!confirmState) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeConfirm(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmState, closeConfirm]);

  const contextValue = useMemo(() => ({ toast, confirm }), [toast, confirm]);

  return (
    <FeedbackContext.Provider value={contextValue}>
      {children}

      {/* Container Toast globale: su mobile sta sopra il FAB "+" */}
      {toasts.length > 0 && (
        <div
          aria-label="Notifiche"
          className="fixed bottom-24 sm:bottom-5 left-4 right-4 sm:left-auto sm:right-5 z-[100] flex flex-col items-center sm:items-end gap-2 pointer-events-none"
        >
          {toasts.map((item) => (
            <ToastCard key={item.id} item={item} onDismiss={dismiss} />
          ))}
        </div>
      )}

      {/* Modale di conferma custom (sostituisce window.confirm) */}
      {confirmState && (
        <div
          className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/50 backdrop-blur-xs animate-in fade-in-0 duration-150"
          role="dialog"
          aria-modal="true"
          aria-labelledby="kyuubi-confirm-title"
          onClick={() => closeConfirm(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md bg-white dark:bg-slate-900 border-t sm:border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl shadow-2xl p-5 space-y-4 pb-7 sm:pb-5 animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-150"
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  confirmState.options.destructive
                    ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200/80 dark:border-rose-800/70'
                    : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/80 dark:border-indigo-800/70'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <h3
                  id="kyuubi-confirm-title"
                  className="text-base font-extrabold text-slate-900 dark:text-white leading-tight"
                >
                  {confirmState.options.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {confirmState.options.message}
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => closeConfirm(false)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                {confirmState.options.cancelLabel || 'Annulla'}
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => closeConfirm(true)}
                className={`w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold text-white transition-colors cursor-pointer shadow-xs ${
                  confirmState.options.destructive
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {confirmState.options.confirmLabel || 'Conferma'}
              </button>
            </div>
          </div>
        </div>
      )}
    </FeedbackContext.Provider>
  );
}

const FALLBACK_TOAST: ToastApi = {
  show: () => {},
  success: () => {},
  error: () => {},
  info: () => {},
  warning: () => {},
  dismiss: () => {},
};

export function useToast(): ToastApi {
  const ctx = useContext(FeedbackContext);
  return ctx?.toast ?? FALLBACK_TOAST;
}

export function useConfirm(): (options: ConfirmOptions) => Promise<boolean> {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    return async () => false;
  }
  return ctx.confirm;
}
