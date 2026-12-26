# 03 — Rubrica Clienti

**Percorso:** `/dashboard/hubs/i-tonsori/rubrica`  
**Sezione su `i-tonsori`:** *A portata di mano*

Archivio centralizzato dei clienti dell'Hub: utile sia per salvare clienti presi al telefono/di persona sia per consultare lo storico completo di visite, comande e carrelli di ogni cliente.

---

## 1. Azioni nella pagina principale

- **Ricerca lato server**: barra di ricerca per **nome, cognome, telefono o email**.
- **Paginazione**: cambia pagina e numero di risultati per pagina (`12`, `24`, `48`).
- **Nuovo Contatto** *(solo Amministratore)*: apre il pannello laterale per aggiungere un cliente locale.
- **Visualizzazione scheda contatto**: ogni card mostra:
  - nome e cognome
  - telefono, email, indirizzo e note (se inseriti)
  - badge di collegamento quando il contatto ha un **account utente registrato** (`id_user`)
  - stato attivo/inattivo.
- **Azioni rapide sulla card**:
  - apri il contatto in modifica/dettagli (tab *Dati Contatto*)
  - apri direttamente lo storico visite (tab *Prenotazioni & Ordini*)
  - **Elimina** *(solo Amministratore)*: esegue una rimozione logica (soft delete) del contatto.

---

## 2. Pannello laterale (Drawer) — Tab "Dati Contatto"

1. Compila **Nome** *(obbligatorio)* e **Cognome**.
2. Inserisci **Telefono**, **Email** e **Indirizzo**.
3. Campo opzionale **ID Utente Collegato (UUID Auth)**:
   - Se valorizzato, collega la scheda rubrica a un utente registrato su Kyuubi.
   - Quando selezioni questo cliente nei drawer di **Prenotazioni**, **Comande** o **Carrelli**, l'ID utente viene popolato automaticamente così lo storico resta unificato.
   - *Nota:* al momento l'abbinamento non avviene in automatico alla registrazione: l'UUID va inserito manualmente (l'utente può copiarlo dalla propria pagina `/dashboard/profilo`).
4. Aggiungi **Note** (es. preferenze di taglio, allergie, indicazioni particolari).
5. Attiva o disattiva il flag **Contatto Attivo**.
6. Clicca **Salva Contatto** *(solo Amministratore)*.

> Dalla tab *Dati Contatto* trovi anche il pulsante rapido **"Vedi prenotazioni, comande e carrelli del cliente"** per passare subito allo storico.

---

## 3. Pannello laterale (Drawer) — Tab "Prenotazioni & Ordini"

Mostra lo storico unificato del cliente (cercando sia per `id_rubrica` sia per eventuale `id_user` collegato):
- **KPI riepilogativi**: numero totale di **Prenotazioni & Ordini** e **Totale Speso** (escluse quelle cancellate).
- **Filtri rapidi**:
  - `Tutte`
  - `Appuntamenti` (servizi)
  - `Comande & Carrelli` (piatti e prodotti)
- **Dettaglio di ogni voce**: titolo, data/ora, stato, professionista, importo finale (con eventuale prezzo di listino barrato se modificato a mano), elenco articoli/servizi e note.
- In caso di errore di rete puoi cliccare **Riprova**.

---

## 4. Permessi
- **Amministratore**: crea, modifica, collega `id_user` ed elimina contatti.
- **Collaboratore**: consulta, cerca, apre schede in sola lettura e vede lo storico prenotazioni/ordini.
