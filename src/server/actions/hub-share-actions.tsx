'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Copy, Check, Share2, ExternalLink } from 'lucide-react';

interface HubShareActionsProps {
  slug: string;
  nome: string;
  variant?: 'default' | 'tonsori';
}

export function HubShareActions({
  slug,
  nome,
  variant = 'default',
}: HubShareActionsProps) {
  const [copied, setCopied] = useState(false);
  const shareUrl = `https://eazyhubs.com/hubs/${slug}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Errore nel copiare il link:', err);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: nome || slug,
          text: `Scopri ${nome || slug} su EazyHubs: ${shareUrl}`,
          url: shareUrl,
        });
      } catch {
        // L'utente ha annullato la condivisione
      }
    } else {
      handleCopy();
    }
  };

  if (variant === 'tonsori') {
    return (
      <div className="flex items-center gap-2.5 flex-wrap pt-1">
        <Link
          href={shareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-[#8c7120] dark:text-[#d4af37] hover:underline underline-offset-4 transition-colors"
        >
          <span>eazyhubs.com/hubs/{slug}</span>
          <ExternalLink className="w-3 h-3 shrink-0" />
        </Link>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 min-h-[32px] rounded-lg bg-[#fbfbf9] dark:bg-[#0d0f12] hover:bg-[#fbf6ea] dark:hover:bg-[#1f1a0e] border border-[#e8e6df] dark:border-[#252a36] text-[#121316] dark:text-[#f6f5f2] text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
            title="Copia link"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span className="text-emerald-700 dark:text-emerald-400">Copiato</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3 text-[#8c7120] dark:text-[#d4af37]" />
                <span>Copia</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-2.5 min-h-[32px] rounded-lg bg-[#fbfbf9] dark:bg-[#0d0f12] hover:bg-[#fbf6ea] dark:hover:bg-[#1f1a0e] border border-[#e8e6df] dark:border-[#252a36] text-[#121316] dark:text-[#f6f5f2] text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
            title="Condividi"
          >
            <Share2 className="w-3 h-3 text-[#8c7120] dark:text-[#d4af37]" />
            <span>Condividi</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 flex-wrap pt-0.5">
      <Link
        href={shareUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-xs font-mono text-indigo-600 dark:text-indigo-300 hover:text-indigo-700 dark:hover:text-indigo-200 hover:underline underline-offset-4 transition-colors"
      >
        <span>eazyhubs.com/hubs/{slug}</span>
        <ExternalLink className="w-3 h-3 shrink-0" />
      </Link>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 min-h-[30px] rounded-lg bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-100 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
          title="Copia link"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span className="text-emerald-700 dark:text-emerald-400 font-bold">Copiato</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3 text-slate-500 dark:text-slate-300" />
              <span>Copia</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 px-2.5 min-h-[30px] rounded-lg bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-100 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
          title="Condividi"
        >
          <Share2 className="w-3 h-3 text-slate-500 dark:text-slate-300" />
          <span>Condividi</span>
        </button>
      </div>
    </div>
  );
}