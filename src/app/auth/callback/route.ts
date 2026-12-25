import { createServerClient } from '@supabase/ssr';
import { type EmailOtpType } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';
import { Database } from '@/types/database.types';
import { extractClientIp } from '@/server/auth/request-ip';
import { ConsensiService } from '@/server/services/consensi.service';

const FALLBACK_SUPABASE_URL = 'https://placeholder.supabase.co';
const FALLBACK_SUPABASE_KEY = 'placeholder-anon-key';
const RECOVERY_COOKIE_NAME = 'kyuubi_pwd_recovery';

function getSafeNextPath(rawNext: string | null, fallback: string): string {
  if (!rawNext || !rawNext.startsWith('/') || rawNext.startsWith('//') || rawNext.includes('\\')) {
    return fallback;
  }
  try {
    const parsed = new URL(rawNext, 'http://localhost');
    if (parsed.origin !== 'http://localhost' || !parsed.pathname.startsWith('/')) {
      return fallback;
    }
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return fallback;
  }
}

function normalizeHttpOrigin(rawUrl: string | null | undefined): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

function getPublicOrigin(request: NextRequest): string {
  const envOrigin = normalizeHttpOrigin(
    process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL
  );
  if (envOrigin) return envOrigin;

  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0].trim();
  const host = forwardedHost || request.headers.get('host')?.split(',')[0].trim();
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0].trim();

  if (host) {
    const proto =
      forwardedProto === 'http' || forwardedProto === 'https'
        ? forwardedProto
        : host.startsWith('localhost') || host.startsWith('127.0.0.1')
          ? 'http'
          : 'https';
    const derived = normalizeHttpOrigin(`${proto}://${host}`);
    if (derived) return derived;
  }

  return new URL(request.url).origin;
}

const VALID_OTP_TYPES = new Set<EmailOtpType>([
  'recovery',
  'signup',
  'invite',
  'magiclink',
  'email_change',
  'email',
]);

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const origin = getPublicOrigin(request);

  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const typeParam = searchParams.get('type');
  const rawNext = searchParams.get('next');
  const errorParam = searchParams.get('error');
  const errorCode = searchParams.get('error_code');
  const hasRecoveryCookie = request.cookies.get(RECOVERY_COOKIE_NAME)?.value === '1';

  const isExplicitNonRecovery =
    Boolean(rawNext && !rawNext.startsWith('/reset-password')) ||
    (Boolean(typeParam) && typeParam !== 'recovery');

  const isRecovery =
    typeParam === 'recovery' ||
    Boolean(rawNext && rawNext.startsWith('/reset-password')) ||
    (!isExplicitNonRecovery && hasRecoveryCookie);

  const next = getSafeNextPath(rawNext, isRecovery ? '/reset-password' : '/dashboard');

  const supabaseUrl =
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || FALLBACK_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || FALLBACK_SUPABASE_KEY;

  // Se Supabase ha già restituito un errore nei query params (es. otp_expired)
  if (errorParam || errorCode) {
    const failureUrl = new URL(
      isRecovery ? '/reset-password' : '/login',
      origin
    );
    failureUrl.searchParams.set('error', isRecovery ? 'link_invalid' : 'recovery_link_invalid');
    if (errorCode) {
      failureUrl.searchParams.set('error_code', errorCode);
    }
    return NextResponse.redirect(failureUrl);
  }

  const redirectToSuccess = NextResponse.redirect(`${origin}${next}`);

  const supabase = createServerClient<Database>(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          request.cookies.set(name, value);
          redirectToSuccess.cookies.set(name, value, options);
        });
      },
    },
  });

  const fallbackIp = extractClientIp(request.headers);

  if (tokenHash && typeParam && VALID_OTP_TYPES.has(typeParam as EmailOtpType)) {
    const { data, error } = await supabase.auth.verifyOtp({
      type: typeParam as EmailOtpType,
      token_hash: tokenHash,
    });

    if (!error) {
      if (data.user) {
        try {
          await ConsensiService.ensureInitialConsentsFromUser(data.user, fallbackIp, supabase);
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          console.error('❌ ERRORE backfill consensi verifyOtp:', msg);
        }
      }
      return redirectToSuccess;
    }
    console.error('❌ ERRORE verifyOtp callback:', error.message);
  } else if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      if (data.user) {
        try {
          await ConsensiService.ensureInitialConsentsFromUser(data.user, fallbackIp, supabase);
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          console.error('❌ ERRORE backfill consensi exchangeCodeForSession:', msg);
        }
      }
      return redirectToSuccess;
    }
    console.error('❌ ERRORE exchangeCodeForSession callback:', error.message);
  }

  if (isRecovery) {
    return NextResponse.redirect(`${origin}/reset-password?error=link_invalid`);
  }

  return NextResponse.redirect(`${origin}/login?error=recovery_link_invalid`);
}
