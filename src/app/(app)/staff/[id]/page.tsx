import { ArrowLeft, Phone } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteSalary from "@/components/staff/DeleteSalary";
import PaySalaryForm from "@/components/staff/PaySalaryForm";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatMonthLong, formatMoney, todayISO } from "@/lib/utils";
import type { MemberRow, SalaryRow, StaffRow } from "@/types/db";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function StaffDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const supabase = await createClient();
  const ctx = (await getAppContext())!;
  const isOwner = ctx.role === "owner";
  const today = todayISO(ctx.timezone);

  const { data } = await supabase
    .from("staff")
    .select("id, name, phone, role, join_date, is_active")
    .eq("id", id)
    .maybeSingle();
  const s = data as StaffRow | null;
  if (!s) notFound();

  const [clientsRes, payRes, salariesRes] = await Promise.all([
    s.role === "trainer"
      ? supabase
          .from("members")
          .select("id, member_code, name")
          .eq("trainer_id", id)
          .eq("has_pt", true)
          .eq("is_archived", false)
          .order("name")
      : Promise.resolve({ data: [] }),
    isOwner ? supabase.from("staff_pay").select("monthly_salary").eq("staff_id", id).maybeSingle() : Promise.resolve({ data: null }),
    isOwner
      ? supabase
          .from("staff_salaries")
          .select("id, month, amount, paid_at")
          .eq("staff_id", id)
          .order("month", { ascending: false })
          .limit(24)
      : Promise.resolve({ data: [] }),
  ]);

  const clients = (clientsRes.data ?? []) as Pick<MemberRow, "id" | "member_code" | "name">[];
  const monthly = (payRes.data as { monthly_salary: number } | null)?.monthly_salary ?? 0;
  const salaries = (salariesRes.data ?? []) as SalaryRow[];

  return (
    <>
      <Link href="/staff" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Staff
      </Link>

      <Card className="mb-4 flex flex-wrap items-center gap-4">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
          {s.name.trim().charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">{s.name}</h1>
            <Badge tone={s.is_active ? "success" : "neutral"}>{s.is_active ? "Active" : "Left"}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            <span className="capitalize">{s.role}</span> · Joined {formatDate(s.join_date)}
            {isOwner && ` · ${formatMoney(monthly, ctx.currency)}/month`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {s.phone && (
            <a href={`tel:${s.phone}`} className={buttonClasses({ variant: "secondary" })}>
              <Phone className="size-4" /> Call
            </a>
          )}
          {isOwner && (
            <Link href={`/staff/${s.id}/edit`} className={buttonClasses({ variant: "secondary" })}>
              Edit
            </Link>
          )}
        </div>
      </Card>

      {s.role === "trainer" && (
        <Card className="mb-4">
          <h2 className="mb-3 font-semibold">PT clients ({clients.length})</h2>
          {clients.length === 0 ? (
            <p className="text-sm text-muted-foreground">No PT members assigned yet. Assign from a member&apos;s Edit page.</p>
          ) : (
            <ul className="divide-y">
              {clients.map((m) => (
                <li key={m.id}>
                  <Link href={`/members/${m.id}`} className="flex items-center justify-between py-2 text-sm hover:text-primary">
                    <span className="font-medium">{m.name}</span>
                    <span className="text-muted-foreground">{m.member_code}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {isOwner && (
        <>
          <Card className="mb-4">
            <h2 className="mb-3 font-semibold">Record salary payment</h2>
            <PaySalaryForm currency={ctx.currency} staffId={s.id} defaultAmount={monthly} currentMonth={today.slice(0, 7)} today={today} />
          </Card>

          <Card>
            <h2 className="mb-3 font-semibold">Salary history</h2>
            {salaries.length === 0 ? (
              <p className="text-sm text-muted-foreground">No salary payments recorded yet.</p>
            ) : (
              <ul className="divide-y">
                {salaries.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <div>
                      <p className="font-medium">{formatMonthLong(r.month.slice(0, 7))}</p>
                      <p className="text-xs text-muted-foreground">Paid {formatDate(r.paid_at)}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-medium tabular-nums">{formatMoney(r.amount, ctx.currency)}</span>
                      <DeleteSalary id={r.id} staffId={s.id} label={formatMonthLong(r.month.slice(0, 7))} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </>
  );
}
