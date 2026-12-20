import { getSupabaseClient } from "@/lib/supabaseClient";

export async function uploadMediaToSupabase(
  file: File,
  folder: "products" | "categories" | "collections" | "hero"
): Promise<{ url: string; usedStorage: boolean; error?: string }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { url: "", usedStorage: false, error: "Supabase client not configured." };
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const filePath = `${folder}/${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from("velora-media")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    return { url: "", usedStorage: false, error: uploadError.message };
  }

  const { data } = supabase.storage.from("velora-media").getPublicUrl(filePath);
  return { url: data.publicUrl, usedStorage: true };
}
