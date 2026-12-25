import { NextResponse, type NextRequest } from "next/server";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { formatTime, todayISO } from "@/lib/utils";

type Cell = string | number | boolean | null | undefined;
type Row = Record<string, Cell>;

const PAGE = 1000;
const MAX_ROWS = 200_000;

/** One CSV cell. Cells that start with = + - @ are prefixed so Excel never runs them as formulas. */
function cell(v: Cell): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "number") return String(v);
  let s = typeof v === "boolean" ? (v ? "Yes" : "No") : v;
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function toCsv(columns: [key: string, title: string][], rows: Row[]): string {
  const head = columns.map(([, t]) => cell(t)).join(",");
  const body = rows.map((r) => columns.map(([k]) => cell(r[k])).join(","));
  return "\uFEFF" + [head, ...body].join("\r\n") + "\r\n"; // BOM so Excel reads Urdu names correctly
}

type Supa = Awaited<ReturnType<typeof createClient>>;

/** Reads a whole table, 1000 rows at a time. */
async function fetchAll(supa: Supa, table: string, columns: string, order: string): Promise<Row[]> {
  const out: Row[] = [];
  for (let from = 0; from < MAX_ROWS; from += PAGE) {
    const { data, error } = await supa
      .from(table)
      .select(columns)
      .order(order, { ascending: true })
      .order("id", { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) throw new Error(error.message);
    out.push(...((data ?? []) as unknown as Row[]));
    if (!data || data.length < PAGE) break;
  }
  return out;
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const ctx = await getAppContext();
  if (!ctx) return new NextResponse("Please sign in.", { status: 401 });
  if (ctx.role !== "owner") return new NextResponse("Only the owner can export data.", { status: 403 });

  const supa = await createClient();
  let csv: string;

  try {
    if (type === "members") {
      const [members, staff] = await Promise.all([
        fetchAll(supa, "members", "id, member_code, name, father_name, phone, join_date, paid_until, has_pt, trainer_id, notes, is_archived, created_at", "created_at"),
        fetchAll(supa, "staff", "id, name", "created_at"),
      ]);
      const trainer = new Map(staff.map((s) => [s.id as string, s.name as string]));
      csv = toCsv(
        [
          ["member_code", "Member ID"], ["name", "Name"], ["father_name", "Father name"], ["phone", "Phone"],
          ["join_date", "Join date"], ["paid_until", "Fee paid until"], ["has_pt", "Personal training"],
          ["trainer", "Trainer"], ["notes", "Notes"], ["is_archived", "Archived"],
        ],
        members.map((m) => ({ ...m, trainer: m.trainer_id ? trainer.get(m.trainer_id as string) : "" }))
      );
    } else if (type === "payments") {
      const [pays, members] = await Promise.all([
        fetchAll(supa, "payments", "id, member_id, receipt_no, paid_at, amount, admission_amount, method, months_covered, valid_until, note, is_reversed, reverse_reason", "paid_at"),
        fetchAll(supa, "members", "id, member_code, name", "created_at"),
      ]);
      const mem = new Map(members.map((m) => [m.id as string, m]));
      csv = toCsv(
        [
          ["receipt_no", "Receipt no."], ["paid_at", "Date"], ["code", "Member ID"], ["name", "Member"],
          ["amount", `Amount (${ctx.currency})`], ["admission_amount", `of which admission (${ctx.currency})`], ["method", "Method"], ["months_covered", "Months"],
          ["valid_until", "Valid until"], ["note", "Note"], ["is_reversed", "Reversed"], ["reverse_reason", "Reverse reason"],
        ],
        pays.map((p) => ({ ...p, code: mem.get(p.member_id as string)?.member_code, name: mem.get(p.member_id as string)?.name }))
      );
    } else if (type === "attendance") {
      const [att, members] = await Promise.all([
        fetchAll(supa, "attendance", "id, member_id, checked_in_at", "checked_in_at"),
        fetchAll(supa, "members", "id, member_code, name", "created_at"),
      ]);
      const mem = new Map(members.map((m) => [m.id as string, m]));
      csv = toCsv(
        [["date", "Date"], ["time", "Time"], ["code", "Member ID"], ["name", "Member"]],
        att.map((a) => {
          const at = a.checked_in_at as string;
          return {
            date: new Date(at).toLocaleDateString("en-CA", { timeZone: ctx.timezone }),
            time: formatTime(at, ctx.timezone),
            code: mem.get(a.member_id as string)?.member_code,
            name: mem.get(a.member_id as string)?.name,
          };
        })
      );
    } else if (type === "expenses") {
      const rows = await fetchAll(supa, "expenses", "id, expense_date, category, amount, description", "expense_date");
      csv = toCsv(
        [["expense_date", "Date"], ["category", "Category"], ["amount", `Amount (${ctx.currency})`], ["description", "Description"]],
        rows
      );
    } else if (type === "salaries") {
      const [sal, staff] = await Promise.all([
        fetchAll(supa, "staff_salaries", "id, staff_id, month, amount, paid_at", "paid_at"),
        fetchAll(supa, "staff", "id, name, role", "created_at"),
      ]);
      const st = new Map(staff.map((s) => [s.id as string, s]));
      csv = toCsv(
        [["paid_at", "Paid on"], ["name", "Staff"], ["role", "Role"], ["month", "Salary for month"], ["amount", `Amount (${ctx.currency})`]],
        sal.map((s) => ({ ...s, name: st.get(s.staff_id as string)?.name, role: st.get(s.staff_id as string)?.role }))
      );
    } else {
      return new NextResponse("Unknown export.", { status: 404 });
    }
  } catch (e) {
    return new NextResponse(`Export failed: ${e instanceof Error ? e.message : "unknown error"}`, { status: 500 });
  }

  const slug = ctx.gymName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "gym";
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${slug}-${type}-${todayISO(ctx.timezone)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
