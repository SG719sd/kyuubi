'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { updatePasswordAction } from '@/server/actions/auth.actions';
import { createClient } from '@/utils/supabase/client';
import {
  KeyRound,
  Lock,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Check,
  X,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const hasUrlError = searchParams.get('error') === 'link_invalid';

  const [checkingSession, setCheckingSession] = useState(!hasUrlError);
  const [hasValidSession, setHasValidSession] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [alert, setAlert] = useState<{ type: 'error' | 'success'; message: string } | null>(
    hasUrlError
      ? {
          type: 'error',
          message:
            'Il link di recupero è scaduto o non è valido. Richiedi un nuovo link per reimpostare la password.',
        }
      : null
  );
  const [loading, setLoading] = useState(false);
  const submitLockRef = useRef(false);

  useEffect(() => {
    if (hasUrlError) {
      setCheckingSession(false);
      setHasValidSession(false);
      return;
    }

    let isMounted = true;
    const supabase = createClient();

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return;
      if (event === 'PASSWORD_RECOVERY' || session?.user) {
        setHasValidSession(true);
        setCheckingSession(false);
        setAlert(null);
      }
    });

    async function verifySession() {
      try {
        // Supporta anche il caso di link con frammento hash (#access_token=...&type=recovery)
        if (typeof window !== 'undefined' && window.location.hash.includes('access_token=')) {
          const hashParams = new URLSearchParams(window.location.hash.substring(1));
          const accessToken = hashParams.get('access_token');
          const refreshToken = hashParams.get('refresh_token');
          if (accessToken && refreshToken) {
            const { data, error } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });
            if (!error && data.session) {
              if (isMounted) {
                setHasValidSession(true);
                setCheckingSession(false);
                // Rimuove i token dalla barra degli indirizzi
                window.history.replaceState(null, '', window.location.pathname);
              }
              return;
            }
          }
        }

        const { data } = await supabase.auth.getUser();
        if (!isMounted) return;
        if (data?.user) {
          setHasValidSession(true);
        } else {
          setHasValidSession(false);
          setAlert({
            type: 'error',
            message:
              'Nessuna sessione di recupero attiva o link scaduto. Richiedi un nuovo link dalla pagina di login.',
          });
        }
      } catch {
        if (!isMounted) return;
        setHasValidSession(false);
        setAlert({
          type: 'error',
          message:
            'Impossibile verificare il link di recupero. Richiedi un nuovo link dalla pagina di login.',
        });
      } finally {
        if (isMounted) {
          setCheckingSession(false);
        }
      }
    }

    verifySession();

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [hasUrlError]);

  const passwordRequirements = [
    { label: 'Almeno 8 caratteri', valid: password.length >= 8 },
    { label: 'Una lettera maiuscola', valid: /[A-Z]/.test(password) },
    { label: 'Un numero (0-9)', valid: /[0-9]/.test(password) },
    { label: 'Un carattere speciale (!@#$%^&*)', valid: /[^A-Za-z0-9]/.test(password) },
  ];

  const isPasswordValid = passwordRequirements.every((req) => req.valid);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;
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

    if (!isPasswordValid) {
      setAlert({
        type: 'error',
        message: 'La nuova password deve soddisfare tutti i requisiti di sicurezza.',
      });
      return;
    }

    if (password !== confirmPassword) {
      setAlert({
        type: 'error',
        message: 'Le password non coincidono.',
      });
      return;
    }

    submitLockRef.current = true;
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const res = await updatePasswordAction(formData);

      if (res?.error) {
        setAlert({ type: 'error', message: res.error });
        submitLockRef.current = false;
        setLoading(false);
      }
    } catch (err: unknown) {
      const digest =
        typeof err === 'object' && err !== null && 'digest' in err
          ? String((err as { digest?: unknown }).digest)
          : '';
      const msg = err instanceof Error ? err.message : '';
      if (digest.startsWith('NEXT_REDIRECT') || msg.includes('NEXT_REDIRECT')) {
        throw err;
      }
      setAlert({ type: 'error', message: msg || 'Si è verificato un errore imprevisto.' });
      submitLockRef.current = false;
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md relative z-10">
      {/* HEADER / BADGE */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100 dark:bg-sky-500/10 text-sky-700 dark:text-sky-400 border border-sky-200 dark:border-sky-800 shadow-xs mb-3">
          <KeyRound className="w-4 h-4" />
          <span className="text-[11px] font-black tracking-widest uppercase">SICUREZZA ACCOUNT</span>
        </div>

        <h1 className="text-2xl md:text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 dark:from-sky-400 dark:to-blue-400 mb-1.5">
          Imposta nuova password
        </h1>

        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm">
          Scegli una password sicura per proteggere il tuo account Kyuubi
        </p>
      </div>

      {/* CARD */}
      <div className="bg-white dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl dark:shadow-2xl space-y-6 transition-all">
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

        {checkingSession ? (
          <div className="py-8 flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin text-sky-500" />
            <span className="text-xs font-semibold">Verifica del link in corso...</span>
          </div>
        ) : hasValidSession ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* NUOVA PASSWORD */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
                Nuova Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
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

              {/* INDICATORE DI FORZA E REQUISITI */}
              <div className="mt-3 p-3.5 bg-slate-100/60 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-2.5">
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
            </div>

            {/* CONFERMA PASSWORD */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
                Conferma Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                <input
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-100/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white text-sm placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {confirmPassword.length > 0 && !passwordsMatch && (
                <p className="mt-1.5 text-[11px] font-semibold text-rose-500">
                  Le password non coincidono.
                </p>
              )}
            </div>

            <button
              id="reset-password-submit-btn"
              type="submit"
              disabled={loading || !isPasswordValid || !passwordsMatch}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none text-white font-extrabold rounded-2xl shadow-lg shadow-sky-500/25 transition-all flex items-center justify-center gap-2 mt-4 text-sm tracking-wide cursor-pointer"
            >
              <span>{loading ? 'Salvataggio...' : 'AGGIORNA PASSWORD'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <div className="space-y-3">
            <Link
              href="/login?mode=forgot"
              className="w-full py-3.5 px-4 bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-extrabold rounded-2xl shadow-lg shadow-sky-500/25 transition-all flex items-center justify-center gap-2 text-sm tracking-wide"
            >
              <span>RICHIEDI UN NUOVO LINK</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        <div className="text-center pt-4 border-t border-slate-200/80 dark:border-slate-800/60">
          <Link
            href="/login"
            className="w-full py-2.5 px-4 text-xs font-bold text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 hover:bg-sky-50/70 dark:hover:bg-sky-950/40 rounded-xl transition-all inline-flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Torna al login</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-[calc(100vh-160px)] flex items-center justify-center p-4 py-12 relative overflow-hidden transition-colors">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-sky-400/10 dark:from-sky-600/20 to-blue-500/10 dark:to-blue-600/20 rounded-full blur-3xl pointer-events-none" />

      <Suspense
        fallback={
          <div className="w-full max-w-md p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500">
            Caricamento...
          </div>
        }
      >
        <ResetPasswordContent />
      </Suspense>
    </div>
  );
}
