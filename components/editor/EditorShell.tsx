"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { AnimationPanel } from "@/components/panels/AnimationPanel";
import { EffectsPanel } from "@/components/panels/EffectsPanel";
import { Toolbar } from "@/components/editor/Toolbar";
import { SidebarAssets } from "@/components/sidebars/SidebarAssets";
import { SidebarLayers } from "@/components/sidebars/SidebarLayers";
import { TemplateSelector } from "@/components/sidebars/TemplateSelector";
import { ColorPaletteTool } from "@/components/panels/ColorPaletteTool";
import { AppearancePanel } from "@/components/panels/AppearancePanel";
import { CanvasPresetsPanel } from "@/components/panels/CanvasPresetsPanel";
import { TemplateDataPanel } from "@/components/panels/TemplateDataPanel";
import { MatchFormSidebar } from "@/components/sidebars/MatchFormSidebar";
import { EditorCanvas } from "@/components/editor/EditorCanvas";
import { CanvasStoreProvider, useCanvasStore } from "@/lib/stores/useCanvasStore";
import type { TemplateRecord } from "@/lib/types/templates";
import { useSearchParams } from "next/navigation";

export type EditorMode = "design" | "animation" | "data";

const TemplateLoader = () => {
  const store = useCanvasStore();
  const searchParams = useSearchParams();
  const loadedTemplateId = useRef<string | null>(null);

  useEffect(() => {
    const templateId = searchParams.get("template");
    if (!templateId || loadedTemplateId.current === templateId) return;

    const loadTemplate = async () => {
      const response = await fetch(`/api/templates?id=${templateId}`, { cache: "no-store" });
      if (!response.ok) {
        console.warn("Failed to load template", templateId);
        return;
      }
      const payload = (await response.json()) as { template: TemplateRecord };
      await store.applyTemplate({ name: payload.template.name, layers: payload.template.layers });
      loadedTemplateId.current = templateId;
    };

    void loadTemplate();
  }, [searchParams, store]);

  return null;
};

const EditorHotkeys = () => {
  const store = useCanvasStore();

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target) {
        const tagName = target.tagName?.toLowerCase();
        const isEditable = target.isContentEditable || tagName === "input" || tagName === "textarea" || tagName === "select";
        if (isEditable) return;
      }

      const isMeta = event.metaKey || event.ctrlKey;
      if (isMeta && event.key.toLowerCase() === "z" && !event.shiftKey) {
        event.preventDefault();
        void store.undo();
        return;
      }
      if ((isMeta && (event.key.toLowerCase() === "y" || (event.key.toLowerCase() === "z" && event.shiftKey)))) {
        event.preventDefault();
        void store.redo();
        return;
      }
      if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault();
        store.deleteSelection();
      }
    };

    window.addEventListener("keydown", handler);
    return () => {
      window.removeEventListener("keydown", handler);
    };
  }, [store]);

  return null;
};

export const EditorShell = () => {
  const [mode, setMode] = useState<EditorMode>("design");
  const sidebarPanels = useMemo(
    () => ({
      design: <SidebarAssets />,
      animation: <AnimationPanel />,
      data: <TemplateDataPanel />
    }),
    []
  );

  return (
    <CanvasStoreProvider>
      <Suspense fallback={null}>
        <TemplateLoader />
      </Suspense>
      <EditorHotkeys />
      <div className="grid min-h-screen grid-cols-[320px_minmax(0,1fr)_360px] grid-rows-[auto_minmax(0,1fr)] gap-0 bg-slate-950">
        <Toolbar mode={mode} onModeChange={setMode} />
        <aside className="col-span-1 row-start-2 overflow-y-auto border-r border-slate-800 bg-slate-900/80 backdrop-blur">
          <TemplateSelector />
          <CanvasPresetsPanel />
          <ColorPaletteTool />
          <AppearancePanel />
          {sidebarPanels[mode]}
        </aside>
        <section className="col-start-2 col-end-3 row-span-2 flex flex-col bg-slate-950">
          <EditorCanvas />
          <EffectsPanel />
        </section>
        <aside className="col-start-3 col-end-4 row-span-2 overflow-y-auto border-l border-slate-800 bg-slate-900/80 backdrop-blur">
          <SidebarLayers />
          <MatchFormSidebar />
        </aside>
      </div>
    </CanvasStoreProvider>
  );
};
