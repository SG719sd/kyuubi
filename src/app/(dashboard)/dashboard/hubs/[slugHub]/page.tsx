import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/utils/supabase/server";
import { getHubContext } from "@/server/auth/context";
import { HubService } from "@/server/services/hub.service";
import { HubLogoUploader } from "@/components/views/dashboard/hub-logo-uploader";
import BackButton from "@/components/layout/back-button";
import {
  Users,
  ShoppingBag,
  Briefcase,
  UtensilsCrossed,
  CalendarCheck,
  Info,
  ShieldCheck,
  Globe,
  MapPin,
  Mail,
  Phone,
  Settings,
  BookUser,
  ArrowRight,
  Receipt,
  ShoppingCart,
} from "lucide-react";
import { HubShareActions } from "@/server/actions/hub-share-actions";
import { sanitizeHttpUrl } from "@/lib/validations/url";
import { ITonsoriOverview } from "@/components/views/dashboard/hub/i-tonsori-overview";

// Per le azioni interattive Client-Side (Copia / Condividi)

interface HubLandingPageProps {
  params: Promise<{
    slugHub: string;
  }>;
}

export default async function HubLandingPage({ params }: HubLandingPageProps) {
  const { slugHub } = await params;
  const ctx = await getHubContext(slugHub);

  if (!ctx) {
    const user = await getCurrentUser();
    if (!user) {
      redirect("/login");
    }
    notFound();
  }

  const hub = await HubService.getHubOverviewById(ctx.hubId);

  if (!hub) {
    notFound();
  }

  // Permesso di scrittura: TRUE se admin o ruolo gestionale
  const canManageLogo = ctx.isAdmin;
  const safeWebsiteUrl = sanitizeHttpUrl(hub.sito_web);

  if (hub.slug === "i-tonsori") {
    return (
      <ITonsoriOverview
        hub={hub}
        canManageLogo={canManageLogo}
        safeWebsiteUrl={safeWebsiteUrl}
      />
    );
  }

const managementModules = [
  {
    title: "Catalogo Servizi",
    description:
      "Gestisci i servizi offerti ai clienti, listini prezzi e durate.",
    href: `/dashboard/hubs/${hub.slug}/servizi`,
    icon: Briefcase,
    color: "text-indigo-600 dark:text-indigo-400",
    bg: "bg-indigo-500/10",
    borderHover: "hover:border-indigo-500/50",
    disabled: false,
  },
  {
    title: "Menu & Piatti",
    description:
      "Crea il menu digitale, lista allergeni e variazioni piatti.",
    href: `/dashboard/hubs/${hub.slug}/piatti`,
    icon: UtensilsCrossed,
    color: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-500/10",
    borderHover: "hover:border-rose-500/50",
    disabled: false,
  },
  {
    title: "Catalogo Prodotti",
    description:
      "Catalogo prodotti in vendita, giacenze di magazzino e categorie.",
    href: `/dashboard/hubs/${hub.slug}/prodotti`,
    icon: ShoppingBag,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-500/10",
    borderHover: "hover:border-amber-500/50",
    disabled: false,
  },
];
const management2Modules = [
  {
    title: "Prenotazioni per i Servizi",
    description:
      "Consulta l'agenda appuntamenti, orari operatori e disponibilità servizi.",
    href: `/dashboard/hubs/${hub.slug}/prenotazioni`,
    icon: CalendarCheck,
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-500/10",
    borderHover: "hover:border-emerald-500/50",
    disabled: false,
  },
  {
    title: "Comande per i Piatti",
    description:
      "Gestisci comande sala e asporto, pre-prenotazione piatti e stato cucina.",
    href: `/dashboard/hubs/${hub.slug}/comande`,
    icon: Receipt, // Modificato da UtensilsCrossed
    color: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-500/10",
    borderHover: "hover:border-rose-500/50",
    disabled: false,
  },
  {
    title: "Carrelli per i Prodotti",
    description:
      "Ordini d'acquisto prodotti, pre-prenotazione articoli e ritiro al banco.",
    href: `/dashboard/hubs/${hub.slug}/carrelli`,
    icon: ShoppingCart, // Modificato da ShoppingBag
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-500/10",
    borderHover: "hover:border-amber-500/50",
    disabled: false,
  },
];
const management3Modules = [
  {
    title: "Rubrica Clienti",
    description:
      "Gestisci i contatti e i dati dei clienti salvati in locale.",
    href: `/dashboard/hubs/${hub.slug}/rubrica`,
    icon: BookUser,
    color: "text-teal-600 dark:text-teal-400",
    bg: "bg-teal-500/10",
    borderHover: "hover:border-teal-500/50",
    disabled: false,
  },
  {
    title: "Team & Membri",
    description:
      "Gestisci lo staff, i ruoli e i permessi di accesso per questo Hub.",
    href: `/dashboard/hubs/${hub.slug}/professionisti`,
    icon: Users,
    color: "text-purple-600 dark:text-purple-400",
    bg: "bg-purple-500/10",
    borderHover: "hover:border-purple-500/50",
    disabled: false,
  },
  {
    title: "Gestione Hub",
    description:
      "Configura orari di apertura, listini personalizzati dello staff e profilo dell'Hub.",
    href: `/dashboard/hubs/${hub.slug}/gestione`,
    icon: Settings,
    color: "text-slate-600 dark:text-slate-300",
    bg: "bg-slate-500/10",
    borderHover: "hover:border-indigo-500/50",
    disabled: false,
  },
];
  const enabledModules = managementModules.filter((module) => !module.disabled);
  const enabled2Modules = management2Modules.filter((module) => !module.disabled);
  const enabled3Modules = management3Modules.filter((module) => !module.disabled);

  return (
    <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      {/* HERO HEADER HUB */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 md:p-10 shadow-xl border border-indigo-500/20">
        {hub.banner_url && (
          <>
            <Image
              src={hub.banner_url}
              alt={`Banner ${hub.nome}`}
              fill
              sizes="(max-width: 1280px) 100vw, 1280px"
              unoptimized
              className="object-cover object-center opacity-35 pointer-events-none"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/85 via-slate-950/75 to-indigo-950/90 pointer-events-none" />
          </>
        )}
        {/* Pulsante Torna Indietro */}
        <div className="mb-6 relative z-10">
          <BackButton />
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start md:items-center gap-5">
            {/* UPLOADER LOGO */}
            <HubLogoUploader
              hubId={hub.id}
              slugHub={hub.slug}
              currentLogoUrl={hub.logo_url || null}
              isAdmin={canManageLogo}
            />

            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold uppercase tracking-wider">
                  HUB MANAGEMENT
                </span>
                {canManageLogo && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-amber-300 bg-amber-500/20 px-2.5 py-0.5 rounded-full border border-amber-400/30">
                    <ShieldCheck className="w-3 h-3" /> ADMIN / OWNER
                  </span>
                )}
                {hub.is_visible !== false ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-emerald-300 bg-emerald-500/20 px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                    <Globe className="w-3 h-3" /> Vetrina Online
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-slate-300 bg-slate-500/20 px-2.5 py-0.5 rounded-full border border-slate-400/30">
                    <Globe className="w-3 h-3" /> Vetrina Nascosta
                  </span>
                )}
                <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                  hub.is_active !== false
                    ? 'text-sky-300 bg-sky-500/20 border-sky-400/30'
                    : 'text-rose-300 bg-rose-500/20 border-rose-400/30'
                }`}>
                  {hub.is_active !== false ? 'Hub Attivo' : 'Hub Bloccato'}
                </span>
              </div>

              <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight text-white">
                {hub.nome}
              </h1>

              {/* COMPONENTE LINK + PULSANTI COPIA E CONDIVISIONE */}
              <HubShareActions slug={hub.slug} nome={hub.nome} />
            </div>
          </div>

          {/* PULSANTE INFO & IMPOSTAZIONI */}
          <Link
            href={`/dashboard/hubs/${hub.slug}/gestione/info`}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-2xl transition-all self-start md:self-auto border border-white/10 backdrop-blur-md shadow-xs"
          >
            <Info className="w-4 h-4 text-indigo-300" />
            <span>Informazioni & Impostazioni</span>
          </Link>
        </div>

        {/* DETTAGLI VELOCI (INDIRIZZO, CONTATTI) */}
        <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs text-indigo-100/70 relative z-10">
          {hub.indirizzo && (
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className="truncate">
                {hub.indirizzo}
                {hub.citta ? `, ${hub.citta}` : ""}
              </span>
            </div>
          )}
          {hub.email && (
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className="truncate">{hub.email}</span>
            </div>
          )}
          {hub.telefono && (
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className="truncate">{hub.telefono}</span>
            </div>
          )}
          {safeWebsiteUrl && (
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-indigo-400 shrink-0" />
              <a
                href={safeWebsiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-indigo-200 truncate"
              >
                {safeWebsiteUrl}
              </a>
            </div>
          )}
        </div>

        {hub.note && (
          <div className="mt-4 pt-4 border-t border-white/10 text-xs text-indigo-100/80 relative z-10 whitespace-pre-wrap">
            <span className="font-bold uppercase tracking-wider text-indigo-300 mr-2">Note:</span>
            {hub.note}
          </div>
        )}

        {/* Decorazioni di Sfondo Hero */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
      </div>

      {/* MODULI DI GESTIONE HUB */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Gestione Magazzino
          </h2>
          <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
            {enabledModules.length} Moduli attivi
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {enabledModules.map((module) => {
            const Icon = module.icon;
            const cardClassName = `group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 transition-all duration-300 flex flex-col justify-between space-y-6 relative overflow-hidden ${module.borderHover} hover:-translate-y-1 hover:shadow-lg shadow-xs`;

            const cardContent = (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-12 h-12 rounded-2xl ${module.bg} ${module.color} flex items-center justify-center transition-transform group-hover:scale-110`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <div
                    className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 dark:text-slate-500 transition-all group-hover:bg-indigo-600 group-hover:text-white"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>

                <h3
                  className="text-lg font-bold text-slate-900 dark:text-white mb-1.5 transition-colors group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
                >
                  {module.title}
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {module.description}
                </p>
              </div>
            );

            return (
              <Link
                key={module.title}
                href={module.href}
                className={cardClassName}
              >
                {cardContent}
              </Link>
            );
          })}
        </div>
      </section>
      {/* MODULI DI PRENOTAZIONE HUB */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Gestione Prenotazioni
          </h2>
          <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
            {enabled2Modules.length} Moduli attivi
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {enabled2Modules.map((module) => {
            const Icon = module.icon;
            const cardClassName = `group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 transition-all duration-300 flex flex-col justify-between space-y-6 relative overflow-hidden ${module.borderHover} hover:-translate-y-1 hover:shadow-lg shadow-xs`;

            const cardContent = (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-12 h-12 rounded-2xl ${module.bg} ${module.color} flex items-center justify-center transition-transform group-hover:scale-110`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <div
                    className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 dark:text-slate-500 transition-all group-hover:bg-indigo-600 group-hover:text-white"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>

                <h3
                  className="text-lg font-bold text-slate-900 dark:text-white mb-1.5 transition-colors group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
                >
                  {module.title}
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {module.description}
                </p>
              </div>
            );

            return (
              <Link
                key={module.title}
                href={module.href}
                className={cardClassName}
              >
                {cardContent}
              </Link>
            );
          })}
        </div>
      </section>
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Gestione Hub
          </h2>
          <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
            {enabled3Modules.length} Moduli attivi
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {enabled3Modules.map((module) => {
            const Icon = module.icon;
            const cardClassName = `group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 transition-all duration-300 flex flex-col justify-between space-y-6 relative overflow-hidden ${module.borderHover} hover:-translate-y-1 hover:shadow-lg shadow-xs`;

            const cardContent = (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-12 h-12 rounded-2xl ${module.bg} ${module.color} flex items-center justify-center transition-transform group-hover:scale-110`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <div
                    className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 dark:text-slate-500 transition-all group-hover:bg-indigo-600 group-hover:text-white"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>

                <h3
                  className="text-lg font-bold text-slate-900 dark:text-white mb-1.5 transition-colors group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
                >
                  {module.title}
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {module.description}
                </p>
              </div>
            );

            return (
              <Link
                key={module.title}
                href={module.href}
                className={cardClassName}
              >
                {cardContent}
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}