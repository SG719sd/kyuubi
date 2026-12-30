import React from "react";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/utils/supabase/server";
import { getHubContext } from "@/server/auth/context";
import { HubService } from "@/server/services/hub.service";
import { sanitizeHttpUrl } from "@/lib/validations/url";
import { normalizePlanCode } from "@/lib/plans";
import { ITonsoriOverview } from "@/components/views/dashboard/hub/i-tonsori-overview";
import { CardOverview } from "@/components/views/dashboard/hub/card-overview";
import { BaseOverview } from "@/components/views/dashboard/hub/base-overview";
import { PlusOverview } from "@/components/views/dashboard/hub/plus-overview";
import { UltraOverview } from "@/components/views/dashboard/hub/ultra-overview";
import { HubPlusOverview } from "@/components/views/dashboard/hub/hub-plus-overview";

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

  const plan = normalizePlanCode(hub.piano);

  switch (plan) {
    case "card":
      return (
        <CardOverview
          hub={hub}
          canManageLogo={canManageLogo}
          safeWebsiteUrl={safeWebsiteUrl}
        />
      );
    case "base":
      return (
        <BaseOverview
          hub={hub}
          canManageLogo={canManageLogo}
          safeWebsiteUrl={safeWebsiteUrl}
        />
      );
    case "plus":
      return (
        <PlusOverview
          hub={hub}
          canManageLogo={canManageLogo}
          safeWebsiteUrl={safeWebsiteUrl}
        />
      );
    case "ultra":
      return (
        <UltraOverview
          hub={hub}
          canManageLogo={canManageLogo}
          safeWebsiteUrl={safeWebsiteUrl}
        />
      );
    case "hub_plus":
    default:
      return (
        <HubPlusOverview
          hub={hub}
          canManageLogo={canManageLogo}
          safeWebsiteUrl={safeWebsiteUrl}
        />
      );
  }
}