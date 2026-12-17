'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

export default function BackButton({
  variant = 'glass',
}: {
  variant?: 'glass' | 'surface';
}) {
  const router = useRouter();

  if (variant === 'surface') {
    return (
      <button
        type="button"
        onClick={() => router.back()}
        className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-xl border bg-[#fbfbf9] dark:bg-[#0d0f12] hover:bg-[#fbf6ea] dark:hover:bg-[#1f1a0e] border-[#e8e6df] dark:border-[#252a36] text-[#121316] dark:text-[#f6f5f2] flex items-center justify-center transition-colors shadow-2xs cursor-pointer touch-manipulation"
        title="Torna indietro"
        aria-label="Torna indietro"
      >
        <ArrowLeft className="w-4 h-4" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => router.back()}
      className="w-10 h-10 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors shadow-sm cursor-pointer backdrop-blur-md"
      title="Torna indietro"
    >
      <ArrowLeft className="w-4 h-4" />
    </button>
  );
}