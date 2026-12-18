"use client";

import { LeafIcon } from "@/components/icons";
import type { Language } from "@/lib/i18n";
import { t } from "@/lib/i18n";

export function VillageNamePill({ value, onChange }: { value: string; onChange: (next: string) => void }) {
  return <div className="flex items-center rounded-full border border-white/15 bg-stone-900/35 py-1.5 pl-3 pr-4 shadow-[0_8px_24px_rgba(0,0,0,0.25)] backdrop-blur-xl"><input value={value} onChange={(e) => onChange(e.target.value)} className="w-36 bg-transparent text-sm font-semibold tracking-tight text-white outline-none sm:w-48" /></div>;
}

export function EcoPointsPill({ value }: { value: number }) {
  return <div className="flex items-center gap-2 rounded-full border border-white/15 bg-stone-900/35 py-1 pl-1 pr-4 shadow-[0_8px_24px_rgba(0,0,0,0.25)] backdrop-blur-xl"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"><LeafIcon className="h-4 w-4" /></span><span className="font-mono text-sm font-semibold tabular-nums text-white">{value} EP</span></div>;
}

export function LanguageToggle({ language, onChange }: { language: Language; onChange: (language: Language) => void }) {
  return <select value={language} onChange={(event) => onChange(event.target.value as Language)} aria-label={t(language, "language")} className="rounded-full border border-white/15 bg-stone-900/35 px-3 py-2 text-xs font-medium text-white/90 shadow-[0_8px_24px_rgba(0,0,0,0.25)] backdrop-blur-xl transition hover:bg-stone-900/55"><option value="id">ID</option><option value="ja">日本語</option><option value="en">English</option></select>;
}

export function TimePill({ language, isNight, onToggle }: { language: Language; isNight: boolean; onToggle: () => void }) {
  return <button onClick={onToggle} aria-label={t(language, isNight ? "day" : "night")} className="rounded-full border border-white/15 bg-stone-900/35 px-3 py-2 text-xs text-white/90 shadow-[0_8px_24px_rgba(0,0,0,0.25)] backdrop-blur-xl">{isNight ? "☾" : "☀"} {t(language, isNight ? "night" : "day")}</button>;
}
