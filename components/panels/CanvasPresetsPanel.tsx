"use client";

import { observer } from "mobx-react-lite";
import { useCanvasStore } from "@/lib/stores/useCanvasStore";

const presets = [
  { id: "insta-post", label: "Instagram Post", width: 1080, height: 1080, ratio: "1:1" },
  { id: "insta-story", label: "Instagram Story", width: 1080, height: 1920, ratio: "9:16" },
  { id: "twitter", label: "Twitter / X", width: 1600, height: 900, ratio: "16:9" },
  { id: "youtube", label: "YouTube Thumb", width: 1920, height: 1080, ratio: "16:9" }
];

export const CanvasPresetsPanel = observer(() => {
  const store = useCanvasStore();

  return (
    <section className="space-y-3 border-b border-slate-800 px-4 py-3">
      <header className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">Canvas</h3>
      </header>
      <div className="grid gap-2 text-xs text-slate-200">
        {presets.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => store.setCanvasDimensions(preset.width, preset.height)}
            className="flex items-center justify-between rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 transition hover:border-pitch-500/60 hover:bg-slate-900"
          >
            <span className="font-medium text-slate-100">{preset.label}</span>
            <span className="text-[10px] uppercase tracking-[0.3em] text-slate-500">{preset.ratio}</span>
          </button>
        ))}
      </div>
    </section>
  );
});

