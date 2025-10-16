"use client";

import { useQuery } from "@tanstack/react-query";
import { observer } from "mobx-react-lite";
import { useCanvasStore } from "@/lib/stores/useCanvasStore";
import type { TemplateRecord } from "@/lib/types/templates";

async function fetchTemplates() {
  const response = await fetch("/api/templates", { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Failed to load templates");
  }
  const payload = (await response.json()) as { templates: TemplateRecord[] };
  return payload.templates;
}

export const TemplateSelector = observer(() => {
  const store = useCanvasStore();
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ["templates"], queryFn: fetchTemplates, staleTime: 60_000 });

  const grouped = (data ?? []).reduce<Record<string, TemplateRecord[]>>((acc, template) => {
    const key = template.category ?? "general";
    if (!acc[key]) acc[key] = [];
    acc[key].push(template);
    return acc;
  }, {});

  return (
    <section className="space-y-3 border-b border-slate-800 px-4 py-4">
      <header className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">Templates</h3>
        <button type="button" className="text-xs text-slate-400 hover:text-slate-200" onClick={() => refetch()}>
          Refresh
        </button>
      </header>
      {isLoading && <p className="text-xs text-slate-400">Loading starter templates…</p>}
      {isError && <p className="text-xs text-red-300">Templates unavailable. Configure Supabase or use the fallback seed.</p>}

      <div className="space-y-5 text-sm text-slate-200">
        {Object.entries(grouped).map(([category, templates]) => (
          <div key={category} className="space-y-2">
            <h4 className="text-[11px] uppercase tracking-[0.3em] text-slate-500">{category}</h4>
            <div className="grid grid-cols-2 gap-3">
              {templates.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  onClick={() =>
                    store.applyTemplate({
                      name: template.name,
                      layers: template.layers,
                      width: template.width ?? undefined,
                      height: template.height ?? undefined,
                      fields: template.fields ?? undefined
                    })
                  }
                  className="group flex flex-col gap-2 rounded-lg border border-slate-800 bg-slate-950/80 p-3 text-left transition hover:border-pitch-500/60 hover:bg-slate-900"
                >
                  <div className="relative h-24 w-full overflow-hidden rounded-md border border-slate-800 bg-slate-900">
                    {template.preview_url ? (
                      <img
                        src={template.preview_url}
                        alt={template.name}
                        className="h-full w-full object-cover transition group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950" />
                    )}
                    {template.aspect_ratio && (
                      <span className="absolute right-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-[10px] uppercase tracking-[0.3em] text-slate-200">
                        {template.aspect_ratio}
                      </span>
                    )}
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-100">{template.name}</span>
                    {template.subtype && (
                      <span className="block text-[10px] uppercase tracking-[0.3em] text-slate-500">{template.subtype}</span>
                    )}
                    {template.description && (
                      <p className="text-[11px] leading-relaxed text-slate-400">{template.description}</p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
});
