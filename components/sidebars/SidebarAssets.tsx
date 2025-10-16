"use client";

import { useCallback, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { observer } from "mobx-react-lite";
import { useCanvasStore } from "@/lib/stores/useCanvasStore";
import { useDropzone } from "react-dropzone";

type Asset = {
  id: string;
  name: string;
  category: string;
  file_url: string;
  tags?: string[];
};

const categories = [
  { id: "all", label: "All" },
  { id: "football", label: "Football" },
  { id: "sponsor", label: "Sponsors" },
  { id: "general", label: "General" }
];

async function fetchAssets(category: string) {
  const params = category === "all" ? "" : `?category=${category}`;
  const response = await fetch(`/api/assets${params}`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Failed to load assets");
  }
  const payload = (await response.json()) as { assets: Asset[] };
  return payload.assets;
}

const fileToDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });

const supabaseConfigured =
  (process.env.NEXT_PUBLIC_USE_SUPABASE ?? "true") !== "false" &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export const SidebarAssets = observer(() => {
  const store = useCanvasStore();
  const [category, setCategory] = useState<string>("all");
  const [uploads, setUploads] = useState<Asset[]>([]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["assets", category],
    queryFn: () => fetchAssets(category),
    staleTime: 60_000
  });

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const created: Asset[] = [];

      for (const file of acceptedFiles) {
        try {
          if (supabaseConfigured) {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("name", file.name);
            const resolvedCategory = category === "all" ? "general" : category;
            formData.append("category", resolvedCategory);

            const response = await fetch("/api/assets/upload", {
              method: "POST",
              body: formData
            });

            if (!response.ok) {
              throw new Error(await response.text());
            }

            const payload = (await response.json()) as { asset: Asset; mock?: boolean };
            const asset = payload.asset;
            created.push(asset);

            if (payload.mock) {
              await store.addImageFromFile(file);
            } else {
              await store.addImageFromUrl(asset.file_url, asset.name);
            }
          } else {
            const dataUrl = await fileToDataUrl(file);
            const asset: Asset = {
              id: crypto.randomUUID?.() ?? Math.random().toString(36).slice(2),
              name: file.name,
              category: "general",
              file_url: dataUrl,
              tags: ["upload"]
            };
            created.push(asset);
            await store.addImageFromFile(file);
          }
        } catch (error) {
          console.warn("Failed to process upload", error);
        }
      }

      if (created.length) {
        setUploads((prev) => [...created, ...prev]);
        setCategory("all");
        if (supabaseConfigured) {
          void refetch();
        }
      }
    },
    [category, refetch, store]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ accept: { "image/*": [] }, multiple: true, onDrop });

  const filterByCategory = useCallback(
    (items: Asset[]) => {
      if (category === "all") return items;
      return items.filter((item) => item.category === category);
    },
    [category]
  );

  const remoteAssets = filterByCategory(data ?? []);
  const uploadedAssets = filterByCategory(uploads);
  const assetsToRender = [...uploadedAssets, ...remoteAssets];

  return (
    <section className="space-y-4 px-4 py-4">
      <header className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">Assets</h3>
        <button type="button" className="text-xs text-slate-400 hover:text-slate-200" onClick={() => refetch()}>
          Refresh
        </button>
      </header>
      <nav className="grid grid-cols-2 gap-2 text-sm text-slate-300">
        {categories.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setCategory(item.id)}
            className={`rounded-md border px-2 py-1 transition ${
              category === item.id
                ? "border-pitch-500 bg-pitch-500/10 text-white"
                : "border-slate-800 bg-slate-950/80 hover:border-pitch-400/60"
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div
        {...getRootProps({ className: "cursor-pointer rounded-xl border border-dashed border-slate-700 bg-slate-950/70 p-4 text-center text-xs transition hover:border-pitch-400/80" })}
      >
        <input {...getInputProps()} />
        {isDragActive ? (
          <p className="text-pitch-200">Drop images to add them to your library and canvas.</p>
        ) : (
          <p className="text-slate-400">
            Drag assets here or click to browse. Uploaded images stay in this session and are added to the canvas automatically.
          </p>
        )}
      </div>

      {isLoading && <p className="text-xs text-slate-400">Loading assets…</p>}
      {isError && (
        <p className="text-xs text-red-300">
          Could not load assets. Check Supabase credentials or use the provided sample data.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        {assetsToRender.map((asset) => (
          <button
            key={asset.id}
            type="button"
            onClick={() => store.addImageFromUrl(asset.file_url, asset.name)}
            className="group flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-left transition hover:border-pitch-500/70 hover:bg-slate-900"
          >
            <div className="relative aspect-square overflow-hidden rounded-lg border border-slate-800 bg-slate-900">
              <img
                src={asset.file_url}
                alt={asset.name}
                className="h-full w-full object-contain transition group-hover:scale-105"
                loading="lazy"
              />
              {asset.tags?.includes("upload") && (
                <span className="absolute right-1 top-1 rounded-full bg-pitch-500/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-950">
                  New
                </span>
              )}
            </div>
            <span className="text-xs font-medium text-slate-200">{asset.name}</span>
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-dashed border-slate-700 bg-slate-950/60 p-3 text-center text-xs text-slate-400">
        Drag assets onto the canvas or use Upload Image in the toolbar to add custom graphics.
      </div>
    </section>
  );
});
