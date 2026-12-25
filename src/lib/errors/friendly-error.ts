/**
 * Converte errori grezzi (Server Action, rete, Supabase, validazione)
 * in messaggi leggibili in italiano senza esporre dettagli interni.
 */
export function getFriendlyErrorMessage(
  err: unknown,
  fallback = 'Si è verificato un errore imprevisto. Riprova tra poco.'
): string {
  if (!err) return fallback;

  const raw =
    typeof err === 'string'
      ? err
      : err instanceof Error
      ? err.message
      : typeof (err as { error?: unknown }).error === 'string'
      ? String((err as { error: string }).error)
      : '';

  const text = raw.trim();
  if (!text) return fallback;

  const lower = text.toLowerCase();

  if (lower.includes('failed to fetch') || lower.includes('networkerror') || lower.includes('fetch failed')) {
    return 'Connessione assente o instabile. Controlla la rete e riprova.';
  }
  if (lower.includes('unauthorized') || lower.includes('not authenticated') || lower.includes('jwt expired')) {
    return 'Sessione scaduta. Effettua nuovamente l’accesso.';
  }
  if (lower.includes('forbidden') || lower.includes('row-level security') || lower.includes('permission denied')) {
    return 'Non hai i permessi necessari per eseguire questa operazione.';
  }
  if (lower.includes('42p01') || lower.includes('pgrst205') || lower.includes('schema cache')) {
    return 'Tabella del database non ancora disponibile. Esegui la migrazione SQL richiesta.';
  }
  if (lower.includes('duplicate key') || lower.includes('unique constraint') || lower.includes('23505')) {
    return 'Esiste già un elemento con questi stessi dati.';
  }
  if (lower.includes('foreign key') || lower.includes('23503')) {
    return 'Operazione non possibile perché esistono elementi collegati.';
  }
  if (lower.includes('exclusion constraint') || lower.includes('23p01')) {
    return 'Orario già occupato per questo operatore. Scegli un altro slot.';
  }
  if (lower.includes('timeout') || lower.includes('timed out')) {
    return 'Il server ha impiegato troppo tempo a rispondere. Riprova.';
  }

  // Rimuove eventuali prefissi tecnici tipo "FORBIDDEN: "
  const cleaned = text.replace(/^(FORBIDDEN|UNAUTHORIZED|VALIDATION_ERROR|ERROR):\s*/i, '').trim();
  return cleaned.length > 220 ? `${cleaned.slice(0, 217)}…` : cleaned;
}
