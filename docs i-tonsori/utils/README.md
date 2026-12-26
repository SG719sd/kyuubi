# Script SQL Database — Cartella `utils/`

Questi script gestiscono il ciclo completo (cancellazione totale + ricreazione) del database **Supabase / PostgreSQL** condiviso tra **l'app Admin** e **l'app Clienti (I Tonsori)**.

Includono:
- Tutte le modifiche dell'app clienti (telefono opzionale in `public.users`, consenso GDPR per Hub su `consensi_autorizzazioni`, collegamento `rubrica` solo dopo prenotazione/consenso, vincolo atomico anti double-booking `excl_prenotazioni_no_overlap` con `btree_gist`, policy RLS client/admin).
- Tutti i **6 gruppi di indici** condivisi con l'app Admin (`idx_prenotazioni_hub_window`, `idx_prenotazioni_hub_ordini_stato`, `idx_prenotazioni_hub_rubrica`, `idx_prenotazioni_hub_user`, `idx_prenotazioni_items_prenotazione`, `idx_rubrica_hub_nome_id`, estensione `pg_trgm` + `idx_rubrica_search_trgm`, `idx_professionisti_hub_user_active`, `idx_servizi_hub_active`, `idx_piatti_hub_active`, `idx_prodotti_hub_active`).
- Nota importante: `idx_servizi_hub_active` è stato allineato alle colonne `(id_hub, titolo) WHERE deleted_at IS NULL`, mentre l'indice per il listino pubblico usa il nome distinto `idx_servizi_hub_pubblico_active` così non ci sono collisioni.

---

## Elenco Coppie di Script

| Sezione | Cancellazione Totale (DROP) | Creazione Completa (CREATE) |
|---|---|---|
| **1. Tabelle, Vincoli & Indici** | `01_drop_tables.sql` | `01_create_tables.sql` |
| **2. Funzioni & Trigger** | `02_drop_functions_triggers.sql` | `02_create_functions_triggers.sql` |
| **3. RLS & Policy Tabelle** | `03_drop_rls_policies.sql` | `03_create_rls_policies.sql` |
| **4. Storage Media (`hubs_media`)** | `04_drop_storage_policies.sql` | `04_create_storage_policies.sql` |

---

## Ordine di Esecuzione (SQL Editor Supabase)

### A. Reset Totale (Cancellazione)
Se vuoi ripulire tutto prima di ricreare da zero (tutti gli script `drop` sono idempotenti):
1. `04_drop_storage_policies.sql`
2. `03_drop_rls_policies.sql`
3. `02_drop_functions_triggers.sql`
4. `01_drop_tables.sql`

### B. Ricreazione Completa da Zero (Aggiunta)
Esegui rigorosamente in questo ordine:
1. `01_create_tables.sql`
2. `02_create_functions_triggers.sql`
3. `03_create_rls_policies.sql`
4. `04_create_storage_policies.sql`

### C. Verifica Record Hub Target (Opzionale post-ricreazione)
Dopo aver creato il primo utente Admin (via app Admin o Supabase Auth), assicurati che l'Hub di **I Tonsori** abbia l'ID atteso da questa app (`6a94c644-83a0-4c64-98e8-f0a248f70755` in `src/lib/constants/hub.ts`) oppure imposta `NEXT_PUBLIC_HUB_ID` nelle variabili d'ambiente con l'UUID generato per il nuovo Hub.

### D. Migrazione Incrementale su Database Esistente (Carrelli & Comandi)
Se il database è già attivo in produzione, **non** eseguire gli script `drop`. Lancia direttamente il file standalone **`05_add_carrelli_comandi_tables.sql`** nel SQL Editor di Supabase:
- Crea le tabelle `public.carrelli`, `public.carrelli_items`, `public.comandi`, `public.comandi_items` in modo idempotente (`IF NOT EXISTS`).
- Aggiunge indici operativi, trigger `updated_at` e tutte le policy RLS (membri Hub, utenti finali, admin Hub).
- Include in fondo (commentate) le query opzionali per copiare eventuali ordini storici da `prenotazioni` nelle nuove tabelle.

