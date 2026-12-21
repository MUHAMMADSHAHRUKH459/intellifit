import { cn } from "@/lib/cn";
import { formatCompact, formatMonthShort, formatMoney } from "@/lib/utils";
import type { MonthlyRow } from "@/types/db";

/** Round a number up to a "nice" axis maximum: 1, 2, 5 x 10^k */
function niceMax(value: number): number {
  if (value <= 0) return 1000;
  const pow = 10 ** Math.floor(Math.log10(value));
  const n = value / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * pow;
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
      <span className={cn("size-3 rounded-sm", color)} />
      {label}
    </span>
  );
}

/** Collection vs spending per month. Server-rendered, no client JavaScript. */
export default function TrendChart({ data, currency }: { data: MonthlyRow[]; currency: string }) {
  const max = niceMax(Math.max(...data.flatMap((d) => [d.out_collection, d.out_spending]), 0));
  const ticks = [max, max / 2, 0];
  const pct = (v: number) => (v <= 0 ? "0%" : `${Math.max((v / max) * 100, 1.5)}%`);

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-x-5 gap-y-1">
        <Legend color="bg-chart-1" label="Collection" />
        <Legend color="bg-chart-2" label="Expenses + salaries" />
      </div>

      <div className="flex gap-3">
        <div className="relative h-52 w-10 shrink-0 text-right text-xs text-muted-foreground">
          {ticks.map((t) => (
            <span
              key={t}
              className="absolute right-0 -translate-y-1/2"
              style={{ top: `${100 - (t / max) * 100}%` }}
            >
              {formatCompact(t)}
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div className="relative h-52">
            {ticks.map((t) => (
              <div
                key={t}
                className="absolute inset-x-0 border-t border-border/70"
                style={{ top: `${100 - (t / max) * 100}%` }}
              />
            ))}
            <div className="relative flex h-full items-end justify-around gap-2">
              {data.map((d) => (
                <div
                  key={d.out_month}
                  className="group flex h-full w-full max-w-20 items-end justify-center gap-0.5"
                  title={`${formatMonthShort(d.out_month)}: collection ${formatMoney(d.out_collection, currency)}, expenses ${formatMoney(d.out_spending, currency)}`}
                >
                  <div
                    className="w-1/2 max-w-6 rounded-t-[4px] bg-chart-1 transition group-hover:brightness-110"
                    style={{ height: pct(d.out_collection) }}
                  />
                  <div
                    className="w-1/2 max-w-6 rounded-t-[4px] bg-chart-2 transition group-hover:brightness-110"
                    style={{ height: pct(d.out_spending) }}
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="mt-2 flex justify-around gap-2 text-xs text-muted-foreground">
            {data.map((d) => (
              <span key={d.out_month} className="w-full max-w-20 text-center">
                {formatMonthShort(d.out_month)}
              </span>
            ))}
          </div>
        </div>
      </div>

      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-muted-foreground">View as table</summary>
        <table className="mt-2 w-full text-left">
          <thead className="text-xs text-muted-foreground">
            <tr>
              <th className="py-1 font-medium">Month</th>
              <th className="py-1 text-right font-medium">Collection</th>
              <th className="py-1 text-right font-medium">Expenses + salaries</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {data.map((d) => (
              <tr key={d.out_month}>
                <td className="py-1.5">{formatMonthShort(d.out_month)}</td>
                <td className="py-1.5 text-right tabular-nums">{formatMoney(d.out_collection, currency)}</td>
                <td className="py-1.5 text-right tabular-nums">{formatMoney(d.out_spending, currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
