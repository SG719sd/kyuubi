import React from "react";
import Image from "next/image";
import Link from "next/link";
import { HubLogoUploader } from "@/components/views/dashboard/hub-logo-uploader";
import BackButton from "@/components/layout/back-button";
import { HubShareActions } from "@/server/actions/hub-share-actions";
import type { HubOverviewData } from "@/components/views/dashboard/hub/i-tonsori-overview";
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

interface BaseOverviewProps {
  hub: HubOverviewData;
  canManageLogo: boolean;
  safeWebsiteUrl: string | null;
}

export function BaseOverview({
  hub,
  canManageLogo,
  safeWebsiteUrl,
}: BaseOverviewProps) {
  const priorityItems = [
    hub.has_booking !== false && {
      kicker: "Agenda privata",
      title: "Prenotazioni Servizi",
      description: "Appuntamenti, orari operatori e agenda interna.",
      href: `/dashboard/hubs/${hub.slug}/prenotazioni`,
      icon: CalendarCheck,
      featured: true,
    },
    Boolean(hub.has_dishes) && {
      kicker: "Sala & asporto",
      title: "Comande Piatti",
      description: "Gestisci ordini piatti e stato cucina.",
      href: `/dashboard/hubs/${hub.slug}/comande`,
      icon: Receipt,
      featured: false,
    },
    Boolean(hub.has_products) && {
      kicker: "Ordini banco",
      title: "Carrelli Prodotti",
      description: "Prenotazioni prodotti e ritiro clienti.",
      href: `/dashboard/hubs/${hub.slug}/carrelli`,
      icon: ShoppingCart,
      featured: false,
    },
    {
      kicker: "Contatti",
      title: "Rubrica Clienti",
      description: "Schede clienti, telefoni e storico.",
      href: `/dashboard/hubs/${hub.slug}/rubrica`,
      icon: BookUser,
      featured: false,
    },
  ].filter(Boolean) as Array<{
    kicker: string;
    title: string;
    description: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    featured: boolean;
  }>;

  const catalogItems = [
    hub.has_services !== false && {
      title: "Catalogo Servizi",
      description: "Listino prestazioni, prezzi e durate.",
      href: `/dashboard/hubs/${hub.slug}/servizi`,
      icon: Scissors,
    },
    Boolean(hub.has_products) && {
      title: "Catalogo Prodotti",
      description: "Articoli in vendita e giacenze.",
      href: `/dashboard/hubs/${hub.slug}/prodotti`,
      icon: ShoppingBag,
    },
    Boolean(hub.has_dishes) && {
      title: "Menù & Piatti",
      description: "Piatti, categorie e allergeni.",
      href: `/dashboard/hubs/${hub.slug}/piatti`,
      icon: UtensilsCrossed,
    },
  ].filter(Boolean) as Array<{
    title: string;
    description: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;

  const managementItems = [
    {
      title: "Orari di Apertura",
      description: "Giorni, turni e fasce orarie.",
      href: `/dashboard/hubs/${hub.slug}/gestione/orari`,
      icon: Clock,
    },
    {
      title: "Listini & Staff",
      description: "Tariffe e durate per operatore.",
      href: `/dashboard/hubs/${hub.slug}/gestione/servizi-professionisti`,
      icon: UserCheck,
    },
    {
      title: "Team & Professionisti",
      description: "Collaboratori, ruoli e permessi.",
      href: `/dashboard/hubs/${hub.slug}/professionisti`,
      icon: Users,
    },
    {
      title: "Info & Impostazioni",
      description: "Dati attività, piano e vetrina.",
      href: `/dashboard/hubs/${hub.slug}/gestione/info`,
      icon: Building2,
    },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-sky-50/75 via-slate-50 to-white dark:from-sky-950/25 dark:via-slate-950 dark:to-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-14 space-y-5">
        {/* HERO COMPATTA */}
        <section className="bg-white/95 dark:bg-slate-900/95 border border-sky-200/70 dark:border-sky-900/60 rounded-3xl p-4 sm:p-6 shadow-xs space-y-4">
          {hub.banner_url && (
            <div className="relative w-full aspect-[16/5] min-h-[110px] max-h-[200px] rounded-2xl overflow-hidden border border-sky-100 dark:border-sky-900/50">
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
              <div className="flex items-center gap-2 min-w-0 flex-wrap text-xs text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                  Base
                </span>
                <span className="font-mono text-sky-700 dark:text-sky-400 truncate">
                  /{hub.slug}
                </span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                  ·
                </span>
                <span>{hub.is_active !== false ? "Attivo" : "Sospeso"}</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                  ·
                </span>
                <span>{hub.is_visible !== false ? "Online" : "Privato"}</span>
                {canManageLogo && (
                  <>
                    <span
                      aria-hidden="true"
                      className="text-slate-300 dark:text-slate-700 hidden sm:inline"
                    >
                      ·
                    </span>
                    <span className="hidden sm:inline font-semibold text-slate-700 dark:text-slate-300">
                      Amministratore
                    </span>
                  </>
                )}
              </div>
            </div>

            <Link
              href={`/dashboard/hubs/${hub.slug}/gestione/info`}
              className="inline-flex items-center gap-2 px-3.5 min-h-[38px] rounded-xl border border-sky-200 dark:border-sky-800/70 bg-sky-50/70 dark:bg-sky-950/40 hover:bg-sky-100/80 dark:hover:bg-sky-900/40 text-xs font-semibold text-sky-900 dark:text-sky-200 transition-colors shrink-0"
            >
              <Settings2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span className="hidden sm:inline">Impostazioni</span>
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <HubLogoUploader
              hubId={hub.id}
              slugHub={hub.slug}
              currentLogoUrl={hub.logo_url || null}
              isAdmin={canManageLogo}
              variant="default"
            />
            <div className="min-w-0 flex-1 space-y-1">
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {hub.nome}
              </h1>
              {hub.descrizione && (
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl line-clamp-1">
                  {hub.descrizione}
                </p>
              )}
              {hub.note && (
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl whitespace-pre-wrap">
                  <span className="font-semibold text-sky-700 dark:text-sky-400 mr-1.5">
                    Note:
                  </span>
                  {hub.note}
                </p>
              )}
              <HubShareActions slug={hub.slug} nome={hub.nome} variant="default" />
            </div>
          </div>

          {(hub.indirizzo || hub.telefono || hub.email || safeWebsiteUrl) && (
            <div className="pt-3 border-t border-sky-100 dark:border-sky-900/50 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              {hub.indirizzo && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                  <span className="truncate">
                    {hub.indirizzo}
                    {hub.citta ? `, ${hub.citta}` : ""}
                  </span>
                </div>
              )}
              {hub.telefono && (
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                  <span className="tabular-nums">{hub.telefono}</span>
                </div>
              )}
              {hub.email && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <Mail className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                  <span className="truncate">{hub.email}</span>
                </div>
              )}
              {safeWebsiteUrl && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <Globe className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                  <a
                    href={safeWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline text-sky-700 dark:text-sky-400 truncate"
                  >
                    {safeWebsiteUrl.replace(/^https?:\/\//, "")}
                  </a>
                </div>
              )}
            </div>
          )}
        </section>

        {/* ACCESSO RAPIDO: AGENDE & RUBRICA */}
        <section className="space-y-2.5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
            Operatività quotidiana
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {priorityItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group rounded-2xl p-4 border transition-colors flex items-center justify-between gap-3 ${
                    item.featured
                      ? "bg-sky-50/90 dark:bg-sky-950/35 border-sky-300/80 dark:border-sky-700/70 hover:border-sky-500"
                      : "bg-white/95 dark:bg-slate-900/95 border-slate-200/80 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-600"
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                        item.featured
                          ? "bg-sky-600 text-white border-sky-700"
                          : "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                        {item.kicker}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {item.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-sky-600 dark:group-hover:text-sky-400 shrink-0" />
                </Link>
              );
            })}
          </div>
        </section>

        {/* GRIGLIA COMPATTA: CATALOGHI + GESTIONE */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {catalogItems.length > 0 && (
            <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
                Cataloghi attivi
              </h2>
              <div className="space-y-2">
                {catalogItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="group flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-sky-300 dark:hover:border-sky-700 hover:bg-sky-50/40 dark:hover:bg-sky-950/20 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-sky-500/10 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {item.description}
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-sky-600 shrink-0" />
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          <div
            className={`bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 space-y-2.5 ${
              catalogItems.length === 0 ? "lg:col-span-2" : ""
            }`}
          >
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
              Gestione Hub
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {managementItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex items-center justify-between gap-2.5 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-sky-300 dark:hover:border-sky-700 hover:bg-sky-50/40 dark:hover:bg-sky-950/20 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 group-hover:text-sky-700 dark:group-hover:text-sky-300 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {item.description}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-600 shrink-0" />
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
