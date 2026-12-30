-- 1. Aggiunta colonna piano su public.hubs (nessuna FK, nessun vincolo numerico)
-- Tutti gli hub già presenti nel database ricevono di default 'hub_plus'.
alter table public.hubs
  add column if not exists piano text not null default 'hub_plus';

-- 2. Tabella snapshot monitoring (solo uso owner da DB, NON collegata via FK né interrogata dall'app)
-- Serve a fotografare l'utilizzo reale di ogni Hub rispetto al piano scelto e gestire anomalie
-- o eccezioni manualmente (es. avvisare per upgrade oppure chiudere un occhio).
-- Le definizioni fisse dei piani (prezzi, limiti, colori) stanno in locale in /src/lib/plans.ts.
create table if not exists public.piani (
  id_hub uuid primary key,
  slug text not null,
  nome text not null,
  piano text not null,
  is_active boolean not null default true,
  has_booking boolean not null default false,
  has_services boolean not null default false,
  has_products boolean not null default false,
  has_dishes boolean not null default false,
  num_professionisti integer not null default 0,
  num_servizi integer not null default 0,
  num_prodotti integer not null default 0,
  num_piatti integer not null default 0,
  totale_voci_catalogo integer not null default 0,
  num_clienti_rubrica integer not null default 0,
  num_prenotazioni_mese integer not null default 0,
  num_carrelli_mese integer not null default 0,
  num_comandi_mese integer not null default 0,
  totale_agenda_mese integer not null default 0,
  stato_controllo text not null default 'ok', -- es: ok, avviso, soglia_superata, tollerato
  note_verifica text,
  ultimo_check_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- RLS attiva senza policy client: tabella accessibile solo da SQL Editor / service_role
alter table public.piani enable row level security;

-- 3. Popolamento / aggiornamento snapshot (rilanciabile quando vuoi aggiornare la fotografia).
-- Mantiene intatte le colonne manuali 'stato_controllo' e 'note_verifica'.
insert into public.piani (
  id_hub,
  slug,
  nome,
  piano,
  is_active,
  has_booking,
  has_services,
  has_products,
  has_dishes,
  num_professionisti,
  num_servizi,
  num_prodotti,
  num_piatti,
  totale_voci_catalogo,
  num_clienti_rubrica,
  num_prenotazioni_mese,
  num_carrelli_mese,
  num_comandi_mese,
  totale_agenda_mese,
  ultimo_check_at,
  updated_at
)
select
  h.id,
  h.slug,
  h.nome,
  h.piano,
  h.is_active,
  coalesce(h.has_booking, false),
  coalesce(h.has_services, false),
  coalesce(h.has_products, false),
  coalesce(h.has_dishes, false),
  coalesce(pr.cnt, 0),
  coalesce(sv.cnt, 0),
  coalesce(pd.cnt, 0),
  coalesce(pt.cnt, 0),
  coalesce(sv.cnt, 0) + coalesce(pd.cnt, 0) + coalesce(pt.cnt, 0),
  coalesce(rb.cnt, 0),
  coalesce(pn.cnt, 0),
  coalesce(cr.cnt, 0),
  coalesce(cm.cnt, 0),
  coalesce(pn.cnt, 0) + coalesce(cr.cnt, 0) + coalesce(cm.cnt, 0),
  now(),
  now()
from public.hubs h
left join (
  select id_hub, count(*)::int as cnt
  from public.professionisti
  where deleted_at is null and is_active = true
  group by id_hub
) pr on pr.id_hub = h.id
left join (
  select id_hub, count(*)::int as cnt
  from public.servizi
  where deleted_at is null and is_active = true
  group by id_hub
) sv on sv.id_hub = h.id
left join (
  select id_hub, count(*)::int as cnt
  from public.prodotti
  where deleted_at is null and is_active = true
  group by id_hub
) pd on pd.id_hub = h.id
left join (
  select id_hub, count(*)::int as cnt
  from public.piatti
  where deleted_at is null and is_active = true
  group by id_hub
) pt on pt.id_hub = h.id
left join (
  select id_hub, count(*)::int as cnt
  from public.rubrica
  where deleted_at is null and is_active = true
  group by id_hub
) rb on rb.id_hub = h.id
left join (
  select id_hub, count(*)::int as cnt
  from public.prenotazioni
  where deleted_at is null
    and is_active = true
    and coalesce(tms_inizio, created_at) >= date_trunc('month', now())
    and coalesce(tms_inizio, created_at) < date_trunc('month', now()) + interval '1 month'
  group by id_hub
) pn on pn.id_hub = h.id
left join (
  select id_hub, count(*)::int as cnt
  from public.carrelli
  where deleted_at is null
    and is_active = true
    and coalesce(tms_inizio, created_at) >= date_trunc('month', now())
    and coalesce(tms_inizio, created_at) < date_trunc('month', now()) + interval '1 month'
  group by id_hub
) cr on cr.id_hub = h.id
left join (
  select id_hub, count(*)::int as cnt
  from public.comandi
  where deleted_at is null
    and is_active = true
    and coalesce(tms_inizio, created_at) >= date_trunc('month', now())
    and coalesce(tms_inizio, created_at) < date_trunc('month', now()) + interval '1 month'
  group by id_hub
) cm on cm.id_hub = h.id
where h.deleted_at is null
on conflict (id_hub) do update set
  slug = excluded.slug,
  nome = excluded.nome,
  piano = excluded.piano,
  is_active = excluded.is_active,
  has_booking = excluded.has_booking,
  has_services = excluded.has_services,
  has_products = excluded.has_products,
  has_dishes = excluded.has_dishes,
  num_professionisti = excluded.num_professionisti,
  num_servizi = excluded.num_servizi,
  num_prodotti = excluded.num_prodotti,
  num_piatti = excluded.num_piatti,
  totale_voci_catalogo = excluded.totale_voci_catalogo,
  num_clienti_rubrica = excluded.num_clienti_rubrica,
  num_prenotazioni_mese = excluded.num_prenotazioni_mese,
  num_carrelli_mese = excluded.num_carrelli_mese,
  num_comandi_mese = excluded.num_comandi_mese,
  totale_agenda_mese = excluded.totale_agenda_mese,
  ultimo_check_at = now(),
  updated_at = now();

-- 4. Query rapida per individuare anomalie rispetto alle soglie fisse (da lanciare quando vuoi)
/*
select
  p.slug,
  p.nome,
  p.piano,
  p.stato_controllo,
  p.num_professionisti,
  p.totale_voci_catalogo,
  p.num_clienti_rubrica,
  p.totale_agenda_mese,
  case p.piano
    when 'card' then p.totale_voci_catalogo > 0
    when 'base' then p.totale_voci_catalogo > 25
    when 'plus' then p.totale_voci_catalogo > 60
    when 'ultra' then p.totale_voci_catalogo > 120
    when 'hub_plus' then p.totale_voci_catalogo > 150
    else false
  end as catalogo_oltre_soglia,
  case p.piano
    when 'card' then p.num_clienti_rubrica > 0
    when 'base' then p.num_clienti_rubrica > 100
    when 'plus' then p.num_clienti_rubrica > 300
    when 'ultra' then p.num_clienti_rubrica > 700
    when 'hub_plus' then p.num_clienti_rubrica > 1500
    else false
  end as rubrica_oltre_soglia,
  case p.piano
    when 'card' then p.totale_agenda_mese > 0
    when 'base' then p.totale_agenda_mese > 80
    when 'plus' then p.totale_agenda_mese > 200
    when 'ultra' then p.totale_agenda_mese > 450
    when 'hub_plus' then p.totale_agenda_mese > 1000
    else false
  end as agenda_oltre_soglia,
  case p.piano
    when 'hub_plus' then p.num_professionisti > 2
    else false
  end as postazioni_extra_hub_plus,
  p.note_verifica
from public.piani p
order by
  (p.piano = 'card' and (p.totale_voci_catalogo > 0 or p.num_clienti_rubrica > 0 or p.totale_agenda_mese > 0)) desc,
  p.totale_agenda_mese desc,
  p.totale_voci_catalogo desc;
*/
