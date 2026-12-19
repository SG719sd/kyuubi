# 10 — Carrelli Prodotti

**Percorso:** `/dashboard/hubs/i-tonsori/carrelli`  
**Sezione su `i-tonsori`:** *Servizi e catalogo*

Gestisce gli ordini e i carrelli contenenti prodotti (e, se utile, anche piatti o servizi nello stesso ordine), sia al banco sia programmati per il ritiro o la spedizione. Di default carica la finestra degli **ultimi 30 giorni e prossimi 90 giorni**.

---

## 1. Modalità di vista e barra superiore

- **Switch vista**:
  - **Elenco Ordini** *(vista iniziale)*: schede ordinate con stato, articoli, cliente, data/ora, operatore e totale.
  - **Per Data**: raggruppa i carrelli giorno per giorno.
  - **Agenda Ritiri**: calendario orario per operatore con pulsanti *Precedente / Successivo*, aggiunta carrello cliccando uno slot *(solo Amministratore)*, spostamento tramite drag & drop *(solo Amministratore)* e contatti rapidi **Chiama / WhatsApp**.
- **Sincronizzazione**: mostra l'orario dell'ultimo aggiornamento con pulsante **Aggiorna ora**.
- **Nuovo Carrello** *(solo Amministratore)*: apre il pannello laterale di creazione. Per i non amministratori è visibile il badge **Sola Lettura**.

---

## 2. Filtri e azioni rapide (viste Elenco Ordini e Per Data)

- **Ricerca**: cerca per cliente, articolo, riferimento o note.
- **Filtri rapidi per data**: `Tutte le date`, `Oggi`, `Prossimi`, `Passati`. Passando su **Passati** o cliccando **Carica storico completo**, viene caricato l'intero storico oltre la finestra predefinita.
- **Filtro Stato**: `Tutti gli stati`, `In attesa / Da confermare`, `In allestimento`, `Consegnato / Ritirato`, `Annullato`.
- **Filtro Addetto**: `Tutti gli addetti cassa` oppure uno specifico collaboratore.
- **Azioni rapide su ogni scheda** *(solo Amministratore)*:
  - Da *In Attesa / Da Confermare*: clicca **Allestisci** per passare il carrello a *In Allestimento*.
  - Da *In Allestimento*: clicca **Consegna** per segnarlo come *Consegnato / Ritirato*.
- **Modifica / Dettagli**: apre il pannello laterale del carrello.

---

## 3. Azioni nel pannello laterale (Drawer) — Nuovo / Modifica Carrello

1. **Cliente / Destinatario Carrello**:
   - cerca un cliente in rubrica (nome, telefono o email) oppure lascia vuoto per una **vendita al banco**.
   - se il cliente non esiste, clicca **+ Nuovo in Rubrica** per crearlo rapidamente e collegarlo subito.
   - con un cliente selezionato puoi chiamarlo, scrivergli su **WhatsApp**, cliccare **Cambia** / rimuoverlo (con opzione **Ripristina**) e consultare lo storico dei suoi ordini/prenotazioni. Se il contatto ha già un account collegato (`id_user`), viene propagato automaticamente al carrello.
2. **Riferimento Carrello / Ritiro** *(obbligatorio, es. `Ritiro Banco`, `Ordine #104`, `Spedizione...`)* e **Addetto Magazzino / Cassa**.
3. **Stato Avanzamento Ordine / Carrello**:
   - *In allestimento (Da preparare)*
   - *Pronto per il ritiro / Spedizione*
   - *Consegnato / Ritirato con successo*
   - *Annullato*
4. **Orario Ritiro / Evasione Carrello**: imposta **Data Evasione** e **Ora Prevista**; il campo **Pronto Entro** viene calcolato automaticamente sommando i minuti di preparazione.
5. **Articoli nel Carrello**:
   - scegli il catalogo tra **Prodotti**, **Piatti** e **Servizi**, cerca e clicca **`+`** per aggiungere un articolo.
   - per ogni riga puoi regolare la **quantità (`-` / `+`)**, i **minuti di preparazione (`Prep`)**, inserire **Note articolo** (es. confezione regalo, colore, dettagli consegna) o rimuovere la riga con l'icona cestino.
6. **Prezzo Finale (€)**: mostra la somma automatica degli articoli ma consente una **modifica manuale** del totale; se personalizzato compare il pulsante **Ripristina** per tornare alla somma automatica.
7. **Note di Spedizione / Istruzioni al Banco**.
8. **Salva / Aggiorna / Elimina**:
   - clicca **Salva** (o **Aggiorna Carrello**) *(solo Amministratore)*.
   - per eliminare un carrello esistente, clicca l'icona cestino (**Elimina Carrello**) in basso a sinistra *(solo Amministratore)*.

---

## 4. Permessi
- **Amministratore**: crea, modifica, cambia stato rapidamente, sposta in agenda, personalizza il totale ed elimina i carrelli.
- **Collaboratore**: consulta e filtra carrelli e dettagli in sola lettura.
