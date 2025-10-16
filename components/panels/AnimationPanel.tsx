"use client";

import { useState } from "react";
import { observer } from "mobx-react-lite";
import { useCanvasStore } from "@/lib/stores/useCanvasStore";

export const AnimationPanel = observer(() => {
  const store = useCanvasStore();
  const [direction, setDirection] = useState<"left" | "right" | "up" | "down">("up");
  const [distance, setDistance] = useState(80);
  const [duration, setDuration] = useState(0.8);

  return (
    <section className="border-b border-slate-800 px-4 py-4">
      <h3 className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">Animations</h3>
      <p className="mt-2 text-xs text-slate-500">
        Animate the currently selected layer with GSAP-powered motion presets.
      </p>
      <div className="mt-4 space-y-3 text-xs text-slate-300">
        <label className="flex flex-col gap-2">
          <span className="uppercase tracking-[0.3em] text-slate-500">Direction</span>
          <select
            value={direction}
            onChange={(event) => setDirection(event.target.value as typeof direction)}
            className="rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200"
          >
            <option value="up">Slide Up</option>
            <option value="down">Slide Down</option>
            <option value="left">Slide Left</option>
            <option value="right">Slide Right</option>
          </select>
        </label>
        <label className="flex flex-col gap-2">
          <span className="uppercase tracking-[0.3em] text-slate-500">Distance</span>
          <input
            type="range"
            min={20}
            max={200}
            value={distance}
            onChange={(event) => setDistance(Number(event.target.value))}
            className="accent-pitch-500"
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="uppercase tracking-[0.3em] text-slate-500">Duration (s)</span>
          <input
            type="range"
            min={0.3}
            max={2}
            step={0.1}
            value={duration}
            onChange={(event) => setDuration(Number(event.target.value))}
            className="accent-pitch-500"
          />
        </label>
      </div>
      <button
        type="button"
        onClick={() => store.animateSelection({ direction, distance, duration })}
        disabled={!store.hasSelection}
        className="mt-4 w-full rounded-md bg-pitch-500 py-2 text-sm font-semibold text-white transition hover:bg-pitch-400 disabled:cursor-not-allowed disabled:bg-slate-800"
      >
        Preview Animation
      </button>
    </section>
  );
});
