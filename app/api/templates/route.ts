import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { insertTemplate, listTemplates } from "@/app/api/_mock/database";

const supabasePreference = (process.env.NEXT_PUBLIC_USE_SUPABASE ?? "true") !== "false";
const supabaseEnabled =
  supabasePreference &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!supabaseEnabled) {
    const templates = listTemplates();
    if (id) {
      const template = templates.find((item) => item.id === id);
      if (!template) {
        return NextResponse.json({ error: "Template not found" }, { status: 404 });
      }
      return NextResponse.json({ template }, { status: 200 });
    }
    return NextResponse.json({ templates }, { status: 200 });
  }

  let query = supabase
    .from("templates")
    .select(
      "id, name, category, subtype, description, aspect_ratio, width, height, preview_url, animation_presets, fields, layers, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(24);

  if (id) {
    query = query.eq("id", id).limit(1);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (id) {
    const [template] = data ?? [];
    if (!template) {
      return NextResponse.json({ error: "Template not found" }, { status: 404 });
    }
    return NextResponse.json({ template }, { status: 200 });
  }

  return NextResponse.json({ templates: data }, { status: 200 });
}

export async function POST(request: Request) {
  const payload = await request.json();

  if (!supabaseEnabled) {
    const record = insertTemplate(payload);
    return NextResponse.json({ template: record }, { status: 201 });
  }

  const { data, error } = await supabase.from("templates").insert(payload).select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ template: data?.[0] }, { status: 201 });
}
