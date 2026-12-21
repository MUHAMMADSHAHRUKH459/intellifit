"use server";

import { revalidatePath } from "next/cache";
import { EXPENSE_CATEGORIES } from "@/lib/expense-categories";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { todayISO } from "@/lib/utils";

export type ExpenseFormState = { error: string | null; savedAt?: number };

export async function addExpense(
  _prev: ExpenseFormState,
  formData: FormData
): Promise<ExpenseFormState> {
  const ctx = await getAppContext();
  if (ctx?.role !== "owner") return { error: "Only the owner can add expenses." };
  const category = String(formData.get("category") ?? "");
  const amount = Number.parseInt(String(formData.get("amount") ?? ""), 10);
  const date = String(formData.get("expense_date") ?? "") || todayISO(ctx.timezone);
  const description = String(formData.get("description") ?? "").trim().slice(0, 200);

  if (!(EXPENSE_CATEGORIES as readonly string[]).includes(category)) {
    return { error: "Choose a category." };
  }
  if (!Number.isInteger(amount) || amount <= 0) return { error: "Enter a valid amount." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Date is not valid." };

  const supabase = await createClient();
  const { error } = await supabase.from("expenses").insert({
    category,
    amount,
    expense_date: date,
    description: description || null,
  });

  if (error) {
    if (error.code === "42501") return { error: "Only the owner can add expenses." };
    return { error: error.message };
  }

  revalidatePath("/expenses");
  revalidatePath("/dashboard");
  return { error: null, savedAt: Date.now() };
}

export async function deleteExpense(id: string): Promise<{ error: string | null }> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("expenses").delete().eq("id", id).select("id");

  if (error) return { error: error.message };
  if (!data?.length) return { error: "Only the owner can delete expenses." };

  revalidatePath("/expenses");
  revalidatePath("/dashboard");
  return { error: null };
}
