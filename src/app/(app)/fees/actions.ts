"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export type FeeState = { error: string | null };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function receiveFee(_prev: FeeState, formData: FormData): Promise<FeeState> {
  const ctx = await getAppContext();
  if (!ctx) return { error: "Please sign in again." };
  if (ctx.role === "trainer") return { error: "Your role cannot receive fees." };

  const memberId = String(formData.get("member_id") ?? "");
  const amount = Number.parseInt(String(formData.get("amount") ?? ""), 10);
  const months = Number.parseInt(String(formData.get("months") ?? "1"), 10);
  const includeAdmission = formData.get("include_admission") === "on";
  const admission = includeAdmission ? Number.parseInt(String(formData.get("admission") ?? "0"), 10) : 0;
  const method = String(formData.get("method") ?? "cash");
  const note = String(formData.get("note") ?? "").trim().slice(0, 200);

  if (!UUID.test(memberId)) return { error: "Member not found." };
  if (!Number.isInteger(amount) || amount <= 0) return { error: "Enter a valid amount." };
  if (!Number.isInteger(admission) || admission < 0) return { error: "Enter a valid admission fee." };
  if (admission > amount) return { error: "The admission fee cannot be more than the total amount." };
  if (!Number.isInteger(months) || months < 1 || months > 24) return { error: "Months must be between 1 and 24." };
  if (!["cash", "card", "wallet", "bank"].includes(method)) return { error: "Choose a payment method." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("receive_fee", {
    p_member_id: memberId,
    p_amount: amount,
    p_method: method,
    p_months: months,
    p_note: note || null,
    p_admission: admission,
  });
  const row = Array.isArray(data) ? data[0] : data;
  if (error || !row) return { error: error?.message ?? "Could not save the payment." };

  revalidatePath("/fees");
  revalidatePath("/members");
  revalidatePath(`/members/${memberId}`);
  revalidatePath("/dashboard");
  redirect(`/fees/receipt/${row.out_payment_id}`);
}

export async function reversePayment(paymentId: string, reason: string): Promise<{ error: string | null }> {
  const ctx = await getAppContext();
  if (ctx?.role !== "owner") return { error: "Only the owner can reverse a payment." };
  if (!UUID.test(paymentId)) return { error: "Payment not found." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("reverse_payment", { p_payment_id: paymentId, p_reason: reason });
  if (error) return { error: error.message };

  revalidatePath("/fees");
  revalidatePath("/members", "layout");
  revalidatePath("/dashboard");
  return { error: null };
}
