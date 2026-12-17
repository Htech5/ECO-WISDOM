"use client";

import { INDICATOR_LABELS, type IndicatorKey } from "@/lib/policies";

const ORDER: IndicatorKey[] = ["water", "agriculture", "biodiversity", "welfare"];

export function Dashboard({ indicators }: { indicators: Record<IndicatorKey, number> }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        {ORDER.map((key) => {
          const value = indicators[key];
          const tone = value >= 65 ? "bg-emerald-500" : value >= 40 ? "bg-amber-500" : "bg-rose-500";
          return (
            <div key={key} className="flex flex-col gap-1">
              <div className="flex items-baseline justify-between text-xs text-stone-600">
                <span>{INDICATOR_LABELS[key]}</span>
                <span className="font-mono tabular-nums">{value}</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100">
                <div
                  className={`h-full rounded-full ${tone} transition-all duration-500 ease-out`}
                  style={{ width: `${value}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-xs leading-relaxed text-stone-500">
        Indikator dimulai dari skor dasar 50 dan berubah sesuai kebijakan yang dipilih. Skor
        bersifat ilustratif untuk memahami keseimbangan antara air, pertanian, biodiversitas, dan
        kesejahteraan.
      </p>
    </div>
  );
}
