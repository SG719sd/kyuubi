'use client';

import { useState, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { PaginationBar } from '@/components/ui/pagination-bar';

const ProdottoDrawer = dynamic(() => import('./prodotto-drawer'), {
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
  AlertTriangle
} from 'lucide-react';
import { ImageFallback } from '@/components/ui/image-fallback';
import { ProdottoItem } from '@/lib/validations/prodotti';
import { CatalogFlags } from '../catalog-flags';

type ViewMode = 'grid' | 'list' | 'text';
type GroupByMode = 'none' | 'categoria' | 'brand';

interface ProdottiViewProps {
  prodotti: ProdottoItem[];
  hubId: string;
  hubSlug: string;
  isAdmin: boolean;
}

// Helpers per estrarre valori numerici sicuri
const getQuantitaNuovo = (p: ProdottoItem) => p.quantita_nuovo ?? 0;
const getQuantitaAlert = (p: ProdottoItem) => p.quantita_alert ?? 10;

export default function ProdottiView({
  prodotti,
  hubId,
  hubSlug,
  isAdmin,
}: ProdottiViewProps) {
  // Stati Filtri e Vista
  const [search, setSearch] = useState('');
  const [selectedCategoria, setSelectedCategoria] = useState<string>('all');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'in_stock' | 'low_stock'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [groupBy, setGroupBy] = useState<GroupByMode>('none');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);

  // Drawer
  const [selectedProdotto, setSelectedProdotto] = useState<ProdottoItem | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Estrazione Categorie uniche
  const categorie = useMemo(() => {
    const setCat = new Set<string>();
    prodotti.forEach((p) => {
      if (p.categoria?.trim()) setCat.add(p.categoria.trim());
    });
    return Array.from(setCat).sort();
  }, [prodotti]);

  // Estrazione Brand unici
  const brands = useMemo(() => {
    const setBrand = new Set<string>();
    prodotti.forEach((p) => {
      if (p.brand?.trim()) setBrand.add(p.brand.trim());
    });
    return Array.from(setBrand).sort();
  }, [prodotti]);

  // Pipeline di Filtraggio Client-Side
  const filteredProdotti = useMemo(() => {
    return prodotti.filter((p) => {
      // 1. Ricerca testuale (titolo, SKU, brand, categoria, codice a barre)
      const q = search.trim().toLowerCase();
      if (q) {
        const matchTitle = p.titolo?.toLowerCase().includes(q);
        const matchSku = p.sku?.toLowerCase().includes(q);
        const matchBrand = p.brand?.toLowerCase().includes(q);
        const matchCat = p.categoria?.toLowerCase().includes(q);
        const matchBarcode = p.codice_a_barre?.toLowerCase().includes(q);
        if (!matchTitle && !matchSku && !matchBrand && !matchCat && !matchBarcode) return false;
      }

      // 2. Filtro Categoria
      if (selectedCategoria !== 'all') {
        const catName = p.categoria?.trim() || 'Senza Categoria';
        if (catName !== selectedCategoria) return false;
      }

      // 3. Filtro Brand
      if (selectedBrand !== 'all') {
        const brandName = p.brand?.trim() || 'Senza Brand';
        if (brandName !== selectedBrand) return false;
      }

      // 4. Filtro Scorta Magazzino
      const qNuovo = getQuantitaNuovo(p);
      const qAlert = getQuantitaAlert(p);
      if (stockFilter === 'low_stock' && qNuovo > qAlert) return false;
      if (stockFilter === 'in_stock' && qNuovo <= qAlert) return false;

      // 5. Filtro Stato Attivo
      if (statusFilter === 'active' && !p.is_active) return false;
      if (statusFilter === 'inactive' && p.is_active) return false;

      return true;
    });
  }, [prodotti, search, selectedCategoria, selectedBrand, stockFilter, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedCategoria, selectedBrand, stockFilter, statusFilter, groupBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProdotti.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProdotti = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredProdotti.slice(start, start + pageSize);
  }, [filteredProdotti, safePage, pageSize]);

  // Raggruppamento Dinamico applicato agli elementi della pagina corrente
  const groupedProdotti = useMemo(() => {
    if (groupBy === 'none') return null;
    const map = new Map<string, ProdottoItem[]>();

    paginatedProdotti.forEach((p) => {
      let key = 'Senza Categoria';
      if (groupBy === 'categoria') key = p.categoria?.trim() || 'Senza Categoria';
      if (groupBy === 'brand') key = p.brand?.trim() || 'Senza Brand';

      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(p);
    });

    return Array.from(map.entries());
  }, [paginatedProdotti, groupBy]);

  const hasActiveFilters = search !== '' || selectedCategoria !== 'all' || selectedBrand !== 'all' || stockFilter !== 'all' || statusFilter !== 'all';

  const resetFilters = () => {
    setSearch('');
    setSelectedCategoria('all');
    setSelectedBrand('all');
    setStockFilter('all');
    setStatusFilter('all');
  };

  const handleOpenCreate = () => {
    setSelectedProdotto(null);
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (prodotto: ProdottoItem) => {
    setSelectedProdotto(prodotto);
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
              placeholder="Cerca per titolo, SKU, brand, barcode o categoria..."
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
            
            {/* Select Raggruppamento */}
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs min-w-0 flex-1 sm:flex-initial max-w-full min-h-[42px]">
              <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <select
                value={groupBy}
                onChange={(e) => setGroupBy(e.target.value as GroupByMode)}
                className="bg-transparent text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer font-medium w-full min-w-0 truncate"
              >
                <option value="none">No Raggruppamento</option>
                <option value="categoria">Raggruppa: Categoria</option>
                <option value="brand">Raggruppa: Brand</option>
              </select>
            </div>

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
                <span>Nuovo Prodotto</span>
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

          {/* Select Brand */}
          <select
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            className="w-full sm:w-auto max-w-full min-w-0 px-3 py-2 sm:py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="all">Tutti i Brand</option>
            {brands.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>

          {/* Select Giacenza / Scorte */}
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value as 'all' | 'in_stock' | 'low_stock')}
            className="w-full sm:w-auto max-w-full min-w-0 px-3 py-2 sm:py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="all">Scorte: Tutte</option>
            <option value="in_stock">In Scorta Normale</option>
            <option value="low_stock">Sotto Scorta (Low Stock)</option>
          </select>

          {/* Select Stato Attivo */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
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
            Totale: <span className="text-slate-900 dark:text-white font-bold tabular-nums">{filteredProdotti.length}</span>
          </div>
        </div>
      </div>

      {/* CONTENUTO LISTA */}
      {groupBy !== 'none' && groupedProdotti ? (
        <div className="space-y-8">
          {groupedProdotti.map(([groupName, items]) => (
            <div key={groupName} className="space-y-3">
              <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  {groupName}
                </h2>
                <span className="text-xs font-semibold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full">
                  {items.length}
                </span>
              </div>
              <RenderProdottiList items={items} viewMode={viewMode} isAdmin={isAdmin} onEdit={handleOpenEdit} />
            </div>
          ))}
        </div>
      ) : (
        <RenderProdottiList items={paginatedProdotti} viewMode={viewMode} isAdmin={isAdmin} onEdit={handleOpenEdit} />
      )}

      <PaginationBar
        totalItems={filteredProdotti.length}
        currentPage={safePage}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
        pageSizeOptions={[12, 24, 48]}
        itemLabel="prodotti"
        accentColor="indigo"
      />

      {filteredProdotti.length === 0 && (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs space-y-2">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Nessun prodotto trovato con i filtri correnti.</p>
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
        <ProdottoDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          hubId={hubId}
          hubSlug={hubSlug}
          initialData={selectedProdotto}
        />
      )}
    </div>
  );
}

// COMPONENTE HELPER PER RENDERING DELLE 3 VISTE PRODOTTI
function RenderProdottiList({
  items,
  viewMode,
  isAdmin,
  onEdit,
}: {
  items: ProdottoItem[];
  viewMode: ViewMode;
  isAdmin: boolean;
  onEdit: (prodotto: ProdottoItem) => void;
}) {
  if (items.length === 0) return null;

  // 1. VISTA CARD (Grid)
  if (viewMode === 'grid') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((prod) => {
          const qNuovo = getQuantitaNuovo(prod);
          const qAlert = getQuantitaAlert(prod);
          const isLowStock = qNuovo <= qAlert;

          return (
            <div
              key={prod.id}
              className="group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 relative overflow-hidden"
            >
              {prod.preferito && (
                <div className="absolute top-4 right-4">
                  <span className="text-amber-500 text-xs bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full font-medium" title="Preferito">★</span>
                </div>
              )}

              <div className={`flex items-start gap-3.5 ${prod.preferito ? 'pr-8' : ''}`}>
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 overflow-hidden flex items-center justify-center shrink-0 shadow-inner">
                  <ImageFallback
                    src={prod.immagine}
                    alt={prod.titolo}
                    fallbackType="prodotto"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">{prod.titolo}</h3>
                  <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium mt-0.5 truncate">
                    {prod.categoria || 'Generale'}{prod.brand ? ` · ${prod.brand}` : ''}
                  </p>
                </div>
              </div>

              <CatalogFlags
                isActive={prod.is_active}
                pubblico={prod.pubblico}
                prenotabile={prod.prenotabile}
              />

              {/* Prezzo e Scorte con alert */}
              <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-950/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Prezzo Nuovo</span>
                  <strong className="text-slate-900 dark:text-white font-bold tabular-nums">€ {Number(prod.prezzo_nuovo).toFixed(2)}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] flex items-center gap-1">
                    Giacenza {isLowStock && <AlertTriangle className="w-3 h-3 text-amber-500 inline" />}
                  </span>
                  <strong className={`font-bold tabular-nums ${isLowStock ? 'text-amber-600 dark:text-amber-400' : 'text-slate-800 dark:text-slate-200'}`}>
                    {qNuovo} pz
                  </strong>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-medium truncate max-w-[150px]">
                  SKU: {prod.sku || 'N/D'}
                </span>

                {isAdmin && (
                  <button
                    onClick={() => onEdit(prod)}
                    className="px-3 py-1 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 hover:text-indigo-600 text-slate-700 dark:text-slate-300 rounded-xl font-semibold transition-all shadow-2xs cursor-pointer"
                  >
                    Modifica
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // 2. VISTA LISTA COMPATTA (Con miniatura)
  if (viewMode === 'list') {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden shadow-xs">
        {items.map((prod) => {
          const qNuovo = getQuantitaNuovo(prod);
          const qAlert = getQuantitaAlert(prod);
          const isLowStock = qNuovo <= qAlert;

          return (
            <div key={prod.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-all">
              
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 overflow-hidden flex items-center justify-center shrink-0">
                  <ImageFallback
                    src={prod.immagine}
                    alt={prod.titolo}
                    fallbackType="prodotto"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-xs text-slate-900 dark:text-white truncate">{prod.titolo}</h3>
                    {prod.preferito && <span className="text-amber-500 text-xs">★</span>}
                    <CatalogFlags
                      isActive={prod.is_active}
                      pubblico={prod.pubblico}
                      prenotabile={prod.prenotabile}
                      compact
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
                    <span className="text-indigo-600 dark:text-indigo-400 font-medium">{prod.categoria || 'Generale'}</span>
                    {prod.brand && <span>· {prod.brand}</span>}
                    {prod.sku && <span className="text-slate-400">· SKU: {prod.sku}</span>}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 shrink-0 pl-13 sm:pl-0">
                <div className="text-left sm:text-right">
                  <div className="text-slate-900 dark:text-white font-bold text-xs tabular-nums">
                    € {Number(prod.prezzo_nuovo).toFixed(2)}
                  </div>
                  <div className={`text-[10px] font-medium ${isLowStock ? 'text-amber-600 dark:text-amber-400 font-semibold' : 'text-slate-400'}`}>
                    Giacenza: {qNuovo} pz
                  </div>
                </div>

                {isAdmin && (
                  <button
                    onClick={() => onEdit(prod)}
                    className="px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs border border-slate-200 dark:border-slate-700 hover:border-indigo-500 hover:text-indigo-600 text-slate-700 dark:text-slate-300 rounded-lg font-medium transition-all cursor-pointer shrink-0"
                  >
                    Modifica
                  </button>
                )}
              </div>

            </div>
          );
        })}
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
              <th className="py-2.5 px-4">SKU</th>
              <th className="py-2.5 px-4">Categoria / Brand</th>
              <th className="py-2.5 px-4">Flag</th>
              <th className="py-2.5 px-4 text-center">Giacenza</th>
              <th className="py-2.5 px-4 text-right">Prezzo</th>
              {isAdmin && <th className="py-2.5 px-4 text-right">Azioni</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((prod) => {
              const qNuovo = getQuantitaNuovo(prod);
              const qAlert = getQuantitaAlert(prod);
              const isLowStock = qNuovo <= qAlert;

              return (
                <tr key={prod.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-all">
                  <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-white">
                    {prod.titolo} {prod.preferito && <span className="text-amber-500">★</span>}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-[11px] text-slate-500">{prod.sku || '-'}</td>
                  <td className="py-2.5 px-4 text-slate-500">
                    {prod.categoria || 'Generale'}{prod.brand ? ` / ${prod.brand}` : ''}
                  </td>
                  <td className="py-2.5 px-4">
                    <CatalogFlags
                      isActive={prod.is_active}
                      pubblico={prod.pubblico}
                      prenotabile={prod.prenotabile}
                      compact
                    />
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    <span className={`font-semibold tabular-nums ${isLowStock ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full' : 'text-slate-700 dark:text-slate-300'}`}>
                      {qNuovo} pz
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right font-bold text-slate-900 dark:text-white tabular-nums">
                    € {Number(prod.prezzo_nuovo).toFixed(2)}
                  </td>
                  {isAdmin && (
                    <td className="py-2.5 px-4 text-right">
                      <button
                        onClick={() => onEdit(prod)}
                        className="text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 font-semibold cursor-pointer"
                      >
                        Modifica
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}