# 08 — Catalogo Servizi

**Percorso:** `/dashboard/hubs/i-tonsori/servizi`  
**Sezione su `i-tonsori`:** *Servizi e catalogo*

Gestisce il listino principale dei servizi offerti dall'Hub (prezzi base, durata, IVA, immagine, visibilità e prenotabilità in agenda). I singoli operatori possono poi avere prezzi o durate personalizzati dalla pagina [05 — Listini Staff](./05_listini_staff.md).

---

## 1. Azioni nella pagina principale

- **Ricerca**: cerca servizi per **titolo**, **categoria** o **note**.
- **Raggruppa**: attiva/disattiva il raggruppamento visivo per categoria.
- **Modalità di visualizzazione**: passa tra:
  - **Vista a Card**
  - **Vista a Lista Compatta**
  - **Vista Solo Testo (Densità Alta)**
- **Filtri**:
  - **Tutte le Categorie** (scegli una categoria specifica).
  - **Operatore**: `Tutti`, `Operatore Richiesto`, `Operatore Opzionale`.
  - **Stato**: `Tutti`, `Solo Attivi`, `Solo Disattivati`.
  - **Reset Filtri**: azzera ricerca e filtri attivi.
- **Contatore**: mostra il **Totale** dei servizi filtrati.
- **Nuovo Servizio** *(solo Amministratore)*: apre il pannello laterale per creare un nuovo servizio.
- **Badge / Flag su ogni voce**: indicano lo stato (`Attivo / Disattivo`, `Pubblico / Privato`, `Prenotabile / Non prenot.`). Cliccando un servizio *(solo Amministratore)* si apre il pannello di modifica.

---

## 2. Azioni nel pannello laterale (Drawer) — Creazione / Modifica

1. **Immagine Servizio**: carica una foto (verrà convertita automaticamente in WebP) o rimuovila passando il cursore sull'anteprima e cliccando sull'icona cestino (**Rimuovi immagine**).
2. **Titolo Servizio** *(obbligatorio)*.
3. **Categoria** (es. `Consulenza...`) e **Codice a Barre** *(opzionale)*.
4. **Prezzi e fiscalità**:
   - **Prezzo di Vendita**
   - **Prezzo di Costo**
   - **Aliquota IVA (%)** *(default 22%)*
5. **Durata (Minuti)** *(default 30)* e **Ordine Visualizzazione**.
6. **Descrizione** e **Note Interne**.
7. **Flag di stato**:
   - **Richiede Operatore**
   - **Servizio Attivo**
   - **Servizio Pubblico**
   - **Prenotabile in Agenda**
   - **Contrassegna come Preferito**
8. Clicca **Salva Servizio** (oppure **Annulla** per chiudere senza salvare).

---

## 3. Permessi
- **Amministratore**: crea, modifica, carica/rimuove immagini e cambia prezzi, durate e flag dei servizi.
- **Collaboratore**: consulta e filtra il catalogo servizi in sola lettura.
