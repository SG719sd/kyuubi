'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { compressAndConvertToWebP } from '@/lib/image-optimizer';
import { getHubStoragePath } from '@/types/storage-paths';
import { Camera, Trash2, Loader2 } from 'lucide-react';

import { updateHubLogoAction } from '@/server/actions/hub-info.actions';
import { uploadMediaAction } from '@/server/actions/storage.actions';

import { ImageFallback } from '@/components/ui/image-fallback';

interface HubLogoUploaderProps {
  hubId: string;
  slugHub: string;
  currentLogoUrl: string | null;
  /**
   * Indica se l'utente ha i permessi di gestione dell'Hub (es. Titolare, Admin, Owner)
   */
  isAdmin?: boolean;
  variant?: 'default' | 'tonsori';
}

export function HubLogoUploader({
  hubId,
  slugHub,
  currentLogoUrl,
  isAdmin = false,
  variant = 'default',
}: HubLogoUploaderProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [logoUrl, setLogoUrl] = useState<string | null>(currentLogoUrl);
  const [loading, setLoading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const actionLockRef = useRef(false);

  // 1 & 2. CARICA, COMPRIMI E CONVERTI IN WEBP VIA SERVER ACTION
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setUploadError(null);
    
    if (actionLockRef.current) {
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // Controllo permessi
    if (!file) return;
    if (!isAdmin) {
      setUploadError('Non hai i permessi necessari per modificare il logo di questo Hub.');
      return;
    }

    actionLockRef.current = true;
    setLoading(true);

    try {
      // Compressione e conversione in WebP (max 800x800, qualità 82%)
      const compressedWebpBlob = await compressAndConvertToWebP(file, 800, 800, 0.82);

      // Genera un nome univoco timestamped per evitare collisioni di cache e cancellazioni accidentali
      const fileName = `logo_${Date.now()}.webp`;
      const storageFilePath = getHubStoragePath.logo(hubId, fileName);

      // Caricamento sicuro via Server Action
      const formData = new FormData();
      formData.append('file', compressedWebpBlob, fileName);
      formData.append('storagePath', storageFilePath);

      const uploadRes = await uploadMediaAction(formData);
      if (!uploadRes.success || !uploadRes.url) {
        throw new Error(uploadRes.error || 'Errore durante il caricamento del logo');
      }

      const displayUrl = uploadRes.url;

      // Aggiorna DB tramite Server Action (che effettuerà anche il cleanup asincrono della vecchia immagine)
      const updateRes = await updateHubLogoAction(slugHub, displayUrl);
      if (!updateRes.success) {
        throw new Error(updateRes.error || 'Errore salvataggio logo');
      }

      setLogoUrl(displayUrl);
      router.refresh();
    } catch (err: unknown) {
      console.error('Errore durante il caricamento del logo:', err);
      const errorMessage = err instanceof Error ? err.message : 'Errore sconosciuto';
      setUploadError(errorMessage);
    } finally {
      actionLockRef.current = false;
      setLoading(false);
      // Reset dell'input file
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // 3. RIMOZIONE IMMAGINE
  const handleDeleteLogo = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (actionLockRef.current) return;

    if (!isAdmin) {
      setUploadError('Non hai i permessi necessari per rimuovere il logo.');
      return;
    }

    actionLockRef.current = true;
    setLoading(true);
    setUploadError(null);

    try {
      const updateRes = await updateHubLogoAction(slugHub, null);
      if (!updateRes.success) {
        throw new Error(updateRes.error || 'Errore rimozione logo');
      }

      setLogoUrl(null);
      router.refresh();
    } catch (err: unknown) {
      console.error('Errore durante la rimozione del logo:', err);
      const errorMessage = err instanceof Error ? err.message : 'Errore sconosciuto';
      setUploadError(`Impossibile rimuovere il logo: ${errorMessage}`);
    } finally {
      actionLockRef.current = false;
      setLoading(false);
    }
  };

  return (
    <div className="relative group w-16 h-16 shrink-0">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        disabled={loading || !isAdmin}
      />

      <div
        className={
          variant === 'tonsori'
            ? 'w-16 h-16 rounded-2xl bg-[#fbf6ea] dark:bg-[#1f1a0e] text-[#8c7120] dark:text-[#d4af37] flex items-center justify-center overflow-hidden border border-[#e6c875]/60 dark:border-[#d4af37]/40 shadow-xs relative'
            : 'w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-500 to-blue-600 text-white flex items-center justify-center overflow-hidden border border-slate-200/20 shadow-lg shadow-sky-500/20 relative'
        }
      >
        {loading ? (
          <Loader2
            className={
              variant === 'tonsori'
                ? 'w-6 h-6 animate-spin text-[#c59b27] dark:text-[#d4af37]'
                : 'w-6 h-6 animate-spin text-white'
            }
          />
        ) : (
          <ImageFallback
            src={logoUrl}
            alt="Logo Hub"
            fallbackType="store"
            className={variant === 'tonsori' ? 'w-full h-full object-cover' : 'w-full h-full object-cover group-hover:scale-105 transition-transform'}
            containerClassName="w-full h-full flex items-center justify-center"
          />
        )}


        {isAdmin && !loading && (
          <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
            <button
              type="button"
              disabled={loading}
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none"
              title={logoUrl ? 'Cambia logo' : 'Aggiungi logo'}
            >
              <Camera className="w-3.5 h-3.5" />
            </button>

            {logoUrl && (
              <button
                type="button"
                disabled={loading}
                onClick={handleDeleteLogo}
                className="p-1.5 rounded-lg bg-rose-500/80 hover:bg-rose-600 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none"
                title="Rimuovi logo"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {uploadError && (
        <div className="absolute top-full left-0 mt-2 z-50 w-72 p-3 bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-800 rounded-xl shadow-lg text-[11px] text-rose-800 dark:text-rose-200">
          <div className="flex items-start justify-between gap-1 mb-1 font-bold">
            <span>Errore caricamento logo</span>
            <button
              type="button"
              onClick={() => setUploadError(null)}
              className="text-rose-500 hover:text-rose-700 cursor-pointer text-xs"
            >
              ✕
            </button>
          </div>
          <p className="leading-snug">{uploadError}</p>
        </div>
      )}
    </div>
  );
}