'use server';

import { z } from 'zod';
import { AuthOrchestrator } from '../orchestrators/auth.orchestrator';
import { ActionResponse } from '@/types';
import { redirect } from 'next/navigation';
import { cookies, headers } from 'next/headers';

const loginSchema = z.object({
  email: z.string().trim().email('Inserisci un indirizzo email valido').max(255),
  password: z.string().min(1, 'La password è obbligatoria').max(200),
});

const registerSchema = z.object({
  email: z.string().trim().email('Inserisci un indirizzo email valido').max(255),
  password: z
    .string()
    .min(8, 'La password deve contenere almeno 8 caratteri')
    .max(200)
    .regex(/[A-Z]/, 'La password deve contenere almeno una lettera maiuscola')
    .regex(/[0-9]/, 'La password deve contenere almeno un numero')
    .regex(/[^A-Za-z0-9]/, 'La password deve contenere almeno un carattere speciale'),
  nome: z.string().trim().min(1, 'Il nome è obbligatorio').max(100),
  cognome: z.string().trim().min(1, 'Il cognome è obbligatorio').max(100),
  telefono: z.string().trim().min(5, 'Inserisci un numero di telefono valido').max(30),
});

export async function loginAction(formData: FormData): Promise<ActionResponse> {
  const parsed = loginSchema.safeParse({
    email: String(formData.get('email') || ''),
    password: String(formData.get('password') || ''),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Credenziali non valide.',
    };
  }

  try {
    await AuthOrchestrator.login(parsed.data.email, parsed.data.password);
  } catch (err: any) {
    return { success: false, error: err.message };
  }

  redirect('/dashboard');
}

export async function registerAction(formData: FormData): Promise<ActionResponse> {
  const tosAccettato = formData.get('tos') === 'on';
  const marketingAccettato = formData.get('marketing') === 'on';

  if (!tosAccettato) {
    return { success: false, error: 'È obbligatorio accettare i Termini di Servizio e la Privacy Policy per creare un account.' };
  }

  const parsed = registerSchema.safeParse({
    email: String(formData.get('email') || ''),
    password: String(formData.get('password') || ''),
    nome: String(formData.get('nome') || ''),
    cognome: String(formData.get('cognome') || ''),
    telefono: String(formData.get('telefono') || ''),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Dati di registrazione non validi.',
    };
  }

  // Estrazione dell'IP Address reale dagli header HTTP
  const headersList = await headers();
  const forwardedFor = headersList.get('x-forwarded-for');
  const realIp = headersList.get('x-real-ip');

  // Se ci sono più IP in x-forwarded-for, prendiamo il primo (quello del client originale)
  const ipAddress = forwardedFor
    ? forwardedFor.split(',')[0].trim()
    : (realIp || '127.0.0.1');

  try {
    const origin = await getSafeOrigin();
    const emailRedirectTo = `${origin}/auth/callback?next=/dashboard`;

    const result = await AuthOrchestrator.register({
      email: parsed.data.email,
      password: parsed.data.password,
      nome: parsed.data.nome,
      cognome: parsed.data.cognome,
      telefono: parsed.data.telefono,
      emailRedirectTo,
      tosAccettato,
      marketingAccettato,
      ipAddress,
    });

    const cookieStore = await cookies();
    cookieStore.delete(RECOVERY_COOKIE_NAME);

    // Se Supabase richiede conferma dell'email, session sarà null
    if (!result.session) {
      return {
        success: true,
        message: 'Registrazione effettuata con successo! Abbiamo inviato un\'email di conferma: verifica la tua casella di posta per attivare l\'account e accedere alla dashboard.',
      };
    }
  } catch (err: any) {
    return { success: false, error: err.message };
  }

  redirect('/dashboard');
}

export async function logoutAction() {
  const { createClient } = await import('@/utils/supabase/server');
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}

const passwordSchema = z
  .string()
  .min(8, 'La password deve contenere almeno 8 caratteri')
  .max(200)
  .regex(/[A-Z]/, 'La password deve contenere almeno una lettera maiuscola')
  .regex(/[0-9]/, 'La password deve contenere almeno un numero')
  .regex(/[^A-Za-z0-9]/, 'La password deve contenere almeno un carattere speciale');

const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Inserisci un indirizzo email valido').max(255),
});

const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Conferma la nuova password').max(200),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Le password non coincidono.',
    path: ['confirmPassword'],
  });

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

async function getSafeOrigin(): Promise<string> {
  const envOrigin = normalizeHttpOrigin(
    process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL
  );
  if (envOrigin) return envOrigin;

  const headersList = await headers();
  const forwardedHost = headersList.get('x-forwarded-host')?.split(',')[0].trim();
  const host = forwardedHost || headersList.get('host')?.split(',')[0].trim();
  const forwardedProto = headersList.get('x-forwarded-proto')?.split(',')[0].trim();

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

  return 'http://localhost:3000';
}

const RECOVERY_COOKIE_NAME = 'kyuubi_pwd_recovery';

export async function requestPasswordResetAction(formData: FormData): Promise<ActionResponse> {
  const parsed = forgotPasswordSchema.safeParse({
    email: String(formData.get('email') || ''),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Inserisci un indirizzo email valido.',
    };
  }

  try {
    const origin = await getSafeOrigin();
    const redirectTo = `${origin}/auth/callback?type=recovery&next=/reset-password`;
    await AuthOrchestrator.requestPasswordReset(parsed.data.email, redirectTo);

    const cookieStore = await cookies();
    cookieStore.set(RECOVERY_COOKIE_NAME, '1', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 30,
      secure: origin.startsWith('https://'),
    });

    return {
      success: true,
      message:
        'Se l\'indirizzo email è associato a un account, riceverai a breve un link per reimpostare la password. Apri il link dallo stesso browser e controlla anche la cartella spam.',
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '';
    return {
      success: false,
      error: msg || 'Impossibile inviare l\'email di recupero al momento.',
    };
  }
}

const recoverySessionSchema = z.object({
  accessToken: z.string().min(10, 'Token non valido').max(4096),
  refreshToken: z.string().min(5, 'Token non valido').max(4096),
});

export async function setRecoverySessionAction(
  accessToken: string,
  refreshToken: string
): Promise<ActionResponse> {
  const parsed = recoverySessionSchema.safeParse({ accessToken, refreshToken });
  if (!parsed.success) {
    return {
      success: false,
      error: 'Il link di recupero è scaduto o non è valido. Richiedi un nuovo link.',
    };
  }

  try {
    await AuthOrchestrator.setRecoverySession(parsed.data.accessToken, parsed.data.refreshToken);
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '';
    return {
      success: false,
      error: msg || 'Il link di recupero è scaduto o non è valido. Richiedi un nuovo link.',
    };
  }
}

export async function updatePasswordAction(formData: FormData): Promise<ActionResponse> {
  const parsed = resetPasswordSchema.safeParse({
    password: String(formData.get('password') || ''),
    confirmPassword: String(formData.get('confirmPassword') || ''),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Password non valida.',
    };
  }

  try {
    await AuthOrchestrator.updatePassword(parsed.data.password);
    const cookieStore = await cookies();
    cookieStore.delete(RECOVERY_COOKIE_NAME);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '';
    return {
      success: false,
      error: msg || 'Impossibile aggiornare la password.',
    };
  }

  redirect('/login?reset=success');
}