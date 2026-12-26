# 11 — Menù & Lounge (Piatti)

**Percorso:** `/dashboard/hubs/i-tonsori/piatti`  
**Sezione su `i-tonsori`:** *Servizi e catalogo*

Gestisce il menù di piatti, drink o proposte lounge dell'Hub con prezzi, IVA, ingredienti, allergeni, opzioni dietetiche e disponibilità in tempo reale.

---

## 1. Azioni nella pagina principale

- **Ricerca**: cerca piatti per **titolo**, **categoria** o **ingredienti**.
- **Raggruppa**: attiva/disattiva il raggruppamento visivo per categoria (es. Antipasti, Primi, Cocktail).
- **Modalità di visualizzazione**: passa tra:
  - **Vista a Card**
  - **Vista a Lista Compatta**
  - **Vista Solo Testo (Densità Alta)**
- **Filtri**:
  - **Tutte le Categorie**
  - **Stato**: `Tutti`, `Solo Disponibili`, `Solo Esauriti`.
  - **Regime**: `Tutti`, `Vegetariano`, `Vegano`, `Gluten Free`.
  - **Reset Filtri**: azzera ricerca e filtri attivi.
- **Contatore**: mostra il **Totale** dei piatti filtrati.
- **Nuovo Piatto** *(solo Amministratore)*: apre il pannello laterale di creazione.
- **Badge / Flag su ogni voce**: indicano `Attivo / Disattivo`, `Pubblico / Privato`, **`Disponibile / Esaurito`** e `Prenotabile / Non prenot.`. Clicca un piatto *(solo Amministratore)* per modificarlo.

---

## 2. Azioni nel pannello laterale (Drawer) — Creazione / Modifica

1. **Immagine Piatto**: carica una foto (convertita automaticamente in WebP) o rimuovila dall'anteprima cliccando sull'icona cestino (**Rimuovi immagine**).
2. **Titolo Piatto** *(obbligatorio)*.
3. **Categoria** (es. `Antipasti, Primi...`) e **Ordine Visualizzazione**.
4. **Prezzo (€)** e **Aliquota IVA (%)** *(default 10%)*.
5. **Descrizione**, **Ingredienti**, **Allergeni** (es. `Glutine, Latticini...`) e **Note Interne**.
6. **Etichette dietetiche**: **Vegetariano**, **Vegano**, **Gluten Free**.
7. **Flag di stato**:
   - **Piatto Disponibile** *(disattiva quando temporaneamente esaurito)*
   - **Piatto Attivo**
   - **Piatto Pubblico**
   - **Prenotabile / Ordinabile in Prenotazioni**
   - **Contrassegna come Preferito**
8. Clicca **Salva Piatto** (oppure **Annulla**).

---

## 3. Permessi
- **Amministratore**: crea, modifica, carica/rimuove immagini, aggiorna disponibilità (`Disponibile / Esaurito`), allergeni e prezzi.
- **Collaboratore**: consulta e filtra il menù in sola lettura.
