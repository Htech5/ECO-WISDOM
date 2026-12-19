"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { CulturalDiscovery } from "@/components/CulturalDiscovery";
import { CulturalReflection } from "@/components/CulturalReflection";
import { Dashboard } from "@/components/Dashboard";
import { EcoPointsPill, LanguageToggle, TimePill, VillageNamePill } from "@/components/GameHud";
import { IconNav } from "@/components/IconNav";
import { OverlayPanel } from "@/components/OverlayPanel";
import { PolicyDock } from "@/components/PolicyDock";
import { useVillageDerived, useVillageStore } from "@/lib/store";
import type { TabId } from "@/lib/tabs";
import { t } from "@/lib/i18n";

const VillageCanvas = dynamic(
  () => import("@/components/village/VillageCanvas").then((m) => m.VillageCanvas),
  { ssr: false, loading: () => <CanvasSkeleton /> }
);

function CanvasSkeleton() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-sky-200 to-emerald-100">
      <span className="text-sm text-stone-500">Menyiapkan desa…</span>
    </div>
  );
}

export default function Home() {
  const [tab, setTab] = useState<TabId>("simulation");
  const [isNight, setIsNight] = useState(false);
  const villageName = useVillageStore((s) => s.villageName);
  const language = useVillageStore((s) => s.language);
  const setVillageName = useVillageStore((s) => s.setVillageName);
  const setLanguage = useVillageStore((s) => s.setLanguage);
  const resetVillage = useVillageStore((s) => s.resetVillage);
  const { indicators, remainingEP, visuals } = useVillageDerived();

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-stone-900">
      <VillageCanvas
        visuals={visuals}
        water={indicators.water}
        isNight={isNight}
        panelOpen={tab !== "simulation"}
      />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col gap-3 p-3 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="pointer-events-auto flex items-center gap-2">
            <VillageNamePill value={villageName} onChange={setVillageName} />
            <LanguageToggle language={language} onChange={setLanguage} />
            <TimePill language={language} isNight={isNight} onToggle={() => setIsNight((current) => !current)} />
            <button
              onClick={resetVillage}
              className="rounded-full border border-white/15 bg-stone-900/35 px-3 py-2 text-xs text-white/70 backdrop-blur-xl transition hover:text-white"
            >
              {t(language, "reset")}
            </button>
          </div>
          <div className="pointer-events-auto">
            <EcoPointsPill value={remainingEP} />
          </div>
        </div>
        <div className="pointer-events-auto flex justify-center">
            <IconNav active={tab} onChange={setTab} language={language} />
        </div>
      </div>

      {tab === "simulation" && (
        <div className="absolute inset-x-0 bottom-0 z-10 p-3 sm:p-4">
          <PolicyDock remainingEP={remainingEP} language={language} />
        </div>
      )}

      {tab !== "simulation" && (
        <OverlayPanel title={t(language, tab)} language={language} onClose={() => setTab("simulation")}>
          {tab === "discovery" && <CulturalDiscovery language={language} />}
          {tab === "dashboard" && <Dashboard indicators={indicators} language={language} />}
          {tab === "reflection" && <CulturalReflection language={language} />}
        </OverlayPanel>
      )}
    </div>
  );
}
