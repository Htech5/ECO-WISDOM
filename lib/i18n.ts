export type Language = "id" | "ja" | "en";

export const UI_TEXT = {
  id: {
    reset: "Reset", language: "Bahasa", day: "Siang", night: "Malam", discovery: "Penemuan Budaya", simulation: "Simulasi Desa", dashboard: "Dashboard Dampak", reflection: "Refleksi Budaya", water: "Ketersediaan Air", agriculture: "Produktivitas Pertanian", biodiversity: "Keanekaragaman Hayati", welfare: "Kesejahteraan Masyarakat",
    dashboardNote: "Indikator dimulai dari skor dasar 50 dan berubah sesuai kebijakan yang dipilih. Skor bersifat ilustratif untuk memahami keseimbangan antara air, pertanian, biodiversitas, dan kesejahteraan.", saveReflection: "Simpan Refleksi", lesson: "Satu pelajaran budaya", idea: "Satu gagasan pengelolaan lingkungan", lessonPlaceholder: "Contoh: musyawarah membuat keputusan lebih adil", ideaPlaceholder: "Contoh: menjaga hutan sekitar sumber air", fillReflection: "Isi pelajaran budaya dan gagasan pengelolaan lingkungan terlebih dahulu.", learning: "Pelajaran", ideaLabel: "Gagasan", loading: "Menyiapkan desa…", close: "Tutup",
  },
  ja: {
    reset: "リセット", language: "言語", day: "昼", night: "夜", discovery: "文化を発見", simulation: "村のシミュレーション", dashboard: "影響ダッシュボード", reflection: "文化の振り返り", water: "水資源", agriculture: "農業生産性", biodiversity: "生物多様性", welfare: "地域の幸福",
    dashboardNote: "指標は基本スコア50から始まり、選択した政策によって変化します。水、農業、生物多様性、幸福のバランスを理解するための目安です。", saveReflection: "振り返りを保存", lesson: "文化から学んだこと", idea: "環境を守るアイデア", lessonPlaceholder: "例：話し合いはより公平な決定につながる", ideaPlaceholder: "例：水源の周りの森を守る", fillReflection: "文化の学びと環境管理のアイデアを入力してください。", learning: "学び", ideaLabel: "アイデア", loading: "村を準備中…", close: "閉じる",
  },
  en: {
    reset: "Reset", language: "Language", day: "Day", night: "Night", discovery: "Cultural Discovery", simulation: "Village Simulation", dashboard: "Impact Dashboard", reflection: "Cultural Reflection", water: "Water Availability", agriculture: "Agricultural Productivity", biodiversity: "Biodiversity", welfare: "Community Well-being",
    dashboardNote: "Indicators start at a baseline score of 50 and change with the policies you choose. The scores are illustrative, helping you understand the balance between water, agriculture, biodiversity, and well-being.", saveReflection: "Save Reflection", lesson: "One cultural lesson", idea: "One environmental stewardship idea", lessonPlaceholder: "Example: deliberation leads to fairer decisions", ideaPlaceholder: "Example: protect the forest around the water source", fillReflection: "Please enter a cultural lesson and an environmental stewardship idea first.", learning: "Lesson", ideaLabel: "Idea", loading: "Preparing the village…", close: "Close",
  },
} as const;

export type TranslationKey = keyof typeof UI_TEXT.id;
export function t(language: Language, key: TranslationKey): string { return UI_TEXT[language][key]; }

export const POLICY_TEXT = {
  irigasi_kolektif: { id: { name: "Irigasi Kolektif", inspiration: "Subak", description: "Membangun jaringan irigasi bersama ala Subak, mengalirkan air secara adil ke seluruh sawah." }, ja: { name: "共同灌漑", inspiration: "スバック", description: "スバックのような共同灌漑網を整備し、すべての水田に公平に水を届けます。" }, en: { name: "Collective Irrigation", inspiration: "Subak", description: "Build a shared irrigation network inspired by Subak, distributing water fairly across the rice fields." } },
  musyawarah_petani: { id: { name: "Musyawarah Petani", inspiration: "Subak", description: "Forum musyawarah petani untuk mengambil keputusan bersama, memperkuat kolaborasi warga." }, ja: { name: "農家の話し合い", inspiration: "スバック", description: "農家が話し合いで共同の決定を行い、地域の協力を深めます。" }, en: { name: "Farmers' Assembly", inspiration: "Subak", description: "A farmers' forum for shared decisions that strengthens collaboration across the community." } },
  restorasi_hutan: { id: { name: "Restorasi Hutan", inspiration: "Satoyama", description: "Memulihkan hutan di sekitar desa mengikuti prinsip Satoyama, menjaga tangkapan air dan habitat." }, ja: { name: "森林再生", inspiration: "里山", description: "里山の原則に沿って村の周りの森を再生し、水源と生息地を守ります。" }, en: { name: "Forest Restoration", inspiration: "Satoyama", description: "Restore the forest around the village following Satoyama principles to protect watersheds and habitats." } },
  pertanian_biodiversitas: { id: { name: "Pertanian Berbasis Biodiversitas", inspiration: "Satoyama", description: "Pola tanam campuran yang menjaga keseimbangan ekosistem sawah dan ladang." }, ja: { name: "生物多様性農業", inspiration: "里山", description: "水田と畑の生態系のバランスを守る混合作付けを行います。" }, en: { name: "Biodiversity-Based Farming", inspiration: "Satoyama", description: "Use mixed planting patterns that preserve the balance of rice-field and farmland ecosystems." } },
  pertukaran_budaya: { id: { name: "Pertukaran Pengetahuan Budaya", inspiration: "Indonesia–Jepang", description: "Pertukaran pengetahuan lokal antara masyarakat Subak dan Satoyama memperkuat solidaritas desa." }, ja: { name: "文化知識の交流", inspiration: "インドネシア・日本", description: "スバックと里山の地域知を交換し、村の連帯を深めます。" }, en: { name: "Cultural Knowledge Exchange", inspiration: "Indonesia–Japan", description: "Exchange local knowledge between Subak and Satoyama communities to strengthen village solidarity." } },
  pertanian_intensif: { id: { name: "Pertanian Intensif", inspiration: "Alternatif Modern", description: "Produksi dikejar dengan mesin dan pupuk kimia, hasil panen naik tapi ekosistem tertekan." }, ja: { name: "集約農業", inspiration: "現代的な代替案", description: "機械と化学肥料で生産量を高めますが、生態系への負荷が増えます。" }, en: { name: "Intensive Farming", inspiration: "Modern Alternative", description: "Pursue higher production with machinery and chemical fertilizer, putting pressure on ecosystems." } },
} as const;
export type PolicyTextKey = keyof typeof POLICY_TEXT;

