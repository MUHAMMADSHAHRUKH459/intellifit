import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import StaffForm from "@/components/staff/StaffForm";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { todayISO } from "@/lib/utils";
import type { StaffRow } from "@/types/db";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditStaffPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const supabase = await createClient();
  const ctx = (await getAppContext())!;
  const isOwner = ctx.role === "owner";

  const [staffRes, payRes] = await Promise.all([
    supabase.from("staff").select("id, name, phone, role, join_date, is_active").eq("id", id).maybeSingle(),
    isOwner ? supabase.from("staff_pay").select("monthly_salary").eq("staff_id", id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const s = staffRes.data as StaffRow | null;
  if (!s) notFound();

  return (
    <>
      <Link href={`/staff/${id}`} className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back
      </Link>
      <PageHeader title="Edit Staff" />
      <div className="max-w-2xl">
        {isOwner ? (
          <StaffForm
            currency={ctx.currency}
            today={todayISO(ctx.timezone)}
            initial={{ ...s, salary: (payRes.data as { monthly_salary: number } | null)?.monthly_salary ?? 0 }}
          />
        ) : (
          <Card className="text-sm text-muted-foreground">Only the owner can edit staff.</Card>
        )}
      </div>
    </>
  );
}
