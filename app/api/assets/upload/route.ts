import { NextResponse } from "next/server";
import { Buffer } from "node:buffer";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { insertAsset } from "@/app/api/_mock/database";

export const runtime = "nodejs";

const supabasePreference = (process.env.NEXT_PUBLIC_USE_SUPABASE ?? "true") !== "false";
const supabaseEnabled =
  supabasePreference &&
  Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );

const bucketName = process.env.SUPABASE_ASSETS_BUCKET ?? "assets";

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");
  const category = (formData.get("category") as string | null) ?? "general";
  const name = (formData.get("name") as string | null) ?? (file instanceof File ? file.name : "Untitled Asset");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }

  if (!supabaseEnabled || !supabaseAdmin) {
    // Fall back to in-memory mock storage.
    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    const mime = file.type || "application/octet-stream";
    const dataUrl = `data:${mime};base64,${base64}`;
    const asset = insertAsset({
      name,
      category,
      tags: ["upload"],
      file_url: dataUrl
    });
    return NextResponse.json({ asset, mock: true }, { status: 201 });
  }

  const rawBuffer = Buffer.from(await file.arrayBuffer());
  const extension = file.name.includes(".") ? file.name.split(".").pop() : undefined;
  const timestamp = Date.now();
  const randomSuffix = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : Math.random().toString(36).slice(2);
  const storagePath = `${timestamp}-${randomSuffix}${extension ? `.${extension}` : ""}`;

  const { error: uploadError } = await supabaseAdmin.storage
    .from(bucketName)
    .upload(storagePath, rawBuffer, {
      contentType: file.type || "application/octet-stream",
      upsert: false
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const {
    data: { publicUrl }
  } = supabaseAdmin.storage.from(bucketName).getPublicUrl(storagePath);
  const assetUrl = `${publicUrl}?download=1`;

  const { data, error } = await supabaseAdmin
    .from("assets")
    .insert({
      name,
      category,
      tags: ["upload"],
      file_url: assetUrl
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ asset: data }, { status: 201 });
}
