# Guida Operativa Azioni Utente — Riferimento `i-tonsori`

Questa cartella raccoglie, **in ordine di pagina**, tutte le azioni disponibili per un utente all'interno di Kyuubi, usando l'Hub con slug **`i-tonsori`** (`/dashboard/hubs/i-tonsori`) come riferimento principale.

Ogni documento funziona sia come **elenco completo delle azioni** sia come **guida pratica passo-passo**.

> Cerchi prima una panoramica completa su **cosa fa Kyuubi Engine** e una **guida rapida** per iniziare subito? Leggi [`../GUIDA_KYUUBI_ENGINE.md`](../GUIDA_KYUUBI_ENGINE.md).

---

## Ordine delle pagine (allineato alla panoramica `i-tonsori`)

### Accesso e account
| Ordine | File | Pagina | Percorso |
| :--- | :--- | :--- | :--- |
| 00 | [00_accesso_dashboard_profilo.md](./00_accesso_dashboard_profilo.md) | Accesso, Dashboard, Nuovo Hub, Profilo e Header | `/login`, `/reset-password`, `/dashboard`, `/dashboard/hubs/nuovo`, `/dashboard/profilo` |
| 01 | [01_panoramica_hub.md](./01_panoramica_hub.md) | Panoramica Hub `i-tonsori` | `/dashboard/hubs/i-tonsori` |

### Sezione 1 — A portata di mano (uso quotidiano)
| Ordine | File | Pagina | Percorso |
| :--- | :--- | :--- | :--- |
| 02 | [02_agenda_prenotazioni.md](./02_agenda_prenotazioni.md) | Agenda & Appuntamenti | `/dashboard/hubs/i-tonsori/prenotazioni` |
| 03 | [03_rubrica_clienti.md](./03_rubrica_clienti.md) | Rubrica Clienti | `/dashboard/hubs/i-tonsori/rubrica` |

### Sezione 2 — Gestione e configurazione
| Ordine | File | Pagina | Percorso |
| :--- | :--- | :--- | :--- |
| 04 | [04_orari_apertura.md](./04_orari_apertura.md) | Orari di Apertura | `/dashboard/hubs/i-tonsori/gestione/orari` |
| 05 | [05_listini_staff.md](./05_listini_staff.md) | Listini & Staff (Servizi Professionisti) | `/dashboard/hubs/i-tonsori/gestione/servizi-professionisti` |
| 06 | [06_team_professionisti.md](./06_team_professionisti.md) | Team & Professionisti | `/dashboard/hubs/i-tonsori/professionisti` |
| 07 | [07_info_impostazioni.md](./07_info_impostazioni.md) | Info & Impostazioni Hub | `/dashboard/hubs/i-tonsori/gestione/info` |

### Sezione 3 — Cataloghi e ordini
| Ordine | File | Pagina | Percorso |
| :--- | :--- | :--- | :--- |
| 08 | [08_catalogo_servizi.md](./08_catalogo_servizi.md) | Catalogo Servizi | `/dashboard/hubs/i-tonsori/servizi` |
| 09 | [09_catalogo_prodotti.md](./09_catalogo_prodotti.md) | Catalogo Prodotti | `/dashboard/hubs/i-tonsori/prodotti` |
| 10 | [10_carrelli_prodotti.md](./10_carrelli_prodotti.md) | Carrelli Prodotti | `/dashboard/hubs/i-tonsori/carrelli` |
| 11 | [11_menu_lounge_piatti.md](./11_menu_lounge_piatti.md) | Menù & Lounge (Piatti) | `/dashboard/hubs/i-tonsori/piatti` |
| 12 | [12_comande_lounge.md](./12_comande_lounge.md) | Comande Lounge | `/dashboard/hubs/i-tonsori/comande` |

---

## Permessi: Amministratore vs Membro (Collaboratore)

Ogni pagina distingue tra chi ha il flag **`Ruolo Amministratore`** (`admin = true`) nell'Hub e chi è un semplice membro/collaboratore (`admin = false`):

- **Amministratore (`isAdmin = true`)**: accesso completo a creazione, modifica, cambio stato, drag & drop in agenda, caricamento/rimozione logo, modifica orari, listini, staff, info Hub, cataloghi e cancellazioni.
- **Membro / Collaboratore (`isAdmin = false`)**: accesso in **sola lettura** a agenda, rubrica, cataloghi, orari, listini e impostazioni (può consultare, cercare, filtrare, aprire i dettagli e usare i contatti rapidi come chiamata/WhatsApp).

---

## Ordine consigliato per la configurazione iniziale di un nuovo Hub

1. Compila **Info & Impostazioni** (`07`) e attiva i moduli che ti servono (`Servizi`, `Prodotti`, `Piatti`, `Prenotazioni`, `Visibilità vetrina`).
2. Carica il **Logo** dalla Panoramica Hub (`01`).
3. Inserisci i **Collaboratori** in Team & Professionisti (`06`) scegliendo nome, ruolo e colore agenda.
4. Crea il **Catalogo Servizi** (`08`) ed eventualmente **Prodotti** (`09`) e **Menù & Lounge** (`11`).
5. Personalizza prezzi/durate per singolo barbiere o operatore in **Listini & Staff** (`05`).
6. Configura gli **Orari di Apertura** dell'Hub e di ciascun membro dello staff (`04`).
7. Inizia a lavorare tutti i giorni da **Agenda & Appuntamenti** (`02`) e **Rubrica Clienti** (`03`).
