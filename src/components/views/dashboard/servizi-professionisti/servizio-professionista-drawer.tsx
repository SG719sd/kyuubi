'use client';

import { useState, useEffect, useTransition, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { X, UserCheck, RotateCcw } from 'lucide-react';
import {
  saveProfessionistaServizioAction,
  deleteProfessionistaServizioAction,
} from '@/server/actions/professionisti-servizi.actions';
import { useConfirm, useToast } from '@/components/ui/feedback-provider';

export default function ServizioProfessionistaDrawer({
  isOpen,
  onClose,
  hubId,
  hubSlug,
  idProfessionista,
  servizio,
}: {
  isOpen: boolean;
  onClose: () => void;
  hubId: string;
  hubSlug: string;
  idProfessionista: number;
  servizio: any;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const actionLockRef = useRef(false);
  const isBusy = isSubmitting || isResetting || isPending;
  const toast = useToast();
  const confirm = useConfirm();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const custom = servizio?.custom;

  const [useCustomPrezzo, setUseCustomPrezzo] = useState(false);
  const [prezzoCustom, setPrezzoCustom] = useState<number>(0);

  const [useCustomTempo, setUseCustomTempo] = useState(false);
  const [tempoCustom, setTempoCustom] = useState<number>(0);

  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (servizio) {
      const c = servizio.custom;
      const hasPrezzo = c?.prezzo_personalizzato !== null && c?.prezzo_personalizzato !== undefined;
      const hasTempo = c?.tempo_minuti_personalizzato !== null && c?.tempo_minuti_personalizzato !== undefined;

      setUseCustomPrezzo(hasPrezzo);
      setPrezzoCustom(hasPrezzo ? c.prezzo_personalizzato : servizio.prezzo);

      setUseCustomTempo(hasTempo);
      setTempoCustom(hasTempo ? c.tempo_minuti_personalizzato : servizio.tempo_minuti);

      setIsActive(c ? Boolean(c.is_active) : true);
    }
    setErrorMsg(null);
    actionLockRef.current = false;
    setIsSubmitting(false);
    setIsResetting(false);
  }, [servizio, isOpen]);

  if (!isOpen || !servizio) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (actionLockRef.current) return;
    actionLockRef.current = true;
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const payload = {
        id_hub: hubId,
        id_professionista: idProfessionista,
        id_servizio: servizio.id,
        prezzo_personalizzato: useCustomPrezzo ? Number(prezzoCustom) : null,
        tempo_minuti_personalizzato: useCustomTempo ? Number(tempoCustom) : null,
        is_active: isActive,
      };

      const res = await saveProfessionistaServizioAction(payload, hubSlug);

      if (!res.success) {
        setErrorMsg(res.error || 'Errore durante il salvataggio');
        actionLockRef.current = false;
        setIsSubmitting(false);
        return;
      }

      startTransition(() => {
        router.refresh();
        onClose();
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Errore imprevisto durante il salvataggio');
      actionLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleReset = async () => {
    if (!custom?.id || actionLockRef.current) return;
    const confirmed = await confirm({
      title: 'Ripristinare il listino base?',
      message: 'Verranno rimosse prezzo e durata personalizzati per questo professionista.',
      confirmLabel: 'Ripristina',
      destructive: true,
    });
    if (!confirmed) return;
    actionLockRef.current = true;
    setIsResetting(true);
    setErrorMsg(null);

    try {
      const res = await deleteProfessionistaServizioAction(custom.id, hubSlug);
      if (!res.success) {
        const msg = res.error || 'Errore durante il ripristino';
        setErrorMsg(msg);
        toast.error(msg);
        actionLockRef.current = false;
        setIsResetting(false);
        return;
      }

      toast.success('Impostazioni predefinite ripristinate');
      startTransition(() => {
        router.refresh();
        onClose();
      });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Errore imprevisto durante il ripristino');
      toast.error(err, 'Errore imprevisto durante il ripristino');
      actionLockRef.current = false;
      setIsResetting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end overflow-hidden">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" 
        onClick={() => {
          if (!isBusy) onClose();
        }} 
      />

      <div className="relative z-10 w-full max-w-full sm:max-w-md h-full bg-white dark:bg-slate-900 shadow-2xl flex flex-col justify-between border-l border-slate-200 dark:border-slate-800 overflow-x-hidden">
          
          {/* Header */}
          <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center gap-3 bg-slate-50/50 dark:bg-slate-950/50 shrink-0">
            <div className="min-w-0">
              <h2 className="font-bold text-slate-900 dark:text-white text-base tracking-tight flex items-center gap-2 truncate">
                <UserCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span className="truncate">Personalizza {servizio.titolo}</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                Override tariffe e tempistiche per lo staff
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isBusy}
              className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center transition-all shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Form */}
          <form id="prof-servizio-form" onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5 overflow-y-auto overflow-x-hidden flex-1 min-w-0 text-xs">
            {errorMsg && (
              <div className="p-3.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-400 rounded-2xl font-medium">
                {errorMsg}
              </div>
            )}

            {/* Status Abilitato */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800 rounded-xl">
              <label className="flex justify-between items-center cursor-pointer select-none">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Servizio erogato da questo professionista
                </span>
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded-md border-slate-300 dark:border-slate-700 dark:bg-slate-900 focus:ring-indigo-500"
                />
              </label>
            </div>

            {/* Custom Prezzo */}
            <div className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-4">
              <label className="flex items-center justify-between cursor-pointer select-none">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Prezzo Personalizzato</span>
                <input
                  type="checkbox"
                  checked={useCustomPrezzo}
                  onChange={(e) => setUseCustomPrezzo(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded-md border-slate-300 dark:border-slate-700 dark:bg-slate-900 focus:ring-indigo-500"
                />
              </label>

              {useCustomPrezzo ? (
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-slate-500 dark:text-slate-400 font-bold">€</span>
                  <input
                    type="number"
                    step="0.01"
                    value={prezzoCustom}
                    onChange={(e) => setPrezzoCustom(parseFloat(e.target.value) || 0)}
                    className="w-full border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  />
                </div>
              ) : (
                <p className="text-[11px] text-slate-400 dark:text-slate-500 italic">
                  Usa prezzo standard Hub (€ {Number(servizio.prezzo).toFixed(2)})
                </p>
              )}
            </div>

            {/* Custom Durata */}
            <div className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-4">
              <label className="flex items-center justify-between cursor-pointer select-none">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Durata Personalizzata</span>
                <input
                  type="checkbox"
                  checked={useCustomTempo}
                  onChange={(e) => setUseCustomTempo(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded-md border-slate-300 dark:border-slate-700 dark:bg-slate-900 focus:ring-indigo-500"
                />
              </label>

              {useCustomTempo ? (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="number"
                    value={tempoCustom}
                    onChange={(e) => setTempoCustom(parseInt(e.target.value) || 0)}
                    className="w-full border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  />
                  <span className="text-slate-500 dark:text-slate-400 font-medium">minuti</span>
                </div>
              ) : (
                <p className="text-[11px] text-slate-400 dark:text-slate-500 italic">
                  Usa durata standard Hub ({servizio.tempo_minuti} min)
                </p>
              )}
            </div>
          </form>

          {/* Footer */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
            {custom ? (
              <button
                type="button"
                onClick={handleReset}
                disabled={isBusy}
                aria-label="Ripristina valori predefiniti"
                className="px-3 py-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-xl font-semibold transition-all flex items-center gap-1.5 shrink-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isResetting ? 'Ripristino...' : 'Ripristina Default'}</span>
              </button>
            ) : <div />}

            <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end min-w-0">
              <button
                type="button"
                onClick={onClose}
                disabled={isBusy}
                className="flex-1 sm:flex-none px-4 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-semibold hover:bg-white dark:hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none text-center cursor-pointer"
              >
                Annulla
              </button>
              <button
                type="submit"
                form="prof-servizio-form"
                disabled={isBusy}
                className="flex-1 sm:flex-none px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none text-center cursor-pointer"
              >
                {isSubmitting || isPending ? 'Salvataggio...' : 'Salva'}
              </button>
            </div>
          </div>

      </div>
    </div>
  );
}