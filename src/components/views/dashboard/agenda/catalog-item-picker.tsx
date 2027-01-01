'use client';

import { useMemo, useRef, useState } from 'react';
import {
  Search,
  X,
  Plus,
  Minus,
  Star,
  Wrench,
  ShoppingBag,
  UtensilsCrossed,
  Clock,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Package,
  UserCheck,
} from 'lucide-react';
import type { CatalogItemKind } from '@/lib/agenda/module-config';

export interface SelectedCatalogLine {
  id_item: number;
  tipo: CatalogItemKind;
  quantita: number;
}

interface CatalogItemPickerProps {
  allowedKinds: CatalogItemKind[];
  activeKind: CatalogItemKind;
  onActiveKindChange: (kind: CatalogItemKind) => void;
  servizi: Array<{
    id: number;
    titolo: string;
    categoria?: string | null;
    prezzo?: number | null;
    tempo_minuti?: number | null;
    preferito?: boolean | null;
    ordine?: number | null;
    is_active?: boolean | null;
    isCustomized?: boolean;
  }>;
  prodotti: Array<{
    id: number;
    titolo: string;
    categoria?: string | null;
    brand?: string | null;
    prezzo_nuovo?: number | null;
    prezzo_listino?: number | null;
    quantita_nuovo?: number | null;
    quantita_alert?: number | null;
    preferito?: boolean | null;
    ordine?: number | null;
    is_active?: boolean | null;
  }>;
  piatti: Array<{
    id: number;
    titolo: string;
    categoria?: string | null;
    prezzo?: number | null;
    preferito?: boolean | null;
    ordine?: number | null;
    is_active?: boolean | null;
    is_disponibile?: boolean | null;
    is_vegetariano?: boolean | null;
    is_vegano?: boolean | null;
    is_gluten_free?: boolean | null;
  }>;
  selectedLines: SelectedCatalogLine[];
  onAdd: (kind: CatalogItemKind, rawItem: any) => void;
  onIncrement: (kind: CatalogItemKind, idItem: number) => void;
  onDecrement: (kind: CatalogItemKind, idItem: number) => void;
  accentColor: 'indigo' | 'amber' | 'rose';
}

const KIND_META: Record<
  CatalogItemKind,
  {
    label: string;
    pluralLabel: string;
    placeholder: string;
    emptyText: string;
    activeTab: string;
    hoverBorder: string;
    iconBg: string;
    chipActive: string;
    ringSelected: string;
    stepperBtn: string;
  }
> = {
  servizio: {
    label: 'Servizio',
    pluralLabel: 'Servizi',
    placeholder: 'Filtra servizi per nome o categoria...',
    emptyText: 'Nessun servizio trovato.',
    activeTab: 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs',
    hoverBorder: 'hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30',
    iconBg: 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400',
    chipActive: 'bg-indigo-600 text-white border-indigo-600',
    ringSelected: 'border-indigo-400 dark:border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40',
    stepperBtn: 'bg-indigo-600 hover:bg-indigo-700 text-white',
  },
  prodotto: {
    label: 'Prodotto',
    pluralLabel: 'Prodotti',
    placeholder: 'Filtra prodotti per nome, brand o categoria...',
    emptyText: 'Nessun prodotto trovato.',
    activeTab: 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-2xs',
    hoverBorder: 'hover:border-amber-300 dark:hover:border-amber-700 hover:bg-amber-50/40 dark:hover:bg-amber-950/30',
    iconBg: 'bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400',
    chipActive: 'bg-amber-600 text-white border-amber-600',
    ringSelected: 'border-amber-400 dark:border-amber-600 bg-amber-50/50 dark:bg-amber-950/40',
    stepperBtn: 'bg-amber-600 hover:bg-amber-700 text-white',
  },
  piatto: {
    label: 'Piatto',
    pluralLabel: 'Piatti',
    placeholder: 'Filtra piatti per nome o categoria...',
    emptyText: 'Nessun piatto trovato.',
    activeTab: 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-2xs',
    hoverBorder: 'hover:border-rose-300 dark:hover:border-rose-700 hover:bg-rose-50/40 dark:hover:bg-rose-950/30',
    iconBg: 'bg-rose-50 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400',
    chipActive: 'bg-rose-600 text-white border-rose-600',
    ringSelected: 'border-rose-400 dark:border-rose-600 bg-rose-50/50 dark:bg-rose-950/40',
    stepperBtn: 'bg-rose-600 hover:bg-rose-700 text-white',
  },
};

