'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { compressAndConvertToWebP } from '@/lib/image-optimizer';
import { getHubStoragePath } from '@/types/storage-paths';
import { Upload, Trash2, Loader2, Image as ImageIcon } from 'lucide-react';
import { updateHubBannerAction } from '@/server/actions/hub-info.actions';
import { uploadMediaAction } from '@/server/actions/storage.actions';

interface HubBannerUploaderProps {
  hubId: string;
  slugHub: string;
  currentBannerUrl: string | null;
  isAdmin?: boolean;
}

export function HubBannerUploader({
  hubId,
  slugHub,
  currentBannerUrl,
  isAdmin = false,
}: HubBannerUploaderProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [bannerUrl, setBannerUrl] = useState<string | null>(currentBannerUrl);
  const [loading, setLoading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const actionLockRef = useRef(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setUploadError(null);

    if (actionLockRef.current) {
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (!file) return;
    if (!isAdmin) {
      setUploadError('Non hai i permessi necessari per modificare il banner di questo Hub.');
      return;
    }

    actionLockRef.current = true;
    setLoading(true);

    try {
      const compressedWebpBlob = await compressAndConvertToWebP(file, 1600, 900, 0.82);

      const fileName = `banner_${Date.now()}.webp`;
      const storageFilePath = getHubStoragePath.banner(hubId, fileName);

      const formData = new FormData();
      formData.append('file', compressedWebpBlob, fileName);
      formData.append('storagePath', storageFilePath);

      const uploadRes = await uploadMediaAction(formData);
      if (!uploadRes.success || !uploadRes.url) {
        throw new Error(uploadRes.error || 'Errore durante il caricamento del banner');
      }

      const displayUrl = uploadRes.url;

      const updateRes = await updateHubBannerAction(slugHub, displayUrl);
      if (!updateRes.success) {
        throw new Error(updateRes.error || 'Errore salvataggio banner');
      }

      setBannerUrl(displayUrl);
      router.refresh();
    } catch (err: unknown) {
      console.error('Errore durante il caricamento del banner:', err);
      const errorMessage = err instanceof Error ? err.message : 'Errore sconosciuto';
      setUploadError(errorMessage);
    } finally {
      actionLockRef.current = false;
      setLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDeleteBanner = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (actionLockRef.current) return;

    if (!isAdmin) {
      setUploadError('Non hai i permessi necessari per rimuovere il banner.');
      return;
    }

    actionLockRef.current = true;
    setLoading(true);
    setUploadError(null);

    try {
      const updateRes = await updateHubBannerAction(slugHub, null);
      if (!updateRes.success) {
        throw new Error(updateRes.error || 'Errore rimozione banner');
      }

      setBannerUrl(null);
      router.refresh();
    } catch (err: unknown) {
      console.error('Errore durante la rimozione del banner:', err);
      const errorMessage = err instanceof Error ? err.message : 'Errore sconosciuto';
      setUploadError(`Impossibile rimuovere il banner: ${errorMessage}`);
    } finally {
      actionLockRef.current = false;
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        disabled={loading || !isAdmin}
      />

      <div className="relative w-full aspect-[16/5] min-h-[120px] max-h-[220px] rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 overflow-hidden flex items-center justify-center">
        {loading ? (
          <div className="flex flex-col items-center gap-2 text-indigo-600 dark:text-indigo-400">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="text-xs font-semibold">Caricamento banner...</span>
          </div>
        ) : bannerUrl ? (
          <Image
            src={bannerUrl}
            alt="Banner Hub"
            fill
            sizes="(max-width: 768px) 100vw, 800px"
            unoptimized
            className="object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-slate-400">
            <ImageIcon className="w-8 h-8" />
            <span className="text-xs font-medium">Nessun banner caricato</span>
          </div>
        )}
      </div>

      {isAdmin && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Upload className="w-4 h-4 text-indigo-500" />
            <span>{bannerUrl ? 'Cambia Banner' : 'Carica Banner'}</span>
          </button>

          {bannerUrl && (
            <button
              type="button"
              disabled={loading}
              onClick={handleDeleteBanner}
              className="inline-flex items-center gap-2 px-4 py-2 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-4 h-4" />
              <span>Rimuovi Banner</span>
            </button>
          )}
        </div>
      )}

      {uploadError && (
        <div className="p-3 bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-800 rounded-xl text-[11px] text-rose-800 dark:text-rose-200 flex items-start justify-between gap-2">
          <p className="leading-snug">{uploadError}</p>
          <button
            type="button"
            onClick={() => setUploadError(null)}
            className="text-rose-500 hover:text-rose-700 cursor-pointer text-xs font-bold shrink-0"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
