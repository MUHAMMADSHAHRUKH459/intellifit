import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import OnboardingForms from "@/components/auth/OnboardingForms";
import { getAppContext } from "@/lib/session";

export const metadata: Metadata = { title: "Set up your gym" };

export default async function OnboardingPage() {
  if (await getAppContext()) redirect("/dashboard");
  return (
    <AuthShell title="Set up your gym" subtitle="Create a new gym, or join one with an invite code.">
      <OnboardingForms />
    </AuthShell>
  );
}
