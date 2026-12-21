import { Banknote, CalendarDays, Receipt } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import MemberSearch from "@/components/members/MemberSearch";
import { StatusBadge } from "@/components/members/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Card, StatCard } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { getMemberStatus } from "@/lib/fee";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatMoney, getToday } from "@/lib/utils";

export const metadata: Metadata = { title: "Fees" };

function cleanQuery(value: string) {
  return value.replace(/[%,()*\\"]/g, " ").trim().slice(0, 50);
}

interface Hit { id: string; member_code: string; name: string; phone: string | null; paid_until: string; has_pt: boolean }
interface Recent {
  id: string; amount: number; paid_at: string; receipt_no: string; months_covered: number; is_reversed: boolean;
  member_id: string;
}

export default async function FeesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const ctx = (await getAppContext())!;
  if (ctx.role === "trainer") redirect("/dashboard");
  const q = cleanQuery((await searchParams).q ?? "");
  const supabase = await createClient();
  const today = getToday(ctx.timezone);

  let hitsQuery = supabase
    .from("members")
    .select("id, member_code, name, phone, paid_until, has_pt")
    .eq("is_archived", false)
    .order("name")
    .limit(8);
  if (q) hitsQuery = hitsQuery.or(`name.ilike.%${q}%,phone.ilike.%${q}%,member_code.ilike.%${q}%`);

  const [summaryRes, hitsRes, recentRes] = await Promise.all([
    supabase.rpc("collection_summary"),
    q ? hitsQuery : Promise.resolve({ data: [] as Hit[] }),
    supabase
      .from("payments")
      .select("id, member_id, amount, paid_at, receipt_no, months_covered, is_reversed")
      .order("paid_at", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(25),
  ]);

  const s = (Array.isArray(summaryRes.data) ? summaryRes.data[0] : summaryRes.data) as
    | { today_total: number; today_count: number; month_total: number }
    | null;
  const hits = (hitsRes.data ?? []) as Hit[];
  const recent = (recentRes.data ?? []) as Recent[];
  const ids = [...new Set(recent.map((r) => r.member_id))];
  const namesRes = ids.length ? await supabase.from("members").select("id, name").in("id", ids) : { data: [] };
  const names = new Map(((namesRes.data ?? []) as { id: string; name: string }[]).map((m) => [m.id, m.name]));

  return (
    <>
      <PageHeader title="Fees" description="Receive fees and see recent payments" />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Collected today" value={formatMoney(s?.today_total ?? 0, ctx.currency)} icon={<Banknote className="size-5" />} />
        <StatCard label="Payments today" value={String(s?.today_count ?? 0)} icon={<Receipt className="size-5" />} />
        <StatCard label="Collected this month" value={formatMoney(s?.month_total ?? 0, ctx.currency)} icon={<CalendarDays className="size-5" />} />
      </div>

      <Card className="mt-4 space-y-3">
        <h2 className="font-semibold">Receive a fee</h2>
        <MemberSearch initialQuery={q} basePath="/fees" />
        {q && hits.length === 0 && <p className="text-sm text-muted-foreground">No members found.</p>}
        {hits.length > 0 && (
          <ul className="divide-y">
            {hits.map((m) => (
              <li key={m.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-medium">{m.name}</p>
                    {m.has_pt && <Badge tone="primary">PT</Badge>}
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {m.member_code} · Paid until {formatDate(m.paid_until)}
                  </p>
                </div>
                <StatusBadge status={getMemberStatus(m.paid_until, today)} />
                <Link href={`/fees/receive/${m.id}`} className={buttonClasses({ size: "md" })}>
                  Receive
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="mt-4">
        <h2 className="font-semibold">Recent payments</h2>
        {recent.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No payments yet.</p>
        ) : (
          <ul className="mt-2 divide-y">
            {recent.map((p) => (
              <li key={p.id}>
                <Link href={`/fees/receipt/${p.id}`} className="flex items-center justify-between gap-3 py-3 hover:opacity-80">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {names.get(p.member_id) ?? "Member"}
                      {p.is_reversed && <Badge tone="danger" className="ml-2">Reversed</Badge>}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {p.receipt_no} · {formatDate(p.paid_at)}
                      {p.months_covered > 1 ? ` · ${p.months_covered} months` : ""}
                    </p>
                  </div>
                  <span className={p.is_reversed ? "text-sm font-semibold text-muted-foreground line-through" : "text-sm font-semibold"}>
                    {formatMoney(p.amount, ctx.currency)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
