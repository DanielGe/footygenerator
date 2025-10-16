"use client";

import { useMemo } from "react";
import { observer } from "mobx-react-lite";
import { useCanvasStore } from "@/lib/stores/useCanvasStore";
import type { TemplateField } from "@/lib/types/templates";

const renderTextInput = (
  field: TemplateField & { type: "text" | "textarea" | "number" | "datetime" },
  value: string,
  onChange: (value: string) => void
) => {
  if (field.type === "textarea") {
    return (
      <textarea
        value={value}
        placeholder={field.placeholder ?? ""}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-[72px] w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-200"
      />
    );
  }

  if (field.type === "datetime") {
    return (
      <input
        type="datetime-local"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-200"
      />
    );
  }

  return (
    <input
      type={field.type === "number" ? "number" : "text"}
      value={value}
      placeholder={field.placeholder ?? ""}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-200"
    />
  );
};

export const TemplateDataPanel = observer(() => {
  const store = useCanvasStore();
  const fields = store.currentTemplateFields;

  const values = useMemo(() => {
    const map: Record<string, unknown> = {};
    fields.forEach((field) => {
      map[field.id] = store.getTemplateFieldValue(field);
    });
    return map;
  }, [fields, store]);

  if (!fields.length) {
    return (
      <section className="space-y-3 px-4 py-4">
        <h3 className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">Template Data</h3>
        <p className="text-xs text-slate-500">Select a pre-built template to unlock quick data entry.</p>
      </section>
    );
  }

  return (
    <section className="space-y-4 px-4 py-4">
      <header className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">Template Data</h3>
      </header>
      <div className="space-y-4 text-xs text-slate-200">
        {fields.map((field) => {
          if (field.type === "list") {
            const listValues = (values[field.id] as string[]) ?? field.defaultItems ?? [];
            return (
              <div key={field.id} className="space-y-2">
                <span className="text-[10px] uppercase tracking-[0.3em] text-slate-500">{field.label}</span>
                <div className="space-y-2">
                  {field.targetIds.map((targetId, index) => (
                    <input
                      key={targetId}
                      type="text"
                      value={listValues[index] ?? ""}
                      placeholder={field.placeholders?.[index] ?? `Item ${index + 1}`}
                      onChange={(event) => {
                        const next = [...listValues];
                        next[index] = event.target.value;
                        store.updateTemplateField(field.id, next);
                      }}
                      className="w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-200"
                    />
                  ))}
                </div>
                {field.helperText && <p className="text-[11px] text-slate-500">{field.helperText}</p>}
              </div>
            );
          }

          if (field.type === "image") {
            return (
              <div key={field.id} className="space-y-2">
                <span className="text-[10px] uppercase tracking-[0.3em] text-slate-500">{field.label}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      void store.updateTemplateImageField(field.id, file);
                      event.target.value = "";
                    }
                  }}
                  className="w-full text-xs text-slate-200"
                />
                {field.helperText && <p className="text-[11px] text-slate-500">{field.helperText}</p>}
              </div>
            );
          }

          const value = String(values[field.id] ?? field.defaultValue ?? "");
          return (
            <div key={field.id} className="space-y-2">
              <span className="text-[10px] uppercase tracking-[0.3em] text-slate-500">{field.label}</span>
              {renderTextInput(field, value, (nextValue) => store.updateTemplateField(field.id, nextValue))}
              {field.helperText && <p className="text-[11px] text-slate-500">{field.helperText}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
});
