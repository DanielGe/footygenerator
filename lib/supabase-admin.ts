import { createClient } from "@supabase/supabase-js";

const shouldUseSupabase = (process.env.NEXT_PUBLIC_USE_SUPABASE ?? "true") !== "false";
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (shouldUseSupabase && (!supabaseUrl || !serviceRoleKey)) {
  console.warn(
    "Supabase credentials are incomplete. Upload endpoints will fall back to mock behaviour until SUPABASE_URL, anon key, and service role key are configured."
  );
}

export const supabaseAdmin =
  shouldUseSupabase && supabaseUrl && serviceRoleKey
    ? createClient(supabaseUrl, serviceRoleKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false
        }
      })
    : null;
