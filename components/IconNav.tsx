"use client";

import { BookIcon, ChartIcon, ChatIcon, VillageIcon } from "@/components/icons";
import type { TabId } from "@/lib/tabs";

const TABS: { id: TabId; label: string; Icon: typeof BookIcon }[] = [
  { id: "discovery", label: "Cultural Discovery", Icon: BookIcon },
  { id: "simulation", label: "Village Simulation", Icon: VillageIcon },
  { id: "dashboard", label: "Impact Dashboard", Icon: ChartIcon },
  { id: "reflection", label: "Cultural Reflection", Icon: ChatIcon },
];

export function IconNav({ active, onChange }: { active: TabId; onChange: (id: TabId) => void }) {
  return (
    <nav className="flex gap-1 rounded-full border border-white/15 bg-stone-900/35 p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.25)] backdrop-blur-xl">
      {TABS.map(({ id, label, Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            aria-label={label}
            title={label}
            className={[
              "flex h-10 w-10 items-center justify-center rounded-full transition active:scale-95",
              isActive
                ? "bg-emerald-500 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]"
                : "text-white/80 hover:bg-white/10",
            ].join(" ")}
          >
            <Icon className="h-5 w-5" />
          </button>
        );
      })}
    </nav>
  );
}
