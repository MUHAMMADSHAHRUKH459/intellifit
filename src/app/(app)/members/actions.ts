"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { applyPhotoChange } from "@/lib/member-photo";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { todayISO } from "@/lib/utils";

export type FormState = { error: string | null };

function readFields(formData: FormData) {
  return {
    name: String(formData.get("name") ?? "").trim(),
    fatherName: String(formData.get("father_name") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").replace(/\D/g, ""),
    hasPT: formData.get("has_pt") === "on",
    trainerId: String(formData.get("trainer_id") ?? ""),
  };
}

function validate(f: ReturnType<typeof readFields>): string | null {
  if (f.name.length < 2) return "Enter the member's name.";
  if (f.phone.length < 10 || f.phone.length > 13) return "Enter a valid phone number (e.g. 03001234567).";
  return null;
}

export async function createMember(_prev: FormState, formData: FormData): Promise<FormState> {
  const ctx = await getAppContext();
  if (!ctx) return { error: "Please sign in again." };

  const f = readFields(formData);
  const joinDate = String(formData.get("join_date") ?? "") || todayISO(ctx.timezone);
  const invalid = validate(f);
  if (invalid) return { error: invalid };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(joinDate)) return { error: "Join date is not valid." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("members")
    .insert({
      name: f.name,
      father_name: f.fatherName || null,
      phone: f.phone,
      join_date: joinDate,
      paid_until: joinDate, // no fee paid yet
      has_pt: f.hasPT,
      trainer_id: f.hasPT && f.trainerId ? f.trainerId : null,
    })
    .select("id")
    .single();

  if (error || !data) {
    if (error?.code === "42501") {
      return { error: ctx.writable ? "Your role cannot add members." : "Your subscription has expired. Please renew to add members." };
    }
    return { error: `Could not save member. ${error?.message ?? ""}`.trim() };
  }

  await applyPhotoChange(supabase, data.id, formData); // a failed photo never blocks saving the member

  revalidatePath("/members");
  redirect(`/members/${data.id}`);
}

export async function updateMember(_prev: FormState, formData: FormData): Promise<FormState> {
  const id = String(formData.get("id") ?? "");
  const f = readFields(formData);
  if (!id) return { error: "Member not found." };
  const invalid = validate(f);
  if (invalid) return { error: invalid };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("members")
    .update({
      name: f.name,
      father_name: f.fatherName || null,
      phone: f.phone,
      has_pt: f.hasPT,
      trainer_id: f.hasPT && f.trainerId ? f.trainerId : null,
    })
    .eq("id", id)
    .select("id");

  if (error) return { error: `Could not save changes. ${error.message}` };
  if (!data?.length) return { error: "You are not allowed to edit this member, or your subscription has expired." };

  const photoError = await applyPhotoChange(supabase, id, formData);
  if (photoError) return { error: `Details saved, but the photo failed: ${photoError}` };

  revalidatePath("/members");
  revalidatePath(`/members/${id}`);
  redirect(`/members/${id}`);
}

/** "Delete" archives the member: they leave every list, but payment history is kept for the records. */
export async function deleteMember(id: string): Promise<{ error: string | null }> {
  const ctx = await getAppContext();
  if (ctx?.role !== "owner") return { error: "Only the owner can delete members." };

  const supabase = await createClient();
  const { data, error } = await supabase.from("members").update({ is_archived: true }).eq("id", id).select("id");

  if (error) return { error: error.message };
  if (!data?.length) return { error: "Could not delete. Your subscription may have expired." };

  revalidatePath("/members");
  revalidatePath("/dashboard");
  redirect("/members");
}
