import { BRAND } from "@/lib/brand";
import { daysBetween, getToday, parseDate } from "@/lib/utils";
import type { AppContext } from "@/lib/session";

export default function SubscriptionBanner({ ctx }: { ctx: AppContext }) {
  const left = daysBetween(getToday(ctx.timezone), parseDate(ctx.subscriptionUntil));

  let text: string | null = null;
  let tone = "bg-warning-soft text-warning";

  if (!ctx.writable) {
    tone = "bg-danger-soft text-danger";
    text = "Your subscription has expired, so the app is read-only. Contact " + BRAND.company + " to renew.";
  } else if (ctx.plan === "trial") {
    text = `Free trial: ${left} day${left === 1 ? "" : "s"} left.`;
  } else if (left <= 7) {
    text = `Your subscription ends in ${left} day${left === 1 ? "" : "s"}. Contact ${BRAND.company} to renew.`;
  }

  if (!text || (ctx.role !== "owner" && ctx.writable)) return null;
  return <p className={`mb-6 rounded-xl px-4 py-3 text-sm font-medium ${tone}`}>{text}</p>;
}
