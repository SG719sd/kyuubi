import { NextResponse, type NextRequest } from 'next/server';
import { type EmailOtpType } from '@supabase/supabase-js';
import { createClient } from '@/utils/supabase/server';

function getSafeNextPath(rawNext: string | null, fallback: string): string {
  if (!rawNext || !rawNext.startsWith('/') || rawNext.startsWith('//')) {
    return fallback;
  }
  return rawNext;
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
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const typeParam = searchParams.get('type');
  const isRecovery = typeParam === 'recovery' || (searchParams.get('next') || '').startsWith('/reset-password');
  const next = getSafeNextPath(
    searchParams.get('next'),
    isRecovery ? '/reset-password' : '/dashboard'
  );

  const supabase = await createClient();

  if (tokenHash && typeParam && VALID_OTP_TYPES.has(typeParam as EmailOtpType)) {
    const { error } = await supabase.auth.verifyOtp({
      type: typeParam as EmailOtpType,
      token_hash: tokenHash,
    });

    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  if (isRecovery) {
    return NextResponse.redirect(`${origin}/reset-password?error=link_invalid`);
  }

  return NextResponse.redirect(`${origin}/login?error=recovery_link_invalid`);
}
