import { createClient } from '@/utils/supabase/server';
import { UserService } from '../services/user.service';
import { ConsensiService, DEFAULT_POLICY_VERSION } from '../services/consensi.service';
import { UserRepository } from '../repositories/user.repository';
import { sanitizeStoredIp } from '../auth/request-ip';
import { UserRow } from '@/types';
import { User, Session } from '@supabase/supabase-js';

export type RegisterParams = {
  email: string;
  password: string;
  nome: string;
  cognome: string;
  telefono: string;
  emailRedirectTo?: string;
  tosAccettato?: boolean;
  marketingAccettato?: boolean;
  ipAddress: string;
};

export class AuthOrchestrator {
  static async register(params: RegisterParams): Promise<{ authUser: User; session: Session | null; profile: UserRow | null }> {
    const supabase = await createClient();
    const safeIp = sanitizeStoredIp(params.ipAddress);
    const consentAt = new Date().toISOString();
    const tosAccettato = params.tosAccettato ?? true;
    const marketingAccettato = !!params.marketingAccettato;

    // 1. SignUp su Supabase Auth salvando anche snapshot consensi nei metadati
    //    (consente al trigger DB e al callback/login di fare backfill idempotente)
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: params.email,
      password: params.password,
      options: {
        emailRedirectTo: params.emailRedirectTo,
        data: {
          nome: params.nome,
          cognome: params.cognome,
          telefono: params.telefono,
          tos_accettato: tosAccettato,
          tos_versione: DEFAULT_POLICY_VERSION,
          marketing_accettato: marketingAccettato,
          consent_ip: safeIp,
          consent_at: consentAt,
        },
      },
    });

    if (authError || !authData.user) {
      console.error('❌ ERRORE SUPABASE AUTH:', authError?.message);
      throw new Error(authError?.message || 'Errore durante la registrazione.');
    }

    const userId = authData.user.id;

    // 2. Inserimento/Aggiornamento Profilo su public.users tramite client privilegiato
    //    quando disponibile (evita violazioni RLS se la conferma email lascia session === null)
    let newUser: UserRow | null = null;
    try {
      newUser = await UserRepository.upsertAsAdmin({
        id: userId,
        email: params.email,
        nome: params.nome,
        cognome: params.cognome,
        telefono: params.telefono,
        is_active: true,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('⚠️ Profilo users non salvato direttamente (atteso trigger DB o SUPABASE_SERVICE_ROLE_KEY):', msg);
      try {
        newUser = await UserService.findById(userId);
      } catch {
        newUser = null;
      }
    }

    // 3. Salva Consensi e IP nel DB (TOS e Marketing se flaggati) in modo idempotente
    try {
      await ConsensiService.saveInitialConsents({
        userId,
        ipAddress: safeIp,
        tosAccettato,
        marketingAccettato,
        versionePolicy: DEFAULT_POLICY_VERSION,
        createdAt: consentAt,
        useAdmin: true,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('❌ Errore salvataggio diretto in consensi_autorizzazioni (verrà ripreso da trigger DB o callback/login):', msg);
    }

    return { authUser: authData.user, session: authData.session, profile: newUser };
  }

  static async login(email: string, password: string, fallbackIp = 'unknown'): Promise<{ user: User; profile: UserRow }> {
    const supabase = await createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      throw new Error(error?.message || 'Credenziali non valide.');
    }

    // Safety-net idempotente per registrazioni con conferma email senza service role key
    try {
      await ConsensiService.ensureInitialConsentsFromUser(data.user, fallbackIp, supabase);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('❌ Errore verifica/backfill consensi al login:', msg);
    }

    const profile = await UserService.getUserProfile(data.user.id);

    return { user: data.user, profile };
  }

  static async requestPasswordReset(email: string, redirectTo: string): Promise<void> {
    const supabase = await createClient();

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo,
    });

    if (error) {
      const msg = error.message?.toLowerCase() || '';
      if (error.status === 429 || msg.includes('rate limit') || msg.includes('too many')) {
        throw new Error('Troppi tentativi ravvicinati. Attendi qualche minuto prima di riprovare.');
      }
      if (msg.includes('user not found') || msg.includes('not found')) {
        // Evita enumerazione degli utenti: non esporre se l'email esiste o meno
        return;
      }
      console.error('❌ ERRORE RESET PASSWORD SUPABASE:', error.message);
      throw new Error(error.message || 'Impossibile inviare l\'email di recupero.');
    }
  }

  static async setRecoverySession(accessToken: string, refreshToken: string): Promise<void> {
    const supabase = await createClient();

    const { data, error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });

    if (error || !data.session) {
      console.error('❌ ERRORE SET RECOVERY SESSION:', error?.message);
      throw new Error('Il link di recupero è scaduto o non è valido. Richiedi un nuovo link.');
    }
  }

  static async updatePassword(newPassword: string): Promise<void> {
    const supabase = await createClient();

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      throw new Error('Sessione di recupero scaduta o non valida. Richiedi un nuovo link.');
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      const msg = error.message?.toLowerCase() || '';
      if (msg.includes('same password') || msg.includes('different from the old')) {
        throw new Error('La nuova password deve essere diversa da quella precedente.');
      }
      if (msg.includes('weak') || msg.includes('password should')) {
        throw new Error('La password scelta non soddisfa i requisiti minimi di sicurezza.');
      }
      console.error('❌ ERRORE AGGIORNAMENTO PASSWORD SUPABASE:', error.message);
      throw new Error(error.message || 'Impossibile aggiornare la password.');
    }

    await supabase.auth.signOut();
  }
}