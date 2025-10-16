"use client";

import { useRef, useState } from "react";
import { observer } from "mobx-react-lite";
import { useCanvasStore } from "@/lib/stores/useCanvasStore";
import { EditorMode } from "@/components/editor/EditorShell";
import { useQueryClient } from "@tanstack/react-query";

const modes: Array<{ id: EditorMode; label: string }> = [
  { id: "design", label: "Design" },
  { id: "animation", label: "Animate" },
  { id: "data", label: "Data" }
];

export const Toolbar = observer(({ mode, onModeChange }: { mode: EditorMode; onModeChange: (mode: EditorMode) => void }) => {
  const store = useCanvasStore();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const queryClient = useQueryClient();
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    await store.addImageFromFile(file);
    event.target.value = "";
  };

  const handleSaveTemplate = async () => {
    if (isSavingTemplate) return;
    const name = window.prompt("Template name", "Matchday Graphic");
    if (!name) return;
    const snapshot = store.exportSnapshot();
    if (!snapshot) {
      window.alert("Nothing to save yet. Add elements to the canvas first.");
      return;
    }

    setIsSavingTemplate(true);
    try {
      const response = await fetch("/api/templates", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ name, category: "sports", subtype: "custom", layers: snapshot })
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error ?? "Failed to save template");
      }

      await queryClient.invalidateQueries({ queryKey: ["templates"] });
      window.alert("Template saved to your library.");
    } catch (error) {
      console.error(error);
      window.alert(error instanceof Error ? error.message : "Could not save template");
    } finally {
      setIsSavingTemplate(false);
    }
  };

  return (
    <header className="col-span-3 flex h-20 items-center justify-between gap-6 border-b border-slate-800 bg-slate-900/90 px-6 backdrop-blur">
      <div className="flex flex-1 items-center gap-4">
        <span className="text-xl font-semibold tracking-tight">Footy Generator</span>
        <nav className="flex items-center gap-2">
          {modes.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onModeChange(item.id)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                item.id === mode ? "bg-pitch-500 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="flex flex-1 items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => store.addText("Matchday Headline")}
          className="rounded-md border border-slate-700 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:border-pitch-400 hover:text-white"
        >
          Add Text
        </button>
        <button
          type="button"
          onClick={() => store.addRectangle()}
          className="rounded-md border border-slate-700 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:border-pitch-400 hover:text-white"
        >
          Add Block
        </button>
        <button
          type="button"
          onClick={() => store.addCircle()}
          className="rounded-md border border-slate-700 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:border-pitch-400 hover:text-white"
        >
          Add Circle
        </button>
        <button
          type="button"
          onClick={triggerUpload}
          className="rounded-md border border-dashed border-slate-600 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:border-pitch-400 hover:text-white"
        >
          Upload Image
        </button>
        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
      </div>

      <div className="flex flex-1 items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => store.undo()}
          disabled={!store.canUndo}
          className="rounded-md border border-slate-700 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:border-pitch-400 hover:text-white disabled:cursor-not-allowed disabled:border-slate-800 disabled:text-slate-500"
        >
          Undo
        </button>
        <button
          type="button"
          onClick={() => store.redo()}
          disabled={!store.canRedo}
          className="rounded-md border border-slate-700 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:border-pitch-400 hover:text-white disabled:cursor-not-allowed disabled:border-slate-800 disabled:text-slate-500"
        >
          Redo
        </button>
        <button
          type="button"
          onClick={() => store.deleteSelection()}
          disabled={!store.hasSelection}
          className="rounded-md border border-red-500/50 px-3 py-1.5 text-sm font-medium text-red-200 transition hover:border-red-400 hover:text-red-100 disabled:cursor-not-allowed disabled:border-slate-800 disabled:text-slate-500"
        >
          Delete
        </button>
        <button
          type="button"
          onClick={() => store.clearCanvas()}
          className="rounded-md border border-slate-700 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:border-pitch-400 hover:text-white"
        >
          New
        </button>
        <button
          type="button"
          onClick={() => store.toggleSnapToGrid()}
          className={`rounded-md border px-3 py-1.5 text-sm font-medium transition ${
            store.snapToGrid
              ? "border-pitch-500 bg-pitch-500/20 text-pitch-100 hover:bg-pitch-500/30"
              : "border-slate-700 text-slate-200 hover:border-pitch-400 hover:text-white"
          }`}
        >
          Snap {store.snapToGrid ? "On" : "Off"}
        </button>
        <button
          type="button"
          onClick={() => store.downloadProject()}
          className="rounded-md border border-slate-700 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:border-pitch-400 hover:text-white"
        >
          Save JSON
        </button>
        <button
          type="button"
          onClick={handleSaveTemplate}
          disabled={isSavingTemplate}
          className="rounded-md border border-slate-700 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:border-pitch-400 hover:text-white disabled:cursor-not-allowed disabled:border-slate-800 disabled:text-slate-500"
        >
          {isSavingTemplate ? "Saving…" : "Save Template"}
        </button>
        <button
          type="button"
          onClick={() => store.downloadImage("png")}
          className="rounded-md border border-pitch-500 bg-pitch-500 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-pitch-400"
        >
          Export PNG
        </button>
      </div>
    </header>
  );
});
