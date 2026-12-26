-- ==============================================================================
-- 04_DROP_STORAGE_POLICIES.SQL: CANCELLAZIONE TOTALE POLICY STORAGE 'hubs_media'
-- Database: Supabase Storage (Condiviso App Admin + App Clienti)
-- ==============================================================================

drop policy if exists "Lettura pubblica hubs_media" on storage.objects;
drop policy if exists "Upload utenti autenticati hubs_media" on storage.objects;
drop policy if exists "Aggiornamento utenti autenticati hubs_media" on storage.objects;
drop policy if exists "Eliminazione utenti autenticati hubs_media" on storage.objects;

-- OPZIONALE: decommentare le 2 righe sotto SOLO se vuoi eliminare anche tutti i
-- file caricati e il bucket 'hubs_media' (su Supabase il bucket va prima svuotato):
-- delete from storage.objects where bucket_id = 'hubs_media';
-- delete from storage.buckets where id = 'hubs_media';
