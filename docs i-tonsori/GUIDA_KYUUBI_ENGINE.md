# Kyuubi Engine — Guida Completa e Avvio Rapido

> **Cos'è Kyuubi Engine?**  
> **Kyuubi Engine** è il motore gestionale modulare e multi-tenant dietro la piattaforma **Kyuubi / EazyHubs**. Permette a ogni attività (saloni, barber shop, centri estetici, studi, bar, lounge, ristoranti, negozi) di gestire **uno o più Hub** da un'unica dashboard mobile-first, attivando solo i moduli che servono davvero: **Prenotazioni**, **Carrelli**, **Comande**, **Cataloghi**, **Team**, **Orari** e **Rubrica Clienti**.

---

## 1. Cosa fa Kyuubi Engine nel dettaglio

### 1.1 Modello Multi-Hub e Moduli Attivabili
Ogni utente può creare o partecipare a più sedi (**Hub**), ciascuna identificata da un proprio URL univoco (slug), logo, palette colori, dati fiscali e interruttori indipendenti per i moduli:

| Modulo | Cosa gestisce | Quando attivarlo |
| :--- | :--- | :--- |
| **Servizi & Listini** | Trattamenti, prestazioni, durata, prezzo, costo interno, IVA, operatore richiesto | Saloni, studi, centri estetici, consulenze |
| **Prodotti & Magazzino** | Giacenze (nuovo/usato), soglia di scorta minima (`alert`), SKU/barcode, posizione, prezzi multipli | Retail, rivendita prodotti in salone, magazzino |
| **Piatti & Menù Lounge** | Categorie gastronomiche, ingredienti, allergeni, badge dietetici (Vegetariano, Vegano, Senza Glutine), disponibilità giornaliera | Bar, lounge, caffetterie, ristoranti, asporto |
| **Prenotazioni & Agenda** | Appuntamenti collegati ai **servizi**, con orari, durata, staff e colori operatore | Qualsiasi attività su appuntamento |
| **Carrelli Prodotti** | Ordini di ritiro/vendita al banco (con prodotti, e all'occorrenza piatti o servizi) | Vendita articoli, pre-ordini e ritiro in negozio |
| **Comande Lounge** | Ordini di sala, tavolo o cucina/asporto (con piatti, e all'occorrenza prodotti o servizi) | Bar, cucina, lounge, ristorazione rapida |

---

### 1.2 I 3 Motori Operativi Separati (con interfaccia unificata)
Uno dei punti di forza di Kyuubi Engine è che **Prenotazioni**, **Carrelli** e **Comande** usano **tabelle dedicate separate** sul database (massima velocità e paginazione reale lato server anche con migliaia di record), ma offrono la **stessa esperienza moderna e veloce**:

| Modulo | Percorso | Articoli ammessi | Stati rapidi (flusso 1 tap) |
| :--- | :--- | :--- | :--- |
| **Prenotazioni** | `/dashboard/hubs/<slug>/prenotazioni` | Solo **Servizi** | `In attesa` → *Conferma* (`Confermata`) → *Completa* (`Completata`) |
| **Carrelli** | `/dashboard/hubs/<slug>/carrelli` | **Prodotti**, Piatti, Servizi | `In attesa` → *Allestisci* (`In allestimento`) → *Consegna* (`Ritirato / Pagato`) |
| **Comande** | `/dashboard/hubs/<slug>/comande` | **Piatti**, Prodotti, Servizi | `In attesa` → *In cucina* (`In preparazione`) → *Servita* (`Servita / Ritirata`) |

*Ogni record può anche essere portato allo stato `Cancellata` / `Annullato` / `Annullata` con conferma protetta.*

---

### 1.3 Cosa succede "sotto il cofano" (in parole semplici)
- **Separazione sicura dei ruoli (RBAC + RLS)**: i dati sono isolati Hub per Hub direttamente a livello di database PostgreSQL/Supabase. Un **Amministratore** può creare, modificare ed eliminare dati; un **Membro / Collaboratore** (`admin = false`) può consultare, filtrare e usare i contatti rapidi in sola lettura.
- **Architettura a livelli pulita**:
  1. **Interfaccia (UI)**: responsive, mobile-first, con notifiche automatiche (toast) che si chiudono da sole, finestre di conferma dedicate (mai popup invasivi del browser) e messaggi d'errore chiari in italiano.
  2. **Azioni Server**: validano ogni input, controllano i permessi sull'Hub e gestiscono i limiti di sicurezza.
  3. **Orchestratori**: coordinano operazioni multi-step (ad esempio la creazione dell'Hub insieme al titolare, ai dati di fatturazione e ai consensi GDPR, con **rollback automatico** se qualcosa va storto).
  4. **Servizi & Repository**: applicano regole di business e interrogano le tabelle dedicate in modo paginato.
- **Conformità GDPR e Audit Consensi**: durante la **registrazione** e la **creazione di un Hub**, Kyuubi Engine salva in `consensi_autorizzazioni` i consensi accettati (`Termini`, `Privacy`, ecc.), la versione della policy, la data/ora e l'**indirizzo IP** del client estratto dagli header di rete sicuri.
- **Ottimizzazione Immagini WebP (limite 2 MB)**: ogni logo, foto servizio, prodotto, piatto o membro dello staff viene ridimensionato e compresso automaticamente nel browser in formato **WebP**, abbattendo il peso dei file e garantendo che tutto resti **entro i 2 MB**.
- **Colori Staff e Orari Dinamici**:
  - Ogni professionista ha un proprio **colore** che lo rende riconoscibile a colpo d'occhio in calendario, nelle card e nella tabella compatta.
  - La griglia dell'Agenda legge automaticamente gli **orari di apertura** dell'Hub e mostra **1 ora prima e 1 ora dopo** per comodità; se un giorno risulta chiuso, mostra un avviso ma **consente comunque di prenotare**.
- **Header e navigazione intelligente**: su desktop mostra un percorso chiaro con miniatura del logo dell'Hub attivo, si chiude automaticamente quando cambi pagina o premi `Esc`, e integra il tema chiaro/scuro.

---

## 2. Guida Rapida: come usare l'app in 5 minuti

### Passo 1 — Accedi o registrati
1. Vai su `/login`: puoi accedere oppure passare alla scheda di **Registrazione**.
2. In fase di registrazione compila i dati anagrafici e accetta i consensi richiesti (il sistema traccia automaticamente consenso, data e IP).
3. Se dimentichi la password, usa `/reset-password`.

### Passo 2 — Crea il tuo primo Hub
1. Dalla Dashboard (`/dashboard`), clicca su **Nuovo Hub** (`/dashboard/hubs/nuovo`).
2. Segui la procedura guidata (Wizard):
   - **Identità**: nome (lo slug URL viene generato e ripulito automaticamente), email, telefono e **logo** (compresso automaticamente in WebP sotto i 2 MB).
   - **Moduli & Stile**: attiva solo ciò che usi (`Servizi`, `Prodotti`, `Piatti`, `Prenotazioni`, `Visibilità`) e scegli palette e stile.
   - **Posizione & Contatti**: indirizzo, città, descrizione, sito web (aggiunge `https://` automaticamente se mancante).
   - **Fatturazione (opzionale)**: ragione sociale, P.IVA, codice fiscale, SDI, PEC.
   - **Consensi**: accetta Termini e Privacy per attivare l'Hub.

### Passo 3 — Configurazione lampo (consigliata una sola volta)
Dalla **Panoramica Hub** (`/dashboard/hubs/<slug>`):
1. **Team & Professionisti** (`/professionisti`): aggiungi te stesso e i collaboratori, assegna ruolo e **colore agenda**.
2. **Catalogo Servizi** (`/servizi`), **Prodotti** (`/prodotti`) e/o **Menù Lounge** (`/piatti`): inserisci prezzi, durate, giacenze, allergeni e foto.
3. **Listini & Staff** (`/gestione/servizi-professionisti`): se un operatore ha un prezzo o una durata diversa dal listino base, personalizzali qui.
4. **Orari di Apertura** (`/gestione/orari`): imposta i giorni lavorativi e i turni (anche doppio turno mattina/pomeriggio) per Hub e staff.

---

## 3. Come fare le operazioni quotidiane (velocemente)

### A. Prenotare un servizio (`Prenotazioni`)
1. Apri **Prenotazioni** (`/dashboard/hubs/<slug>/prenotazioni`).
2. Clicca su **Nuova** (su smartphone trovi anche il pulsante floating **`+`** fisso in basso).
3. Seleziona data e ora (puoi cliccare anche direttamente su uno slot libero della griglia **Agenda**).
4. Scegli il **cliente** (dalla Rubrica o inserendo i dati al volo) e l'**operatore** (riconoscibile dal suo colore).
5. Aggiungi uno o più servizi con il nuovo **selettore catalogo** raggruppato per categoria: i titoli sono sempre leggibili per intero senza troncamenti e hai la ricerca immediata e i preferiti.
6. Salva: la prenotazione compare subito in **Agenda** e in **Elenco**.
7. Quando il cliente arriva o finisce, usa il pulsante rapido sulla riga/card per avanzare stato in **1 tap**: `Conferma` → `Completa`.

### B. Registrare un ordine prodotti (`Carrelli`)
1. Apri **Carrelli** (`/dashboard/hubs/<slug>/carrelli`).
2. Clicca su **Nuovo Ordine** (o **`+`** su mobile).
3. Scegli cliente, orario di ritiro e aggiungi **prodotti** (e, se serve, anche piatti o servizi).
4. Salva e gestisci la cassa con un solo tap: `In attesa` → **Allestisci** → **Consegna**.

### C. Aprire una comanda lounge / cucina (`Comande`)
1. Apri **Comande** (`/dashboard/hubs/<slug>/comande`).
2. Clicca su **Nuova Comanda** (o **`+`** su mobile).
3. Indica cliente o riferimento tavolo, orario e seleziona **piatti/bevande** (ed eventualmente prodotti o servizi).
4. Monitora preparazione e ritardi dalla lista e avanza stato in **1 tap**: `In attesa` → **In cucina** → **Servita**.

### D. Consultare clienti e storico (`Rubrica Clienti`)
1. Apri **Rubrica Clienti** (`/dashboard/hubs/<slug>/rubrica`).
2. Cerca per nome, telefono o email e usa i pulsanti rapidi (es. chiamata / WhatsApp).
3. Apri la scheda cliente per vedere lo **storico unificato** di **prenotazioni, carrelli e comande** collegati a quella persona.

### E. Aggiornare cataloghi, prezzi, orari e impostazioni
- **Catalogo Servizi / Prodotti / Piatti**: usa ricerca, filtri e paginazione per modificare prezzi, disponibilità, soglie scorta, allergeni e foto (compresse automaticamente in WebP ≤ 2 MB).
- **Info & Impostazioni Hub** (`/gestione/info`): cambia moduli attivi, visibilità vetrina, dati di contatto, stile e dati di fatturazione in qualsiasi momento.

---

## 4. Trucchi per lavorare al doppio della velocità

| Funzione rapida | Dove si trova | A cosa serve |
| :--- | :--- | :--- |
| **Switch `Agenda` / `Elenco`** | In alto nelle 3 agende | Passa dalla griglia oraria per operatore alla lista filtrabile |
| **Vista `Tabella` compatta** | Dentro `Elenco` (desktop) | Colonne allineate (*Ora · Cliente · Articoli · Operatore · Stato · Totale · Azioni*) per scansionare decine di ordini in un attimo |
| **Range date `Dal / Al` + Paginazione** | Barra filtri di `Elenco` e liste | Scarica dal server solo la finestra di date e la pagina che ti serve |
| **Filtri salvati nell'URL + `Copia link vista`** | Barra azioni in alto | Non perdi mai filtri o pagina quando torni indietro e puoi mandare ai colleghi il link già filtrato |
| **Pallino / conteggio carico** | Selettore giorni in calendario | Vedi subito quali giorni hanno prenotazioni o ordini pendenti |
| **Badge `In ritardo`** | Card, righe e agenda | Evidenzia in ambra/rosso le comande, i carrelli o gli appuntamenti ancora `In attesa` oltre l'orario previsto |
| **Pulsante `+` fisso in basso** | Vista mobile | Crea prenotazioni, carrelli o comande con il pollice mentre ti muovi |
| **Avanzamento stato 1 tap** | Card / righe in `Elenco` e drawer | Riduce errori e tempi durante il servizio o la cassa |
| **Colori operatore** | Calendario, card e tabella | Capisci in un istante a chi è assegnato ogni appuntamento |

---

## 5. Permessi in breve

| Ruolo | Cosa può fare |
| :--- | :--- |
| **Amministratore (`admin = true`)** | Accesso completo: crea/modifica/elimina prenotazioni, carrelli, comande, cataloghi, listini, staff, orari, logo e impostazioni Hub. |
| **Membro / Collaboratore (`admin = false`)** | Sola lettura operativa: consulta agenda, elenco, rubrica, cataloghi, orari e listini, usa filtri, ricerca e contatti rapidi. |

---

## 6. Mappa rapida delle guide dettagliate

Per istruzioni passo-passo su ogni singola schermata e sull'architettura tecnica:
- **Guida operativa pagina per pagina**: [`docs/azioni/README.md`](./azioni/README.md) (da `00_accesso_dashboard_profilo.md` a `12_comande_lounge.md`).
- **Documentazione funzionale completa**: [`docs/DOCUMENTAZIONE_FUNZIONALE.md`](./DOCUMENTAZIONE_FUNZIONALE.md).
- **Documentazione tecnica & database**: [`docs/DOCUMENTAZIONE_TECNICA.md`](./DOCUMENTAZIONE_TECNICA.md).
- **Script database & aggiornamenti SQL**: cartella [`docs/utils/`](./utils/).
