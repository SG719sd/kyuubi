-- ==============================================================================
-- 05_ADD_CARRELLI_COMANDI_TABLES.SQL
-- Migrazione incrementale idempotente: aggiunge carrelli, carrelli_items,
-- comandi e comandi_items su un database Supabase già esistente.
-- ==============================================================================
-- NOTE:
-- - `prenotazioni` / `prenotazioni_items` restano dedicati agli appuntamenti (SOLO servizi).
-- - `carrelli` / `carrelli_items` e `comandi` / `comandi_items` accettano
--   tutti i tipi di articolo: 'servizio', 'prodotto', 'piatto'.
-- - Non viene applicato il vincolo excl_*_no_overlap su carrelli e comandi
--   per permettere più ritiri/comande nello stesso orario.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. TABELLA public.carrelli
-- ------------------------------------------------------------------------------
create table if not exists public.carrelli (
    id serial not null,
    id_hub uuid not null,
    id_user uuid null,
    id_rubrica integer null,
    id_professionista integer null,
    titolo text null,
    descrizione text null,
    stato text not null default 'pending'::text,
    agenda boolean not null default false,
    tempo_minuti integer not null default 0,
    prezzo numeric(10, 2) not null default 0.00,
    parziale numeric(10, 2) not null default 0.00,
    totale numeric(10, 2) not null default 0.00,
    tms_inizio timestamp with time zone null,
    tms_fine timestamp with time zone null,
    is_active boolean not null default true,
    ordini boolean not null default true,
    note text null,
    posizione text null,
    created_at timestamp with time zone not null default current_timestamp,
    updated_at timestamp with time zone not null default current_timestamp,
    deleted_at timestamp with time zone null,
    constraint carrelli_pkey primary key (id),
    constraint fk_carrelli_hub foreign key (id_hub) references public.hubs (id) on delete cascade,
    constraint fk_carrelli_user foreign key (id_user) references public.users (id) on delete set null,
    constraint fk_carrelli_rubrica foreign key (id_rubrica) references public.rubrica (id) on delete set null,
    constraint fk_carrelli_professionista foreign key (id_professionista) references public.professionisti (id) on delete set null,
    constraint chk_carrelli_titolo check (char_length(titolo) <= 150),
    constraint chk_carrelli_descrizione check (char_length(descrizione) <= 1000),
    constraint chk_carrelli_stato check (char_length(stato) <= 50),
    constraint chk_carrelli_note check (char_length(note) <= 500),
    constraint chk_carrelli_posizione check (length(posizione) <= 50)
);

-- Indici carrelli
create index if not exists idx_carrelli_hub on public.carrelli using btree (id_hub);
create index if not exists idx_carrelli_hub_window on public.carrelli (id_hub, tms_inizio desc) where deleted_at is null;
create index if not exists idx_carrelli_hub_stato on public.carrelli (id_hub, stato, tms_inizio desc) where deleted_at is null;
create index if not exists idx_carrelli_hub_rubrica on public.carrelli (id_hub, id_rubrica, tms_inizio desc) where deleted_at is null and id_rubrica is not null;
create index if not exists idx_carrelli_hub_user on public.carrelli (id_hub, id_user, tms_inizio desc) where deleted_at is null and id_user is not null;
create index if not exists idx_carrelli_hub_prof on public.carrelli (id_hub, id_professionista, tms_inizio desc) where deleted_at is null and id_professionista is not null;

-- ------------------------------------------------------------------------------
-- 2. TABELLA public.carrelli_items
-- ------------------------------------------------------------------------------
create table if not exists public.carrelli_items (
    id serial not null,
    id_hub uuid not null,
    id_carrello integer not null,
    id_item integer not null,
    tipo text not null,
    pagamento boolean not null default false,
    nuovo boolean not null default true,
    quantita integer not null default 1,
    prezzo numeric(10, 2) not null default 0.00,
    totale numeric(10, 2) not null default 0.00,
    stato text null,
    tempo_minuti integer not null default 0,
    is_active boolean not null default true,
    note text null,
    created_at timestamp with time zone not null default current_timestamp,
    updated_at timestamp with time zone not null default current_timestamp,
    deleted_at timestamp with time zone null,
    constraint carrelli_items_pkey primary key (id),
    constraint fk_carrelli_items_hub foreign key (id_hub) references public.hubs (id) on delete cascade,
    constraint fk_items_carrello foreign key (id_carrello) references public.carrelli (id) on delete cascade,
    constraint chk_carrelli_items_tipo check (tipo in ('servizio', 'prodotto', 'piatto')),
    constraint chk_carrelli_items_quantita check (quantita >= 1),
    constraint chk_carrelli_items_stato check (char_length(stato) <= 50),
    constraint chk_carrelli_items_note check (char_length(note) <= 500)
);

