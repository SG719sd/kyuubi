-- ==============================================================================
-- 02_DROP_FUNCTIONS_TRIGGERS.SQL: CANCELLAZIONE TOTALE FUNZIONI E TRIGGER
-- Database: PostgreSQL 15+ / Supabase (Condiviso App Admin + App Clienti)
-- ==============================================================================
-- Script idempotente: non fallisce anche se le tabelle sono già state rimosse.
-- ==============================================================================

-- 1. Rimozione trigger su auth.users
drop trigger if exists on_auth_user_created on auth.users;

-- 2. Rimozione trigger sulle tabelle public (solo se la tabella esiste)
do $$
declare
    r record;
begin
    for r in
        select * from (values
            ('public.users', 'trg_users_updated_at'),
            ('public.hubs', 'trg_hubs_updated_at'),
            ('public.hubs', 'on_hub_created_make_admin'),
            ('public.hub_billing_info', 'trg_hub_billing_info_updated_at'),
            ('public.professionisti', 'trg_professionisti_updated_at'),
            ('public.servizi', 'trg_servizi_updated_at'),
            ('public.prodotti', 'trg_prodotti_updated_at'),
            ('public.piatti', 'trg_piatti_updated_at'),
            ('public.rubrica', 'trg_rubrica_updated_at'),
            ('public.professionisti_servizi', 'trg_prof_servizi_updated_at'),
            ('public.orari_lavoro', 'trg_orari_lavoro_updated_at'),
            ('public.prenotazioni', 'trg_prenotazioni_updated_at'),
            ('public.prenotazioni_items', 'trg_prenotazioni_items_updated_at'),
            ('public.carrelli', 'trg_carrelli_updated_at'),
            ('public.carrelli_items', 'trg_carrelli_items_updated_at'),
            ('public.comandi', 'trg_comandi_updated_at'),
            ('public.comandi_items', 'trg_comandi_items_updated_at')
        ) as t(tbl, trg)
    loop
        if to_regclass(r.tbl) is not null then
            execute format('drop trigger if exists %I on %s;', r.trg, r.tbl);
        end if;
    end loop;
end $$;

-- 3. Rimozione funzioni (CASCADE rimuove eventuali policy/dipendenze collegate)
drop function if exists public.is_hub_member(uuid) cascade;
drop function if exists public.is_hub_admin(uuid) cascade;
drop function if exists public.handle_hub_owner_professionista() cascade;
drop function if exists public.handle_auth_user_created() cascade;
drop function if exists public.handle_updated_at() cascade;
