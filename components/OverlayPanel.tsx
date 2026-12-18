"use client";

import type { ReactNode } from "react";
import { CloseIcon } from "@/components/icons";
import type { Language } from "@/lib/i18n";
import { t } from "@/lib/i18n";

export function OverlayPanel({
  title,
  onClose,
  children,
  language,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  language: Language;
}) {
  return (
    <div className="absolute inset-0 z-20 flex items-end justify-center bg-stone-950/40 backdrop-blur-sm sm:items-center">
      <div className="flex max-h-[82dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-white/15 bg-white/95 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:max-h-[75dvh] sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
          <h2 className="text-sm font-semibold tracking-tight text-stone-800">{title}</h2>
          <button
            onClick={onClose}
            aria-label={t(language, "close")}
            className="flex h-8 w-8 items-center justify-center rounded-full text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  );
}
