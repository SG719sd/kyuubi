# 02 — Agenda & Appuntamenti

**Percorso:** `/dashboard/hubs/i-tonsori/prenotazioni`  
**Sezione su `i-tonsori`:** *A portata di mano*

È la pagina principale per gestire appuntamenti, poltrone libere, turni degli operatori e storico rapido dei clienti.

---

## 1. Modalità di visualizzazione

In alto puoi alternare tre viste:
1. **Agenda** *(predefinita)*: griglia oraria `07:00 – 22:00` (slot da 30 minuti con linea tratteggiata a metà per i 15 minuti) suddivisa per operatore/giorno.
2. **Elenco**: lista compatta delle prenotazioni con azioni rapide di cambio stato.
3. **Timeline**: vista cronologica raggruppata per data.

---

## 2. Azioni nella vista **Agenda**

- **Navigazione date**: pulsanti **Precedente**, **Oggi** e **Successivo**.
- **Nuova prenotazione rapida** *(solo Amministratore)*: clicca direttamente su uno slot orario libero oppure usa il pulsante per creare un nuovo appuntamento precompilando data, ora e operatore.
- **Modifica / Dettagli**: clicca su un appuntamento esistente per aprire il pannello laterale (drawer).
- **Spostamento con Drag & Drop** *(solo Amministratore)*: trascina un appuntamento su un altro orario o su un altro professionista. Se la modifica sul server fallisce, l'appuntamento torna automaticamente alla posizione precedente.
- **Contatto rapido cliente**: icone per **Chiama** (`tel:`) e **WhatsApp** (invio promemoria) direttamente sulla card.
- **Indicatori visivi**:
  - pallino di stato (`pending`, `confermata`, `completata`, `cancellata`)
  - icona cliente registrato autonomamente vs inserito manualmente in rubrica dallo staff
  - icone se l'appuntamento contiene anche piatti o prodotti.

---

## 3. Filtri e ricerca nelle viste **Elenco** e **Timeline**

- **Barra di ricerca**: cerca per cliente, telefono o titolo appuntamento.
- **Filtro rapido data**: `Tutte le date`, `Oggi`, `Prossimi`, `Passati`.
  - Di default vengono caricati gli ultimi 30 giorni e i prossimi 90; passando a `Passati` l'app può caricare lo storico completo.
- **Filtro stato**: `tutti`, `In attesa` (`pending`), `Confermata`, `Completata`, `Cancellata`.
- **Filtro staff**: limita la vista a un singolo professionista.
- **Filtro tipologia**: filtra per tipo di registrazione.
- **Azioni rapide su ogni riga (vista Elenco)** *(solo Amministratore)*:
  - su `pending`: pulsante **Conferma prenotazione**
  - su `confermata`: pulsante **Segna come completata**
  - pulsante **Modifica** (o **Dettagli** in sola lettura per i collaboratori).

---

## 4. Pannello laterale (Drawer) — Creazione / Modifica Appuntamento

### Passo 1 — Cliente
- Cerca un cliente esistente nella **Rubrica Clienti** (se il contatto ha un `id_user` collegato, viene associato automaticamente alla prenotazione).
- Se rimuovi un cliente per errore, puoi cliccare **Ripristina `<nome>`**.
- Una volta scelto un cliente puoi:
  - **Chiamare** o scrivere su **WhatsApp** direttamente dal drawer
  - espandere la sezione **Storico Cliente** per vedere le sue visite precedenti (con totale speso e dettaglio servizi/ordini).

### Passo 2 — Stato, Operatore, Data e Slot liberi
- Scegli lo **Stato**: `In attesa` (`pending`), `Confermata`, `Completata`, `Cancellata`.
- Seleziona il **Professionista**, la **Data** e l'**Ora**.
- Clicca **Verifica Slot** per calcolare in tempo reale gli orari liberi in base a orari di lavoro dell'Hub/operatore, durata totale e appuntamenti già presenti.
- Clicca su uno slot proposto per impostare automaticamente l'orario.

### Passo 3 — Voci (Servizi / Prodotti / Piatti)
- Aggiungi uno o più servizi (con prezzo e durata personalizzati dell'operatore se configurati in *Listini & Staff*).
- Modifica quantità, rimuovi voci o aggiungi note specifiche per voce.
- Il sistema calcola **totale** e **durata complessiva** automaticamente; se applichi uno sconto/totale manuale, puoi ripristinare il calcolo automatico cliccando **Ripristina**.

### Passo 4 — Note, Salvataggio o Eliminazione
- Inserisci eventuali **Note** interne sull'appuntamento.
- Clicca per **Salvare** *(solo Amministratore)*.
- In modifica puoi eliminare la prenotazione *(solo Amministratore)*.

---

## 5. Permessi
- **Amministratore**: crea, modifica, sposta via drag & drop, cambia stato, elimina.
- **Collaboratore**: consulta l'agenda, filtra, cerca, apre i dettagli e usa i pulsanti chiama/WhatsApp.
