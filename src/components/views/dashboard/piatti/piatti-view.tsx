'use client';

import { useState, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { PaginationBar } from '@/components/ui/pagination-bar';
import { 
  Search, 
  Plus, 
  LayoutGrid, 
  List, 
  AlignJustify, 
  X, 
  Filter,
  Layers
} from 'lucide-react';
import { ImageFallback } from '@/components/ui/image-fallback';
import { PiattoItem } from '@/lib/validations/piatti';
import { CatalogFlags } from '../catalog-flags';

const PiattoDrawer = dynamic(() => import('./piatto-drawer'), {
  ssr: false,
});


type ViewMode = 'grid' | 'list' | 'text';

interface PiattiViewProps {
  piatti: PiattoItem[];
  hubId: string;
  hubSlug: string;
  isAdmin: boolean;
}

export default function PiattiView({
  piatti,
  hubId,
  hubSlug,
  isAdmin,
}: PiattiViewProps) {
  // Stai e Filtri
  const [search, setSearch] = useState('');
  const [selectedCategoria, setSelectedCategoria] = useState<string>('all');
  const [disponibilitaFilter, setDisponibilitaFilter] = useState<'all' | 'disponibile' | 'esaurito'>('all');
  const [dietaryFilter, setDietaryFilter] = useState<'all' | 'vegetariano' | 'vegano' | 'gluten_free'>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [groupByCategory, setGroupByCategory] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);

  // Drawer
  const [selectedPiatto, setSelectedPiatto] = useState<PiattoItem | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Estrazione lista unica categorie per dropdown
  const categorie = useMemo(() => {
    const setCat = new Set<string>();
    piatti.forEach((p) => {
      if (p.categoria?.trim()) setCat.add(p.categoria.trim());
    });
    return Array.from(setCat).sort();
  }, [piatti]);

  // Pipeline di Filtraggio Client-Side
  const filteredPiatti = useMemo(() => {
    return piatti.filter((p) => {
      // 1. Ricerca testuale su titolo, categoria e ingredienti
      const q = search.trim().toLowerCase();
      if (q) {
        const matchTitle = p.titolo?.toLowerCase().includes(q);
        const matchCat = p.categoria?.toLowerCase().includes(q);
        const matchIngr = p.ingredienti?.toLowerCase().includes(q);
        if (!matchTitle && !matchCat && !matchIngr) return false;
      }

      // 2. Filtro Categoria
      if (selectedCategoria !== 'all') {
        const catName = p.categoria?.trim() || 'Senza Categoria';
        if (catName !== selectedCategoria) return false;
      }

      // 3. Filtro Disponibilità
      if (disponibilitaFilter === 'disponibile' && !p.is_disponibile) return false;
      if (disponibilitaFilter === 'esaurito' && p.is_disponibile) return false;

      // 4. Filtro Regime Alimentare
      if (dietaryFilter === 'vegetariano' && !p.is_vegetariano) return false;
      if (dietaryFilter === 'vegano' && !p.is_vegano) return false;
      if (dietaryFilter === 'gluten_free' && !p.is_gluten_free) return false;

      return true;
    });
  }, [piatti, search, selectedCategoria, disponibilitaFilter, dietaryFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedCategoria, disponibilitaFilter, dietaryFilter, groupByCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredPiatti.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedPiatti = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredPiatti.slice(start, start + pageSize);
  }, [filteredPiatti, safePage, pageSize]);

  // Raggruppamento per Categoria applicato alla pagina corrente
  const groupedPiatti = useMemo(() => {
    if (!groupByCategory) return null;
    const map = new Map<string, PiattoItem[]>();

    paginatedPiatti.forEach((p) => {
      const key = p.categoria?.trim() || 'Senza Categoria';
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(p);
    });

    return Array.from(map.entries());
  }, [paginatedPiatti, groupByCategory]);

  const hasActiveFilters = search !== '' || selectedCategoria !== 'all' || disponibilitaFilter !== 'all' || dietaryFilter !== 'all';

  const resetFilters = () => {
    setSearch('');
    setSelectedCategoria('all');
    setDisponibilitaFilter('all');
    setDietaryFilter('all');
  };

  const handleOpenCreate = () => {
    setSelectedPiatto(null);
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (piatto: PiattoItem) => {
    setSelectedPiatto(piatto);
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
              placeholder="Cerca per titolo, categoria o ingredienti..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all min-h-[42px]"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Controlli di Vista e Azioni */}
          <div className="flex flex-wrap items-center justify-between md:justify-end gap-2 w-full md:w-auto min-w-0">
            
            {/* Toggle Raggruppamento Categoria */}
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
                <span>Nuovo Piatto</span>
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

          {/* Select Disponibilità */}
          <select
            value={disponibilitaFilter}
            onChange={(e) => setDisponibilitaFilter(e.target.value as any)}
            className="w-full sm:w-auto max-w-full min-w-0 px-3 py-2 sm:py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="all">Stato: Tutti</option>
            <option value="disponibile">Solo Disponibili</option>
            <option value="esaurito">Solo Esauriti</option>
          </select>

          {/* Select Dieta */}
          <select
            value={dietaryFilter}
            onChange={(e) => setDietaryFilter(e.target.value as any)}
            className="w-full sm:w-auto max-w-full min-w-0 px-3 py-2 sm:py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="all">Regime: Tutti</option>
            <option value="vegetariano">Vegetariano</option>
            <option value="vegano">Vegano</option>
            <option value="gluten_free">Gluten Free</option>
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
            Totale: <span className="text-slate-900 dark:text-white font-bold tabular-nums">{filteredPiatti.length}</span>
          </div>
        </div>
      </div>

      {/* CONTENUTO LISTA */}
      {groupByCategory && groupedPiatti ? (
        <div className="space-y-8">
          {groupedPiatti.map(([catName, items]) => (
            <div key={catName} className="space-y-3">
              <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  {catName}
                </h2>
                <span className="text-xs font-semibold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full">
                  {items.length}
                </span>
              </div>
              <RenderList items={items} viewMode={viewMode} isAdmin={isAdmin} onEdit={handleOpenEdit} />
            </div>
          ))}
        </div>
      ) : (
        <RenderList items={paginatedPiatti} viewMode={viewMode} isAdmin={isAdmin} onEdit={handleOpenEdit} />
      )}

      <PaginationBar
        totalItems={filteredPiatti.length}
        currentPage={safePage}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
        pageSizeOptions={[12, 24, 48]}
        itemLabel="piatti"
        accentColor="indigo"
      />

      {filteredPiatti.length === 0 && (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs space-y-2">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Nessun piatto trovato con i filtri correnti.</p>
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="text-xs text-indigo-600 hover:underline font-semibold"
            >
              Rimuovi i filtri e riprova
            </button>
          )}
        </div>
      )}

      {isDrawerOpen && (
        <PiattoDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          hubId={hubId}
          hubSlug={hubSlug}
          initialData={selectedPiatto}
        />
      )}
    </div>
  );
}