-- Indici carrelli_items
create index if not exists idx_carrelli_items_hub on public.carrelli_items using btree (id_hub);
create index if not exists idx_carrelli_items_carrello on public.carrelli_items (id_carrello);

-- ------------------------------------------------------------------------------
-- 3. TABELLA public.comandi
-- ------------------------------------------------------------------------------
create table if not exists public.comandi (
    id serial not null,
    id_hub uuid not null,
    id_user uuid null,
    id_rubrica integer null,
    id_professionista integer null,
    titolo text null,
    descrizione text null,
    stato text not null default 'pending'::text,
    agenda boolean not null default false,
    tempo_minuti integer not null default 0,
    prezzo numeric(10, 2) not null default 0.00,
    parziale numeric(10, 2) not null default 0.00,
    totale numeric(10, 2) not null default 0.00,
    tms_inizio timestamp with time zone null,
    tms_fine timestamp with time zone null,
    is_active boolean not null default true,
    ordini boolean not null default true,
    note text null,
    posizione text null,
    created_at timestamp with time zone not null default current_timestamp,
    updated_at timestamp with time zone not null default current_timestamp,
    deleted_at timestamp with time zone null,
    constraint comandi_pkey primary key (id),
    constraint fk_comandi_hub foreign key (id_hub) references public.hubs (id) on delete cascade,
    constraint fk_comandi_user foreign key (id_user) references public.users (id) on delete set null,
    constraint fk_comandi_rubrica foreign key (id_rubrica) references public.rubrica (id) on delete set null,
    constraint fk_comandi_professionista foreign key (id_professionista) references public.professionisti (id) on delete set null,
    constraint chk_comandi_titolo check (char_length(titolo) <= 150),
    constraint chk_comandi_descrizione check (char_length(descrizione) <= 1000),
    constraint chk_comandi_stato check (char_length(stato) <= 50),
    constraint chk_comandi_note check (char_length(note) <= 500),
    constraint chk_comandi_posizione check (length(posizione) <= 50)
);

-- Indici comandi
create index if not exists idx_comandi_hub on public.comandi using btree (id_hub);
create index if not exists idx_comandi_hub_window on public.comandi (id_hub, tms_inizio desc) where deleted_at is null;
create index if not exists idx_comandi_hub_stato on public.comandi (id_hub, stato, tms_inizio desc) where deleted_at is null;
create index if not exists idx_comandi_hub_rubrica on public.comandi (id_hub, id_rubrica, tms_inizio desc) where deleted_at is null and id_rubrica is not null;
create index if not exists idx_comandi_hub_user on public.comandi (id_hub, id_user, tms_inizio desc) where deleted_at is null and id_user is not null;
create index if not exists idx_comandi_hub_prof on public.comandi (id_hub, id_professionista, tms_inizio desc) where deleted_at is null and id_professionista is not null;

-- ------------------------------------------------------------------------------
-- 4. TABELLA public.comandi_items
-- ------------------------------------------------------------------------------
create table if not exists public.comandi_items (
    id serial not null,
    id_hub uuid not null,
    id_comando integer not null,
    id_item integer not null,
    tipo text not null,
    pagamento boolean not null default false,
    nuovo boolean not null default true,
    quantita integer not null default 1,
    prezzo numeric(10, 2) not null default 0.00,
    totale numeric(10, 2) not null default 0.00,
    stato text null,
    tempo_minuti integer not null default 0,
    is_active boolean not null default true,
    note text null,
    created_at timestamp with time zone not null default current_timestamp,
    updated_at timestamp with time zone not null default current_timestamp,
    deleted_at timestamp with time zone null,
    constraint comandi_items_pkey primary key (id),
    constraint fk_comandi_items_hub foreign key (id_hub) references public.hubs (id) on delete cascade,
    constraint fk_items_comando foreign key (id_comando) references public.comandi (id) on delete cascade,
    constraint chk_comandi_items_tipo check (tipo in ('servizio', 'prodotto', 'piatto')),
    constraint chk_comandi_items_quantita check (quantita >= 1),
    constraint chk_comandi_items_stato check (char_length(stato) <= 50),
    constraint chk_comandi_items_note check (char_length(note) <= 500)
);

