'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import {
  Plus,
  Search,
  Phone,
  Mail,
  MapPin,
  User,
  Edit3,
  Trash2,
  ChevronLeft,
  ChevronRight,
  CalendarCheck,
  Loader2,
} from 'lucide-react';

const RubricaDrawer = dynamic(() => import('./rubrica-drawer'), {
  ssr: false,
});
import {
  deleteRubricaAction,
  listRubricaPaginatedAction,
} from '@/server/actions/rubrica.actions';
import type { RubricaPaginatedResult } from '@/server/repositories/rubrica.repository';
import { useConfirm, useToast } from '@/components/ui/feedback-provider';

export default function RubricaView({
  initialData,
  initialSearch = '',
  hubId,
  hubSlug,
  isAdmin,
}: {
  initialData: RubricaPaginatedResult;
  initialSearch?: string;
  hubId: string;
  hubSlug: string;
  isAdmin: boolean;
}) {
  const toast = useToast();
  const confirm = useConfirm();
  const [items, setItems] = useState<any[]>(initialData.items);
  const [totalItems, setTotalItems] = useState<number>(initialData.total);
  const [currentPage, setCurrentPage] = useState<number>(initialData.page);
  const [pageSize, setPageSize] = useState<number>(initialData.pageSize);
  const [search, setSearch] = useState<string>(initialSearch);
  const [isLoadingPage, setIsLoadingPage] = useState(false);

  const [selectedContatto, setSelectedContatto] = useState<any | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerInitialTab, setDrawerInitialTab] = useState<'dati' | 'storico'>('dati');

  const requestSeqRef = useRef(0);
  const lastFetchedSearchRef = useRef<string>(initialSearch);
  const deleteLockRef = useRef<Set<number>>(new Set());
  const [deletingIds, setDeletingIds] = useState<number[]>([]);

  // Sincronizza se cambiano i dati iniziali da SSR
  useEffect(() => {
    setItems(initialData.items);
    setTotalItems(initialData.total);
    setCurrentPage(initialData.page);
    setPageSize(initialData.pageSize);
    lastFetchedSearchRef.current = initialSearch;
  }, [initialData, initialSearch]);

  const syncUrlParams = useCallback((nextSearch: string, nextPage: number, nextSize: number) => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (nextSearch.trim()) {
      params.set('q', nextSearch.trim());
    } else {
      params.delete('q');
    }
    if (nextPage > 1) {
      params.set('page', String(nextPage));
    } else {
      params.delete('page');
    }
    if (nextSize !== 12) {
      params.set('pageSize', String(nextSize));
    } else {
      params.delete('pageSize');
    }
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', nextUrl);
  }, []);

  const fetchPage = useCallback(
    async (targetPage: number, targetSearch: string, targetSize: number) => {
      const seq = ++requestSeqRef.current;
      lastFetchedSearchRef.current = targetSearch;
      setIsLoadingPage(true);
      try {
        const res = await listRubricaPaginatedAction(hubId, {
          search: targetSearch,
          page: targetPage,
          pageSize: targetSize,
        });
        if (requestSeqRef.current !== seq) return;
        if (res.success && res.data) {
          setItems(res.data.items);
          setTotalItems(res.data.total);
          setCurrentPage(res.data.page);
          setPageSize(res.data.pageSize);
          syncUrlParams(targetSearch, res.data.page, res.data.pageSize);
        }
      } finally {
        if (requestSeqRef.current === seq) {
          setIsLoadingPage(false);
        }
      }
    },
    [hubId, syncUrlParams]
  );

  // Debounce ricerca lato server (280ms) solo quando il testo cambia davvero
  useEffect(() => {
    if (search === lastFetchedSearchRef.current) {
      return;
    }
    const timer = setTimeout(() => {
      void fetchPage(1, search, pageSize);
    }, 280);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = totalItems === 0 ? 0 : (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + items.length, totalItems);

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(1);
    void fetchPage(1, search, newSize);
  };

  const handleGoToPage = (targetPage: number) => {
    const clamped = Math.min(Math.max(1, targetPage), totalPages);
    setCurrentPage(clamped);
    void fetchPage(clamped, search, pageSize);
  };

  const handleOpenCreate = () => {
    setSelectedContatto(null);
    setDrawerInitialTab('dati');
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (contatto: any, tab: 'dati' | 'storico' = 'dati') => {
    setSelectedContatto(contatto);
    setDrawerInitialTab(tab);
    setIsDrawerOpen(true);
  };

  const handleDelete = async (id: number, nome: string) => {
    if (!isAdmin || deleteLockRef.current.has(id)) return;
    const confirmed = await confirm({
      title: 'Eliminare il contatto?',
      message: `"${nome}" verrà rimosso dalla rubrica dell’Hub.`,
      confirmLabel: 'Elimina',
      destructive: true,
    });
    if (!confirmed) return;
    deleteLockRef.current.add(id);
    setDeletingIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    try {
      const res = await deleteRubricaAction(id, hubSlug);
      if (res.success) {
        toast.success(`"${nome}" rimosso dalla rubrica`);
        const nextPage = items.length === 1 && safePage > 1 ? safePage - 1 : safePage;
        await fetchPage(nextPage, search, pageSize);
      } else {
        toast.error(res.error || 'Impossibile eliminare il contatto');
      }
    } catch (err) {
      toast.error(err, 'Errore di rete durante l’eliminazione');
    } finally {
      deleteLockRef.current.delete(id);
      setDeletingIds((prev) => prev.filter((item) => item !== id));
    }
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (safePage <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (safePage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', safePage - 1, safePage, safePage + 1, '...', totalPages);
      }
    }
    return pages;
  };

  return (
    <div className="space-y-6">
      {/* Toolbar Gestionale Mobile-First */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="relative w-full max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Cerca per nome, cognome, telefono o email..."
              className="w-full pl-9 pr-9 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder-slate-400 min-h-[42px]"
            />
            {isLoadingPage && (
              <Loader2 className="w-4 h-4 text-indigo-500 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
            )}
          </div>
          <div className="hidden sm:flex items-center gap-3 text-xs text-slate-500 font-medium px-1 shrink-0">
            <span>
              Totale: <span className="text-slate-900 dark:text-white font-bold tabular-nums">{totalItems}</span>
            </span>
            {totalItems > 12 && (
              <div className="flex items-center gap-1.5 border-l border-slate-200 dark:border-slate-800 pl-3">
                <span className="text-[11px] text-slate-400">Mostra:</span>
                <select
                  value={pageSize}
                  disabled={isLoadingPage}
                  onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value={12}>12</option>
                  <option value={24}>24</option>
                  <option value={48}>48</option>
                </select>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
          <div className="flex sm:hidden items-center gap-2 text-xs text-slate-500 font-medium">
            <span>
              Totale: <span className="text-slate-900 dark:text-white font-bold tabular-nums">{totalItems}</span>
            </span>
            {totalItems > 12 && (
              <select
                value={pageSize}
                disabled={isLoadingPage}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs rounded-lg px-2 py-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value={12}>12</option>
                <option value={24}>24</option>
                <option value={48}>48</option>
              </select>
            )}
          </div>

          {isAdmin && (
            <button
              onClick={handleOpenCreate}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-xs transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer min-h-[42px]"
            >
              <Plus className="w-4 h-4" />
              <span>Nuovo Contatto</span>
            </button>
          )}
        </div>
      </div>

      {/* Griglia Contatti */}
      {items.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-12 text-center shadow-xs">
          <User className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">Nessun contatto trovato</p>
          <p className="text-xs text-slate-400 mt-1">Aggiungi nuovi contatti o modifica la ricerca.</p>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 transition-opacity ${
            isLoadingPage ? 'opacity-60' : 'opacity-100'
          }`}
        >
          {items.map((contatto) => (
            <div
              key={contatto.id}
              className="group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 relative overflow-hidden"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-sm shrink-0 shadow-inner">
                      {(contatto.nome?.[0] || '?').toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                        {contatto.nome} {contatto.cognome || ''}
                      </h3>
                      <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                        {contatto.id_user && (
                          <span
                            className="text-[10px] font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-1.5 py-0.5 rounded-md flex items-center gap-1"
                            title={`Account utente collegato: ${contatto.id_user}`}
                          >
                            <User className="w-2.5 h-2.5" /> Utente collegato
                          </span>
                        )}
                        {!contatto.is_active && (
                          <span className="text-[10px] font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded-full">
                            Inattivo
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                  {contatto.telefono && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <a href={`tel:${contatto.telefono}`} className="hover:underline truncate text-slate-700 dark:text-slate-300">
                        {contatto.telefono}
                      </a>
                    </div>
                  )}

                  {contatto.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <a href={`mailto:${contatto.email}`} className="hover:underline truncate text-slate-700 dark:text-slate-300">
                        {contatto.email}
                      </a>
                    </div>
                  )}

                  {contatto.indirizzo && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span className="truncate text-slate-700 dark:text-slate-300">{contatto.indirizzo}</span>
                    </div>
                  )}

                  {contatto.note && (
                    <p className="text-[11px] bg-slate-50 dark:bg-slate-950/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 italic">
                      &ldquo;{contatto.note}&rdquo;
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(contatto, 'storico')}
                  className="px-3 py-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-950/70 rounded-xl transition-all cursor-pointer min-h-[40px] flex items-center gap-1.5"
                >
                  <CalendarCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>Storico</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(contatto, 'dati')}
                    className="p-2 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
                    title={isAdmin ? 'Modifica contatto' : 'Dettagli contatto'}
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      disabled={deletingIds.includes(contatto.id)}
                      onClick={() => handleDelete(contatto.id, `${contatto.nome} ${contatto.cognome || ''}`)}
                      className="p-2 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-all cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none"
                      title="Elimina"
                    >
                      {deletingIds.includes(contatto.id) ? (
                        <Loader2 className="w-4 h-4 animate-spin text-rose-500" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Barra di Paginazione */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-slate-900 px-5 py-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="text-xs text-slate-500 font-medium">
            Visualizzati <span className="font-bold text-slate-900 dark:text-white tabular-nums">{startIndex + 1}</span> -{' '}
            <span className="font-bold text-slate-900 dark:text-white tabular-nums">{endIndex}</span> di{' '}
            <span className="font-bold text-slate-900 dark:text-white tabular-nums">{totalItems}</span> contatti
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handleGoToPage(safePage - 1)}
              disabled={safePage <= 1 || isLoadingPage}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
              title="Pagina precedente"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1">
              {getPageNumbers().map((pageNum, idx) => {
                if (pageNum === '...') {
                  return (
                    <span key={`dots-${idx}`} className="px-2 text-xs text-slate-400">
                      ...
                    </span>
                  );
                }
                const isActive = pageNum === safePage;
                return (
                  <button
                    key={`page-${pageNum}`}
                    onClick={() => handleGoToPage(Number(pageNum))}
                    disabled={isLoadingPage}
                    className={`min-w-[36px] h-9 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => handleGoToPage(safePage + 1)}
              disabled={safePage >= totalPages || isLoadingPage}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
              title="Pagina successiva"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Drawer Form */}
      {isDrawerOpen && (
        <RubricaDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          hubId={hubId}
          hubSlug={hubSlug}
          contatto={selectedContatto}
          isAdmin={isAdmin}
          initialTab={drawerInitialTab}
          onSaved={() => void fetchPage(safePage, search, pageSize)}
        />
      )}
    </div>
  );
}