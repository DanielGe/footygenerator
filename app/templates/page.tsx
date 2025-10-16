import Link from "next/link";
import { listTemplates } from "@/app/api/_mock/database";
import { supabase } from "@/lib/supabase";
import type { TemplateRecord } from "@/lib/types/templates";

const supabaseEnabled = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function loadTemplates(): Promise<TemplateRecord[]> {
  if (!supabaseEnabled) {
    return listTemplates();
  }

  const { data, error } = await supabase
    .from("templates")
    .select("id, name, category, subtype, description, aspect_ratio, width, height, preview_url, animation_presets, fields, layers, created_at")
    .order("created_at", { ascending: false })
    .limit(32);

  if (error || !data) {
    console.warn("Failed to load templates from Supabase, falling back to seeds", error?.message);
    return listTemplates();
  }

  return data as TemplateRecord[];
}

function groupTemplates(templates: TemplateRecord[]) {
  return templates.reduce<Record<string, TemplateRecord[]>>((acc, template) => {
    const key = template.category ?? "general";
    if (!acc[key]) acc[key] = [];
    acc[key].push(template);
    return acc;
  }, {});
}

export default async function TemplatesPage() {
  const templates = await loadTemplates();
  const grouped = groupTemplates(templates);

  return (
    <main className="min-h-screen bg-slate-950 px-8 py-16">
      <div className="mx-auto flex max-w-5xl flex-col gap-12">
        <header className="flex flex-col gap-3 text-center">
          <span className="text-xs uppercase tracking-[0.4em] text-pitch-300">Template Browser</span>
          <h1 className="text-4xl font-bold text-slate-100">Modular blueprints for every football moment.</h1>
          <p className="text-base text-slate-400">
            Choose a preset, drop in dynamic data, and export in the right aspect ratio for Instagram, TikTok, X, or
            print.
          </p>
        </header>
        <section className="space-y-8">
          {Object.entries(grouped).map(([category, items]) => (
            <div key={category} className="rounded-3xl border border-slate-800 bg-slate-900/60 p-8">
              <div className="flex flex-col gap-2">
                <h2 className="text-2xl font-semibold text-slate-100">{category.toUpperCase()}</h2>
                <p className="text-sm text-slate-400">Pre-styled canvases with Fabric layers ready to remix.</p>
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {items.map((template) => (
                  <article key={template.id} className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
                    <div className="aspect-[4/5] rounded-xl border border-dashed border-slate-800 bg-slate-900" />
                    <h3 className="mt-3 text-sm font-medium text-slate-100">{template.name}</h3>
                    {template.subtype && (
                      <p className="text-[11px] uppercase tracking-[0.3em] text-slate-500">{template.subtype}</p>
                    )}
                    <Link
                      href={`/editor?template=${template.id}`}
                      className="mt-3 inline-flex items-center justify-center rounded-md bg-pitch-500 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-white hover:bg-pitch-400"
                    >
                      Load in Editor
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
