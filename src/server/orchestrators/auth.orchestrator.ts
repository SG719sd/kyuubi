import { createClient } from '@/utils/supabase/server';
import { UserService } from '../services/user.service';
import { ConsensiService } from '../services/consensi.service';
import { UserRow } from '@/types';
import { User, Session } from '@supabase/supabase-js';

export type RegisterParams = {
  email: string;
  password: string;
  nome: string;
  cognome: string;
  telefono: string;
  tosAccettato?: boolean;
  marketingAccettato?: boolean;
  ipAddress: string;
};

export class AuthOrchestrator {
  static async register(params: RegisterParams): Promise<{ authUser: User; session: Session | null; profile: UserRow | null }> {
    const supabase = await createClient();

    // 1. SignUp su Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: params.email,
      password: params.password,
      options: {
        data: {
          nome: params.nome,
          cognome: params.cognome,
          telefono: params.telefono,
        },
      },
    });

    if (authError || !authData.user) {
      console.error('❌ ERRORE SUPABASE AUTH:', authError?.message);
      throw new Error(authError?.message || 'Errore durante la registrazione.');
    }

    const userId = authData.user.id;

    // 2. Inserimento/Aggiornamento Profilo su public.users (Upsert o gestito da trigger DB)
    let newUser: UserRow | null = null;
    try {
      newUser = await UserService.upsertUserProfile({
        id: userId,
        email: params.email,
        nome: params.nome,
        cognome: params.cognome,
        telefono: params.telefono,
        is_active: true,
      });
    } catch (err: any) {
      console.warn('⚠️ Profilo users gestito da trigger DB o RLS:', err.message);
      try {
        newUser = await UserService.findById(userId);
      } catch {
        newUser = null;
      }
    }

    // 3. Salva Consensi nel DB (TOS e Marketing se flaggati)
    try {
      await ConsensiService.saveInitialConsents({
        userId,
        ipAddress: params.ipAddress,
        tosAccettato: params.tosAccettato ?? true,
        marketingAccettato: !!params.marketingAccettato,
      });
    } catch (err: any) {
      console.warn('⚠️ Registrazione consensi differita:', err.message);
    }

    return { authUser: authData.user, session: authData.session, profile: newUser };
  }

  static async login(email: string, password: string): Promise<{ user: User; profile: UserRow }> {
    const supabase = await createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      throw new Error(error?.message || 'Credenziali non valide.');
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
      console.error('❌ ERRORE AGGIORNAMENTO PASSWORD SUPABASE:', error.message);
      throw new Error(error.message || 'Impossibile aggiornare la password.');
    }

    await supabase.auth.signOut();
  }
}