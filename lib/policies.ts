export type IndicatorKey = "water" | "agriculture" | "biodiversity" | "welfare";

export type Policy = {
  id: string;
  name: string;
  inspiration: string;
  cost: number;
  description: string;
  effects: Partial<Record<IndicatorKey, number>>;
};

export const INDICATOR_LABELS: Record<IndicatorKey, string> = {
  water: "Ketersediaan Air",
  agriculture: "Produktivitas Pertanian",
  biodiversity: "Keanekaragaman Hayati",
  welfare: "Kesejahteraan Masyarakat",
};

export const INDICATOR_LABELS_JA: Record<IndicatorKey, string> = {
  water: "水資源",
  agriculture: "農業生産性",
  biodiversity: "生物多様性",
  welfare: "地域の幸福",
};

export const STARTING_EP = 100;
export const BASE_INDICATOR = 50;

export const POLICIES: Policy[] = [
  {
    id: "irigasi_kolektif",
    name: "Irigasi Kolektif",
    inspiration: "Subak",
    cost: 25,
    description:
      "Membangun jaringan irigasi bersama ala Subak, mengalirkan air secara adil ke seluruh sawah.",
    effects: { water: 20, agriculture: 10, welfare: 5 },
  },
  {
    id: "musyawarah_petani",
    name: "Musyawarah Petani",
    inspiration: "Subak",
    cost: 15,
    description:
      "Forum musyawarah petani untuk mengambil keputusan bersama, memperkuat kolaborasi warga.",
    effects: { welfare: 15, agriculture: 5 },
  },
  {
    id: "restorasi_hutan",
    name: "Restorasi Hutan",
    inspiration: "Satoyama",
    cost: 30,
    description:
      "Memulihkan hutan di sekitar desa mengikuti prinsip Satoyama, menjaga tangkapan air dan habitat.",
    effects: { biodiversity: 20, water: 10 },
  },
  {
    id: "pertanian_biodiversitas",
    name: "Pertanian Berbasis Biodiversitas",
    inspiration: "Satoyama",
    cost: 25,
    description:
      "Pola tanam campuran yang menjaga keseimbangan ekosistem sawah dan ladang.",
    effects: { biodiversity: 15, agriculture: 5, welfare: 5 },
  },
  {
    id: "pertukaran_budaya",
    name: "Pertukaran Pengetahuan Budaya",
    inspiration: "Indonesia–Jepang",
    cost: 15,
    description:
      "Pertukaran pengetahuan lokal antara masyarakat Subak dan Satoyama memperkuat solidaritas desa.",
    effects: { welfare: 10, biodiversity: 5 },
  },
  {
    id: "pertanian_intensif",
    name: "Pertanian Intensif",
    inspiration: "Alternatif Modern",
    cost: 30,
    description:
      "Produksi dikejar dengan mesin dan pupuk kimia, hasil panen naik tapi ekosistem tertekan.",
    effects: { agriculture: 25, water: -15, biodiversity: -15 },
  },
];

export function clampIndicator(value: number): number {
  return Math.max(0, Math.min(100, value));
}

export function computeIndicators(activeIds: string[]) {
  const totals: Record<IndicatorKey, number> = {
    water: BASE_INDICATOR,
    agriculture: BASE_INDICATOR,
    biodiversity: BASE_INDICATOR,
    welfare: BASE_INDICATOR,
  };
  for (const id of activeIds) {
    const policy = POLICIES.find((p) => p.id === id);
    if (!policy) continue;
    for (const [key, delta] of Object.entries(policy.effects)) {
      totals[key as IndicatorKey] += delta as number;
    }
  }
  for (const key of Object.keys(totals) as IndicatorKey[]) {
    totals[key] = clampIndicator(totals[key]);
  }
  return totals;
}

export function computeRemainingEP(activeIds: string[]): number {
  const spent = activeIds.reduce((sum, id) => {
    const policy = POLICIES.find((p) => p.id === id);
    return sum + (policy ? policy.cost : 0);
  }, 0);
  return STARTING_EP - spent;
}

export type VillageVisualState = {
  irrigationLevel: number; // 0..1, flooded/reflective rice paddies
  forestDensity: number; // 0..1
  farmType: "default" | "biodiverse" | "intensive";
  cohesion: number; // 0..1, affects villager/flag props
  culturalMarkers: boolean;
};

export function computeVillageVisuals(activeIds: string[]): VillageVisualState {
  const has = (id: string) => activeIds.includes(id);
  let farmType: VillageVisualState["farmType"] = "default";
  if (has("pertanian_intensif")) farmType = "intensive";
  else if (has("pertanian_biodiversitas")) farmType = "biodiverse";

  return {
    irrigationLevel: has("irigasi_kolektif") ? 1 : 0.25,
    forestDensity: has("restorasi_hutan") ? 1 : 0.35,
    farmType,
    cohesion: has("musyawarah_petani") ? 1 : 0.4,
    culturalMarkers: has("pertukaran_budaya"),
  };
}
