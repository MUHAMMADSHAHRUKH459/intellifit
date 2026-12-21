import { MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import CopyMessage from "@/components/reminders/CopyMessage";
import { StatusBadge } from "@/components/members/StatusBadge";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { getMemberStatus } from "@/lib/fee";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { addDaysISO, daysBetween, formatDate, formatMoney, parseDate, getToday, todayISO, whatsappLink } from "@/lib/utils";
import type { MemberRow } from "@/types/db";

type Row = Pick<MemberRow, "id" | "name" | "member_code" | "phone" | "paid_until" | "has_pt">;
type Tab = "due" | "expired";

export const metadata: Metadata = { title: "Reminders" };

export default async function RemindersPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab: t } = await searchParams;
  const tab: Tab = t === "expired" ? "expired" : "due";
  const ctx = (await getAppContext())!;
  if (ctx.role === "trainer") redirect("/dashboard");
  const today = todayISO(ctx.timezone);
  const todayDate = getToday(ctx.timezone);
  const supabase = await createClient();

  const [dueRes, expRes] = await Promise.all([
    supabase
      .from("members")
      .select("id, name, member_code, phone, paid_until, has_pt", { count: "exact" })
      .eq("is_archived", false)
      .gte("paid_until", today)
      .lte("paid_until", addDaysISO(today, 3))
      .order("paid_until")
      .limit(200),
    supabase
      .from("members")
      .select("id, name, member_code, phone, paid_until, has_pt", { count: "exact" })
      .eq("is_archived", false)
      .lt("paid_until", today)
      .order("paid_until", { ascending: false })
      .limit(200),
  ]);

  const gymName = ctx.gymName;
  const dueCount = dueRes.count ?? 0;
  const expCount = expRes.count ?? 0;
  const rows = ((tab === "due" ? dueRes.data : expRes.data) ?? []) as Row[];

  function message(m: Row) {
    const fee = ctx.monthlyFee + (m.has_pt ? ctx.ptFee : 0);
    const days = daysBetween(todayDate, parseDate(m.paid_until));
    const when =
      days > 0
        ? `is due in ${days} day${days === 1 ? "" : "s"} (${formatDate(m.paid_until)})`
        : days === 0
          ? "is due today"
          : `expired on ${formatDate(m.paid_until)}`;
    return `Hi ${m.name}, your monthly fee at ${gymName} ${when}. Fee: ${formatMoney(fee, ctx.currency)}. Please pay at the reception. Thank you!`;
  }

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "due", label: "Due soon", count: dueCount },
    { key: "expired", label: "Expired", count: expCount },
  ];

  return (
    <>
      <PageHeader title="Reminders" description="Send fee reminders on WhatsApp with one tap." />

      <div className="mb-4 flex gap-2">
        {tabs.map((x) => (
          <Link
            key={x.key}
            href={`/reminders?tab=${x.key}`}
            className={buttonClasses({ variant: tab === x.key ? "primary" : "secondary" })}
          >
            {x.label} ({x.count})
          </Link>
        ))}
      </div>

      <Card className="p-0">
        {rows.length === 0 ? (
          <p className="p-5 text-sm text-muted-foreground">Nobody here right now.</p>
        ) : (
          <ul className="divide-y">
            {rows.map((m) => (
              <li key={m.id} className="flex items-center gap-3 px-5 py-3">
                <Link href={`/members/${m.id}`} className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{m.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {m.member_code} · paid until {formatDate(m.paid_until)}
                  </p>
                </Link>
                <CopyMessage text={message(m)} />
                <span className="hidden sm:block">
                  <StatusBadge status={getMemberStatus(m.paid_until, todayDate)} />
                </span>
                {m.phone ? (
                  <a
                    href={whatsappLink(m.phone, message(m), ctx.countryCode)}
                    target="_blank"
                    rel="noreferrer"
                    className={buttonClasses({ variant: "secondary" })}
                  >
                    <MessageCircle className="size-4" /> WhatsApp
                  </a>
                ) : (
                  <span className="text-xs text-muted-foreground">No phone</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
      {(tab === "due" ? dueCount : expCount) > rows.length && (
        <p className="mt-3 text-xs text-muted-foreground">Showing the first {rows.length} members.</p>
      )}
    </>
  );
}
