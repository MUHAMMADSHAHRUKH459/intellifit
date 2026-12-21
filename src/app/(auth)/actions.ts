"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { COUNTRIES } from "@/lib/constants";
import { applyLogoChange } from "@/lib/gym-logo";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error: string | null; notice?: string | null };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!EMAIL.test(email) || !password) return { error: "Enter your email and password." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.code === "email_not_confirmed") return { error: "Please confirm your email first. Check your inbox." };
    return { error: "Incorrect email or password." };
  }
  redirect("/dashboard");
}

export async function signup(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!EMAIL.test(email)) return { error: "Enter a valid email address." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };

  const h = await headers();
  const origin = h.get("origin") ?? `https://${h.get("host")}`;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error) return { error: error.message };

  // Signed in straight away (email confirmation off) -> continue to onboarding
  if (data.session) redirect("/onboarding");
  return { error: null, notice: "Check your email and click the confirmation link to finish signing up." };
}

export async function createGym(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const gymName = String(formData.get("gym_name") ?? "").trim();
  const ownerName = String(formData.get("owner_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").replace(/\D/g, "");
  const country = COUNTRIES.find((c) => c.name === String(formData.get("country") ?? "")) ?? COUNTRIES[0];
  const monthlyFee = Number.parseInt(String(formData.get("monthly_fee") ?? ""), 10);
  const ptFee = Number.parseInt(String(formData.get("pt_fee") ?? "0"), 10);

  if (gymName.length < 2) return { error: "Enter your gym name." };
  if (ownerName.length < 2) return { error: "Enter your name." };
  if (!Number.isInteger(monthlyFee) || monthlyFee <= 0) return { error: "Enter your monthly membership fee." };
  if (!Number.isInteger(ptFee) || ptFee < 0) return { error: "Enter the personal training fee (0 if you do not offer it)." };

  const supabase = await createClient();
  const { data: gymId, error } = await supabase.rpc("create_gym", {
    p_gym_name: gymName,
    p_owner_name: ownerName,
    p_phone: phone || null,
    p_monthly_fee: monthlyFee,
    p_pt_fee: ptFee,
    p_currency: country.currency,
    p_timezone: country.timezone,
    p_country_code: country.code,
  });
  if (error || !gymId) return { error: error?.message ?? "Could not create the gym. Please try again." };

  await applyLogoChange(supabase, gymId as string, formData); // a failed logo never blocks the signup
  redirect("/dashboard");
}

export async function joinGym(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const code = String(formData.get("code") ?? "").trim();
  const name = String(formData.get("full_name") ?? "").trim();
  if (code.length < 4) return { error: "Enter the invite code." };
  if (name.length < 2) return { error: "Enter your name." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("join_gym", { p_code: code, p_full_name: name });
  if (error) return { error: error.message };
  redirect("/dashboard");
}

export async function requestPasswordReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL.test(email)) return { error: "Enter a valid email address." };

  const h = await headers();
  const origin = h.get("origin") ?? `https://${h.get("host")}`;

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });
  if (error && error.status === 429) return { error: "Too many requests. Please wait a few minutes and try again." };

  // Same message whether or not the email exists, so nobody can check who has an account
  return { error: null, notice: "If an account exists for that email, a reset link is on its way. Check your inbox and spam folder." };
}

export async function updatePassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (password !== confirm) return { error: "The two passwords do not match." };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return { error: "This reset link has expired. Please request a new one." };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };
  redirect("/dashboard");
}
