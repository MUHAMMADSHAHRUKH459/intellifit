import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export interface AppContext {
  fullName: string;
  role: "owner" | "reception" | "trainer";
  gymId: string;
  gymName: string;
  logoPath: string | null;
  timezone: string;
  countryCode: string;
  currency: string;
  monthlyFee: number;
  ptFee: number;
  graceDays: number;
  plan: "trial" | "standard";
  subscriptionUntil: string;
  writable: boolean;
  isPlatformAdmin: boolean;
}

/** The signed-in user's profile and gym. Null when signed out or when the user has no gym yet. */
export const getAppContext = cache(async (): Promise<AppContext | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("app_context");
  const r = Array.isArray(data) ? data[0] : data;
  if (error || !r) return null;
  return {
    fullName: r.out_full_name,
    role: r.out_role,
    gymId: r.out_gym_id,
    gymName: r.out_gym_name,
    logoPath: r.out_logo_path,
    timezone: r.out_timezone,
    countryCode: r.out_country_code,
    currency: r.out_currency,
    monthlyFee: r.out_monthly_fee,
    ptFee: r.out_pt_fee,
    graceDays: r.out_grace_days,
    plan: r.out_plan,
    subscriptionUntil: r.out_subscription_until,
    writable: r.out_writable,
    isPlatformAdmin: r.out_is_platform_admin,
  };
});

/** Public URL of a gym's logo (the gym-logos bucket is public). */
export function gymLogoUrl(path: string | null): string | null {
  if (!path) return null;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/gym-logos/${path}`;
}
