import { config } from "dotenv";
config({ path: ".env.local" });

async function run() {
  const { templates } = await import("@/app/api/_mock/database");
  const { supabaseAdmin } = await import("@/lib/supabase-admin");

  if (!supabaseAdmin) {
    console.error("Supabase admin client is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
    process.exit(1);
  }

  const payloads = templates.map((template) => ({
    id: template.id,
    name: template.name,
    category: template.category,
    subtype: template.subtype,
    description: template.description,
    aspect_ratio: template.aspect_ratio,
    width: template.width,
    height: template.height,
    preview_url: template.preview_url,
    animation_presets: template.animation_presets,
    fields: template.fields,
    layers: template.layers,
    created_at: template.created_at
  }));

  const { data, error } = await supabaseAdmin
    .from("templates")
    .upsert(payloads, { onConflict: "id" })
    .select("id");

  if (error) {
    console.error("Failed to upsert templates", error.message ?? error);
    process.exit(1);
  }

  console.log(`Upserted ${data?.length ?? payloads.length} templates to Supabase.`);
}

run().then(() => process.exit(0));
