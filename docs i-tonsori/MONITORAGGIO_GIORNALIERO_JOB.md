# Monitoraggio Giornaliero — Push & Email Automatiche (I Tonsori)

Guida rapida per verificare in meno di 1 minuto che i **4 job automatici** (notifiche push in background ai clienti + email di recap agli admin) stiano funzionando ogni giorno correttamente.

| Job (`cron.job`) | Orario (Italia) | Cosa fa |
| --- | --- | --- |
| `push-day-of-08` | **08:00** | Push ai clienti con appuntamento **oggi** |
| `admin-recap-morning-08` | **08:00** | Email admin con l'agenda di **oggi** (o *"Nessun movimento"*) |
| `push-day-before-18` | **18:00** | Push ai clienti con appuntamento **domani** (prenotazioni create da almeno 4 ore) |
| `admin-recap-evening-21` | **21:00** | Email admin con nuove prenotazioni, cancellazioni e anteprima di **domani** |

---

## 1. Controllo in 10 secondi (senza aprire nulla)

Il termometro più immediato è la tua casella email (**`ADMIN_RECAP_EMAILS`**):
- Alle **08:00** deve arrivare l'email **Recap Mattina**.
- Alle **21:00** deve arrivare l'email **Recap Sera**.

Dato che anche i giorni vuoti mandano **"Nessun movimento"**, **se un giorno manca una delle due email, qualcosa si è fermato** e conviene passare subito al punto 2.

---

## 2. Controllo completo su Supabase (SQL Editor)

Apri **Supabase → SQL Editor → New query** e lancia le query che ti servono.

