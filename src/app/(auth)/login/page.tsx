'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { loginAction, registerAction, requestPasswordResetAction } from '@/server/actions/auth.actions';
import Link from 'next/link';
import { 
  Rocket, 
  Mail, 
  Lock, 
  Phone, 
  ArrowRight, 
  ArrowLeft,
  User, 
  AlertCircle, 
  CheckCircle2, 
  Check, 
  X, 
  Eye, 
  EyeOff,
  LogIn,
  UserPlus,
  KeyRound
} from 'lucide-react';

type AuthMode = 'login' | 'register' | 'forgot';

function LoginContent() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get('tab') || searchParams.get('mode');
  const initialMode: AuthMode =
    initialParam === 'register'
      ? 'register'
      : initialParam === 'forgot'
        ? 'forgot'
        : 'login';

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const isRegistering = mode === 'register';
  const isForgotPassword = mode === 'forgot';
  const [alert, setAlert] = useState<{ type: 'error' | 'success'; message: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const submitLockRef = useRef(false);

  // Sincronizza stato e messaggi se i searchParams o hash cambiano
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash.length > 1) {
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      if (hashParams.get('type') === 'recovery' || hashParams.get('access_token')) {
        window.location.replace(`/reset-password${window.location.hash}`);
        return;
      }
      if (hashParams.get('error') || hashParams.get('error_code')) {
        setMode('forgot');
        setAlert({
          type: 'error',
          message: 'Il link di recupero è scaduto o non è valido. Richiedi un nuovo link.',
        });
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
        return;
      }
    }

    const param = searchParams.get('tab') || searchParams.get('mode');
    if (param === 'register') {
      setMode('register');
    } else if (param === 'forgot') {
      setMode('forgot');
    } else if (param === 'login') {
      setMode('login');
    }

    if (searchParams.get('reset') === 'success') {
      setMode('login');
      setAlert({
        type: 'success',
        message: 'Password aggiornata con successo! Ora puoi accedere con la tua nuova password.',
      });
    } else if (
      searchParams.get('error') === 'recovery_link_invalid' ||
      searchParams.get('error_code') === 'otp_expired'
    ) {
      setMode('forgot');
      setAlert({
        type: 'error',
        message: 'Il link di recupero non è valido o è scaduto. Richiedi un nuovo link.',
      });
    }
  }, [searchParams]);

  // Stato Password
  const [password, setPassword] = useState('');

  // Requisiti Password SOLO per Registrazione
  const passwordRequirements = [
    { label: 'Almeno 8 caratteri', valid: password.length >= 8 },
    { label: 'Una lettera maiuscola', valid: /[A-Z]/.test(password) },
    { label: 'Un numero (0-9)', valid: /[0-9]/.test(password) },
    { label: 'Un carattere speciale (!@#$%^&*)', valid: /[^A-Za-z0-9]/.test(password) },
  ];

  const isPasswordValid = passwordRequirements.every((req) => req.valid);

  // Calcolo forza password (solamente per la registrazione)
  const validCount = passwordRequirements.filter((req) => req.valid).length;
  const getStrengthLabel = () => {
    if (validCount === 0) return { text: '', color: 'bg-slate-200 dark:bg-slate-800' };
    if (validCount <= 2) return { text: 'Debole', color: 'bg-rose-500' };
    if (validCount === 3) return { text: 'Media', color: 'bg-amber-500' };
    return { text: 'Forte', color: 'bg-emerald-500' };
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitLockRef.current) return;

    setAlert(null);

    // Il controllo password viene applicato SOLTANTO se l'utente si sta registrando
    if (isRegistering && !isPasswordValid) {
      setAlert({
        type: 'error',
        message: 'La password deve soddisfare tutti i requisiti di sicurezza per la registrazione.',
      });
      return;
    }

    submitLockRef.current = true;
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const res = isForgotPassword
        ? await requestPasswordResetAction(formData)
        : isRegistering
          ? await registerAction(formData)
          : await loginAction(formData);

      if (res?.error) {
        setAlert({ type: 'error', message: res.error });
        submitLockRef.current = false;
        setLoading(false);
      } else if (res?.message) {
        setAlert({ type: 'success', message: res.message });
        submitLockRef.current = false;
        setLoading(false);
        if (isRegistering) {
          setMode('login');
        }
        setPassword('');
      } else {
        submitLockRef.current = false;
        setLoading(false);
      }
    } catch (err: unknown) {
      const digest =
        typeof err === 'object' && err !== null && 'digest' in err
          ? String((err as { digest?: unknown }).digest)
          : '';
      const msg = err instanceof Error ? err.message : '';
      // In Next.js redirect() lancia un errore interno NEXT_REDIRECT che non va catturato come errore utente
      if (digest.startsWith('NEXT_REDIRECT') || msg.includes('NEXT_REDIRECT')) {
        throw err;
      }
      setAlert({ type: 'error', message: msg || 'Si è verificato un errore imprevisto.' });
      submitLockRef.current = false;
      setLoading(false);
    }
  }

  const handleToggleMode = (nextMode: AuthMode) => {
    if (submitLockRef.current || loading) return;
    setMode(nextMode);
    setAlert(null);
    setPassword('');
  };

  return (
    <div className="w-full max-w-md relative z-10">
      
      {/* HEADER / BADGE */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100 dark:bg-sky-500/10 text-sky-700 dark:text-sky-400 border border-sky-200 dark:border-sky-800 shadow-xs mb-3">
          {isForgotPassword ? <KeyRound className="w-4 h-4" /> : <Rocket className="w-4 h-4" />}
          <span className="text-[11px] font-black tracking-widest uppercase">
            {isForgotPassword ? 'RECUPERO ACCOUNT' : 'EAZYHUBS ECOSYSTEM'}
          </span>
        </div>

        <h1 className="text-2xl md:text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 dark:from-sky-400 dark:to-blue-400 mb-1.5">
          {isForgotPassword
            ? 'Recupera Password'
            : isRegistering
              ? 'Crea il tuo Account'
              : 'Bentornato su Kyuubi'}
        </h1>
        
        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm">
          {isForgotPassword
            ? 'Inserisci la tua email per ricevere il link di reimpostazione'
            : isRegistering
              ? 'Inserisci i tuoi dati personali per creare il tuo profilo'
              : 'Accedi per gestire i tuoi Hubs e attività'}
        </p>
      </div>

      {/* CARD FORM */}
      <div className="bg-white dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl dark:shadow-2xl space-y-6 transition-all">
        
        {/* SELETTORE FACCIATA / TABS A SEGMENTO */}
        {!isForgotPassword && (
          <div className="flex p-1 bg-slate-100/80 dark:bg-slate-950/80 rounded-2xl border border-slate-200/60 dark:border-slate-800/80">
            <button
              id="tab-login"
              type="button"
              disabled={loading}
              onClick={() => handleToggleMode('login')}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                !isRegistering
                  ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Accedi</span>
            </button>
            <button
              id="tab-register"
              type="button"
              disabled={loading}
              onClick={() => handleToggleMode('register')}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                isRegistering
                  ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Registrati</span>
            </button>
          </div>
        )}

        {/* ALERT BOX */}
        {alert && (
          <div
            className={`p-4 rounded-2xl text-xs md:text-sm font-semibold flex items-center gap-3 border ${
              alert.type === 'error'
                ? 'bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400'
            }`}
          >
            {alert.type === 'error' ? (
              <AlertCircle className="w-5 h-5 shrink-0 text-red-500 dark:text-red-400" />
            ) : (
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            )}
            <span>{alert.message}</span>
          </div>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegistering && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
                    Nome *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                    <input
                      name="nome"
                      type="text"
                      required={isRegistering}
                      placeholder="Mario"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-slate-100/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white text-sm placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
                    Cognome *
                  </label>
                  <input
                    name="cognome"
                    type="text"
                    required={isRegistering}
                    placeholder="Rossi"
                    className="w-full px-3.5 py-2.5 bg-slate-100/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white text-sm placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
                  Telefono *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                  <input
                    name="telefono"
                    type="tel"
                    required={isRegistering}
                    placeholder="+39 333 1234567"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-100/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white text-sm placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
              Email *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
              <input
                name="email"
                type="email"
                required
                placeholder="mario.rossi@example.com"
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-100/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white text-sm placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
              />
            </div>
          </div>

          {/* CAMPO PASSWORD */}
          {!isForgotPassword && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Password *
                </label>
                {!isRegistering && (
                  <button
                    id="forgot-password-link"
                    type="button"
                    disabled={loading}
                    onClick={() => handleToggleMode('forgot')}
                    className="text-xs font-bold text-sky-600 dark:text-sky-400 hover:text-sky-500 dark:hover:text-sky-300 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Password dimenticata?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required={!isForgotPassword}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-100/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white text-sm placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

            {/* INDICATORE DI FORZA E REQUISITI PASSWORD (MOSTRATO SOLO SE IS_REGISTERING) */}
            {isRegistering && (
              <div className="mt-3 p-3.5 bg-slate-100/60 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-2.5">
                {/* Progress Bar Forza Password */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex-1 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden flex gap-1">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`h-full flex-1 transition-all duration-300 ${
                          validCount >= step ? getStrengthLabel().color : 'bg-transparent'
                        }`}
                      />
                    ))}
                  </div>
                  {password && (
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {getStrengthLabel().text}
                    </span>
                  )}
                </div>

                {/* Checklist Requisiti */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                  {passwordRequirements.map((req, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center gap-1.5 font-medium transition-colors ${
                        req.valid
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {req.valid ? (
                        <Check className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
                      ) : (
                        <X className="w-3.5 h-3.5 shrink-0 opacity-40" />
                      )}
                      <span>{req.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            </div>
          )}

          {isRegistering && (
            <div className="pt-2 space-y-3">
              {/* CHECKBOX TOS & PRIVACY (OBBLIGATORIO) */}
              <label className="flex items-start gap-3 text-xs text-slate-700 dark:text-slate-300 cursor-pointer group">
                <input
                  type="checkbox"
                  name="tos"
                  required
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 text-sky-600 focus:ring-sky-500"
                />
                <span className="leading-relaxed">
                  Accetto i{' '}
                  <Link 
                    href="/termini-servizio" 
                    target="_blank" 
                    className="font-bold text-sky-600 dark:text-sky-400 underline underline-offset-2 hover:text-sky-500"
                  >
                    Termini e Condizioni d&apos;Uso
                  </Link>{' '}
                  e la{' '}
                  <Link 
                    href="/privacy-policy" 
                    target="_blank" 
                    className="font-bold text-sky-600 dark:text-sky-400 underline underline-offset-2 hover:text-sky-500"
                  >
                    Privacy Policy
                  </Link>{' '}
                  della piattaforma globale EazyHubs{' '}
                  <span className="text-rose-500 font-bold">*</span>
                </span>
              </label>

              {/* CHECKBOX MARKETING (OPZIONALE) */}
              <label className="flex items-start gap-3 text-xs text-slate-600 dark:text-slate-400 cursor-pointer group">
                <input
                  type="checkbox"
                  name="marketing"
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 text-sky-600 focus:ring-sky-500"
                />
                <span className="group-hover:text-slate-900 dark:group-hover:text-slate-300 transition-colors leading-relaxed">
                  Acconsento a ricevere aggiornamenti e comunicazioni promozionali da EazyHubs (facoltativo)
                </span>
              </label>
            </div>
          )}

          {/* BUTTON PRINCIPALE GRADIENTE AZZURRO/BLU */}
          <button
            id="auth-submit-btn"
            type="submit"
            disabled={loading || (isRegistering && !isPasswordValid)}
            className="w-full py-3.5 px-4 bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none text-white font-extrabold rounded-2xl shadow-lg shadow-sky-500/25 transition-all flex items-center justify-center gap-2 mt-4 text-sm tracking-wide cursor-pointer"
          >
            <span>
              {loading
                ? 'Elaborazione...'
                : isForgotPassword
                  ? 'INVIA LINK DI RECUPERO'
                  : isRegistering
                    ? 'CREA IL TUO ACCOUNT'
                    : 'ACCEDI AL PANNELLO'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* TOGGLE REGISTRAZIONE / LOGIN / RECUPERO */}
        <div className="text-center pt-4 border-t border-slate-200/80 dark:border-slate-800/60">
          <button
            id="toggle-auth-mode-btn"
            type="button"
            disabled={loading}
            onClick={() => handleToggleMode(isRegistering || isForgotPassword ? 'login' : 'register')}
            className="w-full py-2.5 px-4 text-xs font-bold text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 hover:bg-sky-50/70 dark:hover:bg-sky-950/40 rounded-xl transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isForgotPassword && <ArrowLeft className="w-3.5 h-3.5" />}
            <span>
              {isForgotPassword
                ? 'Torna alla schermata di accesso'
                : isRegistering
                  ? 'Hai già un account? Accedi subito'
                  : 'Non hai ancora un account? Registrati subito'}
            </span>
          </button>
        </div>

      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[calc(100vh-160px)] flex items-center justify-center p-4 py-12 relative overflow-hidden transition-colors">
      
      {/* Sfondo decorativo con gradiente morbido */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-sky-400/10 dark:from-sky-600/20 to-blue-500/10 dark:to-blue-600/20 rounded-full blur-3xl pointer-events-none" />

      <Suspense fallback={
        <div className="w-full max-w-md p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500">
          Caricamento...
        </div>
      }>
        <LoginContent />
      </Suspense>
    </div>
  );
}
