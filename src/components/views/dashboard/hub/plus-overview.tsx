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

interface PlusOverviewProps {
  hub: HubOverviewData;
  canManageLogo: boolean;
  safeWebsiteUrl: string | null;
}

export function PlusOverview({
  hub,
  canManageLogo,
  safeWebsiteUrl,
}: PlusOverviewProps) {
  const priorityItems = [
    hub.has_booking !== false && {
      kicker: "Agenda privata",
      title: "Prenotazioni Servizi",
      description: "Appuntamenti giornalieri, turni e disponibilità.",
      href: `/dashboard/hubs/${hub.slug}/prenotazioni`,
      icon: CalendarCheck,
      featured: true,
    },
    Boolean(hub.has_dishes) && {
      kicker: "Sala & asporto",
      title: "Comande Piatti",
      description: "Ordini piatti e stato di preparazione.",
      href: `/dashboard/hubs/${hub.slug}/comande`,
      icon: Receipt,
      featured: false,
    },
    Boolean(hub.has_products) && {
      kicker: "Ordini banco",
      title: "Carrelli Prodotti",
      description: "Carrelli clienti e ritiri programmati.",
      href: `/dashboard/hubs/${hub.slug}/carrelli`,
      icon: ShoppingCart,
      featured: false,
    },
    {
      kicker: "Clienti",
      title: "Rubrica Clienti",
      description: "Anagrafica, contatti rapidi e storico visite.",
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
      description: "Listini, durate e categorie prestazioni.",
      href: `/dashboard/hubs/${hub.slug}/servizi`,
      icon: Scissors,
    },
    Boolean(hub.has_products) && {
      title: "Catalogo Prodotti",
      description: "Prodotti, prezzi e disponibilità.",
      href: `/dashboard/hubs/${hub.slug}/prodotti`,
      icon: ShoppingBag,
    },
    Boolean(hub.has_dishes) && {
      title: "Menù & Piatti",
      description: "Menù digitale e lista allergeni.",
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
      description: "Fasce orarie dell'attività e turni.",
      href: `/dashboard/hubs/${hub.slug}/gestione/orari`,
      icon: Clock,
    },
    {
      title: "Listini & Staff",
      description: "Tariffe personalizzate per operatore.",
      href: `/dashboard/hubs/${hub.slug}/gestione/servizi-professionisti`,
      icon: UserCheck,
    },
    {
      title: "Team & Professionisti",
      description: "Membri, ruoli e permessi di accesso.",
      href: `/dashboard/hubs/${hub.slug}/professionisti`,
      icon: Users,
    },
    {
      title: "Info & Impostazioni",
      description: "Profilo Hub, vetrina, fatturazione e piano.",
      href: `/dashboard/hubs/${hub.slug}/gestione/info`,
      icon: Building2,
    },
  ];

  const quickJump = [
    hub.has_booking !== false && {
      label: "Agenda",
      href: `/dashboard/hubs/${hub.slug}/prenotazioni`,
      icon: CalendarCheck,
    },
    {
      label: "Rubrica",
      href: `/dashboard/hubs/${hub.slug}/rubrica`,
      icon: BookUser,
    },
    hub.has_services !== false && {
      label: "Servizi",
      href: `/dashboard/hubs/${hub.slug}/servizi`,
      icon: Scissors,
    },
    Boolean(hub.has_products) && {
      label: "Prodotti",
      href: `/dashboard/hubs/${hub.slug}/prodotti`,
      icon: ShoppingBag,
    },
    Boolean(hub.has_dishes) && {
      label: "Piatti",
      href: `/dashboard/hubs/${hub.slug}/piatti`,
      icon: UtensilsCrossed,
    },
    {
      label: "Orari",
      href: `/dashboard/hubs/${hub.slug}/gestione/orari`,
      icon: Clock,
    },
    {
      label: "Team",
      href: `/dashboard/hubs/${hub.slug}/professionisti`,
      icon: Users,
    },
  ].filter(Boolean) as Array<{
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-teal-50/80 via-slate-50 to-cyan-50/40 dark:from-teal-950/30 dark:via-slate-950 dark:to-cyan-950/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-14 space-y-5">
        {/* HERO COMPATTA */}
        <section className="bg-white/95 dark:bg-slate-900/95 border border-teal-200/75 dark:border-teal-900/60 rounded-3xl p-4 sm:p-6 shadow-xs space-y-4">
          {hub.banner_url && (
            <div className="relative w-full aspect-[16/5] min-h-[110px] max-h-[200px] rounded-2xl overflow-hidden border border-teal-100 dark:border-teal-900/50">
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
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/25">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                  Plus
                </span>
                <span className="font-mono text-teal-700 dark:text-teal-400 truncate">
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
              className="inline-flex items-center gap-2 px-3.5 min-h-[38px] rounded-xl border border-teal-200 dark:border-teal-800/70 bg-teal-50/70 dark:bg-teal-950/40 hover:bg-teal-100/80 dark:hover:bg-teal-900/40 text-xs font-semibold text-teal-900 dark:text-teal-200 transition-colors shrink-0"
            >
              <Settings2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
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
                  <span className="font-semibold text-teal-700 dark:text-teal-400 mr-1.5">
                    Note:
                  </span>
                  {hub.note}
                </p>
              )}
              <HubShareActions slug={hub.slug} nome={hub.nome} variant="default" />
            </div>
          </div>

          {(hub.indirizzo || hub.telefono || hub.email || safeWebsiteUrl) && (
            <div className="pt-3 border-t border-teal-100 dark:border-teal-900/50 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              {hub.indirizzo && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                  <span className="truncate">
                    {hub.indirizzo}
                    {hub.citta ? `, ${hub.citta}` : ""}
                  </span>
                </div>
              )}
              {hub.telefono && (
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                  <span className="tabular-nums">{hub.telefono}</span>
                </div>
              )}
              {hub.email && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <Mail className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                  <span className="truncate">{hub.email}</span>
                </div>
              )}
              {safeWebsiteUrl && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <Globe className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                  <a
                    href={safeWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline text-teal-700 dark:text-teal-400 truncate"
                  >
                    {safeWebsiteUrl.replace(/^https?:\/\//, "")}
                  </a>
                </div>
              )}
            </div>
          )}

          {/* BARRA DI ACCESSO RAPIDO */}
          <div className="pt-3 border-t border-teal-100 dark:border-teal-900/50 flex items-center gap-2 overflow-x-auto pb-0.5">
            {quickJump.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50/80 dark:bg-teal-950/45 border border-teal-200/70 dark:border-teal-800/60 hover:bg-teal-600 hover:text-white hover:border-teal-600 text-xs font-semibold text-teal-800 dark:text-teal-200 transition-colors whitespace-nowrap shrink-0"
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* OPERATIVITÀ */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {priorityItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group rounded-2xl p-4 border transition-colors flex items-center justify-between gap-3 ${
                  item.featured
                    ? "bg-teal-50/90 dark:bg-teal-950/35 border-teal-300/80 dark:border-teal-700/70 hover:border-teal-500"
                    : "bg-white/95 dark:bg-slate-900/95 border-slate-200/80 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-600"
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                      item.featured
                        ? "bg-teal-600 text-white border-teal-700"
                        : "bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/20"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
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
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 dark:group-hover:text-teal-400 shrink-0" />
              </Link>
            );
          })}
        </section>

        {/* CATALOGHI & GESTIONE */}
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
                      className="group flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-teal-300 dark:hover:border-teal-700 hover:bg-teal-50/40 dark:hover:bg-teal-950/20 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-teal-500/10 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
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
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 shrink-0" />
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
                    className="group flex items-center justify-between gap-2.5 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-teal-300 dark:hover:border-teal-700 hover:bg-teal-50/40 dark:hover:bg-teal-950/20 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 group-hover:text-teal-700 dark:group-hover:text-teal-300 flex items-center justify-center shrink-0">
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
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-600 shrink-0" />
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
