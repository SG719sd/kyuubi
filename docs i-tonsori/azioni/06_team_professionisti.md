# 06 — Team & Professionisti

**Percorso:** `/dashboard/hubs/i-tonsori/professionisti`  
**Sezione su `i-tonsori`:** *Gestione e configurazione*

Gestisce tutte le persone che lavorano in bottega (barbieri, collaboratori, amministratori), i loro colori identificativi in Agenda, il ruolo e il collegamento opzionale a un account utente Kyuubi.

---

## 1. Azioni nella pagina principale

- **Ricerca**: cerca collaboratori per **nome** o **ruolo**.
- **Nuovo Professionista** *(solo Amministratore)*: apre il pannello laterale di creazione.
- **Schede collaboratori**: mostrano avatar, nome, ruolo, pallino del **colore identificativo** (usato nell'Agenda), badge/stati e pulsante di modifica *(solo Amministratore)*.

---

## 2. Azioni nel pannello laterale (Drawer) — Creazione / Modifica

1. **Avatar Professionista**: carica un'immagine (verrà convertita automaticamente in formato WebP).
2. **User UUID (Opzionale / Consigliato)**:
   - incolla l'UUID dell'account Kyuubi del collaboratore (reperibile dalla sua pagina `/dashboard/profilo`) se vuoi permettergli di accedere all'Hub `i-tonsori`.
   - se non lo inserisci, puoi comunque registrare il collaboratore e usarlo normalmente come colonna/operatore in Agenda.
3. **Nome e Cognome** *(obbligatorio)*.
4. **Ruolo**: seleziona tra `Collaboratore`, `Titolare` o `Admin`.
5. **Colore Identificativo**: scegli un colore con il selettore, scrivendo il codice esadecimale (es. `#3B82F6`) oppure cliccando uno dei colori preset.
6. **Note Interne**: annotazioni visibili solo allo staff.
7. **Flag di stato e permessi**:
   - **Ruolo Amministratore**: concede permessi completi di gestione su tutto l'Hub (`isAdmin = true`).
   - **Visibile nel profilo**: controlla la visibilità pubblica del collaboratore.
   - **Utente Attivo**: abilita o disabilita il collaboratore (se disattivo perde l'accesso all'Hub).
   - **Segna come Preferito**: evidenzia il collaboratore.
8. Clicca **Salva Modifiche** *(solo Amministratore)*.

---

## 3. Permessi
- **Amministratore**: crea, modifica, assegna UUID e ruolo amministratore, gestisce avatar e attivazione.
- **Collaboratore**: consulta l'elenco del team in sola lettura.
