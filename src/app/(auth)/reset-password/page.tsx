import { getCurrentUser } from '@/utils/supabase/server';
import { ResetPasswordClient } from './reset-password-client';

export const dynamic = 'force-dynamic';

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; error_code?: string }>;
}) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  const hasSession = Boolean(user);

  let initialError: string | null = null;
  if (!hasSession && (sp.error === 'link_invalid' || sp.error_code)) {
    initialError =
      sp.error_code === 'otp_expired'
        ? 'Il link di recupero è scaduto o già stato utilizzato. Richiedi un nuovo link per reimpostare la password.'
        : 'Il link di recupero non è valido o è scaduto. Richiedi un nuovo link per reimpostare la password.';
  }

  return (
    <div className="min-h-[calc(100vh-160px)] flex items-center justify-center p-4 py-12 relative overflow-hidden transition-colors">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-sky-400/10 dark:from-sky-600/20 to-blue-500/10 dark:to-blue-600/20 rounded-full blur-3xl pointer-events-none" />

      <ResetPasswordClient
        initialHasSession={hasSession}
        initialError={initialError}
      />
    </div>
  );
}
