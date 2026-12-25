'use client';

import { useState, useEffect, useTransition, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { X, Contact, CalendarCheck, User, Lock } from 'lucide-react';
import { createRubricaAction, updateRubricaAction } from '@/server/actions/rubrica.actions';
import ClientBookingsHistory from '@/components/views/dashboard/client-bookings-history';

export default function RubricaDrawer({
  isOpen,
  onClose,
  hubId,
  hubSlug,
  contatto,
  isAdmin = true,
  initialTab = 'dati',
  onSaved,
}: {
  isOpen: boolean;
  onClose: () => void;
  hubId: string;
  hubSlug: string;
  contatto: any | null;
  isAdmin?: boolean;
  initialTab?: 'dati' | 'storico';
  onSaved?: () => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const actionLockRef = useRef(false);
  const isBusy = isSubmitting || isPending;
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'dati' | 'storico'>(initialTab);

  const [nome, setNome] = useState('');
  const [cognome, setCognome] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [indirizzo, setIndirizzo] = useState('');
  const [idUser, setIdUser] = useState('');
  const [note, setNote] = useState('');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (contatto) {
      setNome(contatto.nome || '');
      setCognome(contatto.cognome || '');
      setTelefono(contatto.telefono || '');
      setEmail(contatto.email || '');
      setIndirizzo(contatto.indirizzo || '');
      setIdUser(contatto.id_user || '');
      setNote(contatto.note || '');
      setIsActive(Boolean(contatto.is_active));
      setActiveTab(initialTab);
    } else {
      setNome('');
      setCognome('');
      setTelefono('');
      setEmail('');
      setIndirizzo('');
      setIdUser('');
      setNote('');
      setIsActive(true);
      setActiveTab('dati');
    }
    setErrorMsg(null);
    actionLockRef.current = false;
    setIsSubmitting(false);
  }, [contatto, isOpen, initialTab]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || actionLockRef.current) return;
    actionLockRef.current = true;
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const payload = {
        id_hub: hubId,
        id_user: idUser.trim() || null,
        nome,
        cognome: cognome || null,
        telefono: telefono || null,
        email: email || null,
        indirizzo: indirizzo || null,
        note: note || null,
        is_active: isActive,
      };

      let res;
      if (contatto?.id) {
        res = await updateRubricaAction(contatto.id, payload, hubSlug);
      } else {
        res = await createRubricaAction(payload, hubSlug);
      }

      if (!res.success) {
        setErrorMsg(res.error || 'Errore durante il salvataggio');
        actionLockRef.current = false;
        setIsSubmitting(false);
        return;
      }

      onSaved?.();
      startTransition(() => {
        router.refresh();
        onClose();
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Errore imprevisto durante il salvataggio');
      actionLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={() => {
          if (!isBusy) onClose();
        }}
      />

      <div className="relative z-10 w-full max-w-full sm:max-w-lg h-full bg-white dark:bg-slate-900 shadow-2xl flex flex-col justify-between border-l border-slate-200 dark:border-slate-800 overflow-x-hidden">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-3 shrink-0">
            <div className="flex justify-between items-center gap-3">
              <div className="min-w-0">
                <h2 className="font-bold text-slate-900 dark:text-white text-base tracking-tight flex items-center gap-2 truncate">
                  <Contact className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <span className="truncate">
                    {contatto
                      ? `${contatto.nome} ${contatto.cognome || ''}`.trim()
                      : 'Nuovo Contatto Rubrica'}
                  </span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  {contatto
                    ? 'Dettagli anagrafici e storico prenotazioni del cliente.'
                    : 'Inserisci i dati del cliente locale.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={isBusy}
                className="w-9 h-9 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center transition-all shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none"
                aria-label="Chiudi"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {contatto && (
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setActiveTab('dati')}
                  className={`flex-1 min-w-0 py-2 px-2 sm:px-3 rounded-lg text-[11px] sm:text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px] ${
                    activeTab === 'dati'
                      ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <User className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Dati Contatto</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('storico')}
                  className={`flex-1 min-w-0 py-2 px-2 sm:px-3 rounded-lg text-[11px] sm:text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px] ${
                    activeTab === 'storico'
                      ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <CalendarCheck className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Prenotazioni</span>
                </button>
              </div>
            )}
          </div>

          {/* Body */}
          {activeTab === 'storico' && contatto ? (
            <div className="p-4 sm:p-6 overflow-y-auto flex-1">
              <ClientBookingsHistory
                hubId={hubId}
                rubricaId={contatto.id}
                userId={contatto.id_user}
                variant="full"
                accentColor="indigo"
              />
            </div>
          ) : (
            <form
              id="rubrica-form"
              onSubmit={handleSubmit}
              className="p-4 sm:p-6 space-y-4 overflow-y-auto overflow-x-hidden flex-1 min-w-0"
            >
              {!isAdmin && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300">
                  <Lock className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>Modalità sola lettura: solo gli amministratori possono modificare i contatti.</span>
                </div>
              )}

              {errorMsg && (
                <div className="p-3.5 text-xs bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-400 rounded-2xl font-medium">
                  {errorMsg}
                </div>
              )}

              {contatto && (
                <button
                  type="button"
                  onClick={() => setActiveTab('storico')}
                  className="w-full p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-900/50 text-xs font-bold text-indigo-700 dark:text-indigo-300 flex items-center justify-between gap-2 hover:bg-indigo-100/70 dark:hover:bg-indigo-950/50 transition-colors cursor-pointer min-h-[44px]"
                >
                  <span className="flex items-center gap-2">
                    <CalendarCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <span>Vedi prenotazioni, comande e carrelli del cliente</span>
                  </span>
                  <span className="text-[11px] shrink-0">Apri →</span>
                </button>
              )}

              <fieldset disabled={!isAdmin} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Nome *
                    </label>
                    <input
                      type="text"
                      required
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      className="w-full border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-xs bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all min-h-[42px]"
                      placeholder="Nome"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Cognome
                    </label>
                    <input
                      type="text"
                      value={cognome}
                      onChange={(e) => setCognome(e.target.value)}
                      className="w-full border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-xs bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all min-h-[42px]"
                      placeholder="Cognome"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Telefono
                  </label>
                  <input
                    type="tel"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    placeholder="+39 333 1234567"
                    className="w-full border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-xs bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all min-h-[42px]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="cliente@email.it"
                    className="w-full border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-xs bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all min-h-[42px]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Indirizzo
                  </label>
                  <input
                    type="text"
                    value={indirizzo}
                    onChange={(e) => setIndirizzo(e.target.value)}
                    placeholder="Via Roma 12"
                    className="w-full border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-xs bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all min-h-[42px]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    ID Utente Collegato{' '}
                    <span className="text-slate-400 font-normal">(UUID Auth opzionale)</span>
                  </label>
                  <input
                    type="text"
                    value={idUser}
                    onChange={(e) => setIdUser(e.target.value)}
                    placeholder="Es. c0a80101-0000-0000-0000-000000000000"
                    className="w-full border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-xs font-mono bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all min-h-[42px]"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Se impostato, collega questo contatto rubrica all&apos;utente registrato e ne popolerà in automatico l&apos;ID nelle prenotazioni.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Note
                  </label>
                  <textarea
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Preferenze, allergie o indicazioni particolari..."
                    className="w-full border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-xs bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none transition-all"
                  />
                </div>

                {/* Toggle Flags */}
                <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-5">
                  <label className="flex justify-between items-center cursor-pointer select-none min-h-[36px]">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      Contatto Attivo
                    </span>
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 rounded-md border-slate-300 dark:border-slate-700 dark:bg-slate-900 focus:ring-indigo-500"
                    />
                  </label>
                </div>
              </fieldset>
            </form>
          )}

          {/* Footer */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={isBusy}
              className="flex-1 sm:flex-none px-4 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-white dark:hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none text-center min-h-[42px] cursor-pointer"
            >
              {activeTab === 'storico' || !isAdmin ? 'Chiudi' : 'Annulla'}
            </button>
            {activeTab === 'dati' && isAdmin && (
              <button
                type="submit"
                form="rubrica-form"
                disabled={isBusy}
                className="flex-1 sm:flex-none px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none text-center min-h-[42px] cursor-pointer"
              >
                {isBusy ? 'Salvataggio...' : 'Salva Contatto'}
              </button>
            )}
          </div>
      </div>
    </div>
  );
}