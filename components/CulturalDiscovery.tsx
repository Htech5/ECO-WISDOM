"use client";

import type { Language } from "@/lib/i18n";
import { CULTURAL_CARDS } from "@/lib/i18n";

export function CulturalDiscovery({ language }: { language: Language }) {
  return <div className="flex flex-col gap-4"><div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
    {CULTURAL_CARDS[language].map((card) => <article key={card.title} className="rounded-2xl border border-stone-200 bg-white p-4"><span className="text-[11px] uppercase tracking-wide text-emerald-700/70">{card.origin}</span><h3 className="mt-1 text-base font-medium text-stone-800">{card.title}</h3><p className="mt-2 text-sm leading-relaxed text-stone-600">{card.body}</p></article>)}
  </div></div>;
}
