"use client";

import { POLICIES } from "@/lib/policies";
import { useVillageStore } from "@/lib/store";
import type { Language } from "@/lib/i18n";

const POLICY_NAMES_JA: Record<string, string> = {
  irigasi_kolektif: "共同灌漑",
  musyawarah_petani: "農家の話し合い",
  restorasi_hutan: "森林再生",
  pertanian_biodiversitas: "生物多様性農業",
  pertukaran_budaya: "文化知識の交換",
  pertanian_intensif: "集約農業",
};

export function PolicyDock({ remainingEP, language }: { remainingEP: number; language: Language }) {
  const activePolicyIds = useVillageStore((s) => s.activePolicyIds);
  const togglePolicy = useVillageStore((s) => s.togglePolicy);

  return (
    <div className="flex snap-x gap-2.5 overflow-x-auto pb-1 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {POLICIES.map((policy) => {
        const isActive = activePolicyIds.includes(policy.id);
        const canAfford = remainingEP >= policy.cost;
        const disabled = !isActive && !canAfford;
        return (
          <button
            key={policy.id}
            onClick={() => togglePolicy(policy.id)}
            disabled={disabled}
            title={policy.description}
            className={[
              "flex w-[148px] shrink-0 snap-start flex-col items-start gap-1 rounded-2xl border p-3 text-left backdrop-blur-xl transition active:scale-[0.97]",
              isActive
                ? "border-emerald-400/50 bg-emerald-500/90 text-white shadow-[0_10px_24px_rgba(16,185,129,0.35)]"
                : "border-white/15 bg-stone-900/40 text-white/90 hover:bg-stone-900/55",
              disabled ? "cursor-not-allowed opacity-40" : "cursor-pointer",
            ].join(" ")}
          >
            <span className="text-[10px] font-medium uppercase tracking-wide opacity-70">
              {policy.inspiration}
            </span>
            <span className="text-sm leading-tight font-medium">{language === "ja" ? POLICY_NAMES_JA[policy.id] : policy.name}</span>
            <span className="mt-auto font-mono text-xs tabular-nums opacity-80">
              {policy.cost} EP
            </span>
          </button>
        );
      })}
    </div>
  );
}
