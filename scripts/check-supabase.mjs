#!/usr/bin/env node
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !anon) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in the environment.");
  process.exit(1);
}

const client = createClient(url, anon, { auth: { persistSession: false } });

async function main() {
  try {
    const { error: connectionError } = await client.from("templates").select("id", { count: "exact", head: true }).limit(1);
    if (connectionError) throw connectionError;
    console.log("✅ Public client can reach Supabase tables.");
  } catch (error) {
    console.error("❌ Public client query failed:", error.message ?? error);
  }

  if (!serviceRole) {
    console.warn("⚠️ SUPABASE_SERVICE_ROLE_KEY not set. Skipping service-role checks.");
    return;
  }

  const admin = createClient(url, serviceRole, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });

  try {
    const bucket = process.env.SUPABASE_ASSETS_BUCKET || "assets";
    const { data, error } = await admin.storage.from(bucket).list(undefined, { limit: 1 });
    if (error) throw error;
    console.log(`✅ Storage bucket "${bucket}" reachable (${data?.length ?? 0} items listed).`);
  } catch (error) {
    console.error("❌ Storage service check failed:", error.message ?? error);
  }
}

main();
