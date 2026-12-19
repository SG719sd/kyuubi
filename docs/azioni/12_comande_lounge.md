# 12 — Comande Lounge

**Percorso:** `/dashboard/hubs/i-tonsori/comande`  
**Sezione su `i-tonsori`:** *Servizi e catalogo*

Gestisce le comande di sala, lounge o asporto contenenti piatti del menù (con possibilità di includere anche bevande/prodotti e servizi). Di default mostra la finestra degli **ultimi 30 giorni e prossimi 90 giorni**.

---

## 1. Modalità di vista e barra superiore

- **Switch vista**:
  - **Elenco Comande** *(vista iniziale)*: schede ordinate con stato cucina, portate, tavolo/cliente, cameriere, orario e totale.
  - **Per Data**: raggruppa le comande per giornata.
  - **Agenda Oraria**: vista a griglia oraria per operatore/cameriere con *Precedente / Successivo*, inserimento rapido cliccando uno slot *(solo Amministratore)*, drag & drop *(solo Amministratore)* e pulsanti rapidi **Chiama / WhatsApp**.
- **Sincronizzazione**: mostra l'orario dell'ultimo aggiornamento con pulsante **Aggiorna ora**.
- **Nuova Comanda** *(solo Amministratore)*: apre il pannello laterale di creazione. Per i collaboratori non amministratori compare il badge **Sola Lettura**.

---

## 2. Filtri e azioni rapide (viste Elenco Comande e Per Data)

- **Ricerca**: cerca per tavolo, cliente, piatto o nota.
- **Filtri rapidi per data**: `Tutte le date`, `Oggi`, `Prossimi`, `Passati`. Selezionando **Passati** o cliccando **Carica storico completo**, viene caricato l'intero storico oltre la finestra iniziale.
- **Filtro Stato**: `Tutti gli stati`, `In attesa / Da preparare`, `In preparazione`, `Servita / Chiusa`, `Annullata`.
- **Filtro Staff**: `Tutti gli addetti / camerieri` oppure uno specifico collaboratore.
- **Azioni rapide su ogni scheda** *(solo Amministratore)*:
  - Da *In Attesa*: clicca **In Cucina** per avviare la preparazione (*In Preparazione*).
  - Da *In Preparazione*: clicca **Servita** per chiudere la comanda (*Servita / Chiusa*).
- **Modifica / Dettagli**: apre il pannello laterale della comanda.

---

## 3. Azioni nel pannello laterale (Drawer) — Nuova / Modifica Comanda

1. **Cliente / Contatto Sala o Asporto** *(opzionale)*:
   - cerca un cliente in rubrica o lascia vuoto per comande al tavolo/banco.
   - se non esiste, clicca **+ Nuovo in Rubrica** per crearlo e associarlo subito.
   - quando selezionato, puoi chiamarlo, contattarlo su **WhatsApp**, cliccare **Cambia** / rimuoverlo (con **Ripristina**) e vedere lo storico prenotazioni/ordini. Se il contatto ha un `id_user` collegato, viene propagato automaticamente.
2. **Tavolo / Riferimento Comanda** *(obbligatorio, es. `Tavolo 4`, `Terrazza`, `Asporto 13:00...`)* e **Cameriere / Addetto Sala**.
3. **Stato Avanzamento Cucina**:
   - *In attesa (Da prendere in carico)*
   - *In preparazione (In cucina)*
   - *Servita / Chiusa al tavolo*
   - *Annullata*
4. **Orario Comanda & Tempi Cucina**: imposta **Data Comanda** e **Ora Ordinazione**; il campo **Uscita Prevista** si aggiorna automaticamente in base ai minuti di preparazione delle portate.
5. **Portate Comanda**:
   - scegli il catalogo tra **Piatti**, **Bevande** (prodotti) e **Servizi**, cerca e clicca **`+`** per aggiungere.
   - per ogni portata puoi modificare la **quantità (`-` / `+`)**, il **tempo di preparazione stimato (min)**, aggiungere **Note cucina** (es. ben cotto, senza cipolla, intolleranze) o eliminare la riga.
6. **Prezzo Finale (€)**: mostra la somma delle portate e permette un'eventuale modifica manuale con pulsante **Ripristina** per tornare al calcolo automatico.
7. **Note Generali per la Cucina o lo Staff**.
8. **Salva / Aggiorna / Elimina**:
   - clicca **Salva Comanda** (o **Aggiorna Comanda**) *(solo Amministratore)*.
   - per eliminare una comanda esistente, clicca **Elimina Comanda** in basso a sinistra *(solo Amministratore)*.

---

## 4. Permessi
- **Amministratore**: crea, modifica, fa avanzare di stato (*In Cucina* / *Servita*), sposta in agenda, personalizza il totale ed elimina le comande.
- **Collaboratore**: consulta e filtra le comande in sola lettura.
