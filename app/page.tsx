"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { CulturalDiscovery } from "@/components/CulturalDiscovery";
import { CulturalReflection } from "@/components/CulturalReflection";
import { Dashboard } from "@/components/Dashboard";
import { EcoPointsPill, VillageNamePill } from "@/components/GameHud";
import { IconNav } from "@/components/IconNav";
import { OverlayPanel } from "@/components/OverlayPanel";
import { PolicyDock } from "@/components/PolicyDock";
import { useVillageDerived, useVillageStore } from "@/lib/store";
import type { TabId } from "@/lib/tabs";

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

const PANEL_TITLES: Record<Exclude<TabId, "simulation">, string> = {
  discovery: "Cultural Discovery",
  dashboard: "Impact Dashboard",
  reflection: "Cultural Reflection",
};

export default function Home() {
  const [tab, setTab] = useState<TabId>("simulation");
  const villageName = useVillageStore((s) => s.villageName);
  const setVillageName = useVillageStore((s) => s.setVillageName);
  const resetVillage = useVillageStore((s) => s.resetVillage);
  const { indicators, remainingEP, visuals } = useVillageDerived();

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-stone-900">
      <VillageCanvas visuals={visuals} water={indicators.water} />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col gap-3 p-3 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="pointer-events-auto flex items-center gap-2">
            <VillageNamePill value={villageName} onChange={setVillageName} />
            <button
              onClick={resetVillage}
              className="rounded-full border border-white/15 bg-stone-900/35 px-3 py-2 text-xs text-white/70 backdrop-blur-xl transition hover:text-white"
            >
              Reset
            </button>
          </div>
          <div className="pointer-events-auto">
            <EcoPointsPill value={remainingEP} />
          </div>
        </div>
        <div className="pointer-events-auto flex justify-center">
          <IconNav active={tab} onChange={setTab} />
        </div>
      </div>

      {tab === "simulation" && (
        <div className="absolute inset-x-0 bottom-0 z-10 p-3 sm:p-4">
          <PolicyDock remainingEP={remainingEP} />
        </div>
      )}

      {tab !== "simulation" && (
        <OverlayPanel title={PANEL_TITLES[tab]} onClose={() => setTab("simulation")}>
          {tab === "discovery" && <CulturalDiscovery />}
          {tab === "dashboard" && <Dashboard indicators={indicators} />}
          {tab === "reflection" && <CulturalReflection />}
        </OverlayPanel>
      )}
    </div>
  );
}