-- Indici comandi_items
create index if not exists idx_comandi_items_hub on public.comandi_items using btree (id_hub);
create index if not exists idx_comandi_items_comando on public.comandi_items (id_comando);

-- ------------------------------------------------------------------------------
-- 5. TRIGGER updated_at
-- ------------------------------------------------------------------------------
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

-- ------------------------------------------------------------------------------
-- 6. ROW LEVEL SECURITY (RLS) E POLICY
-- ------------------------------------------------------------------------------
alter table public.carrelli enable row level security;
alter table public.carrelli_items enable row level security;
alter table public.comandi enable row level security;
alter table public.comandi_items enable row level security;

-- carrelli
drop policy if exists "Hub members can view carrelli" on public.carrelli;
create policy "Hub members can view carrelli" on public.carrelli
    for select using (public.is_hub_member(id_hub));

drop policy if exists "Users can view own carrelli" on public.carrelli;
create policy "Users can view own carrelli" on public.carrelli
    for select using (id_user = auth.uid());

drop policy if exists "Users can create own carrelli" on public.carrelli;
create policy "Users can create own carrelli" on public.carrelli
    for insert with check (id_user = auth.uid());

drop policy if exists "Users can update own carrelli" on public.carrelli;
create policy "Users can update own carrelli" on public.carrelli
    for update using (id_user = auth.uid()) with check (id_user = auth.uid());

drop policy if exists "Hub admins can manage all carrelli" on public.carrelli;
create policy "Hub admins can manage all carrelli" on public.carrelli
    for all using (public.is_hub_admin(id_hub))
    with check (public.is_hub_admin(id_hub));

-- carrelli_items
drop policy if exists "Users can view own carrelli items" on public.carrelli_items;
create policy "Users can view own carrelli items" on public.carrelli_items
    for select using (exists (select 1 from public.carrelli c where c.id = id_carrello and c.id_user = auth.uid()));

drop policy if exists "Users can insert own carrelli items" on public.carrelli_items;
create policy "Users can insert own carrelli items" on public.carrelli_items
    for insert with check (exists (select 1 from public.carrelli c where c.id = id_carrello and c.id_user = auth.uid()));

drop policy if exists "Hub members can view carrelli items" on public.carrelli_items;
create policy "Hub members can view carrelli items" on public.carrelli_items
    for select using (public.is_hub_member(id_hub));

drop policy if exists "Hub admins can manage carrelli items" on public.carrelli_items;
create policy "Hub admins can manage carrelli items" on public.carrelli_items
    for all using (public.is_hub_admin(id_hub))
    with check (public.is_hub_admin(id_hub));

-- comandi
drop policy if exists "Hub members can view comandi" on public.comandi;
create policy "Hub members can view comandi" on public.comandi
    for select using (public.is_hub_member(id_hub));

drop policy if exists "Users can view own comandi" on public.comandi;
create policy "Users can view own comandi" on public.comandi
    for select using (id_user = auth.uid());

drop policy if exists "Users can create own comandi" on public.comandi;
create policy "Users can create own comandi" on public.comandi
    for insert with check (id_user = auth.uid());

drop policy if exists "Users can update own comandi" on public.comandi;
create policy "Users can update own comandi" on public.comandi
    for update using (id_user = auth.uid()) with check (id_user = auth.uid());

drop policy if exists "Hub admins can manage all comandi" on public.comandi;
create policy "Hub admins can manage all comandi" on public.comandi
    for all using (public.is_hub_admin(id_hub))
    with check (public.is_hub_admin(id_hub));

-- comandi_items
drop policy if exists "Users can view own comandi items" on public.comandi_items;
create policy "Users can view own comandi items" on public.comandi_items
    for select using (exists (select 1 from public.comandi cmd where cmd.id = id_comando and cmd.id_user = auth.uid()));

drop policy if exists "Users can insert own comandi items" on public.comandi_items;
create policy "Users can insert own comandi items" on public.comandi_items
    for insert with check (exists (select 1 from public.comandi cmd where cmd.id = id_comando and cmd.id_user = auth.uid()));

