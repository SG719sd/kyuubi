import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import { HubLogoUploader } from "@/components/views/dashboard/hub-logo-uploader";
import BackButton from "@/components/layout/back-button";
import { HubShareActions } from "@/server/actions/hub-share-actions";
import {
  Users,
  ShoppingBag,
  Scissors,
  UtensilsCrossed,
  CalendarCheck,
  Building2,
  Clock,
  UserCheck,
  Globe,
  MapPin,
  Mail,
  Phone,
  BookUser,
  ChevronRight,
  Receipt,
  ShoppingCart,
  Settings2,
} from "lucide-react";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-tonsori-serif",
});

export interface HubOverviewData {
  id: string;
  slug: string;
  nome: string;
  logo_url: string | null;
  banner_url?: string | null;
  descrizione?: string | null;
  note?: string | null;
  is_visible: boolean | null;
  is_active: boolean | null;
  piano?: string | null;
  style?: string | null;
  type?: string | null;
  palette?: string | null;
  has_services?: boolean | null;
  has_products?: boolean | null;
  has_dishes?: boolean | null;
  has_booking?: boolean | null;
  indirizzo: string | null;
  citta: string | null;
  email: string | null;
  telefono: string | null;
  sito_web: string | null;
}

interface ITonsoriOverviewProps {
  hub: HubOverviewData;
  canManageLogo: boolean;
  safeWebsiteUrl: string | null;
}