### A. I 4 job sono attivi e girano senza errori?
```sql
select
  j.jobname,
  j.schedule,
  j.active,
  d.status as last_status,
  d.start_time at time zone 'Europe/Rome' as last_run_italia,
  d.return_message
from cron.job j
left join lateral (
  select status, start_time, return_message
  from cron.job_run_details r
  where r.jobid = j.jobid
  order by r.start_time desc
  limit 1
) d on true
order by j.jobname;
```
**Cosa devi vedere:**
- `active` = **`true`** per tutti e 4 i job.
- `last_status` = **`succeeded`**.
- `last_run_italia` recente (nota: ogni job gira su 2 ore UTC consecutive per gestire automaticamente ora legale/solare; è normale vedere un'esecuzione alle `07:00` e una alle `08:00`, di cui solo quella delle `08:00` invia davvero).

### B. Che risposta HTTP ha dato Vercel (`200`, `401`, `502`, `503`)?
```sql
select
  id,
  status_code,
  created at time zone 'Europe/Rome' as inviata_italia,
  left(content::text, 300) as risposta
from net._http_response
order by created desc
limit 20;
```
**Cosa devi vedere:**
- `status_code` = **`200`** su tutte le righe.
- Nelle chiamate nell'ora "di riserva" (es. `07:00` / `09:00` per ora legale/solare) è normale vedere `"skipped":"outside_target_hour"`.
- Nelle chiamate nell'ora giusta (`08:00`, `18:00`, `21:00`) vedi `"sent": true` (email) oppure `"bookingsNotified": ...` (push).

### C. Storico email recap inviate (ultimi 7 giorni)
```sql
select
  recap_date,
  recap_type,
  recipients_count,
  sent_at at time zone 'Europe/Rome' as inviata_italia
from public.admin_recap_logs
where recap_date >= current_date - 7
order by recap_date desc, recap_type asc;
```
**Cosa devi vedere:** 2 righe al giorno (`morning` e `evening`) con `recipients_count >= 1`.

### D. Controllo push inviate per oggi e domani
```sql
select
  id,
  stato,
  tms_inizio at time zone 'Europe/Rome' as appuntamento_italia,
  created_at at time zone 'Europe/Rome' as creata_italia,
  reminder_eve_sent_at at time zone 'Europe/Rome' as push_giorno_prima,
  reminder_sent_at at time zone 'Europe/Rome' as push_giorno_stesso
from public.prenotazioni
where deleted_at is null
  and stato <> 'cancellata'
  and tms_inizio >= (current_date::timestamp at time zone 'Europe/Rome')
  and tms_inizio < ((current_date + 2)::timestamp at time zone 'Europe/Rome')
order by tms_inizio asc;
```
**Cosa devi vedere:**
- Per le prenotazioni di **oggi** (dopo le 08:00): `push_giorno_stesso` valorizzato (se il cliente ha attivato le notifiche dal profilo).
- Per le prenotazioni di **domani** (dopo le 18:00, create almeno 4 ore prima): `push_giorno_prima` valorizzato.

### E. Quanti dispositivi clienti hanno le notifiche push attive
```sql
select
  count(*) as dispositivi_attivi,
  count(distinct id_user) as clienti_iscritti
from public.push_subscriptions
where is_active = true;
```

---

## 3. Controlli rapidi su Vercel e Brevo (solo se qualcosa fallisce)

- **Vercel:** *Progetto → Logs* → filtra per **`/api/cron`** per vedere eventuali errori server (`500`/`502`/`503`).
- **Brevo:** *Transactional → Email → Logs* → verifica se le email risultano **Delivered**, **Soft bounce** o **Blocked** (utilissimo se non vedi la mail nella inbox o è finita in spam).

---

## 4. Cosa fare in caso di errore

| Sintomo / Codice | Causa più probabile | Soluzione |
| --- | --- | --- |
| `status_code = 401` | `CRON_SECRET` cambiato su Vercel ma non nei job `pg_cron` | Aggiorna il token nei 4 job `pg_cron` su Supabase |
| `status_code = 502` | Errore Brevo (es. IP bloccato riattivato, chiave scaduta/revocata dopo 90gg inattività, limite 300/giorno) | Controlla *Brevo → Security → Authorised IPs* e *API Keys* |
| `status_code = 503` | Variabile d'ambiente mancante su Vercel | Verifica `BREVO_*`, `VAPID_*`, `CRON_SECRET` e fai **Redeploy** |
| Nessuna riga nuova in `cron.job_run_details` | Job disattivato o progetto Supabase Free in pausa (dopo 7 giorni senza traffico) | Riattiva il progetto dalla dashboard Supabase e verifica `active = true` |
| `reminder_sent_at` resta `null` su una prenotazione | Il cliente non ha attivato le push su `/profile`, oppure la prenotazione non è collegata al suo account (`id_user`/`id_rubrica`) | Comportamento normale per clienti non iscritti alle notifiche |
| Email `evening` manca di una cancellazione | La riga è stata eliminata (`deleted_at` valorizzato) invece che messa in stato `cancellata` | Usa sempre lo stato `cancellata` per le disdette |

---

## 5. Comando di rilancio manuale (se un giorno salta un invio)

Dal Terminale del Mac o di VS Code:

```bash
DOMINIO="itonsori.vercel.app"
SECRET="IL_TUO_CRON_SECRET"

# Recap mattina
curl -i -X POST "https://$DOMINIO/api/cron/admin-recap?type=morning&force=true" -H "Authorization: Bearer $SECRET"

# Recap sera
curl -i -X POST "https://$DOMINIO/api/cron/admin-recap?type=evening&force=true" -H "Authorization: Bearer $SECRET"

# Push giorno stesso
curl -i -X POST "https://$DOMINIO/api/cron/booking-reminders?stage=day_of" -H "Authorization: Bearer $SECRET"

# Push giorno prima
curl -i -X POST "https://$DOMINIO/api/cron/booking-reminders?stage=day_before" -H "Authorization: Bearer $SECRET"
```

*(Non serve `&expectedLocalHour=...` nei rilanci manuali. Per le push non partono duplicati grazie ai flag `reminder_sent_at` e `reminder_eve_sent_at`.)*
