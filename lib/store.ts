import { useMemo } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Language } from "./i18n";
import {
  POLICIES,
  STARTING_EP,
  computeIndicators,
  computeRemainingEP,
  computeVillageVisuals,
} from "./policies";

export type Reflection = {
  id: string;
  lesson: string;
  idea: string;
  createdAt: string;
};

type VillageState = {
  language: Language;
  villageName: string;
  activePolicyIds: string[];
  reflections: Reflection[];
  setVillageName: (name: string) => void;
  setLanguage: (language: Language) => void;
  togglePolicy: (id: string) => void;
  addReflection: (lesson: string, idea: string) => void;
  resetVillage: () => void;
};

export const useVillageStore = create<VillageState>()(
  persist(
    (set, get) => ({
      language: "id",
      villageName: "Harmony Village",
      activePolicyIds: [],
      reflections: [],
      setVillageName: (name) => set({ villageName: name }),
      setLanguage: (language) => set({ language }),
      togglePolicy: (id) => {
        const { activePolicyIds } = get();
        const policy = POLICIES.find((p) => p.id === id);
        if (!policy) return;
        const isActive = activePolicyIds.includes(id);
        if (isActive) {
          set({ activePolicyIds: activePolicyIds.filter((p) => p !== id) });
          return;
        }
        const remaining = computeRemainingEP(activePolicyIds);
        if (remaining < policy.cost) return;
        set({ activePolicyIds: [...activePolicyIds, id] });
      },
      addReflection: (lesson, idea) => {
        const reflection: Reflection = {
          id: crypto.randomUUID(),
          lesson,
          idea,
          createdAt: new Date().toISOString(),
        };
        set({ reflections: [reflection, ...get().reflections] });
      },
      resetVillage: () => set({ activePolicyIds: [], reflections: [] }),
    }),
    { name: "eco-wisdom-village" }
  )
);

export function useVillageDerived() {
  const activePolicyIds = useVillageStore((s) => s.activePolicyIds);
  return useMemo(() => ({
    indicators: computeIndicators(activePolicyIds),
    remainingEP: computeRemainingEP(activePolicyIds),
    visuals: computeVillageVisuals(activePolicyIds),
    startingEP: STARTING_EP,
  }), [activePolicyIds]);
}
