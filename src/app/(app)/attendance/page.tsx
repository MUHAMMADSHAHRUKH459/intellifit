import type { Metadata } from "next";
import Link from "next/link";
import CheckInPanel from "@/components/attendance/CheckInPanel";
import RemoveCheckIn from "@/components/attendance/RemoveCheckIn";
import { StatusBadge } from "@/components/members/StatusBadge";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { getMemberStatus } from "@/lib/fee";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { formatTime, getToday } from "@/lib/utils";
import type { AttendanceToday } from "@/types/db";

export const metadata: Metadata = { title: "Attendance" };

export default async function AttendancePage() {
  const ctx = (await getAppContext())!;
  const supabase = await createClient();
  const listRes = await supabase.rpc("todays_attendance");
  const rows = (listRes.data ?? []) as AttendanceToday[];
  const today = getToday(ctx.timezone);
  const canCheckIn = ctx.role !== "trainer";

  return (
    <>
      <PageHeader title="Attendance" description={`${rows.length} checked in today`} />

      {canCheckIn ? (
        <CheckInPanel timezone={ctx.timezone} />
      ) : (
        <Card className="text-sm text-muted-foreground">Your role can view attendance but not check members in.</Card>
      )}

      <h2 className="mb-3 mt-8 font-semibold">Today&apos;s check-ins</h2>
      {listRes.error ? (
        <Card className="text-sm text-danger">Could not load attendance: {listRes.error.message}</Card>
      ) : rows.length === 0 ? (
        <Card className="py-10 text-center text-sm text-muted-foreground">No check-ins yet today.</Card>
      ) : (
        <Card className="divide-y overflow-hidden p-0">
          {rows.map((r) => (
            <div key={r.out_attendance_id} className="flex items-center gap-3 px-4 py-3">
              <span className="w-20 shrink-0 text-sm font-medium tabular-nums text-muted-foreground">
                {formatTime(r.out_checked_in_at, ctx.timezone)}
              </span>
              <Link href={`/members/${r.out_member_id}`} className="min-w-0 flex-1">
                <p className="truncate font-medium">{r.out_member_name}</p>
                <p className="truncate text-xs text-muted-foreground">{r.out_member_code}</p>
              </Link>
              <StatusBadge status={getMemberStatus(r.out_paid_until, today)} />
              {ctx.role === "owner" && <RemoveCheckIn attendanceId={r.out_attendance_id} name={r.out_member_name} />}
            </div>
          ))}
        </Card>
      )}
    </>
  );
}
