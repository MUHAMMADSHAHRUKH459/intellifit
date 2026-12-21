import {
  CalendarCheck,
  Receipt,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import TrendChart from "@/components/dashboard/TrendChart";
import { StatusBadge } from "@/components/members/StatusBadge";
import { buttonClasses } from "@/components/ui/Button";
import { Card, StatCard } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { getMemberStatus } from "@/lib/fee";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { addDaysISO, formatDate, formatMoney, getToday, todayISO } from "@/lib/utils";
import type { DashboardStats, MemberRow, MonthlyRow } from "@/types/db";

type ListMember = Pick<MemberRow, "id" | "name" | "member_code" | "paid_until">;

export const metadata: Metadata = { title: "Dashboard" };

function signed(n: number, c: string) {
  return n < 0 ? `-${formatMoney(Math.abs(n), c)}` : formatMoney(n, c);
}

function MemberList({ title, members, empty, today, canReceive }: { title: string; members: ListMember[]; empty: string; today: Date; canReceive: boolean }) {
  return (
    <Card className="p-0">
      <h2 className="px-5 pt-5 font-semibold">{title}</h2>
      {members.length === 0 ? (
        <p className="px-5 pb-5 pt-3 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="mt-2 divide-y">
          {members.map((m) => (
            <li key={m.id} className="flex items-center gap-3 px-5 py-3">
              <Link href={`/members/${m.id}`} className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{m.name}</p>
                <p className="text-xs text-muted-foreground">
                  {m.member_code} · {formatDate(m.paid_until)}
                </p>
              </Link>
              <StatusBadge status={getMemberStatus(m.paid_until, today)} />
              {canReceive && (
                <Link href={`/fees/receive/${m.id}`} className={buttonClasses({ variant: "secondary", className: "h-8 px-3 text-xs" })}>
                  Receive fee
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default async function DashboardPage() {
  const ctx = (await getAppContext())!;
  const supabase = await createClient();
  const today = todayISO(ctx.timezone);
  const todayDate = getToday(ctx.timezone);
  const canReceive = ctx.role !== "trainer";
  const soon = addDaysISO(today, 3);

  const [statsRes, dueRes, expiredRes, todayRes] = await Promise.all([
    supabase.rpc("dashboard_stats"),
    supabase
      .from("members")
      .select("id, name, member_code, paid_until")
      .eq("is_archived", false)
      .gte("paid_until", today)
      .lte("paid_until", soon)
      .order("paid_until")
      .limit(8),
    supabase
      .from("members")
      .select("id, name, member_code, paid_until")
      .eq("is_archived", false)
      .lt("paid_until", today)
      .order("paid_until", { ascending: false })
      .limit(8),
    supabase
      .from("members")
      .select("id, name, member_code, paid_until", { count: "exact" })
      .eq("is_archived", false)
      .eq("paid_until", today)
      .order("name")
      .limit(20),
  ]);

  const isOwner = ctx.role === "owner";
  const stats = (Array.isArray(statsRes.data) ? statsRes.data[0] : statsRes.data) as DashboardStats | null;

  let monthly: MonthlyRow[] = [];
  if (isOwner) {
    const { data } = await supabase.rpc("monthly_summary", { p_months: 6 });
    monthly = (data ?? []) as MonthlyRow[];
  }

  const s = stats;
  const spending = (s?.out_month_expenses ?? 0) + (s?.out_month_salaries ?? 0);
  const profit = (s?.out_month_collection ?? 0) - spending;

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={formatDate(today)}
        actions={
          <>
            {canReceive && (
              <>
                <Link href="/members/new" className={buttonClasses({ variant: "secondary" })}>
                  <UserPlus className="size-4" /> New Member
                </Link>
                <Link href="/fees" className={buttonClasses()}>
                  <Wallet className="size-4" /> Receive Fee
                </Link>
              </>
            )}
          </>
        }
      />

      {statsRes.error && (
        <Card className="mb-4 text-sm text-danger">Could not load stats: {statsRes.error.message}</Card>
      )}

      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <StatCard
          label="Today's collection"
          value={formatMoney(s?.out_today_collection ?? 0, ctx.currency)}
          hint={`${s?.out_today_payments ?? 0} payments`}
          icon={<Wallet className="size-5" />}
        />
        <StatCard
          label="Today's attendance"
          value={String(s?.out_today_attendance ?? 0)}
          hint="Members checked in"
          icon={<CalendarCheck className="size-5" />}
        />
        <StatCard
          label="Active members"
          value={String(s?.out_active_members ?? 0)}
          hint="Fee is paid up"
          icon={<UserCheck className="size-5" />}
        />
        <StatCard
          label="Fee due / expired"
          value={`${s?.out_due_members ?? 0} / ${s?.out_expired_members ?? 0}`}
          hint="Due in 3 days / already expired"
          icon={<Users className="size-5" />}
        />
      </div>

      {isOwner && (
        <>
          <div className="mt-3 grid grid-cols-2 gap-3 md:mt-4 md:gap-4 xl:grid-cols-4">
            <StatCard
              label="This month's collection"
              value={formatMoney(s?.out_month_collection ?? 0, ctx.currency)}
              icon={<Wallet className="size-5" />}
            />
            <StatCard
              label="Expenses + salaries"
              value={formatMoney(spending, ctx.currency)}
              hint="This month"
              icon={<Receipt className="size-5" />}
            />
            <StatCard
              label="Net profit"
              value={signed(profit, ctx.currency)}
              hint="Collection minus expenses"
              icon={<TrendingUp className="size-5" />}
            />
            <StatCard
              label="New members"
              value={String(s?.out_new_members ?? 0)}
              hint="Joined this month"
              icon={<UserPlus className="size-5" />}
            />
          </div>

          <Card className="mt-6">
            <h2 className="mb-4 font-semibold">Last 6 months</h2>
            <TrendChart data={monthly} currency={ctx.currency} />
          </Card>
        </>
      )}

      <div className="mt-6">
        <MemberList
          today={todayDate}
          canReceive={canReceive}
          title={`Fee due today (${todayRes.count ?? 0})`}
          members={(todayRes.data ?? []) as ListMember[]}
          empty="Nobody's fee is due today."
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <MemberList
          today={todayDate}
          canReceive={canReceive}
          title="Fee due in the next 3 days"
          members={(dueRes.data ?? []) as ListMember[]}
          empty="No fees are due soon."
        />
        <MemberList
          today={todayDate}
          canReceive={canReceive}
          title="Recently expired"
          members={(expiredRes.data ?? []) as ListMember[]}
          empty="No expired members."
        />
      </div>
    </>
  );
}
