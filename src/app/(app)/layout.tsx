import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import SubscriptionBanner from "@/components/layout/SubscriptionBanner";
import { getAppContext } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getAppContext();
  if (!ctx) redirect("/onboarding"); // signed in, but no gym yet
  return (
    <AppShell ctx={ctx} banner={<SubscriptionBanner ctx={ctx} />}>
      {children}
    </AppShell>
  );
}
