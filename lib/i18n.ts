export type Language = "id" | "ja";

export const UI_TEXT = {
  id: {
    reset: "Reset",
    language: "日本語",
    day: "Siang",
    night: "Malam",
    discovery: "Penemuan Budaya",
    simulation: "Simulasi Desa",
    dashboard: "Dashboard Dampak",
    reflection: "Refleksi Budaya",
    water: "Ketersediaan Air",
    agriculture: "Produktivitas Pertanian",
    biodiversity: "Keanekaragaman Hayati",
    welfare: "Kesejahteraan Masyarakat",
    dashboardNote: "Indikator dimulai dari skor dasar 50 dan berubah sesuai kebijakan yang dipilih. Skor bersifat ilustratif untuk memahami keseimbangan antara air, pertanian, biodiversitas, dan kesejahteraan.",
    saveReflection: "Simpan Refleksi",
    lesson: "Satu pelajaran budaya",
    idea: "Satu gagasan pengelolaan lingkungan",
    lessonPlaceholder: "Contoh: musyawarah membuat keputusan lebih adil",
    ideaPlaceholder: "Contoh: menjaga hutan sekitar sumber air",
    fillReflection: "Isi pelajaran budaya dan gagasan pengelolaan lingkungan terlebih dahulu.",
    learning: "Pelajaran",
    ideaLabel: "Gagasan",
    loading: "Menyiapkan desa…",
  },
  ja: {
    reset: "リセット",
    language: "Bahasa Indonesia",
    day: "昼",
    night: "夜",
    discovery: "文化を発見",
    simulation: "村のシミュレーション",
    dashboard: "影響ダッシュボード",
    reflection: "文化の振り返り",
    water: "水資源",
    agriculture: "農業生産性",
    biodiversity: "生物多様性",
    welfare: "地域の幸福",
    dashboardNote: "指標は基本スコア50から始まり、選択した政策によって変化します。水、農業、生物多様性、幸福のバランスを理解するための目安です。",
    saveReflection: "振り返りを保存",
    lesson: "文化から学んだこと",
    idea: "環境を守るアイデア",
    lessonPlaceholder: "例：話し合いはより公平な決定につながる",
    ideaPlaceholder: "例：水源の周りの森を守る",
    fillReflection: "文化の学びと環境管理のアイデアを入力してください。",
    learning: "学び",
    ideaLabel: "アイデア",
    loading: "村を準備中…",
  },
} as const;

export type TranslationKey = keyof typeof UI_TEXT.id;

export function t(language: Language, key: TranslationKey): string {
  return UI_TEXT[language][key];
}
