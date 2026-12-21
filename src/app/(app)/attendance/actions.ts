"use server";

import { revalidatePath } from "next/cache";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import type { PickerMember } from "@/types/db";

export type CheckInResult = {
  error: string | null;
  status?: "checked_in" | "already";
  checkedInAt?: string;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function searchMembers(query: string): Promise<PickerMember[]> {
  const ctx = await getAppContext();
  if (!ctx || ctx.role === "trainer") return [];
  const q = query.replace(/[%,()*\\"]/g, " ").trim().slice(0, 50);
  if (q.length < 2) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("members")
    .select("id, member_code, name, phone, paid_until, has_pt")
    .eq("is_archived", false)
    .or(`name.ilike.%${q}%,phone.ilike.%${q}%,member_code.ilike.%${q}%`)
    .order("name")
    .limit(8);
  return (data ?? []) as PickerMember[];
}

export async function checkIn(memberId: string): Promise<CheckInResult> {
  if (!UUID.test(memberId)) return { error: "Member not found." };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("check_in_member", { p_member_id: memberId });
  if (error) return { error: error.message };

  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.out_status) return { error: "Check-in failed. Please try again." };

  revalidatePath("/attendance");
  revalidatePath("/dashboard");
  return { error: null, status: row.out_status, checkedInAt: row.out_checked_in_at };
}

/** Owner only (enforced by the database). */
export async function undoCheckIn(attendanceId: string): Promise<{ error: string | null }> {
  if (!UUID.test(attendanceId)) return { error: "Check-in not found." };
  const supabase = await createClient();
  const { data, error } = await supabase.from("attendance").delete().eq("id", attendanceId).select("id");
  if (error) return { error: error.message };
  if (!data?.length) return { error: "Only the owner can remove a check-in." };

  revalidatePath("/attendance");
  revalidatePath("/dashboard");
  return { error: null };
}
