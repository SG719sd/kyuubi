-- ==============================================================================
-- 03_DROP_RLS_POLICIES.SQL: CANCELLAZIONE TOTALE POLICY RLS & DISABILITAZIONE RLS
-- Database: PostgreSQL 15+ / Supabase (Condiviso App Admin + App Clienti)
-- ==============================================================================
-- Script idempotente: elimina dinamicamente tutte le policy presenti sulle 18
-- tabelle public.* dell'ecosistema e disabilita la Row Level Security.
-- ==============================================================================

do $$
declare
    v_table text;
    v_pol record;
    v_tables text[] := array[
        'users',
        'hubs',
        'hub_billing_info',
        'professionisti',
        'consensi_autorizzazioni',
        'servizi',
        'prodotti',
        'piatti',
        'rubrica',
        'professionisti_servizi',
        'orari_lavoro',
        'prenotazioni',
        'prenotazioni_items',
        'carrelli',
        'carrelli_items',
        'comandi',
        'comandi_items',
        'lookup_options'
    ];
begin
    foreach v_table in array v_tables loop
        if to_regclass(format('public.%I', v_table)) is not null then
            for v_pol in
                select policyname
                from pg_policies
                where schemaname = 'public'
                  and tablename = v_table
            loop
                execute format(
                    'drop policy if exists %I on public.%I;',
                    v_pol.policyname,
                    v_table
                );
            end loop;

            execute format(
                'alter table public.%I disable row level security;',
                v_table
            );
        end if;
    end loop;
end $$;
