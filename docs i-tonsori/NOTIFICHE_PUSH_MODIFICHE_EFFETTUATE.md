# Notifiche Push & Recap Email Admin — Riepilogo Modifiche

Questo documento raccoglie tutte le modifiche implementate per:
1. **Notifiche push in background** (Service Worker) ai clienti sia il **giorno prima (18:00)** sia il **giorno stesso (08:00)** dell'appuntamento.
2. **Due email di recap giornaliere via Brevo** agli admin: **mattina (08:00)** e **sera (21:00)**, con messaggio `"Nessun movimento"` nei giorni vuoti.

---

## 1. Fase 1 — Infrastruttura Web Push (già attiva e testata)

- Dipendenze `web-push` e `@types/web-push` in `package.json`.
- Migrazione `supabase/migrations/20261225_push_notifications.sql`: tabella `public.push_subscriptions` con RLS, colonna `reminder_sent_at` su `public.prenotazioni`.
- `public/sw.js`: listener `push` e `notificationclick` con validazione sicura del percorso interno.
- `src/lib/notifications/web-push.ts`: invio server-only via chiavi VAPID e pulizia endpoint scaduti (`404`/`410`).
- `src/server/actions/notifications.actions.ts`: azioni autenticate per attivare, disattivare e testare le push.
- `src/components/profile/PushNotificationsCard.tsx` montata in `src/app/(auth)/profile/page.tsx`.

---

## 2. Fase 2 — Push giorno prima + Email recap admin (Brevo)

### Database — Nuova migrazione: `supabase/migrations/20261226_reminders_and_admin_recap.sql`
- Nuove colonne su `public.prenotazioni`:
  - `reminder_eve_sent_at timestamptz` — flag idempotenza per il promemoria delle **18:00 del giorno prima**.
  - `cancelled_at timestamptz` — timestamp esatto della cancellazione per il conteggio preciso nel recap serale.
- Nuovi indici parziali: `idx_prenotazioni_pending_eve_reminder` e `idx_prenotazioni_cancelled_at`.
- Nuova tabella **`public.admin_recap_logs`** (`id`, `id_hub`, `recap_date`, `recap_type`, `recipients_count`, `sent_at`, `UNIQUE (id_hub, recap_date, recap_type)`) con **RLS attiva senza policy pubbliche** (accesso solo lato server con Service Role).
- Snippet **`pg_cron` + `pg_net`** pronto per tutti e 4 gli invii giornalieri con gestione automatica ora solare/legale (`?expectedLocalHour=...`).

### Tracciamento cancellazioni
- `src/server/repositories/prenotazione.repository.ts`: `updateStatus` valorizza `cancelled_at` quando `stato = 'cancellata'` e lo azzera se lo stato torna attivo.

### Estensione push giorno prima + fuso orario
- `src/lib/notifications/push-config.ts`:
  - Aggiunto tipo `BookingReminderStage = 'day_of' | 'day_before'`.
  - Aggiunti `getCurrentLocalHour`, `getDayOffsetUtcBounds` (offset `0` = oggi, `1` = domani, fuso `Europe/Rome`) e `formatDateItalian`.
  - `buildBookingReminderPayload` ora genera testi dedicati sia per oggi sia per domani (con `tag` separati).
- `src/server/repositories/push-subscription.repository.ts`:
  - `getBookingsNeedingReminderAdmin` e `markReminderSentAdmin` gestiscono entrambi gli stage (`reminder_sent_at` / `reminder_eve_sent_at`) e il filtro `createdBeforeIso` (anti-doppio-avviso).
- `src/app/api/cron/booking-reminders/route.ts`:
  - Accetta `?stage=day_of|day_before` (default `day_of`).
  - Per `day_before` salta automaticamente le prenotazioni create da meno di **4 ore**.
  - Accetta `?expectedLocalHour=0..23` per gestire automaticamente il cambio ora solare/legale da `pg_cron`.

### Email recap admin via Brevo (zero dipendenze extra)
- `src/lib/notifications/brevo.ts`: invio transazionale tramite `fetch` nativa su `https://api.brevo.com/v3/smtp/email` con validazione email e destinatari multipli da `ADMIN_RECAP_EMAILS` (con fallback a `hub.email`).
- `src/lib/notifications/admin-recap-templates.ts`: template HTML + testo semplice in stile ossidiana/oro con escape HTML su tutti i campi dinamici:
  - **Recap mattina:** agenda del giorno ordinata per orario, riepilogo appuntamenti/fascia/stimato, avviso prenotazioni `pending`, oppure **`"Nessun movimento oggi"`**.
  - **Recap sera:** nuove prenotazioni create oggi, cancellazioni effettuate oggi (con data breve + ora), anteprima di domani, oppure **`"Nessun movimento oggi"`**.
- `src/server/repositories/admin-recap.repository.ts`: query aggregate server-side (arricchite con cliente da `rubrica`, barbiere da `professionisti`, servizi da `prenotazioni_items` + `servizi`) e controllo idempotenza su `admin_recap_logs`.
- `src/app/api/cron/admin-recap/route.ts`: endpoint `GET`/`POST` protetto da `Authorization: Bearer <CRON_SECRET>` (`timingSafeEqual`), accetta `?type=morning|evening`, `?expectedLocalHour=...` e `?force=true` (solo per test manuali ripetuti).

### Variabili d'ambiente aggiornate (`.env.example`)
Aggiunti i placeholder vuoti:
- `BREVO_API_KEY=`
- `BREVO_SENDER_EMAIL=`
- `BREVO_SENDER_NAME=`
- `ADMIN_RECAP_EMAILS=`

---

## 3. Tutele verificate
- Tutte le chiavi (`BREVO_API_KEY`, `VAPID_PRIVATE_KEY`, `CRON_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`) restano esclusivamente lato server.
- Entrambi gli endpoint cron rifiutano richieste senza Bearer token valido (`401`) o con configurazione mancante (`503`).
- Tutti i dati dinamici nelle email HTML sono sottoposti a escape HTML per evitare injection nei client email.
- `admin_recap_logs` ha RLS attiva senza policy pubbliche, e i vincoli univoci impediscono doppi invii nello stesso giorno.
