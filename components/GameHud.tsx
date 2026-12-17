"use client";

import { LeafIcon } from "@/components/icons";

export function VillageNamePill({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <div className="flex items-center rounded-full border border-white/15 bg-stone-900/35 py-1.5 pl-3 pr-4 shadow-[0_8px_24px_rgba(0,0,0,0.25)] backdrop-blur-xl">
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-36 bg-transparent text-sm font-semibold tracking-tight text-white outline-none sm:w-48"
      />
    </div>
  );
}

export function EcoPointsPill({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-white/15 bg-stone-900/35 py-1 pl-1 pr-4 shadow-[0_8px_24px_rgba(0,0,0,0.25)] backdrop-blur-xl">
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]">
        <LeafIcon className="h-4 w-4" />
      </span>
      <span className="font-mono text-sm font-semibold tabular-nums text-white">{value} EP</span>
    </div>
  );
}
