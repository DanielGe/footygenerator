"use client";

import { observer } from "mobx-react-lite";
import { useCanvasStore } from "@/lib/stores/useCanvasStore";

export const SidebarLayers = observer(() => {
  const store = useCanvasStore();

  return (
    <section className="space-y-3 px-4 py-4">
      <header className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">Layers</h3>
        <button
          type="button"
          className="text-xs text-pitch-300 hover:text-pitch-200"
          onClick={() => store.clearCanvas()}
        >
          Clear
        </button>
      </header>
      <ul className="space-y-2">
        {store.layers.map((layer) => {
          const isActive = store.selectedIds.includes(layer.id);
          return (
            <li
              key={layer.id}
              className={`flex items-center justify-between rounded-md border px-3 py-2 text-sm transition ${
                isActive
                  ? "border-pitch-500 bg-pitch-500/10 text-slate-50"
                  : "border-slate-800 bg-slate-900/60 text-slate-200 hover:border-pitch-400/60"
              }`}
            >
              <button
                type="button"
                onClick={() => store.selectLayer(layer.id)}
                className="flex-1 text-left"
              >
                {layer.name}
              </button>
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em]">
                <button
                  type="button"
                  onClick={() => store.toggleVisibility(layer.id)}
                  className={`transition ${layer.visible ? "text-slate-400 hover:text-slate-200" : "text-slate-600 hover:text-slate-400"}`}
                >
                  {layer.visible ? "Hide" : "Show"}
                </button>
                <button
                  type="button"
                  onClick={() => store.toggleLock(layer.id)}
                  className={`transition ${layer.locked ? "text-red-300 hover:text-red-200" : "text-slate-400 hover:text-slate-200"}`}
                >
                  {layer.locked ? "Locked" : "Lock"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
});
