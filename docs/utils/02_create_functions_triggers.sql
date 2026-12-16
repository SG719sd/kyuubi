-- ==============================================================================
-- 02_CREATE_FUNCTIONS_TRIGGERS.SQL: CREAZIONE FUNZIONI STORED E TRIGGER
-- Database: PostgreSQL 15+ / Supabase (Condiviso App Admin + App Clienti)
-- ==============================================================================

-- 1. Funzione generica per auto-aggiornamento timestamp updated_at
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
    new.updated_at = current_timestamp;
    return new;
end;
$$;

-- 2. Trigger updated_at su tutte le tabelle con campo updated_at
create or replace trigger trg_users_updated_at
    before update on public.users
    for each row execute function public.handle_updated_at();

create or replace trigger trg_hubs_updated_at
    before update on public.hubs
    for each row execute function public.handle_updated_at();

create or replace trigger trg_hub_billing_info_updated_at
    before update on public.hub_billing_info
    for each row execute function public.handle_updated_at();

create or replace trigger trg_professionisti_updated_at
    before update on public.professionisti
    for each row execute function public.handle_updated_at();

create or replace trigger trg_servizi_updated_at
    before update on public.servizi
    for each row execute function public.handle_updated_at();

create or replace trigger trg_prodotti_updated_at
    before update on public.prodotti
    for each row execute function public.handle_updated_at();

create or replace trigger trg_piatti_updated_at
    before update on public.piatti
    for each row execute function public.handle_updated_at();

create or replace trigger trg_rubrica_updated_at
    before update on public.rubrica
    for each row execute function public.handle_updated_at();

create or replace trigger trg_prof_servizi_updated_at
    before update on public.professionisti_servizi
    for each row execute function public.handle_updated_at();

create or replace trigger trg_orari_lavoro_updated_at
    before update on public.orari_lavoro
    for each row execute function public.handle_updated_at();

create or replace trigger trg_prenotazioni_updated_at
    before update on public.prenotazioni
    for each row execute function public.handle_updated_at();

create or replace trigger trg_prenotazioni_items_updated_at
    before update on public.prenotazioni_items
    for each row execute function public.handle_updated_at();

-- 3. Sincronizzazione automatica tra auth.users e public.users
--    Supporta telefono opzionale alla registrazione (salva NULL se stringa vuota)
create or replace function public.handle_auth_user_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    insert into public.users (id, email, nome, cognome, telefono)
    values (
        new.id,
        new.email,
        coalesce(nullif(trim(new.raw_user_meta_data->>'nome'), ''), split_part(new.email, '@', 1)),
        coalesce(new.raw_user_meta_data->>'cognome', ''),
        nullif(trim(new.raw_user_meta_data->>'telefono'), '')
    )
    on conflict (id) do update
    set
        email = excluded.email,
        nome = case when public.users.nome is null or public.users.nome = '' then excluded.nome else public.users.nome end,
        cognome = case when public.users.cognome is null or public.users.cognome = '' then excluded.cognome else public.users.cognome end,
        telefono = coalesce(excluded.telefono, public.users.telefono);
    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_auth_user_created();

-- 4. Assegnazione automatica del creatore dell'Hub come Professionista Admin (lato App Admin)
create or replace function public.handle_hub_owner_professionista()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
    v_user_nome text;
    v_user_cognome text;
begin
    select nome, cognome into v_user_nome, v_user_cognome
    from public.users
    where id = new.id_user;

    insert into public.professionisti (
        id_hub,
        id_user,
        nome,
        ruolo,
        admin,
        is_active,
        colore
    ) values (
        new.id,
        new.id_user,
        coalesce(nullif(trim(concat_ws(' ', v_user_nome, v_user_cognome)), ''), 'Amministratore Hub'),
        'Titolare / Amministratore',
        true,
        true,
        '#10b981'
    )
    on conflict (id_user, id_hub) do update
    set admin = true, is_active = true;

    return new;
end;
$$;

drop trigger if exists on_hub_created_make_admin on public.hubs;
create trigger on_hub_created_make_admin
    after insert on public.hubs
    for each row execute function public.handle_hub_owner_professionista();

-- 5. Helper RLS: Verifica se l'utente autenticato è Amministratore dell'Hub
create or replace function public.is_hub_admin(p_hub_id uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
begin
    if auth.uid() is null then
        return false;
    end if;

    return exists (
        select 1
        from public.professionisti p
        where p.id_hub = p_hub_id
          and p.id_user = auth.uid()
          and p.admin = true
          and p.is_active = true
          and p.deleted_at is null
    ) or exists (
        select 1
        from public.hubs h
        where h.id = p_hub_id
          and h.id_user = auth.uid()
          and h.deleted_at is null
    );
end;
$$;

-- 6. Helper RLS: Verifica se l'utente autenticato è Membro attivo dell'Hub (Staff/Admin)
create or replace function public.is_hub_member(p_hub_id uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
begin
    if auth.uid() is null then
        return false;
    end if;

    return exists (
        select 1
        from public.professionisti p
        where p.id_hub = p_hub_id
          and p.id_user = auth.uid()
          and p.is_active = true
          and p.deleted_at is null
    ) or exists (
        select 1
        from public.hubs h
        where h.id = p_hub_id
          and h.id_user = auth.uid()
          and h.deleted_at is null
    );
end;
$$;
