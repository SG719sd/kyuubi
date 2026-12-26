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

create or replace trigger trg_carrelli_updated_at
    before update on public.carrelli
    for each row execute function public.handle_updated_at();

create or replace trigger trg_carrelli_items_updated_at
    before update on public.carrelli_items
    for each row execute function public.handle_updated_at();

create or replace trigger trg_comandi_updated_at
    before update on public.comandi
    for each row execute function public.handle_updated_at();

create or replace trigger trg_comandi_items_updated_at
    before update on public.comandi_items
    for each row execute function public.handle_updated_at();

-- 3. Sincronizzazione automatica tra auth.users e public.users + consensi iniziali
--    Supporta telefono opzionale alla registrazione (salva NULL se stringa vuota)
--    e salva TOS/MARKETING + IP in public.consensi_autorizzazioni in modo idempotente
create or replace function public.handle_auth_user_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
    v_tos boolean;
    v_marketing boolean;
    v_version text;
    v_ip text;
    v_created_at timestamp with time zone;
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

    v_tos := lower(coalesce(new.raw_user_meta_data->>'tos_accettato', 'false')) = 'true';
    v_marketing := lower(coalesce(new.raw_user_meta_data->>'marketing_accettato', 'false')) = 'true';
    v_version := left(coalesce(nullif(trim(new.raw_user_meta_data->>'tos_versione'), ''), 'v1.0'), 20);
    v_ip := left(coalesce(nullif(trim(new.raw_user_meta_data->>'consent_ip'), ''), 'unknown'), 45);
    v_created_at := coalesce(
        case
            when (new.raw_user_meta_data->>'consent_at') ~ '^\d{4}-\d{2}-\d{2}T'
                then (new.raw_user_meta_data->>'consent_at')::timestamptz
            else null
        end,
        current_timestamp
    );

    if v_tos and not exists (
        select 1
        from public.consensi_autorizzazioni c
        where c.id_user = new.id
          and c.id_hub is null
          and c.tipo_consenso = 'TOS'
    ) then
        insert into public.consensi_autorizzazioni (
            id_user,
            id_hub,
            tipo_consenso,
            versione_policy,
            stato,
            ip_address,
            created_at
        ) values (
            new.id,
            null,
            'TOS',
            v_version,
            'ACCETTATO',
            v_ip,
            v_created_at
        );
    end if;

    if v_marketing and not exists (
        select 1
        from public.consensi_autorizzazioni c
        where c.id_user = new.id
          and c.id_hub is null
          and c.tipo_consenso = 'MARKETING'
    ) then
        insert into public.consensi_autorizzazioni (
            id_user,
            id_hub,
            tipo_consenso,
            versione_policy,
            stato,
            ip_address,
            created_at
        ) values (
            new.id,
            null,
            'MARKETING',
            v_version,
            'ACCETTATO',
            v_ip,
            v_created_at
        );
    end if;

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