export const CULTURAL_CARDS = {
  id: [
    { title: "Subak", origin: "Bali, Indonesia", body: "Sistem irigasi tradisional masyarakat Bali yang berlandaskan filosofi Tri Hita Karana: keharmonisan manusia dengan Tuhan, sesama manusia, dan lingkungan. Subak mencerminkan kolaborasi, keseimbangan ekosistem, dan pengelolaan sumber daya air secara kolektif." },
    { title: "Satoyama", origin: "Jepang", body: "Lanskap sosial-ekologis yang terbentuk dari interaksi masyarakat dengan hutan, sawah, dan sungai di sekitarnya. Satoyama menekankan keterlibatan warga dalam menjaga keanekaragaman hayati sekaligus memanfaatkan sumber daya alam secara lestari." },
    { title: "Tri Hita Karana", origin: "Filosofi Bali", body: "Tiga penyebab kesejahteraan: hubungan harmonis dengan Tuhan (Parahyangan), sesama manusia (Pawongan), dan alam (Palemahan). Nilai ini menjadi dasar pengelolaan Subak dan relevan untuk pembangunan desa berkelanjutan." },
    { title: "Mengapa Dua Nilai Ini Bertemu", origin: "Subak × Satoyama", body: "Keduanya menjunjung kolaborasi warga, keseimbangan ekosistem, dan pengelolaan sumber daya kolektif. Pertemuan dua kearifan lokal ini membuka ruang pertukaran pengetahuan lintas budaya untuk menghadapi tantangan lingkungan bersama." },
  ],
  ja: [
    { title: "スバック", origin: "バリ・インドネシア", body: "トリ・ヒタ・カラナの思想に基づくバリの伝統的な灌漑制度です。神、人、自然の調和を重視し、協力と生態系のバランスを体現しています。" },
    { title: "里山", origin: "日本", body: "人々と周囲の森、水田、川との関わりから生まれた社会生態的な景観です。生物多様性を守りながら自然を持続的に利用します。" },
    { title: "トリ・ヒタ・カラナ", origin: "バリの哲学", body: "幸福をもたらす三つの調和、神との関係、人との関係、自然との関係を表します。スバックの基礎であり、持続可能な村づくりにもつながります。" },
    { title: "二つの価値が出会う理由", origin: "スバック × 里山", body: "どちらも地域の協力、生態系のバランス、資源の共同管理を大切にしています。二つの知恵の出会いは、環境課題に向き合う異文化交流を生みます。" },
  ],
  en: [
    { title: "Subak", origin: "Bali, Indonesia", body: "A traditional Balinese irrigation system grounded in Tri Hita Karana: harmony among people, the divine, and nature. Subak reflects collaboration, ecosystem balance, and collective water management." },
    { title: "Satoyama", origin: "Japan", body: "A social-ecological landscape shaped by communities interacting with nearby forests, rice fields, and rivers. Satoyama protects biodiversity while using natural resources sustainably." },
    { title: "Tri Hita Karana", origin: "Balinese philosophy", body: "Three sources of well-being: harmony with the divine (Parahyangan), with other people (Pawongan), and with nature (Palemahan). These values guide Subak and sustainable village development." },
    { title: "Why These Values Meet", origin: "Subak × Satoyama", body: "Both value community collaboration, ecosystem balance, and collective resource management. Their meeting creates space for cross-cultural knowledge exchange around shared environmental challenges." },
  ],
} as const;
