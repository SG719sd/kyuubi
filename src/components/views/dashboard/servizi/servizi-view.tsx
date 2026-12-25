'use client';

import { useState, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { PaginationBar } from '@/components/ui/pagination-bar';

const ServizioDrawer = dynamic(() => import('./servizio-drawer'), {
  ssr: false,
});
import { 
  Search, 
  Plus, 
  LayoutGrid, 
  List, 
  AlignJustify, 
  X, 
  Filter,
  Layers,
  Clock,
  UserCheck
} from 'lucide-react';
import { ImageFallback } from '@/components/ui/image-fallback';
import { Servizio } from '@/lib/validations/servizi';
import { CatalogFlags } from '../catalog-flags';

type ViewMode = 'grid' | 'list' | 'text';

interface ServiziViewProps {
  servizi: Servizio[];
  hubId: string;
  hubSlug: string;
  isAdmin: boolean;
}

export default function ServiziView({
  servizi,
  hubId,
  hubSlug,
  isAdmin,
}: ServiziViewProps) {
  // Stati Filtri e Vista
  const [search, setSearch] = useState('');
  const [selectedCategoria, setSelectedCategoria] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [operatorFilter, setOperatorFilter] = useState<'all' | 'required' | 'optional'>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [groupByCategory, setGroupByCategory] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);

  // Drawer
  const [selectedServizio, setSelectedServizio] = useState<Servizio | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Estrazione Categorie uniche
  const categorie = useMemo(() => {
    const setCat = new Set<string>();
    servizi.forEach((s) => {
      if (s.categoria?.trim()) setCat.add(s.categoria.trim());
    });
    return Array.from(setCat).sort();
  }, [servizi]);

  // Pipeline di Filtraggio Client-Side
  const filteredServizi = useMemo(() => {
    return servizi.filter((s) => {
      // 1. Ricerca testuale (titolo, categoria, note)
      const q = search.trim().toLowerCase();
      if (q) {
        const matchTitle = s.titolo?.toLowerCase().includes(q);
        const matchCat = s.categoria?.toLowerCase().includes(q);
        const matchNotes = s.note?.toLowerCase().includes(q);
        if (!matchTitle && !matchCat && !matchNotes) return false;
      }

      // 2. Filtro Categoria
      if (selectedCategoria !== 'all') {
        const catName = s.categoria?.trim() || 'Senza Categoria';
        if (catName !== selectedCategoria) return false;
      }

      // 3. Filtro Stato Attivo
      if (statusFilter === 'active' && !s.is_active) return false;
      if (statusFilter === 'inactive' && s.is_active) return false;

      // 4. Filtro Operatore
      if (operatorFilter === 'required' && !s.richiede_operatore) return false;
      if (operatorFilter === 'optional' && s.richiede_operatore) return false;

      return true;
    });
  }, [servizi, search, selectedCategoria, statusFilter, operatorFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedCategoria, statusFilter, operatorFilter, groupByCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredServizi.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedServizi = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredServizi.slice(start, start + pageSize);
  }, [filteredServizi, safePage, pageSize]);

  // Raggruppamento Dinamico per Categoria applicato alla pagina corrente
  const groupedServizi = useMemo(() => {
    if (!groupByCategory) return null;
    const map = new Map<string, Servizio[]>();

    paginatedServizi.forEach((s) => {
      const key = s.categoria?.trim() || 'Senza Categoria';
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(s);
    });

    return Array.from(map.entries());
  }, [paginatedServizi, groupByCategory]);

  const hasActiveFilters = 
    search !== '' || 
    selectedCategoria !== 'all' || 
    statusFilter !== 'all' || 
    operatorFilter !== 'all';

  const resetFilters = () => {
    setSearch('');
    setSelectedCategoria('all');
    setStatusFilter('all');
    setOperatorFilter('all');
  };

  const handleOpenCreate = () => {
    setSelectedServizio(null);
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (servizio: Servizio) => {
    setSelectedServizio(servizio);
    setIsDrawerOpen(true);
  };

  return (
    <div className="space-y-5">
      {/* TOOLBAR SUPERIORE */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
        
        {/* Riga 1: Ricerca, Toggle Vista & Bottone Azione */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          
          {/* Input Ricerca */}
          <div className="relative flex-1 w-full min-w-0 md:min-w-[240px]">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              aria-label="Cerca per titolo, categoria o note"
              placeholder="Cerca per titolo, categoria o note..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all min-h-[42px]"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Controlli di Vista e Azioni */}
          <div className="flex flex-wrap items-center justify-between md:justify-end gap-2 w-full md:w-auto min-w-0">
            
            {/* Bottone Toggle Raggruppa per Categoria */}
            <button
              onClick={() => setGroupByCategory(!groupByCategory)}
              className={`p-2.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-all min-h-[42px] cursor-pointer shrink-0 ${
                groupByCategory 
                  ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400' 
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
              }`}
              title="Raggruppa visivamente per categoria"
            >
              <Layers className="w-4 h-4" />
              <span className="hidden sm:inline">Raggruppa</span>
            </button>

            {/* Switch Vista 3 Modalità */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800 shrink-0">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === 'grid' 
                    ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-white shadow-xs' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
                title="Vista a Card"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === 'list' 
                    ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-white shadow-xs' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
                title="Vista a Lista Compatta"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('text')}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === 'text' 
                    ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-white shadow-xs' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
                title="Vista Solo Testo (Densità Alta)"
              >
                <AlignJustify className="w-4 h-4" />
              </button>
            </div>

            {isAdmin && (
              <button
                onClick={handleOpenCreate}
                className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-xs transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer min-h-[42px]"
              >
                <Plus className="w-4 h-4" />
                <span>Nuovo Servizio</span>
              </button>
            )}
          </div>
        </div>

        {/* Riga 2: Filtri Dropdown a Tendina */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium mr-1 w-full sm:w-auto">
            <Filter className="w-3.5 h-3.5" />
            <span>Filtri:</span>
          </div>

          {/* Select Categoria */}
          <select
            value={selectedCategoria}
            onChange={(e) => setSelectedCategoria(e.target.value)}
            className="w-full sm:w-auto max-w-full min-w-0 px-3 py-2 sm:py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="all">Tutte le Categorie</option>
            {categorie.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Select Operatore */}
          <select
            value={operatorFilter}
            onChange={(e) => setOperatorFilter(e.target.value as any)}
            className="w-full sm:w-auto max-w-full min-w-0 px-3 py-2 sm:py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="all">Operatore: Tutti</option>
            <option value="required">Operatore Richiesto</option>
            <option value="optional">Operatore Opzionale</option>
          </select>

          {/* Select Stato Attivo */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="w-full sm:w-auto max-w-full min-w-0 px-3 py-2 sm:py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="all">Stato: Tutti</option>
            <option value="active">Solo Attivi</option>
            <option value="inactive">Solo Disattivati</option>
          </select>

          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="text-xs text-rose-600 hover:text-rose-700 dark:text-rose-400 font-medium px-2 py-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all cursor-pointer"
            >
              Reset Filtri
            </button>
          )}

          <div className="ml-auto text-xs text-slate-500 font-medium">
            Totale: <span className="text-slate-900 dark:text-white font-bold tabular-nums">{filteredServizi.length}</span>
          </div>
        </div>
      </div>

      {/* CONTENUTO LISTA */}
      {groupByCategory && groupedServizi ? (
        <div className="space-y-8">
          {groupedServizi.map(([groupName, items]) => (
            <div key={groupName} className="space-y-3">
              <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  {groupName}
                </h2>
                <span className="text-xs font-semibold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full">
                  {items.length}
                </span>
              </div>
              <RenderServiziList items={items} viewMode={viewMode} isAdmin={isAdmin} onEdit={handleOpenEdit} />
            </div>
          ))}
        </div>
      ) : (
        <RenderServiziList items={paginatedServizi} viewMode={viewMode} isAdmin={isAdmin} onEdit={handleOpenEdit} />
      )}

      <PaginationBar
        totalItems={filteredServizi.length}
        currentPage={safePage}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
        pageSizeOptions={[12, 24, 48]}
        itemLabel="servizi"
        accentColor="indigo"
      />

      {filteredServizi.length === 0 && (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs space-y-2">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Nessun servizio trovato con i filtri correnti.</p>
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="text-xs text-indigo-600 hover:underline font-semibold cursor-pointer"
            >
              Rimuovi i filtri e riprova
            </button>
          )}
        </div>
      )}

      {isDrawerOpen && (
        <ServizioDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          hubId={hubId}
          hubSlug={hubSlug}
          initialData={selectedServizio}
        />
      )}
    </div>
  );
}

