-- ==============================================================================
-- 04_CREATE_STORAGE_POLICIES.SQL: CONFIGURAZIONE BUCKET & POLICY 'hubs_media'
-- Database: Supabase Storage (Condiviso App Admin + App Clienti)
-- ==============================================================================

-- 1. Creazione/Aggiornamento bucket pubblico 'hubs_media' (max 10MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
    'hubs_media',
    'hubs_media',
    true,
    10485760,
    array['image/webp', 'image/png', 'image/jpeg', 'image/svg+xml', 'image/gif']
)
on conflict (id) do update set
    public = true,
    file_size_limit = 10485760,
    allowed_mime_types = array['image/webp', 'image/png', 'image/jpeg', 'image/svg+xml', 'image/gif'];

-- 2. RLS su storage.objects è già attivo di default su Supabase (non va eseguito ALTER TABLE)

-- 3. Ricreazione policy per il bucket 'hubs_media'
drop policy if exists "Lettura pubblica hubs_media" on storage.objects;
create policy "Lettura pubblica hubs_media"
on storage.objects for select
using (bucket_id = 'hubs_media');

drop policy if exists "Upload utenti autenticati hubs_media" on storage.objects;
create policy "Upload utenti autenticati hubs_media"
on storage.objects for insert
to authenticated
with check (bucket_id = 'hubs_media');

drop policy if exists "Aggiornamento utenti autenticati hubs_media" on storage.objects;
create policy "Aggiornamento utenti autenticati hubs_media"
on storage.objects for update
to authenticated
using (bucket_id = 'hubs_media');

drop policy if exists "Eliminazione utenti autenticati hubs_media" on storage.objects;
create policy "Eliminazione utenti autenticati hubs_media"
on storage.objects for delete
to authenticated
using (bucket_id = 'hubs_media');