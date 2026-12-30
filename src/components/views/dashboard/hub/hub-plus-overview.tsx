import React from "react";
import Image from "next/image";
import Link from "next/link";
import { HubLogoUploader } from "@/components/views/dashboard/hub-logo-uploader";
import BackButton from "@/components/layout/back-button";
import { HubShareActions } from "@/server/actions/hub-share-actions";
import { resolveHubTheme } from "@/lib/hub-theme";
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
  const theme = resolveHubTheme({
    palette: hub.palette,
    style: hub.style,
    type: hub.type,
  });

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
    <div className={`min-h-[calc(100vh-4rem)] ${theme.pageBg}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-14 space-y-5">
        {/* HERO COMPATTA */}
        <section
          className={`${theme.surface} border ${theme.surfaceBorder} ${theme.heroRadius} p-4 sm:p-6 shadow-xs space-y-4`}
        >
          {hub.banner_url && (
            <div
              className={`relative w-full aspect-[16/5] min-h-[110px] max-h-[200px] ${theme.cardRadius} overflow-hidden border ${theme.divider}`}
            >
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
              <div
                className={`flex items-center gap-2 min-w-0 flex-wrap text-xs ${theme.body}`}
              >
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${theme.accentSoftBg} ${theme.accentText} ${theme.accentSoftBorder}`}
                >
                  <span className="w-2 h-2 rounded-full bg-gradient-to-b from-[#0b1f4d] via-[#5ea3f8] to-[#3c4fd8]" />
                  Hub+
                </span>
                <span className={`font-mono truncate ${theme.accentText}`}>
                  /{hub.slug}
                </span>
                <span aria-hidden="true" className="opacity-30">
                  ·
                </span>
                <span>{hub.is_active !== false ? "Attivo" : "Sospeso"}</span>
                <span aria-hidden="true" className="opacity-30">
                  ·
                </span>
                <span>{hub.is_visible !== false ? "Online" : "Privato"}</span>
                {canManageLogo && (
                  <>
                    <span aria-hidden="true" className="opacity-30 hidden sm:inline">
                      ·
                    </span>
                    <span className={`hidden sm:inline font-semibold ${theme.heading}`}>
                      Amministratore
                    </span>
                  </>
                )}
              </div>
            </div>

            <Link
              href={`/dashboard/hubs/${hub.slug}/gestione/info`}
              className={`inline-flex items-center gap-2 px-3.5 min-h-[38px] ${theme.btnRadius} border ${theme.secondaryBtn} text-xs font-semibold transition-colors shrink-0`}
            >
              <Settings2 className={`w-4 h-4 ${theme.accentText}`} />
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
              <h1
                className={`text-xl sm:text-2xl font-extrabold tracking-tight ${theme.heading}`}
              >
                {hub.nome}
              </h1>
              {hub.descrizione && (
                <p className={`text-xs sm:text-sm max-w-2xl line-clamp-1 ${theme.body}`}>
                  {hub.descrizione}
                </p>
              )}
              {hub.note && (
                <p className={`text-xs max-w-2xl whitespace-pre-wrap ${theme.muted}`}>
                  <span className={`font-semibold mr-1.5 ${theme.accentText}`}>
                    Note:
                  </span>
                  {hub.note}
                </p>
              )}
              <HubShareActions slug={hub.slug} nome={hub.nome} variant="default" />
            </div>
          </div>

          {(hub.indirizzo || hub.telefono || hub.email || safeWebsiteUrl) && (
            <div
              className={`pt-3 border-t ${theme.divider} flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs ${theme.body}`}
            >
              {hub.indirizzo && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <MapPin className={`w-3.5 h-3.5 shrink-0 ${theme.accentText}`} />
                  <span className="truncate">
                    {hub.indirizzo}
                    {hub.citta ? `, ${hub.citta}` : ""}
                  </span>
                </div>
              )}
              {hub.telefono && (
                <div className="flex items-center gap-1.5">
                  <Phone className={`w-3.5 h-3.5 shrink-0 ${theme.accentText}`} />
                  <span className="tabular-nums">{hub.telefono}</span>
                </div>
              )}
              {hub.email && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <Mail className={`w-3.5 h-3.5 shrink-0 ${theme.accentText}`} />
                  <span className="truncate">{hub.email}</span>
                </div>
              )}
              {safeWebsiteUrl && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <Globe className={`w-3.5 h-3.5 shrink-0 ${theme.accentText}`} />
                  <a
                    href={safeWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`hover:underline truncate ${theme.accentText}`}
                  >
                    {safeWebsiteUrl.replace(/^https?:\/\//, "")}
                  </a>
                </div>
              )}
            </div>
          )}
        </section>

        {/* BLOCCO IN EVIDENZA: AGENDA PUBBLICA */}
        <section
          className={`${theme.cardRadius} ${theme.spotlightBg} border ${theme.spotlightBorder} p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
        >
          <div className="flex items-start gap-3.5 min-w-0">
            <div
              className={`w-11 h-11 ${theme.innerRadius} ${theme.accentSolidBg} ${theme.accentSolidText} flex items-center justify-center shrink-0 shadow-xs`}
            >
              <Globe2 className="w-5 h-5" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className={`text-sm font-extrabold ${theme.heading}`}>
                  Agenda Pubblica & Prenotazioni Online
                </h2>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${theme.accentSoftBg} ${theme.accentText} ${theme.accentSoftBorder}`}
                >
                  2 postazioni incluse
                </span>
              </div>
              <p className={`text-xs ${theme.body}`}>
                I clienti prenotano in autonomia dalla tua pagina pubblica{" "}
                <span className={`font-mono ${theme.accentText}`}>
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
              className={`inline-flex items-center gap-1.5 px-3.5 min-h-[38px] ${theme.btnRadius} ${theme.accentSolidBg} ${theme.accentSolidHover} ${theme.accentSolidText} text-xs font-bold transition-colors whitespace-nowrap`}
            >
              <span>Apri pagina pubblica</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <Link
              href={`/dashboard/hubs/${hub.slug}/gestione/orari`}
              className={`inline-flex items-center gap-1.5 px-3.5 min-h-[38px] ${theme.btnRadius} border ${theme.secondaryBtn} text-xs font-semibold transition-colors whitespace-nowrap`}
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
                className={`group ${theme.cardRadius} p-4 border transition-colors flex items-center justify-between gap-3 ${
                  item.featured
                    ? `${theme.accentSoftBg} ${theme.accentSoftBorder} ${theme.accentHoverBorder}`
                    : `${theme.surface} ${theme.surfaceBorder} ${theme.accentHoverBorder}`
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 ${theme.innerRadius} flex items-center justify-center shrink-0 border ${
                      item.featured
                        ? `${theme.accentSolidBg} ${theme.accentSolidText} border-transparent`
                        : `${theme.accentSoftBg} ${theme.accentText} ${theme.accentSoftBorder}`
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span
                      className={`block text-[10px] font-bold uppercase tracking-wider ${theme.accentText}`}
                    >
                      {item.kicker}
                    </span>
                    <h3 className={`text-sm font-bold truncate ${theme.heading}`}>
                      {item.title}
                    </h3>
                    <p className={`text-[11px] line-clamp-1 ${theme.muted}`}>
                      {item.description}
                    </p>
                  </div>
                </div>
                <ChevronRight
                  className={`w-4 h-4 text-slate-400 shrink-0 ${theme.accentGroupText}`}
                />
              </Link>
            );
          })}
        </section>

        {/* CATALOGHI & GESTIONE */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {catalogItems.length > 0 && (
            <div
              className={`lg:col-span-5 ${theme.surface} border ${theme.surfaceBorder} ${theme.cardRadius} p-4 space-y-2.5`}
            >
              <h2
                className={`text-xs font-bold uppercase tracking-wider px-1 ${theme.muted}`}
              >
                Cataloghi attivi
              </h2>
              <div className="space-y-2">
                {catalogItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`group flex items-center justify-between gap-3 p-3 ${theme.innerRadius} border ${theme.divider} ${theme.accentHoverBorder} ${theme.accentHoverBg} transition-colors`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 ${theme.btnRadius} ${theme.accentSoftBg} ${theme.accentText} flex items-center justify-center shrink-0`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className={`text-sm font-bold truncate ${theme.heading}`}>
                            {item.title}
                          </div>
                          <div className={`text-[11px] truncate ${theme.muted}`}>
                            {item.description}
                          </div>
                        </div>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 text-slate-400 shrink-0 ${theme.accentGroupText}`}
                      />
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          <div
            className={`${theme.surface} border ${theme.surfaceBorder} ${theme.cardRadius} p-4 space-y-2.5 ${
              catalogItems.length === 0 ? "lg:col-span-12" : "lg:col-span-7"
            }`}
          >
            <h2
              className={`text-xs font-bold uppercase tracking-wider px-1 ${theme.muted}`}
            >
              Gestione Hub
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {managementItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`group flex items-center justify-between gap-2.5 p-3 ${theme.innerRadius} border ${theme.divider} ${theme.accentHoverBorder} ${theme.accentHoverBg} transition-colors`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-9 h-9 ${theme.btnRadius} ${theme.iconTileMuted} ${theme.accentGroupText} flex items-center justify-center shrink-0 transition-colors`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div
                          className={`text-xs sm:text-sm font-bold truncate ${theme.heading}`}
                        >
                          {item.title}
                        </div>
                        <div className={`text-[11px] truncate ${theme.muted}`}>
                          {item.description}
                        </div>
                      </div>
                    </div>
                    <ChevronRight
                      className={`w-3.5 h-3.5 text-slate-400 shrink-0 ${theme.accentGroupText}`}
                    />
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
