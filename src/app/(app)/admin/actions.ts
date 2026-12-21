"use server";

import { revalidatePath } from "next/cache";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function setSubscription(
  gymId: string,
  plan: string,
  until: string,
  suspended: boolean
): Promise<{ error: string | null }> {
  const ctx = await getAppContext();
  if (!ctx?.isPlatformAdmin) return { error: "Not allowed." };
  if (!UUID.test(gymId)) return { error: "Gym not found." };
  if (plan !== "trial" && plan !== "standard") return { error: "Invalid plan." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(until)) return { error: "Enter a valid date." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_subscription", {
    p_gym_id: gymId,
    p_plan: plan,
    p_until: until,
    p_suspended: suspended,
  });
  if (error) return { error: error.message };

  revalidatePath("/admin");
  return { error: null };
}
