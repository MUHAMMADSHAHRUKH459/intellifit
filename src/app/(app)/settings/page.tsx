import type { Metadata } from "next";
import { headers } from "next/headers";
import ExportSection from "@/components/settings/ExportSection";
import TeamManager, { type PendingInvite, type TeamUser } from "@/components/team/TeamManager";
import SettingsForm from "@/components/settings/SettingsForm";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAppContext, gymLogoUrl } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const ctx = (await getAppContext())!;
  if (ctx.role !== "owner") {
    return (
      <>
        <PageHeader title="Settings" />
        <Card className="text-sm text-muted-foreground">Only the owner can change settings.</Card>
      </>
    );
  }

  const supabase = await createClient();
  const [{ data }, usersRes, invitesRes, claims, h] = await Promise.all([
    supabase.from("gyms").select("phone, address, code_prefix, admission_fee").eq("id", ctx.gymId).maybeSingle(),
    supabase.from("profiles").select("id, full_name, role, is_active").order("created_at"),
    supabase
      .from("invites")
      .select("id, code, role, expires_at")
      .is("used_at", null)
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false }),
    supabase.auth.getClaims(),
    headers(),
  ]);
  const myId = claims.data?.claims.sub;
  const users = ((usersRes.data ?? []) as Omit<TeamUser, "isMe">[]).map((u) => ({ ...u, isMe: u.id === myId }));
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const siteUrl = host ? `${h.get("x-forwarded-proto") ?? "https"}://${host}` : "";
  const g = data as { phone: string | null; address: string | null; code_prefix: string; admission_fee: number } | null;

  return (
    <>
      <PageHeader title="Gym profile & settings" description="Your gym's name, logo, fees and preferences." />
      <div className="max-w-3xl">
        <SettingsForm
          logoUrl={gymLogoUrl(ctx.logoPath)}
          timezones={Intl.supportedValuesOf("timeZone")}
          values={{
            name: ctx.gymName,
            phone: g?.phone ?? "",
            address: g?.address ?? "",
            monthlyFee: ctx.monthlyFee,
            ptFee: ctx.ptFee,
            admissionFee: g?.admission_fee ?? 0,
            graceDays: ctx.graceDays,
            currency: ctx.currency,
            timezone: ctx.timezone,
            countryCode: ctx.countryCode,
            codePrefix: g?.code_prefix ?? "GYM",
          }}
        />
        <div className="mt-4">
          <TeamManager
            users={users}
            invites={(invitesRes.data ?? []) as PendingInvite[]}
            gymName={ctx.gymName}
            siteUrl={siteUrl}
            writable={ctx.writable}
          />
        </div>
        <div className="mt-4">
          <ExportSection />
        </div>
      </div>
    </>
  );
}
