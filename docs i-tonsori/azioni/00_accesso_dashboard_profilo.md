# 00 — Accesso, Dashboard, Nuovo Hub, Profilo e Header

Questa guida copre le azioni che puoi fare prima di entrare nell'Hub **`i-tonsori`** e nella barra di navigazione globale sempre visibile in alto.

---

## 1. Pagina di Accesso — `/login`

### Passare tra le modalità
- **Accedi**: tab per entrare con email e password esistenti.
- **Registrati**: tab per creare un nuovo account.
- **Password dimenticata?**: link accanto al campo password (visibile nella tab *Accedi*) per aprire la modalità di recupero password.
- Link rapido in fondo alla card per tornare ad *Accedi* o passare a *Registrati*.

### Azioni in modalità **Accedi**
1. Inserisci **Email** e **Password**.
2. Clicca l'icona dell'occhio per mostrare o nascondere la password.
3. Clicca **ACCEDI AL PANNELLO**.
4. In caso di credenziali valide verrai reindirizzato automaticamente alla `/dashboard`.

### Azioni in modalità **Registrati**
1. Inserisci **Nome**, **Cognome**, **Telefono**, **Email** e **Password**.
2. Verifica i 4 requisiti mostrati nell'indicatore di forza password:
   - almeno 8 caratteri
   - una lettera maiuscola
   - un numero (`0-9`)
   - un carattere speciale (`!@#$%^&*`)
3. Accetta la spunta obbligatoria **Termini di Servizio (TOS) e Privacy Policy** (i link aprono le rispettive pagine informative).
4. Scegli se accettare la spunta opzionale **Marketing**.
5. Clicca **CREA IL TUO ACCOUNT**.
6. Se la conferma email è attiva su Supabase, riceverai un'email con link verso `/auth/callback?next=/dashboard`: cliccandolo verrai attivato e portato direttamente in `/dashboard`.

### Azioni in modalità **Recupera Password** (`/login?mode=forgot`)
1. Inserisci la tua **Email**.
2. Clicca **INVIA LINK DI RECUPERO**.
3. Apri il link ricevuto via email (controllando anche lo spam) preferibilmente dallo stesso browser.
4. Clicca **Torna alla schermata di accesso** per rientrare al login.

---

## 2. Reimpostazione Password — `/reset-password`

1. Arrivi qui cliccando il link ricevuto nell'email di recupero.
2. Inserisci la **Nuova Password** rispettando i 4 requisiti di sicurezza mostrati in tempo reale.
3. Ripeti la password nel campo **Conferma Password** (l'interfaccia avvisa subito se non coincidono).
4. Clicca **AGGIORNA PASSWORD**.
5. Al salvataggio verrai riportato a `/login` con conferma di successo e potrai accedere con la nuova password.
6. Se il link è scaduto o non valido, clicca **RICHIEDI UN NUOVO LINK** per tornare a `/login?mode=forgot`.

---

## 3. Dashboard Generale — `/dashboard`

### Azioni disponibili
- Consultare il riepilogo account: numero di Hub registrati, stato account e piano.
- Visualizzare la griglia **I tuoi Hubs Registrati** (logo, nome, slug pubblico `eazyhubs.com/<slug>`, descrizione e stato).
- Cliccare **GESTISCI** su una card (es. `i-tonsori`) per aprire la panoramica dell'Hub.
- Cliccare **CREA NUOVO HUB** (o **CREA IL TUO PRIMO HUB** se non ne hai ancora) per avviare il wizard di creazione.

---

## 4. Wizard Creazione Nuovo Hub — `/dashboard/hubs/nuovo`

Procedura guidata in 6 step:
1. **Generali**: Nome attività, slug URL, email e telefono.
2. **Branding**: caricamento logo, scelta **Categoria**, **Palette** e **Stile/Tipo**, attivazione dei moduli principali (Servizi, Prodotti, Piatti, Prenotazioni, Visibilità).
3. **Dettagli**: indirizzo, città, descrizione breve e sito web.
4. **Fatturazione**: ragione sociale, Partita IVA e dati fiscali opzionali.
5. **Privacy**: accettazione consensi/condizioni.
6. **Conferma**: riepilogo finale dei dati inseriti e creazione dell'Hub.

---

## 5. Profilo Personale — `/dashboard/profilo`

- **Copia UUID**: pulsante rapido per copiare il tuo UUID utente (utile, ad esempio, per collegare il tuo account come collaboratore in **Team & Professionisti** o a una scheda in **Rubrica Clienti**).
- **Modifica dati anagrafici**: aggiorna **Nome**, **Cognome** e **Telefono** e salva.

---

## 6. Barra di Navigazione Globale (Header)

Sempre presente in alto:
- **Logo KYUUBI**: torna a `/dashboard`.
- **Menu a tendina Hub** (desktop): mostra tutti i tuoi Hub e permette di passare rapidamente da un Hub all'altro o tornare alla *Panoramica Dashboard*.
- **Pulsante Home Hub**: visibile quando sei dentro una sottopagina di `i-tonsori`; riporta subito alla panoramica `/dashboard/hubs/i-tonsori`.
- **Link Dashboard / Profilo** (desktop) o **Menu mobile** (smartphone).
- **Installa App**: avvia l'installazione PWA sul dispositivo quando supportata dal browser.
- **Cambio Tema (Chiaro / Scuro)**: alterna tra tema chiaro e scuro.
- **Logout**: disconnette l'account e riporta a `/login`.