export function ITonsoriOverview({
  hub,
  canManageLogo,
  safeWebsiteUrl,
}: ITonsoriOverviewProps) {
  const primaryActions = [
    {
      kicker: "Priorità di bottega",
      title: "Agenda & Appuntamenti",
      description:
        "Prenotazioni servizi, poltrone libere, turni e appuntamenti del giorno.",
      href: `/dashboard/hubs/${hub.slug}/prenotazioni`,
      icon: CalendarCheck,
      featured: true,
    },
    {
      kicker: "Clienti abituali",
      title: "Rubrica Clienti",
      description:
        "Schede clienti, numeri di telefono, note di taglio e storico visite.",
      href: `/dashboard/hubs/${hub.slug}/rubrica`,
      icon: BookUser,
      featured: false,
    },
  ];

  const managementLinks = [
    {
      title: "Orari di Apertura",
      description: "Giorni, turni e fasce orarie dell'attività e dello staff.",
      href: `/dashboard/hubs/${hub.slug}/gestione/orari`,
      icon: Clock,
    },
    {
      title: "Listini & Staff",
      description: "Tariffe e durate personalizzate per ogni operatore.",
      href: `/dashboard/hubs/${hub.slug}/gestione/servizi-professionisti`,
      icon: UserCheck,
    },
    {
      title: "Team & Professionisti",
      description: "Collaboratori, barbieri, ruoli e permessi di accesso.",
      href: `/dashboard/hubs/${hub.slug}/professionisti`,
      icon: Users,
    },
    {
      title: "Info & Impostazioni",
      description: "Dati attività, vetrina pubblica, contatti e fatturazione.",
      href: `/dashboard/hubs/${hub.slug}/gestione/info`,
      icon: Building2,
    },
  ];

  const catalogAndOrders = [
    {
      title: "Catalogo Servizi",
      description: "Tagli, barba, trattamenti, durate e prezzi base.",
      href: `/dashboard/hubs/${hub.slug}/servizi`,
      icon: Scissors,
      enabled: hub.has_services !== false,
    },
    {
      title: "Catalogo Prodotti",
      description: "Articoli in vendita, magazzino e scorte disponibili.",
      href: `/dashboard/hubs/${hub.slug}/prodotti`,
      icon: ShoppingBag,
      enabled: Boolean(hub.has_products),
    },
    {
      title: "Carrelli Prodotti",
      description: "Ordini prodotti dei clienti e ritiro al banco.",
      href: `/dashboard/hubs/${hub.slug}/carrelli`,
      icon: ShoppingCart,
      enabled: Boolean(hub.has_products),
    },
    {
      title: "Menù & Lounge",
      description: "Bevande, caffetteria, piatti e lista allergeni.",
      href: `/dashboard/hubs/${hub.slug}/piatti`,
      icon: UtensilsCrossed,
      enabled: Boolean(hub.has_dishes),
    },
    {
      title: "Comande Lounge",
      description: "Comande sala, poltrona o asporto per i clienti.",
      href: `/dashboard/hubs/${hub.slug}/comande`,
      icon: Receipt,
      enabled: Boolean(hub.has_dishes),
    },
  ];

  const mobileQuickNav = [
    {
      label: "Agenda",
      href: `/dashboard/hubs/${hub.slug}/prenotazioni`,
      icon: CalendarCheck,
      accent: true,
    },
    {
      label: "Rubrica",
      href: `/dashboard/hubs/${hub.slug}/rubrica`,
      icon: BookUser,
      accent: false,
    },
    {
      label: "Servizi",
      href: `/dashboard/hubs/${hub.slug}/servizi`,
      icon: Scissors,
      accent: false,
    },
    {
      label: "Orari",
      href: `/dashboard/hubs/${hub.slug}/gestione/orari`,
      icon: Clock,
      accent: false,
    },
  ];

  return (
    <div
      className={`${jakarta.className} ${playfair.variable} min-h-[calc(100vh-4rem)] bg-[#fbfbf9] dark:bg-[#0d0f12] text-[#121316] dark:text-[#f6f5f2] selection:bg-[#d4af37]/30`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 pb-24 lg:pb-12 space-y-8">
        {/* TOP HUB CARD */}
        <section className="bg-white dark:bg-[#15181e] border border-[#e8e6df] dark:border-[#252a36] rounded-2xl sm:rounded-3xl p-5 sm:p-7 space-y-5">
          {hub.banner_url && (
            <div className="relative w-full aspect-[16/5] min-h-[120px] max-h-[240px] rounded-2xl overflow-hidden border border-[#e8e6df] dark:border-[#252a36]">
              <Image
                src={hub.banner_url}
                alt={`Banner ${hub.nome}`}
                fill
                sizes="(max-width: 1280px) 100vw, 1200px"
                unoptimized
                className="object-cover"
              />
            </div>
          )}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <BackButton variant="surface" />
              <div className="text-xs text-slate-600 dark:text-slate-400 truncate">
                <span className="font-mono text-[#8c7120] dark:text-[#d4af37]">
                  /{hub.slug}
                </span>
                <span aria-hidden="true" className="mx-2 text-slate-300 dark:text-slate-700">
                  ·
                </span>
                <span>{hub.is_active !== false ? "Attivo" : "Sospeso"}</span>
                <span aria-hidden="true" className="mx-2 text-slate-300 dark:text-slate-700">
                  ·
                </span>
                <span>
                  {hub.is_visible !== false ? "Vetrina online" : "Vetrina privata"}
                </span>
                {canManageLogo && (
                  <>
                    <span
                      aria-hidden="true"
                      className="mx-2 text-slate-300 dark:text-slate-700 hidden sm:inline"
                    >
                      ·
                    </span>
                    <span className="hidden sm:inline text-slate-700 dark:text-slate-300 font-medium">
                      Amministratore
                    </span>
                  </>
                )}
              </div>
            </div>

            <Link
              href={`/dashboard/hubs/${hub.slug}/gestione/info`}
              className="inline-flex items-center gap-2 px-3.5 min-h-[44px] rounded-xl border border-[#e8e6df] dark:border-[#252a36] bg-[#fbfbf9] dark:bg-[#0d0f12] hover:bg-[#fbf6ea] dark:hover:bg-[#1f1a0e] text-xs font-semibold text-[#121316] dark:text-[#f6f5f2] transition-colors whitespace-nowrap shrink-0"
            >
              <Settings2 className="w-4 h-4 text-[#8c7120] dark:text-[#d4af37]" />
              <span className="hidden sm:inline">Impostazioni Hub</span>
              <span className="sm:hidden">Impostazioni</span>
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
            <HubLogoUploader
              hubId={hub.id}
              slugHub={hub.slug}
              currentLogoUrl={hub.logo_url || null}
              isAdmin={canManageLogo}
              variant="tonsori"
            />

            <div className="min-w-0 flex-1 space-y-1">
              <h1 className="font-[family-name:var(--font-tonsori-serif)] text-2xl sm:text-3xl font-bold tracking-tight text-[#121316] dark:text-[#f6f5f2] text-balance">
                {hub.nome}
              </h1>
              {hub.descrizione && (
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl line-clamp-2">
                  {hub.descrizione}
                </p>
              )}
              {hub.note && (
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl whitespace-pre-wrap">
                  <span className="font-semibold text-[#8c7120] dark:text-[#d4af37] mr-1.5">Note:</span>
                  {hub.note}
                </p>
              )}
              <HubShareActions slug={hub.slug} nome={hub.nome} variant="tonsori" />
            </div>
          </div>

          {(hub.indirizzo || hub.telefono || hub.email || safeWebsiteUrl) && (
            <div className="pt-4 border-t border-[#e8e6df] dark:border-[#252a36] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
              {hub.indirizzo && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-[#8c7120] dark:text-[#d4af37] shrink-0" />
                  <span className="truncate">
                    {hub.indirizzo}
                    {hub.citta ? `, ${hub.citta}` : ""}
                  </span>
                </div>
              )}
              {hub.telefono && (
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#8c7120] dark:text-[#d4af37] shrink-0" />
                  <span className="tabular-nums">{hub.telefono}</span>
                </div>
              )}
              {hub.email && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <Mail className="w-3.5 h-3.5 text-[#8c7120] dark:text-[#d4af37] shrink-0" />
                  <span className="truncate">{hub.email}</span>
                </div>
              )}
              {safeWebsiteUrl && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <Globe className="w-3.5 h-3.5 text-[#8c7120] dark:text-[#d4af37] shrink-0" />
                  <a
                    href={safeWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline text-[#8c7120] dark:text-[#d4af37] truncate"
                  >
                    {safeWebsiteUrl.replace(/^https?:\/\//, "")}
                  </a>
                </div>
              )}
            </div>
          )}
        </section>

        {/* SECTION 1: A PORTATA DI MANO (AGENDA & RUBRICA) */}
        <section className="space-y-3.5">
          <div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#121316] dark:text-[#f6f5f2]">
              A portata di mano
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Gli strumenti di lavoro usati tutti i giorni in bottega
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {primaryActions.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group rounded-2xl p-5 sm:p-6 border transition-colors flex items-center justify-between gap-4 min-h-[96px] touch-manipulation ${
                    item.featured
                      ? "bg-[#fbf6ea] dark:bg-[#1f1a0e] border-[#e6c875]/75 dark:border-[#d4af37]/40 hover:border-[#c59b27] dark:hover:border-[#d4af37]"
                      : "bg-white dark:bg-[#15181e] border-[#e8e6df] dark:border-[#252a36] hover:border-[#c59b27]/70 dark:hover:border-[#d4af37]/50"
                  }`}
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${
                        item.featured
                          ? "bg-[#d4af37] text-[#0d0f12] border-[#c59b27]"
                          : "bg-[#fbfbf9] dark:bg-[#0d0f12] text-[#8c7120] dark:text-[#d4af37] border-[#e8e6df] dark:border-[#252a36]"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>

                    <div className="min-w-0 space-y-1">
                      <span className="block text-xs font-medium text-[#8c7120] dark:text-[#d4af37]">
                        {item.kicker}
                      </span>
                      <h3 className="text-base sm:text-lg font-bold text-[#121316] dark:text-[#f6f5f2] truncate">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-slate-500 dark:text-slate-400 group-hover:text-[#8c7120] dark:group-hover:text-[#d4af37] transition-colors">
                    <ChevronRight className="w-5 h-5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* SECTION 2: GESTIONE HUB (TUTTO SUBITO RAGGIUNGIBILE) */}
        <section className="space-y-3.5">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#121316] dark:text-[#f6f5f2]">
                Gestione e configurazione
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Orari, listini personali dello staff, team e impostazioni dell&apos;Hub
              </p>
            </div>
            <Link
              href={`/dashboard/hubs/${hub.slug}/gestione`}
              className="text-xs font-semibold text-[#8c7120] dark:text-[#d4af37] hover:underline underline-offset-4 whitespace-nowrap shrink-0 hidden sm:inline"
            >
              Vista dedicata
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {managementLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group bg-white dark:bg-[#15181e] border border-[#e8e6df] dark:border-[#252a36] hover:border-[#c59b27]/70 dark:hover:border-[#d4af37]/50 rounded-2xl p-4 sm:p-5 transition-colors flex flex-col justify-between gap-4 min-h-[112px] touch-manipulation"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#fbf6ea] dark:bg-[#1f1a0e] border border-[#e6c875]/50 dark:border-[#d4af37]/30 text-[#8c7120] dark:text-[#d4af37] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#8c7120] dark:group-hover:text-[#d4af37] transition-colors shrink-0 mt-1" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-[#121316] dark:text-[#f6f5f2] truncate">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* SECTION 3: CATALOGHI, VETRINA & ORDINI */}
        <section className="space-y-3.5">
          <div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#121316] dark:text-[#f6f5f2]">
              Cataloghi e ordini
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Servizi, prodotti in bottega, carrelli, lounge e comande
            </p>
          </div>

          <div className="bg-white dark:bg-[#15181e] border border-[#e8e6df] dark:border-[#252a36] rounded-2xl divide-y divide-[#e8e6df] dark:divide-[#252a36] overflow-hidden">
            {catalogAndOrders.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center justify-between gap-4 px-4 sm:px-6 py-4 min-h-[68px] hover:bg-[#fbf6ea]/60 dark:hover:bg-[#1f1a0e]/40 transition-colors touch-manipulation"
                >
                  <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#fbfbf9] dark:bg-[#0d0f12] border border-[#e8e6df] dark:border-[#252a36] text-[#8c7120] dark:text-[#d4af37] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <h3 className="text-sm font-bold text-[#121316] dark:text-[#f6f5f2] truncate">
                          {item.title}
                        </h3>
                        <span
                          aria-hidden="true"
                          className="text-slate-300 dark:text-slate-700 hidden sm:inline"
                        >
                          ·
                        </span>
                        <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {item.enabled ? "Modulo attivo" : "Accesso rapido"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 truncate mt-0.5">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#8c7120] dark:group-hover:text-[#d4af37] transition-colors shrink-0" />
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      {/* MOBILE THUMB-ZONE QUICK BAR */}
      <nav
        aria-label="Navigazione rapida Hub"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#fbfbf9]/95 dark:bg-[#0d0f12]/95 backdrop-blur-md border-t border-[#e8e6df] dark:border-[#252a36]"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="grid grid-cols-4 items-center h-14 max-w-lg mx-auto px-2">
          {mobileQuickNav.map((tab) => {
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center min-h-[44px] rounded-xl transition-colors ${
                  tab.accent
                    ? "text-[#8c7120] dark:text-[#d4af37] font-semibold"
                    : "text-slate-600 dark:text-slate-400 hover:text-[#121316] dark:hover:text-[#f6f5f2]"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] tracking-tight mt-0.5 whitespace-nowrap">
                  {tab.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