drop policy if exists "Hub members can view comandi items" on public.comandi_items;
create policy "Hub members can view comandi items" on public.comandi_items
    for select using (public.is_hub_member(id_hub));

drop policy if exists "Hub admins can manage comandi items" on public.comandi_items;
create policy "Hub admins can manage comandi items" on public.comandi_items
    for all using (public.is_hub_admin(id_hub))
    with check (public.is_hub_admin(id_hub));

-- ==============================================================================
-- 7. (OPZIONALE) COPIA STORICO DA prenotazioni A carrelli / comandi
-- Decommentare SOLO se si desidera copiare i vecchi ordini già salvati.
-- Eseguire una volta sola in una transazione controllata.
-- ==============================================================================
/*
-- A. Copia testate e righe contenenti PRODOTTI -> public.carrelli
with src as (
    select distinct p.*
    from public.prenotazioni p
    join public.prenotazioni_items pi on pi.id_prenotazione = p.id
    where pi.tipo = 'prodotto'
      and p.deleted_at is null
      and pi.deleted_at is null
),
inserted as (
    insert into public.carrelli (
        id_hub, id_user, id_rubrica, id_professionista, titolo, descrizione,
        stato, agenda, tempo_minuti, prezzo, parziale, totale,
        tms_inizio, tms_fine, is_active, ordini, note, posizione, created_at, updated_at
    )
    select
        id_hub, id_user, id_rubrica, id_professionista, titolo, descrizione,
        stato, agenda, tempo_minuti, prezzo, parziale, totale,
        tms_inizio, tms_fine, is_active, true, note, posizione, created_at, updated_at
    from src
    returning id, id_hub, titolo, tms_inizio, created_at
)
insert into public.carrelli_items (
    id_hub, id_carrello, id_item, tipo, pagamento, nuovo, quantita,
    prezzo, totale, stato, tempo_minuti, is_active, note, created_at, updated_at
)
select
    pi.id_hub, ins.id, pi.id_item, pi.tipo, pi.pagamento, pi.nuovo, pi.quantita,
    pi.prezzo, pi.totale, pi.stato, pi.tempo_minuti, pi.is_active, pi.note, pi.created_at, pi.updated_at
from src s
join inserted ins
  on ins.id_hub = s.id_hub
 and ins.created_at = s.created_at
 and coalesce(ins.tms_inizio::text, '') = coalesce(s.tms_inizio::text, '')
 and coalesce(ins.titolo, '') = coalesce(s.titolo, '')
join public.prenotazioni_items pi
  on pi.id_prenotazione = s.id
 and pi.deleted_at is null;

-- B. Copia testate e righe contenenti PIATTI -> public.comandi
with src as (
    select distinct p.*
    from public.prenotazioni p
    join public.prenotazioni_items pi on pi.id_prenotazione = p.id
    where pi.tipo = 'piatto'
      and p.deleted_at is null
      and pi.deleted_at is null
),
inserted as (
    insert into public.comandi (
        id_hub, id_user, id_rubrica, id_professionista, titolo, descrizione,
        stato, agenda, tempo_minuti, prezzo, parziale, totale,
        tms_inizio, tms_fine, is_active, ordini, note, posizione, created_at, updated_at
    )
    select
        id_hub, id_user, id_rubrica, id_professionista, titolo, descrizione,
        stato, agenda, tempo_minuti, prezzo, parziale, totale,
        tms_inizio, tms_fine, is_active, true, note, posizione, created_at, updated_at
    from src
    returning id, id_hub, titolo, tms_inizio, created_at
)
insert into public.comandi_items (
    id_hub, id_comando, id_item, tipo, pagamento, nuovo, quantita,
    prezzo, totale, stato, tempo_minuti, is_active, note, created_at, updated_at
)
select
    pi.id_hub, ins.id, pi.id_item, pi.tipo, pi.pagamento, pi.nuovo, pi.quantita,
    pi.prezzo, pi.totale, pi.stato, pi.tempo_minuti, pi.is_active, pi.note, pi.created_at, pi.updated_at
from src s
join inserted ins
  on ins.id_hub = s.id_hub
 and ins.created_at = s.created_at
 and coalesce(ins.tms_inizio::text, '') = coalesce(s.tms_inizio::text, '')
 and coalesce(ins.titolo, '') = coalesce(s.titolo, '')
join public.prenotazioni_items pi
  on pi.id_prenotazione = s.id
 and pi.deleted_at is null;
*/