// COMPONENTE HELPER PER RENDERING DELLE 3 VISTE SERVIZI
function RenderServiziList({
  items,
  viewMode,
  isAdmin,
  onEdit,
}: {
  items: Servizio[];
  viewMode: ViewMode;
  isAdmin: boolean;
  onEdit: (servizio: Servizio) => void;
}) {
  if (items.length === 0) return null;

  // 1. VISTA CARD (Grid)
  if (viewMode === 'grid') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((serv) => (
          <div
            key={serv.id}
            className="group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 relative overflow-hidden"
          >
            {serv.preferito && (
              <div className="absolute top-4 right-4">
                <span className="text-amber-500 text-xs bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full font-medium" title="Preferito">★</span>
              </div>
            )}

            <div className={`flex items-start gap-3.5 ${serv.preferito ? 'pr-8' : ''}`}>
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 overflow-hidden flex items-center justify-center shrink-0 shadow-inner font-bold text-indigo-600 dark:text-indigo-400">
                <ImageFallback
                  src={serv.immagine || undefined}
                  alt={serv.titolo}
                  fallbackType="servizio"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">{serv.titolo}</h3>
                <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium mt-0.5 truncate">
                  {serv.categoria || 'Generale'}
                </p>
              </div>
            </div>

            <CatalogFlags
              isActive={serv.is_active}
              pubblico={serv.pubblico}
              prenotabile={serv.prenotabile}
            />

            {/* Prezzo, Durata e Operatore */}
            <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-950/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px]">Prezzo</span>
                <strong className="text-slate-900 dark:text-white font-bold tabular-nums">
                  € {(Number(serv.prezzo) || 0).toFixed(2)}
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Durata & Operatore</span>
                <strong className="text-slate-800 dark:text-slate-200 font-bold flex items-center gap-1">
                  <span>{serv.tempo_minuti ?? 0}m</span>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <span className={serv.richiede_operatore ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}>
                    {serv.richiede_operatore ? 'Op. Req' : 'Opz.'}
                  </span>
                </strong>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-medium truncate max-w-[150px]">
                {serv.note || 'Nessuna nota'}
              </span>

              {isAdmin && (
                <button
                  onClick={() => onEdit(serv)}
                  className="px-3 py-1 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 hover:text-indigo-600 text-slate-700 dark:text-slate-300 rounded-xl font-semibold transition-all shadow-2xs cursor-pointer"
                >
                  Modifica
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // 2. VISTA LISTA COMPATTA (Con miniatura)
  if (viewMode === 'list') {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden shadow-xs">
        {items.map((serv) => (
          <div key={serv.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-all">
            
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 overflow-hidden flex items-center justify-center shrink-0">
                <ImageFallback
                  src={serv.immagine || undefined}
                  alt={serv.titolo}
                  fallbackType="servizio"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-xs text-slate-900 dark:text-white truncate">{serv.titolo}</h3>
                  {serv.preferito && <span className="text-amber-500 text-xs">★</span>}
                  <CatalogFlags
                    isActive={serv.is_active}
                    pubblico={serv.pubblico}
                    prenotabile={serv.prenotabile}
                    compact
                  />
                </div>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
                  <span className="text-indigo-600 dark:text-indigo-400 font-medium">{serv.categoria || 'Generale'}</span>
                  <span className="flex items-center gap-0.5 text-slate-400">
                    <Clock className="w-3 h-3" /> {serv.tempo_minuti ?? 0} min
                  </span>
                  {serv.richiede_operatore && (
                    <span className="flex items-center gap-0.5 text-indigo-500 font-medium">
                      <UserCheck className="w-3 h-3" /> Operatore
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 shrink-0 pl-13 sm:pl-0">
              <div className="text-left sm:text-right">
                <div className="text-slate-900 dark:text-white font-bold text-xs tabular-nums">
                  € {(Number(serv.prezzo) || 0).toFixed(2)}
                </div>
              </div>

              {isAdmin && (
                <button
                  onClick={() => onEdit(serv)}
                  className="px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs border border-slate-200 dark:border-slate-700 hover:border-indigo-500 hover:text-indigo-600 text-slate-700 dark:text-slate-300 rounded-lg font-medium transition-all cursor-pointer shrink-0"
                >
                  Modifica
                </button>
              )}
            </div>

          </div>
        ))}
      </div>
    );
  }

  // 3. VISTA SOLO TESTO (Massima densità gestionale)
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase text-[10px] font-semibold">
              <th className="py-2.5 px-4">Titolo</th>
              <th className="py-2.5 px-4">Categoria</th>
              <th className="py-2.5 px-4">Flag</th>
              <th className="py-2.5 px-4 text-center">Durata</th>
              <th className="py-2.5 px-4 text-center">Operatore</th>
              <th className="py-2.5 px-4 text-right">Prezzo</th>
              {isAdmin && <th className="py-2.5 px-4 text-right">Azioni</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((serv) => (
              <tr key={serv.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-all">
                <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-white">
                  {serv.titolo} {serv.preferito && <span className="text-amber-500">★</span>}
                </td>
                <td className="py-2.5 px-4 text-slate-500">
                  {serv.categoria || 'Generale'}
                </td>
                <td className="py-2.5 px-4">
                  <CatalogFlags
                    isActive={serv.is_active}
                    pubblico={serv.pubblico}
                    prenotabile={serv.prenotabile}
                    compact
                  />
                </td>
                <td className="py-2.5 px-4 text-center font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                  {serv.tempo_minuti ?? 0} min
                </td>
                <td className="py-2.5 px-4 text-center">
                  <span className={`font-semibold px-2 py-0.5 rounded-full text-[10px] ${
                    serv.richiede_operatore 
                      ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400' 
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}>
                    {serv.richiede_operatore ? 'Richiesto' : 'Opzionale'}
                  </span>
                </td>
                <td className="py-2.5 px-4 text-right font-bold text-slate-900 dark:text-white tabular-nums">
                  € {(Number(serv.prezzo) || 0).toFixed(2)}
                </td>
                {isAdmin && (
                  <td className="py-2.5 px-4 text-right">
                    <button
                      onClick={() => onEdit(serv)}
                      className="text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 font-semibold cursor-pointer"
                    >
                      Modifica
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}