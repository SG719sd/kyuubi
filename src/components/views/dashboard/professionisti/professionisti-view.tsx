'use client';

import { useState, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { Search, Plus } from 'lucide-react';
import { PaginationBar } from '@/components/ui/pagination-bar';

const ProfessionistaDrawer = dynamic(() => import('./professionista-drawer'), {
  ssr: false,
});

export default function ProfessionistiView({
  professionisti,
  hubId,
  hubSlug,
  isAdmin,
}: {
  professionisti: any[];
  hubId: string;
  hubSlug: string;
  isAdmin: boolean;
}) {
  const [search, setSearch] = useState('');
  const [selectedProf, setSelectedProf] = useState<any | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return professionisti;
    return professionisti.filter(
      (p) =>
        p.nome?.toLowerCase().includes(q) ||
        p.ruolo?.toLowerCase().includes(q)
    );
  }, [professionisti, search]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, safePage, pageSize]);

  const handleOpenCreate = () => {
    setSelectedProf(null);
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (prof: any) => {
    setSelectedProf(prof);
    setIsDrawerOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar Gestionale Mobile-First */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="relative w-full max-w-md">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Cerca per nome o ruolo..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all min-h-[42px]"
            />
          </div>
          <div className="text-xs text-slate-500 font-medium px-1 shrink-0 whitespace-nowrap hidden sm:block">
            Totale: <span className="text-slate-900 dark:text-white font-bold tabular-nums">{filtered.length}</span>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
          <span className="text-xs text-slate-500 font-medium px-1 sm:hidden">
            Totale: <span className="text-slate-900 dark:text-white font-bold tabular-nums">{filtered.length}</span>
          </span>

          {isAdmin && (
            <button
              onClick={handleOpenCreate}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-xs transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer min-h-[42px]"
            >
              <Plus className="w-4 h-4" />
              <span>Nuovo Professionista</span>
            </button>
          )}
        </div>
      </div>

      {/* Griglia Card Professionisti */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {paginated.map((prof) => (
          <div
            key={prof.id}
            className="group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 relative overflow-hidden"
            style={prof.colore ? { borderLeft: `4px solid ${prof.colore}` } : undefined}
          >
            {/* Tag in alto a destra */}
            <div className="absolute top-4 right-4 flex items-center gap-1.5">
              {prof.preferito && (
                <span className="text-amber-500 text-xs bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full font-medium" title="Preferito">
                  ★
                </span>
              )}
              {prof.is_visible === false && (
                <span
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                  title="Nascosto dal profilo pubblico e dalle agende"
                >
                  Nascosto
                </span>
              )}
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                prof.is_active 
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400' 
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}>
                {prof.is_active ? 'Attivo' : 'Inattivo'}
              </span>
            </div>

            {/* Dettagli Professionista */}
            <div className="flex items-center gap-3.5 pr-12">
              <div
                className="relative w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 overflow-hidden flex items-center justify-center font-bold text-indigo-600 dark:text-indigo-400 shrink-0 shadow-inner"
                style={!prof.img_url && prof.colore ? { backgroundColor: `${prof.colore}20`, color: prof.colore } : undefined}
              >
                {prof.img_url ? (
                  <Image
                    src={prof.img_url}
                    alt={prof.nome}
                    fill
                    sizes="44px"
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <span>{prof.nome.slice(0, 2).toUpperCase()}</span>
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">{prof.nome}</h3>
                  {prof.colore && (
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/10"
                      style={{ backgroundColor: prof.colore }}
                      title={`Colore: ${prof.colore}`}
                    />
                  )}
                </div>
                <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium capitalize mt-0.5">{prof.ruolo}</p>
              </div>
            </div>

            {/* Note */}
            {prof.note && (
              <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/50 p-2.5 rounded-xl line-clamp-2 leading-relaxed">
                {prof.note}
              </p>
            )}

            {/* Footer Card */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className={`font-medium ${prof.admin ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-slate-500 dark:text-slate-400'}`}>
                {prof.admin ? '🛡️ Admin' : '👤 Collaboratore'}
              </span>

              {isAdmin && (
                <button
                  onClick={() => handleOpenEdit(prof)}
                  className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 text-slate-700 dark:text-slate-300 rounded-xl font-semibold transition-all shadow-2xs"
                >
                  Modifica
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs">
          <p className="text-sm text-slate-500 dark:text-slate-400">Nessun professionista trovato.</p>
        </div>
      )}

      <PaginationBar
        totalItems={filtered.length}
        currentPage={safePage}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
        pageSizeOptions={[12, 24, 48]}
        itemLabel="professionisti"
        accentColor="indigo"
      />

      {isDrawerOpen && (
        <ProfessionistaDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          hubId={hubId}
          hubSlug={hubSlug}
          initialData={selectedProf}
        />
      )}
    </div>
  );
}