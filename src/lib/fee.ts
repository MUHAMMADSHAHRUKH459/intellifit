import { DEFAULT_GRACE_DAYS } from "./constants";
import {
  addDaysISO,
  addMonthsClamped,
  daysBetween,
  getToday,
  parseDate,
  startOfDay,
  toISODate,
} from "./utils";
import type { MemberStatus } from "@/types";

/** Monthly total: gym fee, plus the PT fee for PT members. */
export function monthlyFee(gymFee: number, ptFee: number, hasPT: boolean): number {
  return gymFee + (hasPT ? ptFee : 0);
}

/** Next due date counted from the join date (today or later). */
export function getNextDueDate(joinDate: string, today = getToday()): Date {
  const join = parseDate(joinDate);
  const todayStart = startOfDay(today);
  let months = 0;
  let due = join;
  while (due < todayStart) {
    months += 1;
    due = addMonthsClamped(join, months);
  }
  return due;
}

/** Date the fee will be valid until after paying `months` (same rule as receive_fee() in the database). */
export function previewValidUntil(
  paidUntil: string,
  months: number,
  todayIso: string,
  graceDays: number = DEFAULT_GRACE_DAYS
): string {
  const graceStart = addDaysISO(todayIso, -graceDays);
  const baseIso = paidUntil >= graceStart ? paidUntil : todayIso;
  return toISODate(addMonthsClamped(parseDate(baseIso), months));
}

/** Past paid-until: expired. 3 days or less left: due. Otherwise active. */
export function getMemberStatus(
  paidUntil: string,
  today = getToday()
): MemberStatus {
  const diff = daysBetween(today, parseDate(paidUntil));
  if (diff < 0) return "expired";
  if (diff <= 3) return "due";
  return "active";
}
