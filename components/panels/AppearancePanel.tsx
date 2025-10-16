"use client";

import { useEffect, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import { useCanvasStore } from "@/lib/stores/useCanvasStore";
import type { FabricObject } from "fabric";

const toHex = (value: unknown, fallback = "#ffffff") => {
  if (!value) return fallback;
  if (typeof value === "string") {
    // Fabric may store colors as rgb()/rgba() strings; convert basic rgb to hex when possible.
    if (value.startsWith("rgb")) {
      const matches = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
      if (matches) {
        const [r, g, b] = matches.slice(1).map((channel) => Number(channel).toString(16).padStart(2, "0"));
        return `#${r}${g}${b}`;
      }
    }
    if (value.startsWith("#")) return value;
  }
  return fallback;
};

export const AppearancePanel = observer(() => {
  const store = useCanvasStore();
  const selectionSignature = useMemo(() => store.selectedIds.join("|"), [store.selectedIds]);
  const [activeObject, setActiveObject] = useState<FabricObject | null>(null);
  const [fill, setFill] = useState("#f8fafc");
  const [stroke, setStroke] = useState("#000000");
  const [strokeWidth, setStrokeWidth] = useState(0);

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
      setFill("#f8fafc");
      setStroke("#000000");
      setStrokeWidth(0);
      return;
    }
    setFill(toHex(activeObject.fill, "#f8fafc"));
    setStroke(toHex(activeObject.stroke, "#000000"));
    setStrokeWidth(Math.round(activeObject.strokeWidth ?? 0));
  }, [activeObject, activeObject?.fill, activeObject?.stroke, activeObject?.strokeWidth]);

  const handleFillChange = (value: string) => {
    setFill(value);
    if (activeObject) {
      activeObject.set({ fill: value });
      activeObject.canvas?.renderAll();
    }
    store.updateActiveObject({ fill: value });
  };

  const handleStrokeChange = (value: string) => {
    setStroke(value);
    if (activeObject) {
      activeObject.set({ stroke: value });
      activeObject.canvas?.renderAll();
    }
    store.updateActiveObject({ stroke: value });
  };

  const handleStrokeWidthChange = (value: number) => {
    setStrokeWidth(value);
    if (activeObject) {
      activeObject.set({ strokeWidth: value });
      activeObject.canvas?.renderAll();
    }
    store.updateActiveObject({ strokeWidth: value });
  };

  return (
    <section className="space-y-3 border-b border-slate-800 px-4 py-3">
      <header className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">Appearance</h3>
        {activeObject ? (
          <span className="text-[10px] uppercase tracking-[0.3em] text-slate-500">{activeObject.type}</span>
        ) : (
          <span className="text-[10px] uppercase tracking-[0.3em] text-slate-600">Select a layer</span>
        )}
      </header>

      {!activeObject ? (
        <p className="text-xs text-slate-500">Choose a layer to edit its colors and stroke.</p>
      ) : (
        <div className="space-y-3 text-xs text-slate-200">
          <div className="flex items-center justify-between gap-4">
            <label className="flex flex-col gap-1">
              <span className="uppercase tracking-[0.3em] text-slate-500">Fill</span>
              <input
                type="color"
                value={fill}
                onChange={(event) => handleFillChange(event.target.value)}
                className="h-8 w-16 cursor-pointer rounded border border-slate-700 bg-slate-900"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="uppercase tracking-[0.3em] text-slate-500">Stroke</span>
              <input
                type="color"
                value={stroke}
                onChange={(event) => handleStrokeChange(event.target.value)}
                className="h-8 w-16 cursor-pointer rounded border border-slate-700 bg-slate-900"
              />
            </label>
            <label className="flex flex-col gap-1 w-full">
              <span className="uppercase tracking-[0.3em] text-slate-500">Stroke Width</span>
              <input
                type="range"
                min={0}
                max={30}
                step={1}
                value={strokeWidth}
                onChange={(event) => handleStrokeWidthChange(Number(event.target.value))}
                className="accent-pitch-500"
              />
              <span className="text-right text-[10px] text-slate-500">{strokeWidth}px</span>
            </label>
          </div>
        </div>
      )}
    </section>
  );
});
