"use client";

import { CheckCircle2, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { checkIn, searchMembers } from "@/app/(app)/attendance/actions";
import { StatusBadge } from "@/components/members/StatusBadge";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/cn";
import { getMemberStatus } from "@/lib/fee";
import { daysBetween, formatTime, getToday, parseDate } from "@/lib/utils";
import type { PickerMember } from "@/types/db";

type Banner = {
  tone: "success" | "warning" | "danger" | "info";
  title: string;
  detail: string;
  memberId?: string;
  offerFee: boolean;
};

const toneClass: Record<Banner["tone"], string> = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  info: "bg-primary-soft text-primary-soft-foreground",
};

function feeLine(paidUntil: string, tz: string): { tone: Banner["tone"]; text: string } {
  const status = getMemberStatus(paidUntil, getToday(tz));
  const diff = daysBetween(getToday(tz), parseDate(paidUntil));
  const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

  if (status === "expired") return { tone: "danger", text: `Fee expired ${days(Math.abs(diff))} ago` };
  if (status === "due") {
    return { tone: "warning", text: diff === 0 ? "Fee is due today" : `Fee due in ${days(diff)}` };
  }
  return { tone: "success", text: "Fee is up to date" };
}

export default function CheckInPanel({ timezone }: { timezone: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestId = useRef(0);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PickerMember[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [banner, setBanner] = useState<Banner | null>(null);

  function onChange(value: string) {
    setQuery(value);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const id = ++requestId.current;
      const found = await searchMembers(value);
      if (id === requestId.current) setResults(found);
    }, 250);
  }

  async function onCheckIn(m: PickerMember) {
    setBusyId(m.id);
    const res = await checkIn(m.id);
    setBusyId(null);

    if (res.error) {
      setBanner({ tone: "danger", title: "Could not check in", detail: res.error, offerFee: false });
    } else {
      const fee = feeLine(m.paid_until, timezone);
      const needsFee = getMemberStatus(m.paid_until, getToday(timezone)) !== "active";
      setBanner(
        res.status === "already"
          ? {
              tone: "info",
              title: `${m.name} already checked in at ${formatTime(res.checkedInAt!, timezone)}`,
              detail: fee.text,
              memberId: m.id,
              offerFee: needsFee,
            }
          : {
              tone: fee.tone,
              title: `${m.name} checked in`,
              detail: fee.text,
              memberId: m.id,
              offerFee: needsFee,
            }
      );
    }

    requestId.current++;
    setQuery("");
    setResults([]);
    router.refresh();
    inputRef.current?.focus();
  }

  return (
    <div className="space-y-3">
      {banner && (
        <div className={cn("flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3", toneClass[banner.tone])}>
          <div className="flex items-center gap-3">
            <CheckCircle2 className="size-6 shrink-0" />
            <div>
              <p className="font-semibold">{banner.title}</p>
              <p className="text-sm opacity-90">{banner.detail}</p>
            </div>
          </div>
          {banner.offerFee && banner.memberId && (
            <Link href={`/fees/receive/${banner.memberId}`} className={buttonClasses({ size: "md" })}>
              Receive fee
            </Link>
          )}
        </div>
      )}

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={inputRef}
          autoFocus
          type="search"
          value={query}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search by name, phone or member ID to check in"
          className="h-12 pl-10 text-base"
          aria-label="Search member"
        />
      </div>

      {results.length > 0 && (
        <Card className="divide-y overflow-hidden p-0">
          {results.map((m) => (
            <button
              key={m.id}
              type="button"
              disabled={busyId !== null}
              onClick={() => onCheckIn(m)}
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-muted/60 disabled:opacity-60"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{m.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {m.member_code} · {m.phone ?? "no phone"}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={getMemberStatus(m.paid_until, getToday(timezone))} />
                <span className="text-sm font-semibold text-primary-ink">
                  {busyId === m.id ? "..." : "Check in"}
                </span>
              </div>
            </button>
          ))}
        </Card>
      )}
    </div>
  );
}
