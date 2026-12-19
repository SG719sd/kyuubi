# 09 — Catalogo Prodotti

**Percorso:** `/dashboard/hubs/i-tonsori/prodotti`  
**Sezione su `i-tonsori`:** *Servizi e catalogo*

Gestisce il catalogo dei prodotti fisici e del magazzino dell'Hub: codici SKU/barcode, brand, prezzi, giacenze nuovo/usato, soglia di alert scorte e posizione a scaffale.

---

## 1. Azioni nella pagina principale

- **Ricerca**: cerca prodotti per **titolo**, **SKU**, **brand**, **barcode** o **categoria**.
- **Raggruppamento**: scegli tra `No Raggruppamento`, `Raggruppa: Categoria` o `Raggruppa: Brand`.
- **Modalità di visualizzazione**: passa tra:
  - **Vista a Card**
  - **Vista a Lista Compatta**
  - **Vista Solo Testo (Densità Alta)**
- **Filtri**:
  - **Tutte le Categorie**
  - **Tutti i Brand**
  - **Scorte**: `Tutte`, `In Scorta Normale` (`Q.tà Nuovo > Alert Scorta`), `Sotto Scorta (Low Stock)` (`Q.tà Nuovo <= Alert Scorta`).
  - **Stato**: `Tutti`, `Solo Attivi`, `Solo Disattivati`.
  - **Reset Filtri**: azzera ricerca e filtri attivi.
- **Contatore**: mostra il **Totale** dei prodotti filtrati.
- **Nuovo Prodotto** *(solo Amministratore)*: apre il pannello laterale di creazione.
- **Badge / Flag su ogni voce**: mostrano stato (`Attivo / Disattivo`, `Pubblico / Privato`, `Prenotabile / Non prenot.`). Clicca un prodotto *(solo Amministratore)* per modificarlo.

---

## 2. Azioni nel pannello laterale (Drawer) — Creazione / Modifica

1. **Immagine Prodotto**: carica un'immagine (convertita automaticamente in WebP) o rimuovila dall'anteprima tramite l'icona cestino (**Rimuovi immagine**).
2. **Titolo Prodotto** *(obbligatorio)*.
3. **SKU** (es. `SKU-001`) e **Codice a Barre** (`EAN/Barcode`).
4. **Brand**, **Categoria** e **Azienda Prod.**
5. **Prezzi**:
   - **Prezzo Nuovo (€)**
   - **Prezzo Usato (€)**
   - **Fornitore (€)**
   - **Listino (€)**
6. **Magazzino e scorte**:
   - **Q.tà Nuovo**
   - **Q.tà Usato**
   - **Alert Scorta** *(default 10)*: soglia sotto la quale il prodotto risulta *Sotto Scorta*.
7. **Posizione Magazzino** (es. `Scaffale A3...`) e **Aliquota IVA (%)** *(default 22%)*.
8. **Descrizione** e **Note Interne**.
9. **Flag di stato**:
   - **Prodotto Attivo**
   - **Prodotto Pubblico**
   - **Prenotabile in Agenda / Ordini**
   - **Contrassegna come Preferito**
10. Clicca **Salva Prodotto** (oppure **Annulla**).

---

## 3. Permessi
- **Amministratore**: crea, modifica, carica/rimuove immagini, aggiorna prezzi, scorte e flag dei prodotti.
- **Collaboratore**: consulta, filtra e controlla le giacenze in sola lettura.
