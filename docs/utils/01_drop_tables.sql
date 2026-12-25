-- ==============================================================================
-- 01_DROP_TABLES.SQL: CANCELLAZIONE TOTALE TABELLE, VINCOLI E INDICI
-- Database: PostgreSQL 15+ / Supabase (Condiviso App Admin + App Clienti)
-- ==============================================================================
-- ATTENZIONE: Questo script elimina definitivamente tutte le tabelle applicative
-- e tutti i dati in esse contenuti (tramite CASCADE).
-- Non elimina le tabelle di sistema Supabase (auth.*, storage.*).
-- ==============================================================================

-- 1. Rimozione preventiva dei vincoli di esclusione / indici personalizzati
alter table if exists public.prenotazioni
    drop constraint if exists excl_prenotazioni_no_overlap;

drop index if exists public.idx_prenotazioni_hub_window;
drop index if exists public.idx_prenotazioni_hub_ordini_stato;
drop index if exists public.idx_prenotazioni_hub_rubrica;
drop index if exists public.idx_prenotazioni_hub_user;
drop index if exists public.idx_prenotazioni_agenda_lookup;
drop index if exists public.idx_prenotazioni_items_prenotazione;
drop index if exists public.idx_carrelli_hub_window;
drop index if exists public.idx_carrelli_hub_stato;
drop index if exists public.idx_carrelli_hub_rubrica;
drop index if exists public.idx_carrelli_hub_user;
drop index if exists public.idx_carrelli_hub_prof;
drop index if exists public.idx_carrelli_items_carrello;
drop index if exists public.idx_comandi_hub_window;
drop index if exists public.idx_comandi_hub_stato;
drop index if exists public.idx_comandi_hub_rubrica;
drop index if exists public.idx_comandi_hub_user;
drop index if exists public.idx_comandi_hub_prof;
drop index if exists public.idx_comandi_items_comando;
drop index if exists public.idx_rubrica_hub_nome_id;
drop index if exists public.idx_rubrica_search_trgm;
drop index if exists public.idx_rubrica_hub_email;
drop index if exists public.idx_rubrica_hub_telefono;
drop index if exists public.idx_rubrica_hub_user_active;
drop index if exists public.idx_professionisti_hub_user_active;
drop index if exists public.idx_servizi_hub_active;
drop index if exists public.idx_servizi_hub_pubblico_active;
drop index if exists public.idx_piatti_hub_active;
drop index if exists public.idx_prodotti_hub_active;
drop index if exists public.idx_consensi_user_hub_tipo;

-- 2. Eliminazione tabelle in ordine inverso alle dipendenze (CASCADE per sicurezza)
drop table if exists public.lookup_options cascade;
drop table if exists public.comandi_items cascade;
drop table if exists public.comandi cascade;
drop table if exists public.carrelli_items cascade;
drop table if exists public.carrelli cascade;
drop table if exists public.prenotazioni_items cascade;
drop table if exists public.prenotazioni cascade;
drop table if exists public.orari_lavoro cascade;
drop table if exists public.professionisti_servizi cascade;
drop table if exists public.rubrica cascade;
drop table if exists public.piatti cascade;
drop table if exists public.prodotti cascade;
drop table if exists public.servizi cascade;
drop table if exists public.consensi_autorizzazioni cascade;
drop table if exists public.professionisti cascade;
drop table if exists public.hub_billing_info cascade;
drop table if exists public.hubs cascade;
drop table if exists public.users cascade;

-- Nota: non eseguiamo DROP EXTENSION su uuid-ossp / pgcrypto / btree_gist / pg_trgm
-- perché in Supabase sono spesso condivise dallo schema auth/extensions.
