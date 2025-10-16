"use client";

import { useEffect, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import { useCanvasStore } from "@/lib/stores/useCanvasStore";
import type { FabricObject } from "fabric";

export const EffectsPanel = observer(() => {
  const store = useCanvasStore();
  const selectionSignature = useMemo(() => store.selectedIds.join("|"), [store.selectedIds]);
  const [activeObject, setActiveObject] = useState<FabricObject | null>(null);
  const [opacity, setOpacity] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [shadow, setShadow] = useState(20);
  const isImage = activeObject?.type === "image";

  useEffect(() => {
    const canvas = store.canvas;
    if (!canvas) return;

    const updateActive = () => {
      const current = (canvas.getActiveObjects?.() ?? [])[0] as FabricObject | undefined;
      setActiveObject(current ?? null);
    };

    updateActive();
    canvas.on("selection:created", updateActive);
    canvas.on("selection:updated", updateActive);
    canvas.on("selection:cleared", updateActive);
    canvas.on("object:modified", updateActive);

    return () => {
      canvas.off("selection:created", updateActive);
      canvas.off("selection:updated", updateActive);
      canvas.off("selection:cleared", updateActive);
      canvas.off("object:modified", updateActive);
    };
  }, [store.canvas, selectionSignature]);

  useEffect(() => {
    if (!activeObject) {
      setOpacity(100);
      setRotation(0);
      setShadow(20);
      return;
    }
    setOpacity(Math.round(((activeObject.opacity ?? 1) * 100) / 1));
    setRotation(Math.round(activeObject.angle ?? 0));
    const rawShadow = activeObject.shadow as any;
    const shadowBlur = typeof rawShadow === "object" && rawShadow ? rawShadow.blur : 20;
    setShadow(Number(shadowBlur ?? 20));
  }, [activeObject, activeObject?.opacity, activeObject?.angle, activeObject?.shadow]);

  const handleApply = () => {
    if (!activeObject) return;
    const blur = Math.max(0, Math.min(100, shadow));
    activeObject.set({ opacity: opacity / 100, angle: rotation, shadow: `0px 0px ${blur}px rgba(15, 23, 42, 0.45)` });
    activeObject.canvas?.renderAll();
    store.updateActiveObject({
      opacity: opacity / 100,
      angle: rotation,
      shadow: `0px 0px ${blur}px rgba(15, 23, 42, 0.45)`
    });
  };

  return (
    <section className="border-t border-slate-800 bg-slate-900/80 px-8 py-5">
      <header className="mb-4 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">Effects</h3>
        {activeObject ? (
          <span className="text-[10px] uppercase tracking-[0.3em] text-slate-500">{activeObject.type}</span>
        ) : (
          <span className="text-[10px] uppercase tracking-[0.3em] text-slate-600">Select an object</span>
        )}
      </header>
      {!activeObject ? (
        <p className="text-xs text-slate-500">Tap a layer to adjust opacity, rotation, or shadow glow.</p>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="flex flex-col gap-2 text-xs text-slate-300">
              <span className="uppercase tracking-[0.3em] text-slate-500">Opacity</span>
              <input
                type="range"
                min={0}
                max={100}
                value={opacity}
                onChange={(event) => setOpacity(Number(event.target.value))}
                onPointerUp={handleApply}
                className="accent-pitch-500"
              />
            </label>
            <label className="flex flex-col gap-2 text-xs text-slate-300">
              <span className="uppercase tracking-[0.3em] text-slate-500">Rotation</span>
              <input
                type="range"
                min={-180}
                max={180}
                value={rotation}
                onChange={(event) => setRotation(Number(event.target.value))}
                onPointerUp={handleApply}
                className="accent-pitch-500"
              />
            </label>
            <label className="flex flex-col gap-2 text-xs text-slate-300">
              <span className="uppercase tracking-[0.3em] text-slate-500">Shadow</span>
              <input
                type="range"
                min={0}
                max={100}
                value={shadow}
                onChange={(event) => setShadow(Number(event.target.value))}
                onPointerUp={handleApply}
                className="accent-pitch-500"
              />
            </label>
          </div>
          {isImage && (
            <button
              type="button"
              onClick={() => store.removeBackgroundFromSelection()}
              className="mt-4 inline-flex items-center justify-center rounded-md border border-pitch-400 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-pitch-200 transition hover:bg-pitch-500/20"
            >
              Remove Background
            </button>
          )}
        </>
      )}
    </section>
  );
});
