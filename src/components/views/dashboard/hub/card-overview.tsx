import React from "react";
import Image from "next/image";
import Link from "next/link";
import { HubLogoUploader } from "@/components/views/dashboard/hub-logo-uploader";
import BackButton from "@/components/layout/back-button";
import { HubShareActions } from "@/server/actions/hub-share-actions";
import type { HubOverviewData } from "@/components/views/dashboard/hub/i-tonsori-overview";
import {
  Building2,
  Clock,
  Globe,
  MapPin,
  Mail,
  Phone,
  Settings2,
  ChevronRight,
  CreditCard,
} from "lucide-react";

interface CardOverviewProps {
  hub: HubOverviewData;
  canManageLogo: boolean;
  safeWebsiteUrl: string | null;
}

export function CardOverview({
  hub,
  canManageLogo,
  safeWebsiteUrl,
}: CardOverviewProps) {
  const quickCards = [
    {
      title: "Orari di Apertura",
      description: "Giorni e fasce orarie mostrati sul tuo biglietto da visita.",
      href: `/dashboard/hubs/${hub.slug}/gestione/orari`,
      icon: Clock,
    },
    {
      title: "Info & Impostazioni",
      description: "Contatti, banner, descrizione, visibilità e cambio piano.",
      href: `/dashboard/hubs/${hub.slug}/gestione/info`,
      icon: Building2,
    },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-emerald-50/70 via-slate-50 to-white dark:from-emerald-950/25 dark:via-slate-950 dark:to-slate-950">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 pb-16 space-y-6">
        {/* HERO BIGLIETTO DA VISITA */}
        <section className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border border-emerald-200/70 dark:border-emerald-900/60 rounded-3xl p-5 sm:p-7 shadow-xs space-y-5">
          {hub.banner_url && (
            <div className="relative w-full aspect-[16/5] min-h-[120px] max-h-[220px] rounded-2xl overflow-hidden border border-emerald-100 dark:border-emerald-900/50">
              <Image
                src={hub.banner_url}
                alt={`Banner ${hub.nome}`}
                fill
                sizes="(max-width: 1024px) 100vw, 896px"
                unoptimized
                className="object-cover"
              />
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <BackButton variant="surface" />
              <div className="flex items-center gap-2 min-w-0 flex-wrap text-xs text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Card
                </span>
                <span className="font-mono text-emerald-700 dark:text-emerald-400 truncate">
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
              className="inline-flex items-center gap-2 px-3.5 min-h-[40px] rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/40 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/40 text-xs font-semibold text-emerald-900 dark:text-emerald-200 transition-colors shrink-0"
            >
              <Settings2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden sm:inline">Impostazioni</span>
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
            <HubLogoUploader
              hubId={hub.id}
              slugHub={hub.slug}
              currentLogoUrl={hub.logo_url || null}
              isAdmin={canManageLogo}
              variant="default"
            />
            <div className="min-w-0 flex-1 space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {hub.nome}
              </h1>
              {hub.descrizione && (
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl line-clamp-2">
                  {hub.descrizione}
                </p>
              )}
              {hub.note && (
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl whitespace-pre-wrap">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400 mr-1.5">
                    Note:
                  </span>
                  {hub.note}
                </p>
              )}
              <HubShareActions slug={hub.slug} nome={hub.nome} variant="default" />
            </div>
          </div>

          {(hub.indirizzo || hub.telefono || hub.email || safeWebsiteUrl) && (
            <div className="pt-4 border-t border-emerald-100 dark:border-emerald-900/50 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
              {hub.indirizzo && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="truncate">
                    {hub.indirizzo}
                    {hub.citta ? `, ${hub.citta}` : ""}
                  </span>
                </div>
              )}
              {hub.telefono && (
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="tabular-nums">{hub.telefono}</span>
                </div>
              )}
              {hub.email && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <Mail className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="truncate">{hub.email}</span>
                </div>
              )}
              {safeWebsiteUrl && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <a
                    href={safeWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline text-emerald-700 dark:text-emerald-400 truncate"
                  >
                    {safeWebsiteUrl.replace(/^https?:\/\//, "")}
                  </a>
                </div>
              )}
            </div>
          )}
        </section>

        {/* AZIONI ESSENZIALI */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {quickCards.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group bg-white/95 dark:bg-slate-900/95 border border-emerald-200/70 dark:border-emerald-900/60 hover:border-emerald-400 dark:hover:border-emerald-600 rounded-2xl p-5 transition-colors flex items-center justify-between gap-4 shadow-xs"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.description}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 shrink-0 transition-colors" />
              </Link>
            );
          })}
        </section>

        {/* NOTA PIANO CARD */}
        <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/60 dark:border-emerald-900/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <CreditCard className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
            <p className="text-xs text-emerald-900/90 dark:text-emerald-200/90 leading-relaxed">
              Questa vista è essenziale perché sei sul piano{" "}
              <strong>Card</strong> (solo pagina di presentazione, senza cataloghi,
              rubrica o agenda). Puoi cambiare piano in qualsiasi momento dalle
              impostazioni.
            </p>
          </div>
          <Link
            href={`/dashboard/hubs/${hub.slug}/gestione/info`}
            className="text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:underline whitespace-nowrap shrink-0"
          >
            Gestisci piano
          </Link>
        </div>
      </div>
    </div>
  );
}
