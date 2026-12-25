'use client';

import { useState, useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { ThemeToggle } from '../theme/theme-toggle';
import { logoutAction } from '@/server/actions/auth.actions';
import { getUserHubsAction } from '@/server/actions/hub.actions';
import { useToast } from '@/components/ui/feedback-provider';
import {
  Menu,
  X,
  LayoutDashboard,
  Store,
  User,
  LogOut,
  ChevronDown,
  ChevronRight,
  Building2,
  Check,
  Plus,
  Download,
  Loader2,
} from 'lucide-react';
import { HubRow } from '@/types';

function LogoutSubmitButton({ variant }: { variant: 'desktop' | 'mobile' }) {
  const { pending } = useFormStatus();

  if (variant === 'desktop') {
    return (
      <button
        type="submit"
        disabled={pending}
        className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 transition-all border border-slate-200 dark:border-slate-700/60 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        title="Logout"
        aria-label="Esci"
      >
        {pending ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
      </button>
    );
  }

  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400 font-bold text-sm border border-red-500/20 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {pending ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
      <span>{pending ? 'Disconnessione...' : 'Esci dal Profilo'}</span>
    </button>
  );
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const SECTION_META: Record<string, { label: string; badge: string }> = {
  prenotazioni: {
    label: 'Prenotazioni',
    badge: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800/70',
  },
  carrelli: {
    label: 'Carrelli',
    badge: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/70',
  },
  comande: {
    label: 'Comande',
    badge: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/70',
  },
  rubrica: {
    label: 'Rubrica',
    badge: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700',
  },
  servizi: {
    label: 'Servizi',
    badge: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800/70',
  },
  prodotti: {
    label: 'Prodotti',
    badge: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/70',
  },
  piatti: {
    label: 'Menu Lounge',
    badge: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/70',
  },
  professionisti: {
    label: 'Team',
    badge: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700',
  },
  gestione: {
    label: 'Gestione',
    badge: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700',
  },
};

function getSafeHubLogo(hub: HubRow | null | undefined): string | null {
  if (!hub) return null;
  const candidate =
    (hub as { img_url?: string | null; logo_url?: string | null }).img_url ||
    (hub as { img_url?: string | null; logo_url?: string | null }).logo_url;
  if (!candidate || typeof candidate !== 'string') return null;
  const trimmed = candidate.trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/')) {
    return trimmed;
  }
  return null;
}

export function Header({
  user,
  userHubs = [],
}: {
  user?: { id: string; email?: string } | null;
  userHubs?: HubRow[];
}) {
  const toast = useToast();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isHubDropdownOpen, setIsHubDropdownOpen] = useState(false);
  const [hubsList, setHubsList] = useState<HubRow[]>(userHubs);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Gestione Prompt Nativo PWA
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isAppInstalled, setIsAppInstalled] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);
  const installLockRef = useRef(false);

  const pathname = usePathname();

  // Chiude menu mobile e dropdown ad ogni cambio pagina
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsHubDropdownOpen(false);
  }, [pathname]);

  // Redirect recupero password con hash fragment (#access_token=...&type=recovery)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (!hash || pathname === '/reset-password') return;
    if (hash.includes('type=recovery')) {
      window.location.replace(`/reset-password${hash}`);
    }
  }, [pathname]);

  // Rilevamento Hub e modulo attivo per breadcrumb
  const hubMatch = pathname ? pathname.match(/\/dashboard\/hubs\/([^/]+)(?:\/([^/]+))?/) : null;
  const currentSlug = hubMatch && hubMatch[1] !== 'nuovo' ? hubMatch[1] : null;
  const currentSectionKey = hubMatch?.[2] || null;
  const currentSection = currentSectionKey ? SECTION_META[currentSectionKey] : null;
  const isInsideHub = Boolean(currentSlug);
  const isHubHomePage = currentSlug ? pathname === `/dashboard/hubs/${currentSlug}` : false;

  useEffect(() => {
    if (
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as unknown as { standalone?: boolean }).standalone
    ) {
      setIsAppInstalled(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsAppInstalled(true);
      setDeferredPrompt(null);
      toast.success('App installata sul dispositivo');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [toast]);

  const handleInstallClick = async () => {
    if (installLockRef.current) return;

    if (!deferredPrompt) {
      toast.info(
        'Usa il menu del browser ("Aggiungi a schermata Home") se l’installazione rapida non è disponibile.'
      );
      return;
    }

    installLockRef.current = true;
    setIsInstalling(true);

    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsAppInstalled(true);
      }
      setDeferredPrompt(null);
    } catch (err) {
      toast.error(err, 'Impossibile avviare l’installazione');
    } finally {
      installLockRef.current = false;
      setIsInstalling(false);
    }
  };

  useEffect(() => {
    if (Array.isArray(userHubs) && userHubs.length > 0) {
      setHubsList(userHubs);
    } else if (user) {
      getUserHubsAction()
        .then((res) => {
          if (res?.success && res.data) {
            setHubsList(res.data);
          }
        })
        .catch(() => {
          // Non bloccare il rendering dell'header se la lista hub fallisce temporaneamente
        });
    }
  }, [userHubs, user]);

  // Chiusura con click esterno e tasto Esc
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsHubDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsHubDropdownOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const currentHub = currentSlug ? hubsList.find((h) => h.slug === currentSlug) : null;
  const currentHubTitle =
    currentHub?.nome ||
    (currentHub as { titolo?: string } | null)?.titolo ||
    (currentSlug ? currentSlug.replace(/-/g, ' ') : '');
  const currentHubLogo = getSafeHubLogo(currentHub);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 dark:border-slate-800/80 bg-white/85 dark:bg-slate-950/85 backdrop-blur-xl transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-2 sm:gap-3">
          {/* SINISTRA: Brand + Breadcrumb Hub/Modulo */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 group shrink-0"
              aria-label="Kyuubi Dashboard"
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-1.5 flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform overflow-hidden">
                <Image
                  src="/logo.png"
                  alt="Kyuubi Logo"
                  width={28}
                  height={28}
                  className="object-contain w-full h-full"
                />
              </div>
              <span
                className={`font-extrabold text-base tracking-tight text-zinc-900 dark:text-white ${
                  isInsideHub ? 'hidden lg:inline' : 'hidden sm:inline'
                }`}
              >
                KYUUBI
              </span>
            </Link>

            {/* Mobile: pill compatta Hub Home quando dentro un Hub */}
            {user && isInsideHub && (
              <Link
                href={`/dashboard/hubs/${currentSlug}`}
                className={`md:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold min-w-0 max-w-[58vw] transition-colors ${
                  isHubHomePage
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-200'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100'
                }`}
                title={`Vai alla Home di ${currentHubTitle}`}
              >
                <Store className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span className="truncate capitalize">
                  {currentSection ? currentSection.label : currentHubTitle}
                </span>
              </Link>
            )}

            {/* Desktop: Breadcrumb pulito [Selettore Hub] > [Modulo attivo] */}
            {user && (
              <div className="hidden md:flex items-center gap-1.5 min-w-0" ref={dropdownRef}>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-700 shrink-0" />

                <div className="relative flex items-center gap-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => setIsHubDropdownOpen((v) => !v)}
                    className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer shadow-2xs min-w-0 ${
                      isInsideHub
                        ? 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                    aria-expanded={isHubDropdownOpen}
                  >
                    {currentHubLogo ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={currentHubLogo}
                        alt=""
                        className="w-4 h-4 rounded object-cover shrink-0"
                      />
                    ) : (
                      <Building2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isInsideHub ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'
                        }`}
                      />
                    )}
                    <span className="max-w-[140px] lg:max-w-[200px] truncate capitalize">
                      {isInsideHub ? currentHubTitle : 'Seleziona Hub'}
                    </span>
                    <ChevronDown
                      className={`w-3 h-3 text-slate-400 transition-transform shrink-0 ${
                        isHubDropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isHubDropdownOpen && (
                    <div className="absolute left-0 top-full mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl py-2 z-50 animate-in fade-in-50 zoom-in-95 duration-100">
                      <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                          I tuoi Hub ({hubsList.length})
                        </span>
                        <Link
                          href="/dashboard/hubs/nuovo"
                          onClick={() => setIsHubDropdownOpen(false)}
                          className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" />
                          Nuovo Hub
                        </Link>
                      </div>

                      <div className="max-h-64 overflow-y-auto p-1.5 space-y-1">
                        {hubsList.length === 0 ? (
                          <div className="px-3 py-4 text-center text-xs text-slate-500 dark:text-slate-400">
                            Nessun hub disponibile.
                          </div>
                        ) : (
                          hubsList.map((h) => {
                            const isCurrent = h.slug === currentSlug;
                            const logo = getSafeHubLogo(h);
                            const title = h.nome || (h as { titolo?: string }).titolo || h.slug;
                            return (
                              <Link
                                key={h.id}
                                href={`/dashboard/hubs/${h.slug}`}
                                onClick={() => setIsHubDropdownOpen(false)}
                                className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                                  isCurrent
                                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold'
                                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  {logo ? (
                                    /* eslint-disable-next-line @next/next/no-img-element */
                                    <img
                                      src={logo}
                                      alt=""
                                      className="w-7 h-7 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                                    />
                                  ) : (
                                    <div
                                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                                        isCurrent
                                          ? 'bg-indigo-600 text-white shadow-xs'
                                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                                      }`}
                                    >
                                      {title.charAt(0).toUpperCase()}
                                    </div>
                                  )}
                                  <div className="truncate">
                                    <div className="truncate font-bold text-slate-900 dark:text-white capitalize">
                                      {title}
                                    </div>
                                    <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                                      /{h.slug}
                                    </div>
                                  </div>
                                </div>
                                {isCurrent && (
                                  <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 ml-2" />
                                )}
                              </Link>
                            );
                          })
                        )}
                      </div>

                      <div className="border-t border-slate-100 dark:border-slate-800 px-2 pt-1.5">
                        <Link
                          href="/dashboard"
                          onClick={() => setIsHubDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                        >
                          <LayoutDashboard className="w-3.5 h-3.5 text-slate-400" />
                          <span>Panoramica Dashboard</span>
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                {/* Modulo attivo colorato nel breadcrumb (sostituisce ridondante bottone Home Hub) */}
                {isInsideHub && currentSection && (
                  <>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-700 shrink-0" />
                    <Link
                      href={`/dashboard/hubs/${currentSlug}`}
                      title={`Torna alla Home di ${currentHubTitle}`}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-extrabold tracking-tight transition-opacity hover:opacity-85 whitespace-nowrap ${currentSection.badge}`}
                    >
                      {currentSection.label}
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          {/* DESTRA: Nav compatta + controlli */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {user && (
              <nav className="hidden md:flex items-center gap-1 mr-1">
                {isInsideHub && !isHubHomePage && (
                  <Link
                    href={`/dashboard/hubs/${currentSlug}`}
                    className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center gap-1.5"
                    title={`Home ${currentHubTitle}`}
                  >
                    <Store className="w-3.5 h-3.5" />
                    <span className="hidden lg:inline">Hub</span>
                  </Link>
                )}

                <Link
                  href="/dashboard"
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                    pathname === '/dashboard'
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400'
                  }`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">Dashboard</span>
                </Link>

                <Link
                  href="/dashboard/profilo"
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                    pathname === '/dashboard/profilo'
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400'
                  }`}
                  title="Profilo"
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">Profilo</span>
                </Link>
              </nav>
            )}

            {!isAppInstalled && (
              <button
                type="button"
                disabled={isInstalling}
                onClick={() => void handleInstallClick()}
                className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/80 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                title="Installa App"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Installa</span>
              </button>
            )}

            <ThemeToggle />

            {user && (
              <>
                <form action={logoutAction} className="hidden md:block">
                  <LogoutSubmitButton variant="desktop" />
                </form>

                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen((v) => !v)}
                  className="md:hidden p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all border border-slate-200 dark:border-slate-700/60 cursor-pointer"
                  aria-label="Apri menu"
                  aria-expanded={isMobileMenuOpen}
                >
                  {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* MOBILE MENU */}
      {user && isMobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 pt-3 pb-5 space-y-2.5 transition-colors animate-in fade-in-50">
          {isInsideHub && (
            <Link
              href={`/dashboard/hubs/${currentSlug}`}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-between px-4 py-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-200 font-bold text-sm"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Store className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span className="truncate capitalize">{currentHubTitle}</span>
              </div>
              <span className="text-xs text-indigo-600 dark:text-indigo-400 shrink-0 ml-2">
                Home →
              </span>
            </Link>
          )}

          {hubsList.length > 0 && (
            <div className="space-y-1.5 pt-0.5">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-1">
                I tuoi Hub ({hubsList.length})
              </div>
              <div className="grid grid-cols-1 gap-1 max-h-40 overflow-y-auto">
                {hubsList.map((h) => {
                  const isCurrent = h.slug === currentSlug;
                  const title = h.nome || (h as { titolo?: string }).titolo || h.slug;
                  return (
                    <Link
                      key={h.id}
                      href={`/dashboard/hubs/${h.slug}`}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs ${
                        isCurrent
                          ? 'bg-indigo-100/70 dark:bg-indigo-900/40 text-indigo-800 dark:text-indigo-300 font-bold'
                          : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <span className="truncate capitalize">{title}</span>
                      {isCurrent && <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 pt-1">
            <Link
              href="/dashboard"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-bold text-xs border border-slate-200/80 dark:border-slate-800"
            >
              <LayoutDashboard className="w-4 h-4 text-indigo-500" />
              <span>Dashboard</span>
            </Link>

            <Link
              href="/dashboard/profilo"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-bold text-xs border border-slate-200/80 dark:border-slate-800"
            >
              <User className="w-4 h-4 text-indigo-500" />
              <span>Profilo</span>
            </Link>
          </div>

          {!isAppInstalled && (
            <button
              type="button"
              disabled={isInstalling}
              onClick={() => {
                setIsMobileMenuOpen(false);
                void handleInstallClick();
              }}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/70 text-indigo-700 dark:text-indigo-300 font-bold text-xs cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Installa App</span>
            </button>
          )}

          <form action={logoutAction} className="pt-1">
            <LogoutSubmitButton variant="mobile" />
          </form>
        </div>
      )}
    </header>
  );
}