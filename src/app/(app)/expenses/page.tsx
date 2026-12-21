import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import DeleteExpense from "@/components/expenses/DeleteExpense";
import ExpenseForm from "@/components/expenses/ExpenseForm";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import {
  addMonthsClamped,
  formatDate,
  formatMonthLong,
  formatMoney,
  parseDate,
  toISODate,
  todayISO,
} from "@/lib/utils";
import type { ExpenseRow } from "@/types/db";

export const metadata: Metadata = { title: "Expenses" };

function shiftMonth(ym: string, delta: number) {
  return toISODate(addMonthsClamped(parseDate(`${ym}-01`), delta)).slice(0, 7);
}

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const { month } = await searchParams;
  const ctx = (await getAppContext())!;
  const today = todayISO(ctx.timezone);
  const currentMonth = today.slice(0, 7);
  const ym = month && /^\d{4}-(0[1-9]|1[0-2])$/.test(month) ? month : currentMonth;

  const supabase = await createClient();
  if (ctx.role !== "owner") {
    return (
      <>
        <PageHeader title="Expenses" />
        <Card className="text-sm text-muted-foreground">Only the owner can view and manage expenses.</Card>
      </>
    );
  }

  const start = `${ym}-01`;
  const next = `${shiftMonth(ym, 1)}-01`;
  const { data, error } = await supabase
    .from("expenses")
    .select("id, category, amount, description, expense_date")
    .gte("expense_date", start)
    .lt("expense_date", next)
    .order("expense_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(500);

  const expenses = (data ?? []) as ExpenseRow[];
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  const byCategory = new Map<string, number>();
  for (const e of expenses) byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + e.amount);
  const categories = [...byCategory.entries()].sort((a, b) => b[1] - a[1]);

  return (
    <>
      <PageHeader title="Expenses" description={`${formatMonthLong(ym)} · ${formatMoney(total, ctx.currency)} in ${expenses.length} entries`} />

      <div className="mb-4 flex items-center gap-2">
        <Link href={`/expenses?month=${shiftMonth(ym, -1)}`} className={buttonClasses({ variant: "secondary", size: "icon" })} aria-label="Previous month">
          <ChevronLeft className="size-4" />
        </Link>
        <span className="min-w-36 text-center text-sm font-medium">{formatMonthLong(ym)}</span>
        {ym < currentMonth ? (
          <Link href={`/expenses?month=${shiftMonth(ym, 1)}`} className={buttonClasses({ variant: "secondary", size: "icon" })} aria-label="Next month">
            <ChevronRight className="size-4" />
          </Link>
        ) : (
          <span className={buttonClasses({ variant: "secondary", size: "icon", className: "pointer-events-none opacity-40" })}>
            <ChevronRight className="size-4" />
          </span>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          <ExpenseForm today={today} currency={ctx.currency} />

          {categories.length > 0 && (
            <Card className="space-y-3">
              <h2 className="font-semibold">By category</h2>
              {categories.map(([name, amount]) => (
                <div key={name}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{name}</span>
                    <span className="font-medium tabular-nums">{formatMoney(amount, ctx.currency)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted">
                    <div className="h-2 rounded-full bg-chart-2" style={{ width: `${(amount / total) * 100}%` }} />
                  </div>
                </div>
              ))}
            </Card>
          )}
        </div>

        <div className="lg:col-span-3">
          {error ? (
            <Card className="text-sm text-danger">Could not load expenses: {error.message}</Card>
          ) : expenses.length === 0 ? (
            <Card className="py-10 text-center text-sm text-muted-foreground">No expenses in {formatMonthLong(ym)}.</Card>
          ) : (
            <Card className="divide-y overflow-hidden p-0">
              {expenses.map((e) => (
                <div key={e.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{e.category}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {formatDate(e.expense_date)}
                      {e.description ? ` · ${e.description}` : ""}
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums">{formatMoney(e.amount, ctx.currency)}</span>
                  <DeleteExpense id={e.id} label={`${e.category}, ${formatMoney(e.amount, ctx.currency)}`} />
                </div>
              ))}
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
