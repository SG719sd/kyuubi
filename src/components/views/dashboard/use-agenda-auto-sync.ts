'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { syncPrenotazioniAction } from '@/server/actions/prenotazioni.actions';
import { PrenotazioneWithDetails } from '@/server/repositories/prenotazioni.repository';

interface UseAgendaAutoSyncOptions {
  hubId: string;
  initialSignature?: string | null;
  hasLoadedFullHistory: boolean;
  isPaused?: boolean;
  intervalMs?: number;
  minResumeGapMs?: number;
  onSyncSuccess: (payload: {
    items: PrenotazioneWithDetails[];
    windowStart?: string;
    windowEnd?: string;
  }) => void;
}

export function useAgendaAutoSync({
  hubId,
  initialSignature,
  hasLoadedFullHistory,
  isPaused = false,
  intervalMs = 60_000,
  minResumeGapMs = 15_000,
  onSyncSuccess,
}: UseAgendaAutoSyncOptions) {
  const signatureRef = useRef<string | null>(initialSignature ?? null);
  const fullHistoryRef = useRef(hasLoadedFullHistory);
  const isPausedRef = useRef(isPaused);
  const onSyncSuccessRef = useRef(onSyncSuccess);
  const syncLockRef = useRef(false);
  const lastCheckAtRef = useRef<number>(0);

  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    fullHistoryRef.current = hasLoadedFullHistory;
  }, [hasLoadedFullHistory]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    onSyncSuccessRef.current = onSyncSuccess;
  }, [onSyncSuccess]);

  useEffect(() => {
    if (initialSignature) {
      signatureRef.current = initialSignature;
      const now = Date.now();
      lastCheckAtRef.current = now;
      setLastSyncedAt(new Date(now));
    }
  }, [initialSignature]);

  const executeSync = useCallback(
    async (force = false) => {
      if (!hubId || syncLockRef.current) return;
      if (!force && isPausedRef.current) return;
      if (!force && typeof document !== 'undefined' && document.visibilityState === 'hidden') return;

      syncLockRef.current = true;
      setIsSyncing(true);
      try {
        const res = await syncPrenotazioniAction(hubId, {
          knownSignature: signatureRef.current,
          fullHistory: fullHistoryRef.current,
        });

        if (!res.success) return;

        const now = Date.now();
        lastCheckAtRef.current = now;
        setLastSyncedAt(new Date(now));

        if (res.changed && 'items' in res && Array.isArray(res.items)) {
          if (!force && isPausedRef.current) return;
          signatureRef.current = res.signature;
          onSyncSuccessRef.current({
            items: res.items,
            windowStart: res.windowStart,
            windowEnd: res.windowEnd,
          });
        } else if (res.signature) {
          signatureRef.current = res.signature;
        }
      } catch {
        // Errore transitorio di rete: riproverà al prossimo intervallo
      } finally {
        syncLockRef.current = false;
        setIsSyncing(false);
      }
    },
    [hubId]
  );

  useEffect(() => {
    if (!hubId) return;

    if (lastCheckAtRef.current === 0) {
      const now = Date.now();
      lastCheckAtRef.current = now;
      setLastSyncedAt((prev) => prev ?? new Date(now));
    }

    const intervalId = window.setInterval(() => {
      void executeSync(false);
    }, intervalMs);

    const handleVisibilityChange = () => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastCheckAtRef.current < minResumeGapMs) return;
      void executeSync(false);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [hubId, intervalMs, minResumeGapMs, executeSync]);

  const syncNow = useCallback(() => executeSync(true), [executeSync]);

  return { lastSyncedAt, isSyncing, syncNow };
}
