import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { Database } from '@/types/database.types';
import { signProxyContext } from '@/server/auth/proxy-signature';

interface ProfAccessQueryResult {
  id: number;
  id_hub: string;
  ruolo: string;
  admin: boolean;
  hubs: {
    id: string;
    slug: string;
    nome: string | null;
    is_active: boolean | null;
  } | null;
}

const INTERNAL_CONTEXT_HEADERS = [
  'x-user-id',
  'x-proxy-sig',
  'x-hub-id',
  'x-hub-slug',
  'x-hub-nome',
  'x-hub-active',
  'x-professionista-id',
  'x-professionista-ruolo',
  'x-professionista-admin',
] as const;

function createSanitizedHeaders(source: Headers): Headers {
  const clean = new Headers(source);
  for (const key of INTERNAL_CONTEXT_HEADERS) {
    clean.delete(key);
  }
  return clean;
}

export async function updateSession(request: NextRequest) {
  const sanitizedHeaders = createSanitizedHeaders(request.headers);

  let supabaseResponse = NextResponse.next({
    request: {
      headers: sanitizedHeaders,
    },
  });

  const pathname = request.nextUrl.pathname;
  const searchParams = request.nextUrl.searchParams;
  const isAuthRoute = pathname.startsWith('/login');
  const isResetPasswordRoute = pathname.startsWith('/reset-password');
  const isDashboardRoute = pathname.startsWith('/dashboard');
  const isRootRoute = pathname === '/';

  // Se Supabase reindirizza il link email (es. ?code=... o ?token_hash=...&type=recovery)
  // su /, /login o /reset-password invece di /auth/callback, inoltriamo subito al callback handler.
  if (isRootRoute || isAuthRoute || isResetPasswordRoute) {
    const hasAuthCode = searchParams.has('code');
    const hasTokenHash = searchParams.has('token_hash') && searchParams.has('type');

    if (hasAuthCode || hasTokenHash) {
      const callbackUrl = request.nextUrl.clone();
      callbackUrl.pathname = '/auth/callback';

      const hasRecoveryCookie = request.cookies.get('kyuubi_pwd_recovery')?.value === '1';
      if (
        !callbackUrl.searchParams.has('next') &&
        (isResetPasswordRoute ||
          searchParams.get('type') === 'recovery' ||
          hasRecoveryCookie)
      ) {
        callbackUrl.searchParams.set('next', '/reset-password');
      }
      return NextResponse.redirect(callbackUrl);
    }
  }

  // Per pagine pubbliche informative e reset-password, restituisci subito con header sanitizzati
  if (!isAuthRoute && !isDashboardRoute && !isRootRoute) {
    return supabaseResponse;
  }

  const supabaseUrl =
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    'https://placeholder.supabase.co';
  const supabaseKey =
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    'placeholder-anon-key';

  let user = null;
  let supabase: ReturnType<typeof createServerClient<Database>> | null = null;

  try {
    supabase = createServerClient<Database>(
      supabaseUrl,
      supabaseKey,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
            supabaseResponse = NextResponse.next({
              request: {
                headers: sanitizedHeaders,
              },
            });
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    const { data } = await supabase.auth.getUser();
    user = data?.user ?? null;
  } catch (err) {
    console.warn('[Supabase Middleware] Session lookup failed:', err);
  }

  // 1. Redirect utente non autenticato
  if (!user && isDashboardRoute) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  // 2. Redirect utente già autenticato da login o root a dashboard
  if (user && (isAuthRoute || isRootRoute)) {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }

  // 3. Controllo Accesso alla pagina specifica dell'Hub: /dashboard/hubs/[slugHub]
  const hubMatch = pathname.match(/^\/dashboard\/hubs\/([^\/]+)/);

  if (user && hubMatch && supabase) {
    const slugHub = hubMatch[1];

    if (slugHub !== 'nuovo' && slugHub !== 'hubs') {
      try {
        const { data: rawProfAccess } = await supabase
          .from('professionisti')
          .select(`
            id,
            id_hub,
            ruolo,
            admin,
            hubs!inner(id, slug, nome, is_active)
          `)
          .eq('id_user', user.id)
          .eq('hubs.slug', slugHub)
          .eq('is_active', true)
          .is('deleted_at', null)
          .maybeSingle();

        const profAccess = rawProfAccess as unknown as ProfAccessQueryResult | null;

        // Nessun accesso a questo Hub -> Redirect
        if (!profAccess) {
          const url = request.nextUrl.clone();
          url.pathname = '/dashboard';
          url.searchParams.set('error', 'unauthorized');
          return NextResponse.redirect(url);
        }

        // Iniettiamo gli header verificati e firmati per renderli disponibili al server component / layout
        const verifiedHeaders = createSanitizedHeaders(request.headers);
        const isAdminBool = Boolean(profAccess.admin);
        const proxySig = signProxyContext({
          userId: user.id,
          hubId: profAccess.id_hub,
          hubSlug: slugHub,
          profId: profAccess.id,
          admin: isAdminBool,
        });
        verifiedHeaders.set('x-user-id', user.id);
        verifiedHeaders.set('x-proxy-sig', proxySig);
        verifiedHeaders.set('x-hub-id', profAccess.id_hub);
        verifiedHeaders.set('x-hub-slug', slugHub);
        verifiedHeaders.set('x-hub-nome', encodeURIComponent(profAccess.hubs?.nome || ''));
        verifiedHeaders.set('x-hub-active', String(profAccess.hubs?.is_active !== false));
        verifiedHeaders.set('x-professionista-id', String(profAccess.id));
        verifiedHeaders.set('x-professionista-ruolo', encodeURIComponent(profAccess.ruolo || ''));
        verifiedHeaders.set('x-professionista-admin', String(isAdminBool));

        // Preserviamo eventuali cookie di sessione aggiornati nella risposta precedente
        const existingCookies = supabaseResponse.cookies.getAll();
        supabaseResponse = NextResponse.next({
          request: {
            headers: verifiedHeaders,
          },
        });
        existingCookies.forEach((cookie) => {
          supabaseResponse.cookies.set(cookie);
        });
      } catch (err) {
        console.warn('[Supabase Middleware] Hub access check failed:', err);
      }
    }
  }

  return supabaseResponse;
}