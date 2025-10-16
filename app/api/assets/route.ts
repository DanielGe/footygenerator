import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { insertAsset, listAssets } from "@/app/api/_mock/database";

const supabasePreference = (process.env.NEXT_PUBLIC_USE_SUPABASE ?? "true") !== "false";
const supabaseEnabled =
  supabasePreference &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");

  if (!supabaseEnabled) {
    return NextResponse.json({ assets: listAssets(category) }, { status: 200 });
  }

  let query = supabase.from("assets").select("id, name, category, tags, file_url").limit(100);

  if (category) {
    query = query.eq("category", category);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ assets: data }, { status: 200 });
}

export async function POST(request: Request) {
  const payload = await request.json();

  if (!supabaseEnabled) {
    const record = insertAsset(payload);
    return NextResponse.json({ asset: record }, { status: 201 });
  }

  const { data, error } = await supabase.from("assets").insert(payload).select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ asset: data?.[0] }, { status: 201 });
}
