import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GymRow, { type AdminGym } from "@/components/admin/GymRow";
import { Card, StatCard } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { daysBetween, parseDate, todayISO } from "@/lib/utils";

export const metadata: Metadata = { title: "Platform admin" };

interface Row {
  out_gym_id: string;
  out_name: string;
  out_created_at: string;
  out_plan: "trial" | "standard";
  out_subscription_until: string;
  out_is_suspended: boolean;
  out_members: number;
  out_owner_name: string | null;
  out_owner_phone: string | null;
}

export default async function AdminPage() {
  const ctx = (await getAppContext())!;
  if (!ctx.isPlatformAdmin) notFound();

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_list_gyms");
  const today = todayISO(ctx.timezone);
  const todayDate = parseDate(today);

  const gyms: AdminGym[] = ((data ?? []) as Row[]).map((r) => ({
    id: r.out_gym_id,
    name: r.out_name,
    created_at: r.out_created_at,
    plan: r.out_plan,
    until: r.out_subscription_until,
    suspended: r.out_is_suspended,
    members: Number(r.out_members),
    owner: r.out_owner_name,
    phone: r.out_owner_phone,
    daysLeft: daysBetween(todayDate, parseDate(r.out_subscription_until)),
  }));

  const live = (g: AdminGym) => !g.suspended && g.daysLeft >= 0;
  const paid = gyms.filter((g) => g.plan === "standard" && live(g)).length;
  const trials = gyms.filter((g) => g.plan === "trial" && live(g)).length;
  const lapsed = gyms.filter((g) => !live(g)).length;
  const soon = gyms.filter((g) => live(g) && g.daysLeft <= 7).length;

  return (
    <>
      <PageHeader title="Platform admin" description="All gyms using IntelliFit" />
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <StatCard label="Paying gyms" value={String(paid)} hint={`${gyms.length} gyms in total`} />
        <StatCard label="On trial" value={String(trials)} />
        <StatCard label="Ending within 7 days" value={String(soon)} />
        <StatCard label="Expired / suspended" value={String(lapsed)} />
      </div>

      <Card className="mt-4 p-0">
        {error ? (
          <p className="p-5 text-sm text-danger">Could not load gyms: {error.message}</p>
        ) : gyms.length === 0 ? (
          <p className="p-5 text-sm text-muted-foreground">No gyms yet.</p>
        ) : (
          <ul className="divide-y">
            {gyms.map((g) => (
              <GymRow key={g.id} gym={g} today={today} />
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
