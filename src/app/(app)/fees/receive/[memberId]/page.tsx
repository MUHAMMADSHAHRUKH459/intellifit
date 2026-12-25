import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import ReceiveForm from "@/components/fees/ReceiveForm";
import { StatusBadge } from "@/components/members/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { getMemberStatus } from "@/lib/fee";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatMoney, getToday, todayISO } from "@/lib/utils";

export const metadata: Metadata = { title: "Receive fee" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ReceiveFeePage({ params }: { params: Promise<{ memberId: string }> }) {
  const { memberId } = await params;
  if (!UUID.test(memberId)) notFound();
  const ctx = (await getAppContext())!;
  if (ctx.role === "trainer") redirect("/dashboard");

  const supabase = await createClient();
  const [gymRes, paidRes] = await Promise.all([
    supabase.from("gyms").select("admission_fee").eq("id", ctx.gymId).maybeSingle(),
    supabase.from("payments").select("id", { count: "exact", head: true }).eq("member_id", memberId).eq("is_reversed", false),
  ]);
  const admissionFee = (gymRes.data as { admission_fee: number } | null)?.admission_fee ?? 0;
  const isNewMember = (paidRes.count ?? 0) === 0;
  const { data } = await supabase
    .from("members")
    .select("id, member_code, name, paid_until, has_pt, is_archived")
    .eq("id", memberId)
    .maybeSingle();
  const m = data as { id: string; member_code: string; name: string; paid_until: string; has_pt: boolean; is_archived: boolean } | null;
  if (!m || m.is_archived) notFound();

  const monthlyTotal = ctx.monthlyFee + (m.has_pt ? ctx.ptFee : 0);
  const status = getMemberStatus(m.paid_until, getToday(ctx.timezone));

  return (
    <>
      <Link href={`/members/${m.id}`} className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> {m.name}
      </Link>
      <Card className="mx-auto max-w-xl space-y-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Receive fee</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="font-medium">{m.name}</span>
            <span className="text-sm text-muted-foreground">{m.member_code}</span>
            <StatusBadge status={status} />
            {m.has_pt && <Badge tone="primary">PT</Badge>}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Paid until {formatDate(m.paid_until)} · Monthly fee {formatMoney(monthlyTotal, ctx.currency)}
          </p>
        </div>
        {!ctx.writable && (
          <p className="rounded-xl bg-warning-soft px-4 py-3 text-sm text-warning">
            Your subscription has expired, so new payments cannot be saved. Please renew first.
          </p>
        )}
        <ReceiveForm
          memberId={m.id}
          monthlyTotal={monthlyTotal}
          paidUntil={m.paid_until}
          today={todayISO(ctx.timezone)}
          graceDays={ctx.graceDays}
          currency={ctx.currency}
          admissionFee={admissionFee}
          isNewMember={isNewMember}
        />
      </Card>
    </>
  );
}
