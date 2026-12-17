"use client";

import { useState } from "react";
import { useVillageStore } from "@/lib/store";

export function CulturalReflection() {
  const reflections = useVillageStore((s) => s.reflections);
  const addReflection = useVillageStore((s) => s.addReflection);
  const [lesson, setLesson] = useState("");
  const [idea, setIdea] = useState("");
  const [error, setError] = useState("");

  function handleSubmit() {
    if (!lesson.trim() || !idea.trim()) {
      setError("Isi pelajaran budaya dan gagasan pengelolaan lingkungan terlebih dahulu.");
      return;
    }
    addReflection(lesson.trim(), idea.trim());
    setLesson("");
    setIdea("");
    setError("");
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label className="text-xs font-medium text-stone-600" htmlFor="lesson">
          Satu pelajaran budaya
        </label>
        <input
          id="lesson"
          value={lesson}
          onChange={(e) => setLesson(e.target.value)}
          placeholder="Contoh: musyawarah membuat keputusan lebih adil"
          className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800 outline-none focus:border-emerald-500"
        />
      </div>
      <div className="flex flex-col gap-2">
        <label className="text-xs font-medium text-stone-600" htmlFor="idea">
          Satu gagasan pengelolaan lingkungan
        </label>
        <input
          id="idea"
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          placeholder="Contoh: menjaga hutan sekitar sumber air"
          className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800 outline-none focus:border-emerald-500"
        />
      </div>
      {error && <p className="text-xs text-rose-600">{error}</p>}
      <button
        onClick={handleSubmit}
        className="self-start rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition active:scale-[0.98] hover:bg-emerald-700"
      >
        Simpan Refleksi
      </button>

      {reflections.length > 0 && (
        <div className="mt-2 flex flex-col gap-2">
          {reflections.map((r) => (
            <div key={r.id} className="rounded-xl border border-stone-200 bg-white p-3 text-sm">
              <p className="text-stone-800">
                <span className="font-medium">Pelajaran:</span> {r.lesson}
              </p>
              <p className="mt-1 text-stone-800">
                <span className="font-medium">Gagasan:</span> {r.idea}
              </p>
              <p className="mt-1 text-[11px] text-stone-400">
                {new Date(r.createdAt).toLocaleString("id-ID")}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