// COMPONENTE HELPER PER RENDERING DELLE 3 VISTE
function RenderList({
  items,
  viewMode,
  isAdmin,
  onEdit,
}: {
  items: PiattoItem[];
  viewMode: ViewMode;
  isAdmin: boolean;
  onEdit: (piatto: PiattoItem) => void;
}) {
  if (items.length === 0) return null;

  // 1. VISTA CARD (Grid)
  if (viewMode === 'grid') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((piatto) => (
          <div
            key={piatto.id}
            className="group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 relative overflow-hidden"
          >
            {piatto.preferito && (
              <div className="absolute top-4 right-4">
                <span className="text-amber-500 text-xs bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full font-medium" title="Preferito">★</span>
              </div>
            )}

            <div className={`flex items-start gap-3.5 ${piatto.preferito ? 'pr-8' : ''}`}>
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 overflow-hidden flex items-center justify-center font-bold text-indigo-600 dark:text-indigo-400 shrink-0 shadow-inner">
                <ImageFallback
                  src={piatto.immagine}
                  alt={piatto.titolo}
                  fallbackType="piatto"
                  className="w-full h-full object-cover"
                  containerClassName="w-full h-full flex items-center justify-center"
                />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">{piatto.titolo}</h3>
                <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium mt-0.5 truncate">
                  {piatto.categoria || 'Generale'}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <CatalogFlags
                isActive={piatto.is_active}
                pubblico={piatto.pubblico}
                isDisponibile={piatto.is_disponibile}
                hasDisponibile
                prenotabile={piatto.prenotabile}
              />

              {/* Badges Dietetici */}
              {(piatto.is_vegetariano || piatto.is_vegano || piatto.is_gluten_free) && (
                <div className="flex flex-wrap gap-1">
                  {piatto.is_vegetariano && <span className="text-[10px] bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 px-2 py-0.5 rounded-lg border border-emerald-100 dark:border-emerald-900/40">Vegetariano</span>}
                  {piatto.is_vegano && <span className="text-[10px] bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 px-2 py-0.5 rounded-lg border border-emerald-100 dark:border-emerald-900/40">Vegano</span>}
                  {piatto.is_gluten_free && <span className="text-[10px] bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 px-2 py-0.5 rounded-lg border border-amber-100 dark:border-amber-900/40">Gluten Free</span>}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-950/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
              <span className="text-slate-400 text-[10px] font-semibold uppercase">Prezzo</span>
              <strong className="text-slate-900 dark:text-white font-bold text-sm tabular-nums">€ {Number(piatto.prezzo).toFixed(2)}</strong>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-medium truncate max-w-[180px]">
                {piatto.descrizione || 'Nessuna descrizione'}
              </span>
              {isAdmin && (
                <button
                  onClick={() => onEdit(piatto)}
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
        {items.map((piatto) => (
          <div key={piatto.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-all">
            
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 overflow-hidden flex items-center justify-center shrink-0">
                <ImageFallback
                  src={piatto.immagine}
                  alt={piatto.titolo}
                  fallbackType="piatto"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-xs text-slate-900 dark:text-white truncate">{piatto.titolo}</h3>
                  {piatto.preferito && <span className="text-amber-500 text-xs">★</span>}
                  <CatalogFlags
                    isActive={piatto.is_active}
                    pubblico={piatto.pubblico}
                    isDisponibile={piatto.is_disponibile}
                    hasDisponibile
                    prenotabile={piatto.prenotabile}
                    compact
                  />
                </div>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 min-w-0">
                  <span className="text-indigo-600 dark:text-indigo-400 font-medium">{piatto.categoria || 'Generale'}</span>
                  {piatto.descrizione && (
                    <>
                      <span>•</span>
                      <span className="truncate max-w-full sm:max-w-[250px]">{piatto.descrizione}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 shrink-0 pl-13 sm:pl-0">
              <strong className="text-slate-900 dark:text-white font-bold text-xs tabular-nums">
                € {Number(piatto.prezzo).toFixed(2)}
              </strong>
              {isAdmin && (
                <button
                  onClick={() => onEdit(piatto)}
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

  // 3. VISTA SOLO TESTO (Massima densità)
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase text-[10px] font-semibold">
              <th className="py-2.5 px-4">Titolo</th>
              <th className="py-2.5 px-4">Categoria</th>
              <th className="py-2.5 px-4">Flag</th>
              <th className="py-2.5 px-4 text-right">Prezzo</th>
              {isAdmin && <th className="py-2.5 px-4 text-right">Azioni</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((piatto) => (
              <tr key={piatto.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-all">
                <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-white">
                  {piatto.titolo} {piatto.preferito && <span className="text-amber-500">★</span>}
                </td>
                <td className="py-2.5 px-4 text-slate-500">{piatto.categoria || 'Generale'}</td>
                <td className="py-2.5 px-4">
                  <CatalogFlags
                    isActive={piatto.is_active}
                    pubblico={piatto.pubblico}
                    isDisponibile={piatto.is_disponibile}
                    hasDisponibile
                    prenotabile={piatto.prenotabile}
                    compact
                  />
                </td>
                <td className="py-2.5 px-4 text-right font-bold text-slate-900 dark:text-white tabular-nums">
                  € {Number(piatto.prezzo).toFixed(2)}
                </td>
                {isAdmin && (
                  <td className="py-2.5 px-4 text-right">
                    <button
                      onClick={() => onEdit(piatto)}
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