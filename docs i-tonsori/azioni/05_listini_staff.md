# 05 — Listini & Staff (Servizi Professionisti)

**Percorso:** `/dashboard/hubs/i-tonsori/gestione/servizi-professionisti`  
**Sezione su `i-tonsori`:** *Gestione e configurazione*

Consente di personalizzare per ciascun operatore rispetto al listino standard dell'Hub:
- se quell'operatore **eroga o meno** un determinato servizio
- un **prezzo personalizzato** (es. barbiere junior vs titolare)
- una **durata personalizzata** in minuti.

---

## 1. Come usare la pagina

1. Seleziona il **professionista** di cui vuoi personalizzare il listino.
2. Scorri l'elenco dei servizi base dell'Hub: accanto a ciascuno vedi se utilizza il valore standard dell'Hub oppure una personalizzazione attiva.
3. *(Solo Amministratore)* Clicca sul pulsante di modifica del servizio per aprire il pannello laterale (**Personalizza `<Nome Servizio>`**).

---

## 2. Azioni nel pannello laterale (Drawer)

1. **Servizio erogato da questo professionista**:
   - attiva/disattiva la spunta per abilitare o escludere quel servizio dalla disponibilità di quel collaboratore.
2. **Prezzo Personalizzato**:
   - attiva la spunta per inserire un importo specifico (€) diverso dal prezzo base Hub;
   - lasciala spenta per continuare a ereditare il prezzo standard dell'Hub.
3. **Durata Personalizzata**:
   - attiva la spunta per inserire una durata in minuti diversa da quella standard Hub;
   - lasciala spenta per ereditare la durata standard.
4. **Salva**: applica le personalizzazioni (usate subito anche nel calcolo slot e nei totali in Agenda).
5. **Ripristina Default**: visibile quando esiste una personalizzazione salvata; rimuove l'override e riporta il servizio ai valori standard dell'Hub.

---

## 3. Permessi
- **Amministratore**: attiva/disattiva servizi per staff, imposta prezzi/durate personalizzate e ripristina default.
- **Collaboratore**: consulta listini e personalizzazioni in sola lettura.
