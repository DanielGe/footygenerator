"use client";

import { useEffect, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import { useCanvasStore } from "@/lib/stores/useCanvasStore";
import { extractDominantColors } from "@/lib/utils/color";
import { getFabric } from "@/lib/fabric/fabricEngine";

const fallbackPalette = ["#0f172a", "#1f8d51", "#f8fafc", "#facc15", "#ef4444"];
const gradientOptions = [
  { id: "club", label: "Club", stops: ["#0f172a", "#1f8d51"] },
  { id: "sunset", label: "Sunset", stops: ["#f97316", "#ef4444"] },
  { id: "ice", label: "Ice", stops: ["#0ea5e9", "#6366f1"] }
];

export const ColorPaletteTool = observer(() => {
  const store = useCanvasStore();
  const [palette, setPalette] = useState<string[]>(fallbackPalette);
  const [isExtracting, setIsExtracting] = useState(false);
  const [hexInput, setHexInput] = useState("#f8fafc");

  const activeObject = store.activeObject;

  useEffect(() => {
    const loadPalette = async () => {
      if (!activeObject) return;
      const candidate = activeObject as unknown as { getSrc?: () => string };
      if (typeof candidate.getSrc !== "function") return;
      const src = candidate.getSrc();
      if (!src) return;
      try {
        setIsExtracting(true);
        const colors = await extractDominantColors(src, 5);
        if (colors.length) {
          setPalette(colors);
        }
      } catch (error) {
        console.warn("Failed to extract palette", error);
        setPalette(fallbackPalette);
      } finally {
        setIsExtracting(false);
      }
    };

    void loadPalette();
  }, [activeObject]);

  const handleApply = (color: string) => {
    if (activeObject) {
      store.updateActiveObject({ fill: color });
      setHexInput(color);
    } else if (store.canvas) {
      const canvas = store.canvas;
      canvas.backgroundColor = color;
      canvas.renderAll();
      setHexInput(color);
    }
  };

  useEffect(() => {
    if (!activeObject) return;
    const fill = activeObject.fill;
    if (typeof fill === "string" && fill.startsWith("#")) {
      setHexInput(fill);
    }
  }, [activeObject]);

  const handleHexSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!hexInput.startsWith("#")) return;
    handleApply(hexInput);
  };

  const applyGradient = async (stops: string[]) => {
    const fabric = await getFabric();
    const colorStops = stops.map((color, index) => ({ offset: stops.length === 1 ? 1 : index / (stops.length - 1), color }));
    if (activeObject) {
      const gradient = new fabric.Gradient({
        type: "linear",
        coords: {
          x1: 0,
          y1: 0,
          x2: activeObject.getScaledWidth?.() ?? 400,
          y2: 0
        },
        colorStops
      });
      activeObject.set("fill", gradient);
      activeObject.canvas?.renderAll();
    } else if (store.canvas) {
      const gradient = new fabric.Gradient({
        type: "linear",
        coords: {
          x1: 0,
          y1: 0,
          x2: store.canvas.getWidth(),
          y2: store.canvas.getHeight()
        },
        colorStops
      });
      store.canvas.backgroundColor = gradient;
      store.canvas.renderAll();
    }
  };

  const swatches = useMemo(() => palette.slice(0, 6), [palette]);

  return (
    <section className="border-b border-slate-800 px-4 py-3">
      <header className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">Palette</h3>
        {isExtracting ? (
          <span className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Scanning…</span>
        ) : (
          <span className="text-[10px] uppercase tracking-[0.3em] text-slate-500">{activeObject ? "Selection" : "Background"}</span>
        )}
      </header>
      <div className="mt-3 flex flex-wrap gap-2">
        {swatches.map((color) => (
          <button
            key={color}
            type="button"
            aria-label={`Apply ${color}`}
            onClick={() => handleApply(color)}
            className="h-9 w-9 rounded-full border border-white/10 shadow-inner transition hover:scale-105"
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
      <form onSubmit={handleHexSubmit} className="mt-3 flex items-end gap-2 text-xs text-slate-200">
        <label className="flex-1">
          <span className="mb-1 block text-[10px] uppercase tracking-[0.3em] text-slate-500">HEX</span>
          <input
            type="text"
            value={hexInput}
            onChange={(event) => setHexInput(event.target.value)}
            className="w-full rounded-md border border-slate-800 bg-slate-950 px-2 py-1 text-sm text-slate-200"
            placeholder="#0f172a"
          />
        </label>
        <button
          type="submit"
          className="mb-1 rounded-md border border-slate-700 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-300 transition hover:border-pitch-400 hover:text-white"
        >
          Apply
        </button>
      </form>
      <div className="mt-4 space-y-2">
        <span className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Gradients</span>
        <div className="grid gap-2">
          {gradientOptions.map((gradient) => (
            <button
              key={gradient.id}
              type="button"
              onClick={() => applyGradient(gradient.stops)}
              className="flex items-center justify-between rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-left text-xs text-slate-200 transition hover:border-pitch-500/60 hover:bg-slate-900"
            >
              <span>{gradient.label}</span>
              <span className="flex h-6 w-16 rounded-full" style={{ background: `linear-gradient(90deg, ${gradient.stops.join(", ")})` }} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
});
