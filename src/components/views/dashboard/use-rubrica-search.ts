'use client';

import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { searchRubricaAction } from '@/server/actions/rubrica.actions';

interface UseRubricaSearchParams {
  hubId: string;
  initialClients: any[];
  searchQuery: string;
  isSearchOpen: boolean;
}

export function useRubricaSearch({
  hubId,
  initialClients,
  searchQuery,
  isSearchOpen,
}: UseRubricaSearchParams) {
  const [clientiList, setClientiList] = useState<any[]>(initialClients);
  const [remoteResults, setRemoteResults] = useState<any[] | null>(null);
  const [isSearchingClients, setIsSearchingClients] = useState(false);
  const requestSeqRef = useRef(0);

  // Sincronizza clientiList quando cambiano le props SSR preservando contatti selezionati/aggiunti di recente
  useEffect(() => {
    setClientiList((prev) => {
      if (!prev || prev.length === 0) return initialClients;
      const incomingIds = new Set(initialClients.map((c) => c.id));
      const extras = prev.filter((c) => !incomingIds.has(c.id));
      return [...extras, ...initialClients];
    });
  }, [initialClients]);

  const addClientToCache = useCallback((client: any) => {
    if (!client?.id) return;
    setClientiList((prev) => {
      const exists = prev.some((c) => c.id === client.id);
      if (exists) {
        return prev.map((c) => (c.id === client.id ? client : c));
      }
      return [client, ...prev];
    });
  }, []);

  // Debounced server search quando l'utente digita nella ricerca cliente
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!isSearchOpen || !trimmed) {
      setRemoteResults(null);
      setIsSearchingClients(false);
      return;
    }

    const seq = ++requestSeqRef.current;
    setIsSearchingClients(true);

    const timer = setTimeout(async () => {
      try {
        const res = await searchRubricaAction(hubId, trimmed, 20);
        if (requestSeqRef.current !== seq) return;
        if (res.success && Array.isArray(res.data)) {
          setRemoteResults(res.data);
          // Unisci i risultati trovati nella cache locale così currentClient risolve sempre
          if (res.data.length > 0) {
            setClientiList((prev) => {
              const existingIds = new Set(prev.map((c) => c.id));
              const newOnes = res.data!.filter((c: any) => !existingIds.has(c.id));
              return newOnes.length > 0 ? [...prev, ...newOnes] : prev;
            });
          }
        }
      } finally {
        if (requestSeqRef.current === seq) {
          setIsSearchingClients(false);
        }
      }
    }, 250);

    return () => {
      clearTimeout(timer);
    };
  }, [hubId, searchQuery, isSearchOpen]);

  const filteredClienti = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return clientiList.slice(0, 8);

    const localMatches = clientiList.filter((c) => {
      const full = `${c.nome || ''} ${c.cognome || ''}`.toLowerCase();
      const tel = (c.telefono || '').toLowerCase();
      const email = (c.email || '').toLowerCase();
      return full.includes(q) || tel.includes(q) || email.includes(q);
    });

    if (!remoteResults) {
      return localMatches.slice(0, 20);
    }

    // Dai priorità ai risultati server e completa con eventuali match locali appena creati
    const seen = new Set(remoteResults.map((c) => c.id));
    return [...remoteResults, ...localMatches.filter((c) => !seen.has(c.id))].slice(0, 20);
  }, [clientiList, remoteResults, searchQuery]);

  return {
    clientiList,
    setClientiList,
    filteredClienti,
    isSearchingClients,
    addClientToCache,
  };
}
