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
  ExternalLink,
  Globe2,
} from "lucide-react";

interface HubPlusOverviewProps {
  hub: HubOverviewData;
  canManageLogo: boolean;
  safeWebsiteUrl: string | null;
}

export function HubPlusOverview({
  hub,
  canManageLogo,
  safeWebsiteUrl,
}: HubPlusOverviewProps) {
  const publicUrl = `https://eazyhubs.com/hubs/${hub.slug}`;

  const priorityItems = [
    hub.has_booking !== false && {
      kicker: "Agenda online & interna",
      title: "Prenotazioni Servizi",
      description: "Appuntamenti ricevuti online e inseriti in sede.",
      href: `/dashboard/hubs/${hub.slug}/prenotazioni`,
      icon: CalendarCheck,
      featured: true,
    },
    Boolean(hub.has_dishes) && {
      kicker: "Sala & asporto",
      title: "Comande Piatti",
      description: "Ordini piatti, sala e stato cucina.",
      href: `/dashboard/hubs/${hub.slug}/comande`,
      icon: Receipt,
      featured: false,
    },
    Boolean(hub.has_products) && {
      kicker: "Ordini banco",
      title: "Carrelli Prodotti",
      description: "Prenotazioni prodotti e ritiro in negozio.",
      href: `/dashboard/hubs/${hub.slug}/carrelli`,
      icon: ShoppingCart,
      featured: false,
    },
    {
      kicker: "Clienti",
      title: "Rubrica Clienti",
      description: "Anagrafica clienti, contatti e storico.",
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
      description: "Listini, durate e prestazioni prenotabili.",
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
      description: "Menù digitale e allergeni.",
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
      description: "Disponibilità attività e singole postazioni.",
      href: `/dashboard/hubs/${hub.slug}/gestione/orari`,
      icon: Clock,
    },
    {
      title: "Listini & Staff",
      description: "Tariffe e durate per ogni operatore.",
      href: `/dashboard/hubs/${hub.slug}/gestione/servizi-professionisti`,
      icon: UserCheck,
    },
    {
      title: "Team & Professionisti",
      description: "Postazioni, ruoli e permessi di accesso.",
      href: `/dashboard/hubs/${hub.slug}/professionisti`,
      icon: Users,
    },
    {
      title: "Info & Impostazioni",
      description: "Dati attività, vetrina, fatturazione e piano.",
      href: `/dashboard/hubs/${hub.slug}/gestione/info`,
      icon: Building2,
    },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-amber-50/75 via-slate-50 to-orange-50/35 dark:from-amber-950/25 dark:via-slate-950 dark:to-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-14 space-y-5">
        {/* HERO COMPATTA */}
        <section className="bg-white/95 dark:bg-slate-900/95 border border-amber-200/80 dark:border-amber-900/60 rounded-3xl p-4 sm:p-6 shadow-xs space-y-4">
          {hub.banner_url && (
            <div className="relative w-full aspect-[16/5] min-h-[110px] max-h-[200px] rounded-2xl overflow-hidden border border-amber-100 dark:border-amber-900/50">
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
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  Hub+
                </span>
                <span className="font-mono text-amber-700 dark:text-amber-400 truncate">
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
              className="inline-flex items-center gap-2 px-3.5 min-h-[38px] rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/40 hover:bg-amber-100/80 dark:hover:bg-amber-900/40 text-xs font-semibold text-amber-900 dark:text-amber-200 transition-colors shrink-0"
            >
              <Settings2 className="w-4 h-4 text-amber-600 dark:text-amber-400" />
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
                  <span className="font-semibold text-amber-700 dark:text-amber-400 mr-1.5">
                    Note:
                  </span>
                  {hub.note}
                </p>
              )}
              <HubShareActions slug={hub.slug} nome={hub.nome} variant="default" />
            </div>
          </div>

          {(hub.indirizzo || hub.telefono || hub.email || safeWebsiteUrl) && (
            <div className="pt-3 border-t border-amber-100 dark:border-amber-900/50 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              {hub.indirizzo && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span className="truncate">
                    {hub.indirizzo}
                    {hub.citta ? `, ${hub.citta}` : ""}
                  </span>
                </div>
              )}
              {hub.telefono && (
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span className="tabular-nums">{hub.telefono}</span>
                </div>
              )}
              {hub.email && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <Mail className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span className="truncate">{hub.email}</span>
                </div>
              )}
              {safeWebsiteUrl && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <Globe className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <a
                    href={safeWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline text-amber-700 dark:text-amber-400 truncate"
                  >
                    {safeWebsiteUrl.replace(/^https?:\/\//, "")}
                  </a>
                </div>
              )}
            </div>
          )}
        </section>

        {/* BLOCCO IN EVIDENZA: AGENDA PUBBLICA */}
        <section className="rounded-2xl bg-gradient-to-r from-amber-500/15 via-amber-50/90 to-white dark:from-amber-900/35 dark:via-slate-900/95 dark:to-slate-900/95 border border-amber-300/80 dark:border-amber-700/60 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 shadow-xs">
              <Globe2 className="w-5 h-5" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Agenda Pubblica & Prenotazioni Online
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-800 dark:text-amber-200 border border-amber-500/30">
                  2 postazioni incluse
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                I clienti prenotano in autonomia dalla tua pagina pubblica{" "}
                <span className="font-mono text-amber-800 dark:text-amber-300">
                  /hubs/{hub.slug}
                </span>
                .
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <a
              href={publicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap"
            >
              <span>Apri pagina pubblica</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <Link
              href={`/dashboard/hubs/${hub.slug}/gestione/orari`}
              className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-xl border border-amber-300/80 dark:border-amber-700/70 bg-white/80 dark:bg-slate-900/80 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-xs font-semibold text-amber-900 dark:text-amber-200 transition-colors whitespace-nowrap"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Orari postazioni</span>
            </Link>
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
                    ? "bg-amber-50/90 dark:bg-amber-950/35 border-amber-300/80 dark:border-amber-700/70 hover:border-amber-500"
                    : "bg-white/95 dark:bg-slate-900/95 border-slate-200/80 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-600"
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                      item.featured
                        ? "bg-amber-500 text-slate-950 border-amber-600"
                        : "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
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
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-amber-600 dark:group-hover:text-amber-400 shrink-0" />
              </Link>
            );
          })}
        </section>

        {/* CATALOGHI & GESTIONE */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {catalogItems.length > 0 && (
            <div className="lg:col-span-5 bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 space-y-2.5">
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
                      className="group flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-700 hover:bg-amber-50/40 dark:hover:bg-amber-950/20 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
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
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-amber-600 shrink-0" />
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          <div
            className={`bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 space-y-2.5 ${
              catalogItems.length === 0 ? "lg:col-span-12" : "lg:col-span-7"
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
                    className="group flex items-center justify-between gap-2.5 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-700 hover:bg-amber-50/40 dark:hover:bg-amber-950/20 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 group-hover:text-amber-700 dark:group-hover:text-amber-300 flex items-center justify-center shrink-0">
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
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-600 shrink-0" />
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
