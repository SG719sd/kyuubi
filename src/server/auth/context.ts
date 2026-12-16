import { headers } from 'next/headers';
import { createClient, getCurrentUser } from '@/utils/supabase/server';
import { verifyProxyContext } from '@/server/auth/proxy-signature';
import { cache } from 'react';

export interface HubContext {
  userId: string;
  hubId: string;
  hubSlug: string;
  hubNome?: string;
  hubActive?: boolean;
  professionistaId: number;
  ruolo: string;
  admin: boolean;   // Colonna booleana DB 'admin'
  isAdmin: boolean; // TRUE se admin === true OPPURE ruolo === 'admin'
}

interface ProfQueryData {
  id: number;
  id_hub: string;
  ruolo: string;
  admin: boolean;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Recupera il contesto dell'Hub con deduplicazione a livello di richiesta (React cache),
 * verificando prima gli header firmati dal proxy/middleware per evitare roundtrip Auth/DB ridondanti.
 */
export const getHubContext = cache(async (slugOrId?: string): Promise<HubContext | null> => {
  // 1. Controlla gli header firmati dal proxy per risposta immediata a costo zero (nessuna seconda auth.getUser)
  const headerList = await headers();
  const hUserId = headerList.get('x-user-id');
  const hProxySig = headerList.get('x-proxy-sig');
  const hId = headerList.get('x-hub-id');
  const hSlug = headerList.get('x-hub-slug');
  const hNome = headerList.get('x-hub-nome');
  const hActive = headerList.get('x-hub-active');
  const hProfId = headerList.get('x-professionista-id');
  const hRuolo = headerList.get('x-professionista-ruolo');
  const hAdmin = headerList.get('x-professionista-admin');

  const isUuidHeader = hId ? UUID_REGEX.test(hId) : false;
  const isUserUuid = hUserId ? UUID_REGEX.test(hUserId) : false;
  const parsedProfId = hProfId ? Number(hProfId) : NaN;

  if (
    isUserUuid &&
    hUserId &&
    isUuidHeader &&
    hId &&
    hSlug &&
    Number.isInteger(parsedProfId) &&
    parsedProfId > 0 &&
    hAdmin !== null &&
    (!slugOrId || slugOrId === hSlug || slugOrId === hId) &&
    verifyProxyContext(
      {
        userId: hUserId,
        hubId: hId,
        hubSlug: hSlug,
        profId: parsedProfId,
        admin: hAdmin === 'true',
      },
      hProxySig
    )
  ) {
    const isBooleanoAdmin = hAdmin === 'true';
    const ruoloLower = (hRuolo || '').toLowerCase();
    const hasWritePermissions =
      isBooleanoAdmin ||
      ['admin', 'amministratore', 'titolare', 'owner', 'gestore'].includes(ruoloLower);

    let decodedHubNome = '';
    if (hNome) {
      try {
        decodedHubNome = decodeURIComponent(hNome);
      } catch {
        decodedHubNome = hNome;
      }
    }

    return {
      userId: hUserId,
      hubId: hId,
      hubSlug: hSlug,
      hubNome: decodedHubNome || undefined,
      hubActive: hActive !== null ? hActive !== 'false' : undefined,
      professionistaId: parsedProfId,
      ruolo: hRuolo || 'collaboratore',
      admin: isBooleanoAdmin,
      isAdmin: hasWritePermissions,
    };
  }

  // 2. Fallback completo (richieste senza header proxy firmato o slug diverso)
  const user = await getCurrentUser();
  if (!user) return null;

  // 2. Se non presente negli header o diverso dallo slug richiesto, recupera dal DB
  if (slugOrId) {
    const supabase = await createClient();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slugOrId);

    const hubQuery = supabase
      .from('hubs')
      .select('id, slug, id_user, nome, is_active')
      .is('deleted_at', null);

    const { data: hub } = await (isUuid
      ? hubQuery.eq('id', slugOrId).maybeSingle()
      : hubQuery.eq('slug', slugOrId).maybeSingle());

    if (!hub) return null;

    const isOwner = hub.id_user === user.id;

    const { data: rawProf } = await supabase
      .from('professionisti')
      .select('id, id_hub, ruolo, admin')
      .eq('id_user', user.id)
      .eq('id_hub', hub.id)
      .eq('is_active', true)
      .is('deleted_at', null)
      .maybeSingle();

    const prof = rawProf as unknown as ProfQueryData | null;

    if (!prof && !isOwner) return null;

    const isBooleanoAdmin = Boolean(prof?.admin) || isOwner;
    const ruoloLower = prof?.ruolo ? prof.ruolo.toLowerCase() : (isOwner ? 'admin' : '');
    const hasWritePermissions =
      isBooleanoAdmin ||
      ['admin', 'amministratore', 'titolare', 'owner', 'gestore'].includes(ruoloLower);

    return {
      userId: user.id,
      hubId: hub.id,
      hubSlug: hub.slug,
      hubNome: hub.nome || undefined,
      hubActive: hub.is_active !== false,
      professionistaId: prof?.id || 0,
      ruolo: prof?.ruolo || (isOwner ? 'admin' : 'collaboratore'),
      admin: isBooleanoAdmin,
      isAdmin: hasWritePermissions,
    };
  }

  return null;
});

export async function requireHubMember(slugHub: string): Promise<HubContext> {
  const ctx = await getHubContext(slugHub);

  if (!ctx) {
    throw new Error('UNAUTHORIZED: Utente non autenticato o non associato all\'Hub');
  }

  return ctx;
}

export async function requireHubAdmin(slugHub: string): Promise<HubContext> {
  const ctx = await getHubContext(slugHub);

  if (!ctx) {
    throw new Error('UNAUTHORIZED: Utente non autenticato o non associato all\'Hub');
  }

  if (!ctx.isAdmin) {
    throw new Error('FORBIDDEN: Azione consentita solo agli amministratori');
  }

  return ctx;
}