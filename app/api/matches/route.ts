import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { insertMatch, listMatches } from "@/app/api/_mock/database";

const supabasePreference = (process.env.NEXT_PUBLIC_USE_SUPABASE ?? "true") !== "false";
const supabaseEnabled =
  supabasePreference &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export async function GET() {
  if (!supabaseEnabled) {
    return NextResponse.json({ matches: listMatches() }, { status: 200 });
  }

  const { data, error } = await supabase
    .from("matches")
    .select("id, home_team, away_team, date, score_home, score_away, events")
    .order("date", { ascending: false })
    .limit(10);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ matches: data ?? [] }, { status: 200 });
}

export async function POST(request: Request) {
  const payload = await request.json();

  if (!supabaseEnabled) {
    const record = insertMatch(payload);
    return NextResponse.json({ match: record }, { status: 201 });
  }

  const { data, error } = await supabase.from("matches").insert(payload).select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ match: data?.[0] }, { status: 201 });
}
