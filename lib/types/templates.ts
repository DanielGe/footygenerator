export type TemplateAnimationPreset = {
  label: string;
  type: "score-reveal" | "league-table" | "sponsor-loop" | "hero-fade" | "none";
  settings: Record<string, unknown>;
};

export type TemplateField =
  | {
      id: string;
      label: string;
      type: "text" | "textarea" | "number" | "datetime";
      targetId: string;
      helperText?: string | null;
      placeholder?: string | null;
      defaultValue?: string | null;
    }
  | {
      id: string;
      label: string;
      type: "image";
      targetId: string;
      helperText?: string | null;
      mask?: "circle" | "square" | "diagonal";
      defaultValue?: string | null;
    }
  | {
      id: string;
      label: string;
      type: "list";
      targetIds: string[];
      helperText?: string | null;
      placeholders?: string[];
      defaultItems?: string[];
    };

export type TemplateRecord = {
  id: string;
  name: string;
  category: "sports" | "sponsor" | "general" | string;
  subtype: string | null;
  description: string | null;
  aspect_ratio: string | null;
  width: number | null;
  height: number | null;
  preview_url: string | null;
  animation_presets: TemplateAnimationPreset[] | null;
  fields: TemplateField[] | null;
  layers: ReturnType<import("fabric").Canvas["toJSON"]>;
  created_at: string;
};
