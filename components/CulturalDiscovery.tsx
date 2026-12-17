const CARDS = [
  {
    title: "Subak",
    origin: "Bali, Indonesia",
    body:
      "Sistem irigasi tradisional masyarakat Bali yang berlandaskan filosofi Tri Hita Karana: keharmonisan manusia dengan Tuhan, sesama manusia, dan lingkungan. Subak mencerminkan kolaborasi, keseimbangan ekosistem, dan pengelolaan sumber daya air secara kolektif.",
  },
  {
    title: "Satoyama",
    origin: "Jepang",
    body:
      "Lanskap sosial-ekologis yang terbentuk dari interaksi masyarakat dengan hutan, sawah, dan sungai di sekitarnya. Satoyama menekankan keterlibatan warga dalam menjaga keanekaragaman hayati sekaligus memanfaatkan sumber daya alam secara lestari.",
  },
  {
    title: "Tri Hita Karana",
    origin: "Filosofi Bali",
    body:
      "Tiga penyebab kesejahteraan: hubungan harmonis dengan Tuhan (Parahyangan), sesama manusia (Pawongan), dan alam (Palemahan). Nilai ini menjadi dasar pengelolaan Subak dan relevan untuk pembangunan desa berkelanjutan.",
  },
  {
    title: "Mengapa Dua Nilai Ini Bertemu",
    origin: "Subak × Satoyama",
    body:
      "Keduanya menjunjung kolaborasi warga, keseimbangan ekosistem, dan pengelolaan sumber daya kolektif. Pertemuan dua kearifan lokal ini membuka ruang pertukaran pengetahuan lintas budaya untuk menghadapi tantangan lingkungan bersama.",
  },
];

export function CulturalDiscovery() {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {CARDS.map((card) => (
          <article key={card.title} className="rounded-2xl border border-stone-200 bg-white p-4">
            <span className="text-[11px] uppercase tracking-wide text-emerald-700/70">
              {card.origin}
            </span>
            <h3 className="mt-1 text-base font-medium text-stone-800">{card.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">{card.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
