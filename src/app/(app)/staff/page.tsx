import { Phone, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatMoney } from "@/lib/utils";
import type { StaffRow } from "@/types/db";

export const metadata: Metadata = { title: "Staff" };

const ROLE_LABEL: Record<string, string> = {
  trainer: "Trainer",
  reception: "Reception",
  cleaner: "Cleaner",
  other: "Other",
};

export default async function StaffPage() {
  const supabase = await createClient();
  const ctx = (await getAppContext())!;
  const isOwner = ctx.role === "owner";

  const [staffRes, ptRes, payRes] = await Promise.all([
    supabase
      .from("staff")
      .select("id, name, phone, role, join_date, is_active")
      .order("is_active", { ascending: false })
      .order("name"),
    supabase.from("members").select("trainer_id").eq("is_archived", false).eq("has_pt", true).not("trainer_id", "is", null),
    isOwner ? supabase.from("staff_pay").select("staff_id, monthly_salary") : Promise.resolve({ data: [] }),
  ]);

  const staff = (staffRes.data ?? []) as StaffRow[];
  const clients = new Map<string, number>();
  for (const r of (ptRes.data ?? []) as { trainer_id: string }[]) {
    clients.set(r.trainer_id, (clients.get(r.trainer_id) ?? 0) + 1);
  }
  const salary = new Map(
    ((payRes.data ?? []) as { staff_id: string; monthly_salary: number }[]).map((r) => [r.staff_id, r.monthly_salary])
  );

  return (
    <>
      <PageHeader
        title="Staff"
        description={`${staff.filter((s) => s.is_active).length} active · trainers, reception and others`}
        actions={
          isOwner && (
            <Link href="/staff/new" className={buttonClasses()}>
              <Plus className="size-4" /> Add staff
            </Link>
          )
        }
      />

      {staff.length === 0 ? (
        <Card className="text-sm text-muted-foreground">No staff added yet.</Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {staff.map((s) => (
            <Link key={s.id} href={`/staff/${s.id}`} className="block">
              <Card className="flex items-center gap-4 transition-colors hover:bg-muted/50">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-soft text-lg font-bold text-primary-soft-foreground">
                  {s.name.trim().charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate font-semibold">{s.name}</span>
                    <Badge tone={s.is_active ? "success" : "neutral"}>{s.is_active ? "Active" : "Left"}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {ROLE_LABEL[s.role]}
                    {s.role === "trainer" && ` · ${clients.get(s.id) ?? 0} PT clients`}
                    {isOwner && salary.has(s.id) && ` · ${formatMoney(salary.get(s.id)!, ctx.currency)}/mo`}
                  </p>
                  <p className="flex items-center gap-2 text-xs text-muted-foreground">
                    {s.phone && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="size-3" /> {s.phone}
                      </span>
                    )}
                    <span>Joined {formatDate(s.join_date)}</span>
                  </p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
