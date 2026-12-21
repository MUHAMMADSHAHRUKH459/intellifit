"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { todayISO } from "@/lib/utils";

export type StaffFormState = { error: string | null; savedAt?: number };

const ROLES = ["trainer", "reception", "cleaner", "other"];

export async function saveStaff(
  _prev: StaffFormState,
  formData: FormData
): Promise<StaffFormState> {
  const ctx = await getAppContext();
  if (ctx?.role !== "owner") return { error: "Only the owner can manage staff." };
  const id = String(formData.get("id") ?? "") || null;
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").replace(/\D/g, "");
  const role = String(formData.get("role") ?? "");
  const joinDate = String(formData.get("join_date") ?? "") || todayISO(ctx.timezone);
  const salary = Number.parseInt(String(formData.get("salary") ?? "0"), 10);
  const isActive = formData.get("is_active") === "on";

  if (name.length < 2) return { error: "Enter the staff member's name." };
  if (!ROLES.includes(role)) return { error: "Choose a role." };
  if (!Number.isInteger(salary) || salary < 0) return { error: "Enter a valid monthly salary." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(joinDate)) return { error: "Join date is not valid." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("save_staff", {
    p_id: id,
    p_name: name,
    p_phone: phone || null,
    p_role: role,
    p_join_date: joinDate,
    p_salary: salary,
    p_is_active: isActive,
  });

  if (error || !data) return { error: error?.message ?? "Could not save. Please try again." };

  revalidatePath("/staff");
  revalidatePath("/members");
  redirect(`/staff/${data}`);
}

export async function paySalary(
  _prev: StaffFormState,
  formData: FormData
): Promise<StaffFormState> {
  const ctx = await getAppContext();
  if (ctx?.role !== "owner") return { error: "Only the owner can record salaries." };
  const staffId = String(formData.get("staff_id") ?? "");
  const month = String(formData.get("month") ?? "");
  const amount = Number.parseInt(String(formData.get("amount") ?? ""), 10);
  const paidAt = String(formData.get("paid_at") ?? "") || todayISO(ctx.timezone);

  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return { error: "Choose the salary month." };
  if (!Number.isInteger(amount) || amount <= 0) return { error: "Enter a valid amount." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(paidAt)) return { error: "Date is not valid." };

  const supabase = await createClient();
  const { error } = await supabase.from("staff_salaries").insert({
    staff_id: staffId,
    month: `${month}-01`,
    amount,
    paid_at: paidAt,
  });

  if (error) {
    if (error.code === "23505") return { error: "Salary for that month is already recorded." };
    if (error.code === "42501") return { error: "Only the owner can record salaries." };
    return { error: error.message };
  }

  revalidatePath(`/staff/${staffId}`);
  revalidatePath("/staff");
  revalidatePath("/dashboard");
  return { error: null, savedAt: Date.now() };
}

export async function deleteSalary(id: string, staffId: string): Promise<{ error: string | null }> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("staff_salaries").delete().eq("id", id).select("id");

  if (error) return { error: error.message };
  if (!data?.length) return { error: "Only the owner can delete salary records." };

  revalidatePath(`/staff/${staffId}`);
  revalidatePath("/staff");
  revalidatePath("/dashboard");
  return { error: null };
}
