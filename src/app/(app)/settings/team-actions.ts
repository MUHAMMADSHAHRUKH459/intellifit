"use server";

import { revalidatePath } from "next/cache";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function createInvite(role: string): Promise<{ error: string | null; code?: string }> {
  const ctx = await getAppContext();
  if (ctx?.role !== "owner") return { error: "Only the owner can invite users." };
  if (role !== "reception" && role !== "trainer") return { error: "Choose a role." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_invite", { p_role: role });
  if (error || !data) return { error: error?.message ?? "Could not create the invite." };

  revalidatePath("/settings");
  return { error: null, code: String(data) };
}

export async function updateTeamMember(
  id: string,
  changes: { role?: string; isActive?: boolean }
): Promise<{ error: string | null }> {
  const ctx = await getAppContext();
  if (ctx?.role !== "owner") return { error: "Only the owner can manage users." };
  if (!UUID.test(id)) return { error: "User not found." };

  const supabase = await createClient();
  const { data: me } = await supabase.auth.getClaims();
  if (me?.claims.sub === id) return { error: "You cannot change your own account here." };

  const update: { role?: string; is_active?: boolean } = {};
  if (changes.role !== undefined) {
    if (changes.role !== "reception" && changes.role !== "trainer") return { error: "Invalid role." };
    update.role = changes.role;
  }
  if (changes.isActive !== undefined) update.is_active = changes.isActive;

  const { data, error } = await supabase.from("profiles").update(update).eq("id", id).neq("role", "owner").select("id");
  if (error) return { error: error.message };
  if (!data?.length) return { error: "Could not update this user." };

  revalidatePath("/settings");
  return { error: null };
}
