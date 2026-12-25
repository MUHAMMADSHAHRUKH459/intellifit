"use server";

import { revalidatePath } from "next/cache";
import { applyLogoChange } from "@/lib/gym-logo";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export type SettingsState = { error: string | null; savedAt?: number };

export async function saveSettings(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  const ctx = await getAppContext();
  if (ctx?.role !== "owner") return { error: "Only the owner can change settings." };

  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").replace(/[^\d+]/g, "");
  const address = String(formData.get("address") ?? "").trim();
  const monthlyFee = Number.parseInt(String(formData.get("monthly_fee") ?? ""), 10);
  const ptFee = Number.parseInt(String(formData.get("pt_fee") ?? ""), 10);
  const admissionFee = Number.parseInt(String(formData.get("admission_fee") ?? "0"), 10);
  const graceDays = Number.parseInt(String(formData.get("grace_days") ?? ""), 10);
  const currency = String(formData.get("currency") ?? "").trim().toUpperCase();
  const timezone = String(formData.get("timezone") ?? "").trim();
  const countryCode = String(formData.get("country_code") ?? "").replace(/\D/g, "");
  const codePrefix = String(formData.get("code_prefix") ?? "").trim().toUpperCase();

  if (name.length < 2) return { error: "Enter the gym name." };
  if (!Number.isInteger(monthlyFee) || monthlyFee <= 0) return { error: "Enter a valid monthly fee." };
  if (!Number.isInteger(ptFee) || ptFee < 0) return { error: "Enter a valid personal training fee (0 if none)." };
  if (!Number.isInteger(admissionFee) || admissionFee < 0) return { error: "Enter a valid admission fee (0 if none)." };
  if (!Number.isInteger(graceDays) || graceDays < 0 || graceDays > 60) return { error: "Grace days must be between 0 and 60." };
  if (!/^[A-Z0-9]{2,5}$/.test(codePrefix)) return { error: "Member ID prefix must be 2-5 letters or digits." };
  if (!/^[A-Z]{3}$/.test(currency)) return { error: "Choose a currency." };
  if (countryCode.length < 1 || countryCode.length > 4) return { error: "Enter the country calling code (e.g. 92)." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("gyms")
    .update({
      name,
      phone: phone || null,
      address: address || null,
      monthly_fee: monthlyFee,
      pt_fee: ptFee,
      admission_fee: admissionFee,
      grace_days: graceDays,
      currency,
      timezone,
      country_code: countryCode,
      code_prefix: codePrefix,
    })
    .eq("id", ctx.gymId)
    .select("id");

  if (error) return { error: error.message };
  if (!data?.length) return { error: "Could not save. Your subscription may have expired." };

  const logoError = await applyLogoChange(supabase, ctx.gymId, formData);
  if (logoError) return { error: `Settings saved, but the logo failed: ${logoError}` };

  revalidatePath("/", "layout");
  return { error: null, savedAt: Date.now() };
}