function getKindIcon(kind: CatalogItemKind, className = 'w-3.5 h-3.5 shrink-0') {
  if (kind === 'prodotto') return <ShoppingBag className={className} />;
  if (kind === 'piatto') return <UtensilsCrossed className={className} />;
  return <Wrench className={className} />;
}

interface NormalizedEntry {
  id: number;
  kind: CatalogItemKind;
  titolo: string;
  categoria: string;
  prezzo: number;
  tempoMinuti: number | null;
  preferito: boolean;
  ordine: number;
  searchText: string;
  subtitle?: string;
  stockQty?: number | null;
  isLowStock?: boolean;
  isCustomized?: boolean;
  dietTags?: string[];
  raw: any;
}

export function CatalogItemPicker({
  allowedKinds,
  activeKind,
  onActiveKindChange,
  servizi,
  prodotti,
  piatti,
  selectedLines,
  onAdd,
  onIncrement,
  onDecrement,
  accentColor,
}: CatalogItemPickerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('__ALL__');
  const [expanded, setExpanded] = useState(false);
  const favSliderRef = useRef<HTMLDivElement | null>(null);

  const scrollFavSlider = (dir: -1 | 1) => {
    const el = favSliderRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 220, behavior: 'smooth' });
  };

  const safeActiveKind: CatalogItemKind = allowedKinds.includes(activeKind)
    ? activeKind
    : allowedKinds[0];
  const meta = KIND_META[safeActiveKind];

  // Mappa O(1) delle quantità già selezionate per (tipo, id_item)
  const qtyMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const line of selectedLines) {
      const k = `${line.tipo}:${line.id_item}`;
      map.set(k, (map.get(k) || 0) + (line.quantita || 1));
    }
    return map;
  }, [selectedLines]);

  const countsByKind = useMemo(
    () => ({
      servizio: servizi.filter((s) => s.is_active !== false).length,
      prodotto: prodotti.filter((p) => p.is_active !== false).length,
      piatto: piatti.filter((p) => p.is_active !== false && p.is_disponibile !== false).length,
    }),
    [servizi, prodotti, piatti]
  );

  // Normalizza e ordina deterministicamente gli elementi del tab attivo
  const allEntries = useMemo<NormalizedEntry[]>(() => {
    let entries: NormalizedEntry[] = [];

    if (safeActiveKind === 'servizio') {
      entries = servizi
        .filter((s) => s.is_active !== false)
        .map((s) => ({
          id: s.id,
          kind: 'servizio' as const,
          titolo: s.titolo || `Servizio #${s.id}`,
          categoria: (s.categoria || '').trim() || 'Generale',
          prezzo: Number(s.prezzo || 0),
          tempoMinuti: Number(s.tempo_minuti || 30),
          preferito: Boolean(s.preferito),
          ordine: Number(s.ordine ?? 9999),
          isCustomized: Boolean(s.isCustomized),
          searchText: `${s.titolo || ''} ${s.categoria || ''}`.toLowerCase(),
          raw: s,
        }));
    } else if (safeActiveKind === 'prodotto') {
      entries = prodotti
        .filter((p) => p.is_active !== false)
        .map((p) => {
          const stockQty =
            typeof p.quantita_nuovo === 'number' ? p.quantita_nuovo : null;
          const alertLevel =
            typeof p.quantita_alert === 'number' ? p.quantita_alert : 0;
          return {
            id: p.id,
            kind: 'prodotto' as const,
            titolo: p.titolo || `Prodotto #${p.id}`,
            categoria: (p.categoria || '').trim() || 'Generale',
            prezzo: Number(p.prezzo_nuovo || p.prezzo_listino || 0),
            tempoMinuti: null,
            preferito: Boolean(p.preferito),
            ordine: Number(p.ordine ?? 9999),
            subtitle: (p.brand || '').trim() || undefined,
            stockQty,
            isLowStock: stockQty !== null && alertLevel > 0 && stockQty <= alertLevel,
            searchText: `${p.titolo || ''} ${p.brand || ''} ${p.categoria || ''}`.toLowerCase(),
            raw: p,
          };
        });
    } else {
      entries = piatti
        .filter((p) => p.is_active !== false && p.is_disponibile !== false)
        .map((p) => {
          const dietTags: string[] = [];
          if (p.is_vegano) dietTags.push('Vegano');
          else if (p.is_vegetariano) dietTags.push('Vegetariano');
          if (p.is_gluten_free) dietTags.push('Senza glutine');
          return {
            id: p.id,
            kind: 'piatto' as const,
            titolo: p.titolo || `Piatto #${p.id}`,
            categoria: (p.categoria || '').trim() || 'Menu',
            prezzo: Number(p.prezzo || 0),
            tempoMinuti: null,
            preferito: Boolean(p.preferito),
            ordine: Number(p.ordine ?? 9999),
            dietTags,
            searchText: `${p.titolo || ''} ${p.categoria || ''}`.toLowerCase(),
            raw: p,
          };
        });
    }

    return entries.sort((a, b) => {
      if (a.preferito !== b.preferito) return a.preferito ? -1 : 1;
      if (a.ordine !== b.ordine) return a.ordine - b.ordine;
      return a.titolo.localeCompare(b.titolo, 'it', { sensitivity: 'base' });
    });
  }, [safeActiveKind, servizi, prodotti, piatti]);

  const favoriteEntries = useMemo(
    () => allEntries.filter((e) => e.preferito),
    [allEntries]
  );
  const favoritesCount = favoriteEntries.length;

  // Categorie ordinate con conteggio
  const categories = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of allEntries) {
      map.set(entry.categoria, (map.get(entry.categoria) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) =>
      a[0].localeCompare(b[0], 'it', { sensitivity: 'base' })
    );
  }, [allEntries]);

  // Filtro ricerca + categoria
  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allEntries.filter((entry) => {
      if (selectedCategory === '__FAV__' && !entry.preferito) return false;
      if (
        selectedCategory !== '__ALL__' &&
        selectedCategory !== '__FAV__' &&
        entry.categoria !== selectedCategory
      ) {
        return false;
      }
      if (!q) return true;
      return entry.searchText.includes(q);
    });
  }, [allEntries, searchQuery, selectedCategory]);

  // Raggruppamento per categoria (Preferiti in cima quando si guarda "Tutti" senza filtro categoria)
  const groupedSections = useMemo(() => {
    if (selectedCategory === '__FAV__') {
      return filteredEntries.length > 0
        ? [{ key: '__FAV__', title: 'Preferiti', isFav: true, items: filteredEntries }]
        : [];
    }

    const favs =
      selectedCategory === '__ALL__' && !searchQuery.trim()
        ? filteredEntries.filter((e) => e.preferito)
        : [];
    const byCat = new Map<string, NormalizedEntry[]>();

    for (const entry of filteredEntries) {
      const list = byCat.get(entry.categoria) || [];
      list.push(entry);
      byCat.set(entry.categoria, list);
    }

    const sections: Array<{
      key: string;
      title: string;
      isFav: boolean;
      items: NormalizedEntry[];
    }> = [];

    if (favs.length > 0) {
      sections.push({
        key: '__FAV__',
        title: 'Preferiti',
        isFav: true,
        items: favs,
      });
    }

    const sortedCats = Array.from(byCat.entries()).sort((a, b) =>
      a[0].localeCompare(b[0], 'it', { sensitivity: 'base' })
    );
    for (const [cat, list] of sortedCats) {
      sections.push({
        key: `cat:${cat}`,
        title: cat,
        isFav: false,
        items: list,
      });
    }
    return sections;
  }, [filteredEntries, selectedCategory, searchQuery]);

  const handleKindSwitch = (kind: CatalogItemKind) => {
    onActiveKindChange(kind);
    setSelectedCategory('__ALL__');
    setSearchQuery('');
  };

  const focusRing =
    accentColor === 'amber'
      ? 'focus:ring-amber-500/20 focus:border-amber-500'
      : accentColor === 'rose'
      ? 'focus:ring-rose-500/20 focus:border-rose-500'
      : 'focus:ring-indigo-500/20 focus:border-indigo-500';

  return (
    <div className="space-y-2.5 min-w-0 max-w-full">
      {/* Selettore Tab solo se il modulo consente più cataloghi (Carrelli e Comande) */}
      {allowedKinds.length > 1 && (
        <div
          className={`grid gap-1 p-1 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 min-w-0 ${
            allowedKinds.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
          }`}
        >
          {allowedKinds.map((kind) => {
            const kMeta = KIND_META[kind];
            const isActive = safeActiveKind === kind;
            return (
              <button
                key={kind}
                type="button"
                onClick={() => handleKindSwitch(kind)}
                className={`min-w-0 py-2 px-1.5 sm:px-2 rounded-lg text-[11px] sm:text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer min-h-[38px] ${
                  isActive
                    ? kMeta.activeTab
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {getKindIcon(kind, 'w-3.5 h-3.5 shrink-0')}
                <span className="whitespace-nowrap">
                  {kMeta.pluralLabel} ({countsByKind[kind]})
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Slide rapida dei preferiti / in evidenza */}
      {favoriteEntries.length > 0 && !searchQuery.trim() && (
        <div className="bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/50 rounded-2xl p-2.5 space-y-2 min-w-0 max-w-full">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1">
              <Star className="w-3 h-3 text-amber-500 fill-amber-400 shrink-0" />
              <span>In evidenza</span>
              <span className="text-amber-600/80 dark:text-amber-400/80 tabular-nums">
                ({favoriteEntries.length})
              </span>
            </span>

            {favoriteEntries.length > 2 && (
              <div className="hidden sm:flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollFavSlider(-1)}
                  aria-label="Scorri preferiti indietro"
                  className="w-6 h-6 rounded-lg bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-amber-900/60 text-amber-700 dark:text-amber-300 hover:bg-amber-100/70 dark:hover:bg-amber-950/60 flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollFavSlider(1)}
                  aria-label="Scorri preferiti avanti"
                  className="w-6 h-6 rounded-lg bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-amber-900/60 text-amber-700 dark:text-amber-300 hover:bg-amber-100/70 dark:hover:bg-amber-950/60 flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div
            ref={favSliderRef}
            className="flex items-stretch gap-2 overflow-x-auto snap-x snap-mandatory pb-1 -mx-0.5 px-0.5 scroll-smooth"
          >
            {favoriteEntries.map((entry) => {
              const selectedQty = qtyMap.get(`${entry.kind}:${entry.id}`) || 0;
              const isSelected = selectedQty > 0;
              return (
                <button
                  key={`fav-slide-${entry.kind}-${entry.id}`}
                  type="button"
                  onClick={() => onAdd(entry.kind, entry.raw)}
                  className={`w-[152px] sm:w-[168px] shrink-0 snap-start rounded-xl border p-2.5 text-left flex flex-col justify-between gap-2 transition-all cursor-pointer ${
                    isSelected
                      ? `${meta.ringSelected} shadow-xs`
                      : 'bg-white dark:bg-slate-900 border-amber-200/70 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-700 hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1.5 min-w-0">
                    <span className="text-[11px] sm:text-xs font-bold text-slate-900 dark:text-white leading-snug line-clamp-2 min-w-0">
                      {entry.titolo}
                    </span>
                    {isSelected ? (
                      <span
                        className={`shrink-0 min-w-[20px] h-5 px-1 rounded-md text-[10px] font-black flex items-center justify-center tabular-nums ${meta.stepperBtn}`}
                      >
                        ×{selectedQty}
                      </span>
                    ) : (
                      <Plus className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-1 text-[11px] tabular-nums">
                    <span className="font-extrabold text-slate-900 dark:text-white">
                      € {entry.prezzo.toFixed(2)}
                    </span>
                    {entry.tempoMinuti !== null && (
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 inline-flex items-center gap-0.5">
                        <Clock className="w-2.5 h-2.5" />
                        {entry.tempoMinuti}m
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Container principale del selettore */}
      <div className="bg-slate-50 dark:bg-slate-950/60 p-2.5 sm:p-3 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5 min-w-0 max-w-full">
        {/* Ricerca + Espandi/Riduci altezza */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="relative flex-1 min-w-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder={meta.placeholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full min-w-0 pl-8 pr-8 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${focusRing} min-h-[38px]`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                aria-label="Pulisci ricerca"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="px-2.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 shrink-0 cursor-pointer min-h-[38px]"
            title={expanded ? 'Riduci elenco catalogo' : 'Espandi elenco catalogo'}
          >
            {expanded ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Riduci</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Espandi</span>
              </>
            )}
          </button>
        </div>

        {/* Chip Categorie scorrevoli (Preferiti + tutte le categorie) */}
        {(categories.length > 1 || favoritesCount > 0) && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-0.5 px-0.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('__ALL__')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors shrink-0 cursor-pointer whitespace-nowrap ${
                selectedCategory === '__ALL__'
                  ? meta.chipActive
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Tutti ({allEntries.length})
            </button>

            {favoritesCount > 0 && (
              <button
                type="button"
                onClick={() => setSelectedCategory('__FAV__')}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors shrink-0 cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                  selectedCategory === '__FAV__'
                    ? 'bg-amber-500 text-white border-amber-500'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40'
                }`}
              >
                <Star className="w-3 h-3 fill-current" />
                <span>Preferiti ({favoritesCount})</span>
              </button>
            )}

            {categories.map(([catName, count]) => (
              <button
                key={catName}
                type="button"
                onClick={() => setSelectedCategory(catName)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors shrink-0 cursor-pointer whitespace-nowrap ${
                  selectedCategory === catName
                    ? meta.chipActive
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {catName} ({count})
              </button>
            ))}
          </div>
        )}

        {/* Elenco raggruppato per categoria — titoli COMPLETI senza troncamento */}
        {groupedSections.length === 0 ? (
          <div className="p-4 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
            {searchQuery.trim()
              ? `Nessun risultato per "${searchQuery.trim()}".`
              : meta.emptyText}
          </div>
        ) : (
          <div
            className={`overflow-y-auto pr-1 space-y-3 transition-all ${
              expanded ? 'max-h-[520px]' : 'max-h-[300px] sm:max-h-[340px]'
            }`}
          >
            {groupedSections.map((section) => (
              <div key={section.key} className="space-y-1.5">
                <div className="sticky top-0 z-10 flex items-center justify-between gap-2 px-1 py-0.5 bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-xs">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    {section.isFav && (
                      <Star className="w-3 h-3 text-amber-500 fill-amber-400" />
                    )}
                    <span>{section.title}</span>
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400 tabular-nums">
                    {section.items.length}
                  </span>
                </div>

                <div className="space-y-1.5">
                  {section.items.map((entry) => {
                    const selectedQty = qtyMap.get(`${entry.kind}:${entry.id}`) || 0;
                    const isSelected = selectedQty > 0;

                    return (
                      <div
                        key={`${section.key}-${entry.id}`}
                        className={`p-2.5 sm:px-3 sm:py-2.5 rounded-xl border transition-all flex items-start justify-between gap-2.5 min-w-0 ${
                          isSelected
                            ? `${meta.ringSelected} shadow-2xs`
                            : `bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 ${meta.hoverBorder}`
                        }`}
                      >
                        {/* Area testo cliccabile: titolo completo su più righe */}
                        <button
                          type="button"
                          onClick={() => onAdd(entry.kind, entry.raw)}
                          className="min-w-0 flex-1 text-left cursor-pointer space-y-1"
                        >
                          <div className="flex items-start gap-1.5 min-w-0">
                            {entry.preferito && !section.isFav && (
                              <Star className="w-3 h-3 text-amber-500 fill-amber-400 shrink-0 mt-0.5" />
                            )}
                            <span className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-white leading-snug break-words">
                              {entry.titolo}
                            </span>
                          </div>

                          <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                            <span className="font-extrabold text-slate-800 dark:text-slate-200">
                              € {entry.prezzo.toFixed(2)}
                            </span>

                            {entry.tempoMinuti !== null && (
                              <span className="inline-flex items-center gap-0.5">
                                <Clock className="w-3 h-3 text-slate-400" />
                                {entry.tempoMinuti} min
                              </span>
                            )}

                            {entry.subtitle && (
                              <span className="text-slate-400">{entry.subtitle}</span>
                            )}

                            {entry.isCustomized && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-indigo-100/70 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold">
                                <UserCheck className="w-2.5 h-2.5" />
                                Listino staff
                              </span>
                            )}

                            {typeof entry.stockQty === 'number' && (
                              <span
                                className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                  entry.stockQty <= 0
                                    ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300'
                                    : entry.isLowStock
                                    ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                <Package className="w-2.5 h-2.5" />
                                {entry.stockQty <= 0 ? 'Esaurito' : `Disp: ${entry.stockQty}`}
                              </span>
                            )}

                            {entry.dietTags && entry.dietTags.length > 0 && (
                              <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded">
                                {entry.dietTags.join(' · ')}
                              </span>
                            )}
                          </div>
                        </button>

                        {/* Pulsante Aggiungi o Stepper Quantità inline */}
                        <div className="shrink-0 self-center">
                          {isSelected ? (
                            <div className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-0.5 shadow-2xs">
                              <button
                                type="button"
                                onClick={() => onDecrement(entry.kind, entry.id)}
                                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                                aria-label={`Riduci quantità di ${entry.titolo}`}
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="text-xs font-black text-slate-900 dark:text-white min-w-[20px] text-center tabular-nums">
                                {selectedQty}
                              </span>
                              <button
                                type="button"
                                onClick={() => onIncrement(entry.kind, entry.id)}
                                className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${meta.stepperBtn}`}
                                aria-label={`Aumenta quantità di ${entry.titolo}`}
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onAdd(entry.kind, entry.raw)}
                              className={`h-8 px-2.5 rounded-xl flex items-center gap-1 text-[11px] font-bold transition-colors cursor-pointer ${meta.iconBg} hover:opacity-90`}
                              aria-label={`Aggiungi ${entry.titolo}`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Aggiungi</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
