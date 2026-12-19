# 04 — Orari di Apertura

**Percorso:** `/dashboard/hubs/i-tonsori/gestione/orari`  
**Sezione su `i-tonsori`:** *Gestione e configurazione*

Permette di definire giorni di apertura, chiusura e doppio turno sia a livello **generale di Hub** sia singolarmente per ciascun **membro dello staff**. Questi orari governano il calcolo degli slot liberi in Agenda.

---

## 1. Selettore contesto (in alto)

- **Orario Generale Hub**: mostra e modifica la settimana standard dell'attività.
- **Staff (`<Nome Cognome>`)**: clicca sul nome di un professionista per visualizzare e personalizzare la sua settimana lavorativa (turni, giorni di riposo, orari spezzati).

---

## 2. Griglia settimanale

Mostra tutti i 7 giorni della settimana (da **Lunedì** a **Domenica**). Ogni card indica:
- badge stato: **`Aperto`**, **`Chiuso`** oppure **`Non impostato`**
- **Turno 1** (es. `09:00 - 13:00`)
- **Turno 2** se configurato (es. `15:00 - 20:00`)
- pulsante **Configura** (se il giorno non è ancora impostato) o **Modifica** (se esiste già), visibili solo all'Amministratore.

---

## 3. Pannello laterale (Drawer) — Configura Orario

1. Controlla il giorno della settimana selezionato.
2. Imposta se il giorno è **Aperto** o **Chiuso**.
3. Se aperto:
   - inserisci **Ora inizio / Ora fine** per il **Turno 1**
   - opzionalmente inserisci **Ora inizio / Ora fine** per il **Turno 2** (per orario spezzato)
   - usa il pulsante di **reset del Turno 2** per tornare all'orario continuato.
4. Salva le modifiche.

---

## 4. Permessi
- **Amministratore**: crea e modifica gli orari dell'Hub e di tutti i membri dello staff.
- **Collaboratore**: visualizza orari generali e turni in sola lettura.
