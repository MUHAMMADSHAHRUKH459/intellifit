import type { SupabaseClient } from "@supabase/supabase-js";

const BUCKET = "gym-logos";

/** Uploads or removes the gym logo based on the submitted form. Returns an error message or null. */
export async function applyLogoChange(
  supabase: SupabaseClient,
  gymId: string,
  formData: FormData
): Promise<string | null> {
  const file = formData.get("logo");
  const remove = formData.get("remove_logo") === "1";
  const hasNew = file instanceof File && file.size > 0;
  if (!hasNew && !remove) return null;

  const { data } = await supabase.from("gyms").select("logo_path").eq("id", gymId).maybeSingle();
  const oldPath = (data as { logo_path: string | null } | null)?.logo_path ?? null;

  let newPath: string | null = null;
  if (hasNew) {
    if (file.size > 900 * 1024) return "Logo is too large.";
    newPath = `${gymId}/logo-${Date.now()}.png`;
    const { error } = await supabase.storage.from(BUCKET).upload(newPath, file, { contentType: "image/png", upsert: false });
    if (error) return `Logo upload failed: ${error.message}`;
  }

  const { error: updErr } = await supabase.from("gyms").update({ logo_path: newPath }).eq("id", gymId);
  if (updErr) return `Logo could not be saved: ${updErr.message}`;

  if (oldPath) await supabase.storage.from(BUCKET).remove([oldPath]);
  return null;
}
