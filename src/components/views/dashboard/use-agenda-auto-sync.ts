'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { syncAgendaAction } from '@/server/actions/agenda.actions';
import type { AgendaRecord } from '@/server/repositories/agenda.repository';
import type { AgendaModule } from '@/lib/agenda/module-config';

interface UseAgendaAutoSyncOptions {
  module: AgendaModule;
  hubId: string;
  initialSignature?: string | null;
  windowStart?: string | null;
  windowEnd?: string | null;
  isPaused?: boolean;
  intervalMs?: number;
  minResumeGapMs?: number;
  onMigrationRequired?: (required: boolean) => void;
  onSyncSuccess: (payload: {
    items: AgendaRecord[];
    windowStart?: string;
    windowEnd?: string;
    windowTruncated?: boolean;
  }) => void;
}

export function useAgendaAutoSync({
  module,
  hubId,
  initialSignature,
  windowStart,
  windowEnd,
  isPaused = false,
  intervalMs = 60_000,
  minResumeGapMs = 15_000,
  onMigrationRequired,
  onSyncSuccess,
}: UseAgendaAutoSyncOptions) {
  const signatureRef = useRef<string | null>(initialSignature ?? null);
  const windowStartRef = useRef<string | null>(windowStart ?? null);
  const windowEndRef = useRef<string | null>(windowEnd ?? null);
  const isPausedRef = useRef(isPaused);
  const onSyncSuccessRef = useRef(onSyncSuccess);
  const onMigrationRequiredRef = useRef(onMigrationRequired);
  const syncLockRef = useRef(false);
  const lastCheckAtRef = useRef<number>(0);

  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    windowStartRef.current = windowStart ?? null;
  }, [windowStart]);

  useEffect(() => {
    windowEndRef.current = windowEnd ?? null;
  }, [windowEnd]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    onSyncSuccessRef.current = onSyncSuccess;
  }, [onSyncSuccess]);

  useEffect(() => {
    onMigrationRequiredRef.current = onMigrationRequired;
  }, [onMigrationRequired]);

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
        const res = await syncAgendaAction(module, hubId, {
          knownSignature: signatureRef.current,
          windowStart: windowStartRef.current,
          windowEnd: windowEndRef.current,
        });

        if (!res.success) return;

        const now = Date.now();
        lastCheckAtRef.current = now;
        setLastSyncedAt(new Date(now));

        if ('migrationRequired' in res && res.migrationRequired) {
          onMigrationRequiredRef.current?.(true);
          signatureRef.current = res.signature || 'migration-pending';
          return;
        }
        onMigrationRequiredRef.current?.(false);

        if (res.changed && 'items' in res && Array.isArray(res.items)) {
          if (!force && isPausedRef.current) return;
          signatureRef.current = res.signature;
          onSyncSuccessRef.current({
            items: res.items,
            windowStart: res.windowStart,
            windowEnd: res.windowEnd,
            windowTruncated: 'windowTruncated' in res ? Boolean(res.windowTruncated) : false,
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
    [module, hubId]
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
