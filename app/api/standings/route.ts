import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { insertStanding, listStandings } from "@/app/api/_mock/database";

const supabasePreference = (process.env.NEXT_PUBLIC_USE_SUPABASE ?? "true") !== "false";
const supabaseEnabled =
  supabasePreference &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export async function GET() {
  if (!supabaseEnabled) {
    return NextResponse.json({ standings: listStandings() }, { status: 200 });
  }

  const { data, error } = await supabase
    .from("standings")
    .select("id, team_name, logo_url, played, wins, draws, losses, goals_for, goals_against, points")
    .order("points", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ standings: data ?? [] }, { status: 200 });
}

export async function POST(request: Request) {
  const payload = await request.json();

  if (!supabaseEnabled) {
    const record = insertStanding(payload);
    return NextResponse.json({ row: record }, { status: 201 });
  }

  const { data, error } = await supabase.from("standings").insert(payload).select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ row: data?.[0] }, { status: 201 });
}
