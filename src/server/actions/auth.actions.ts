'use server';

import { z } from 'zod';
import { AuthOrchestrator } from '../orchestrators/auth.orchestrator';
import { ActionResponse } from '@/types';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';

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
    const result = await AuthOrchestrator.register({
      email: parsed.data.email,
      password: parsed.data.password,
      nome: parsed.data.nome,
      cognome: parsed.data.cognome,
      telefono: parsed.data.telefono,
      tosAccettato,
      marketingAccettato,
      ipAddress,
    });

    // Se Supabase richiede conferma dell'email, session sarà null
    if (!result.session) {
      return {
        success: true,
        message: 'Registrazione effettuata con successo! Abbiamo inviato un\'email di conferma: verifica la tua casella di posta per attivare l\'account prima di accedere.',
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