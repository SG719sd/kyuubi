# Notifiche Push & Recap Email Admin — Guida Setup e Validazione

Dato che le **notifiche push in background** (giorno stesso) sono già attive e funzionanti su iOS e Android da schermata Home, qui trovi **solo i nuovi passaggi** per attivare:
1. **Push giorno prima (18:00)** + **giorno stesso (08:00)**
2. **Email recap mattina (08:00)** e **sera (21:00)** agli admin via **Brevo**
3. **Schedulazione automatica gratuita** con **Supabase `pg_cron`** (gestione automatica ora legale/solare).

---

## Passo 1 — Esegui la nuova migrazione SQL su Supabase

1. Apri **Supabase → SQL Editor → New query**.
2. Incolla ed esegui la parte 1 e 2 di:
   `supabase/migrations/20261226_reminders_and_admin_recap.sql`
   *(lascia commentata la parte 3 `pg_cron` finché non hai impostato le variabili su Vercel al Passo 2).*
3. Verifica in **Table Editor**:
   - In `prenotazioni` vedi le nuove colonne **`reminder_eve_sent_at`** e **`cancelled_at`**.
   - Vedi la nuova tabella **`admin_recap_logs`** con **RLS attiva**.

---

## Passo 2 — Aggiungi le 4 variabili Brevo su Vercel

Vai su **Vercel → Project Settings → Environment Variables** (spunta **Production** e **Preview**):

| Variabile | Valore | Note |
| --- | --- | --- |
| `BREVO_API_KEY` | Chiave API v3 di Brevo (*SMTP & API → API Keys*) | Solo server (`xkeysib-...`) |
| `BREVO_SENDER_EMAIL` | Email mittente già verificata su Brevo (es. `mail@eazyhubs.com`) | Solo server |
| `BREVO_SENDER_NAME` | `I Tonsori` | Opzionale (default `I Tonsori`) |
| `ADMIN_RECAP_EMAILS` | Email destinatari separate da virgola (es. `tuo@gmail.com,altro@dominio.it`) | Solo server |

Dopo aver salvato le variabili, esegui un **Redeploy** su Vercel.

---

## Passo 3 — Test manuale immediato (prima di attivare `pg_cron`)

Sostituisci `<TUO_DOMINIO>` (es. `i-tonsori.vercel.app`) e `<CRON_SECRET>` con i tuoi valori reali.

### A. Test email recap mattina
```bash
curl -i -X POST "https://<TUO_DOMINIO>/api/cron/admin-recap?type=morning&force=true" \
  -H "Authorization: Bearer <CRON_SECRET>"
```
Atteso: `HTTP 200` con `"sent": true` e ricezione della mail (se oggi non hai appuntamenti, deve arrivarti `"Nessun movimento oggi"`).

### B. Test email recap sera
```bash
curl -i -X POST "https://<TUO_DOMINIO>/api/cron/admin-recap?type=evening&force=true" \
  -H "Authorization: Bearer <CRON_SECRET>"
```
Atteso: `HTTP 200` con `"sent": true` e riepilogo di nuove prenotazioni, cancellazioni e anteprima di domani.

### C. Test push giorno prima
```bash
curl -i -X POST "https://<TUO_DOMINIO>/api/cron/booking-reminders?stage=day_before" \
  -H "Authorization: Bearer <CRON_SECRET>"
```
Atteso: `HTTP 200` con `"stage": "day_before"`. *(Nota: salta automaticamente le prenotazioni create da meno di 4 ore per evitare doppi avvisi.)*

### D. Test sicurezza
```bash
curl -i "https://<TUO_DOMINIO>/api/cron/admin-recap?type=morning"
```
Atteso: **`HTTP 401`**.

---

## Passo 4 — Attiva tutti e 4 i job automatici su Supabase `pg_cron`

1. Torna in **Supabase → SQL Editor → New query**.
2. Decommenta la **sezione 3** del file `supabase/migrations/20261226_reminders_and_admin_recap.sql`.
3. Sostituisci **in tutti e 4 i job**:
   - `<TUO_DOMINIO>` con il dominio reale (es. `i-tonsori.vercel.app`, senza `https://`).
   - `<CRON_SECRET>` con lo stesso valore impostato su Vercel.
4. Premi **Run**.
5. Controlla che i 4 job siano attivi:
   ```sql
   select jobid, jobname, schedule, active from cron.job order by jobname;
   ```
   Devi vedere:
   - `push-day-of-08` → ogni giorno alle **08:00** ora italiana
   - `admin-recap-morning-08` → ogni giorno alle **08:00** ora italiana
   - `push-day-before-18` → ogni giorno alle **18:00** ora italiana
   - `admin-recap-evening-21` → ogni giorno alle **21:00** ora italiana

> **Perché lo schedule ha due ore (es. `0 6,7 * * *`)?** Perché `pg_cron` ragiona in UTC e in Italia l'orario cambia tra ora solare (UTC+1) e ora legale (UTC+2). Il parametro `expectedLocalHour` fa eseguire l'invio solo nell'ora italiana corretta e ignora silenziosamente l'altra chiamata — così funziona tutto l'anno senza mai modificare i cron a marzo e ottobre.

> **Nota su `vercel.json`:** se attivi tutti e 4 i job su `pg_cron`, puoi lasciare `vercel.json` oppure togliere il blocco `crons` al prossimo commit: grazie al flag `reminder_sent_at`, in nessun caso partono push duplicate.

---

## Checklist finale

- [ ] Migrazione `20261226_reminders_and_admin_recap.sql` (parti 1–2) eseguita su Supabase
- [ ] Variabili `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME`, `ADMIN_RECAP_EMAILS` salvate su Vercel + Redeploy
- [ ] Test email mattina (`?type=morning&force=true`) ricevuto correttamente
- [ ] Test email sera (`?type=evening&force=true`) ricevuto correttamente
- [ ] Test push giorno prima (`?stage=day_before`) restituisce `200`
- [ ] Chiamata senza token restituisce `401`
- [ ] I 4 job `pg_cron` risultano `active = true` in `cron.job`

---

## Risoluzione problemi rapidi

| Sintomo | Causa probabile | Soluzione |
| --- | --- | --- |
| `503 Brevo non configurato` | `BREVO_API_KEY` o `BREVO_SENDER_EMAIL` mancanti | Aggiungile su Vercel e fai **Redeploy** |
| `502 Brevo ha risposto con HTTP 401` | API key Brevo errata o revocata | Controlla la chiave **v3** su Brevo (*SMTP & API → API Keys*) |
| `502 Brevo ha risposto con HTTP 400/403` | `BREVO_SENDER_EMAIL` non verificata su Brevo | Verifica l'indirizzo mittente nella sezione *Senders & Domains* di Brevo |
| Email non arriva o restituisce `skipped: "already_sent"` | Già inviata oggi per quella data/tipo | Usa `&force=true` solo per i test manuali |
| Cancellazioni mancanti nel recap serale | Cancellazione fatta prima di aggiungere `cancelled_at` | Da oggi in poi tutte le cancellazioni compilano `cancelled_at` automaticamente |
| Push giorno prima non parte su una prenotazione appena creata | Filtro anti-doppio-avviso (< 4 ore dalla creazione) | Comportamento voluto: si evita di avvisare due volte chi ha appena prenotato |
