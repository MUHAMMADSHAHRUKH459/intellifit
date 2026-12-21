"use client";

import { MessageCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { setSubscription } from "@/app/(app)/admin/actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { addDaysISO, addMonthsClamped, formatDate, parseDate, toISODate, whatsappLink } from "@/lib/utils";

export interface AdminGym {
  id: string;
  name: string;
  created_at: string;
  plan: "trial" | "standard";
  until: string;
  suspended: boolean;
  members: number;
  owner: string | null;
  phone: string | null;
  daysLeft: number;
}

export default function GymRow({ gym, today }: { gym: AdminGym; today: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [custom, setCustom] = useState(gym.until);

  async function save(plan: string, until: string, suspended: boolean) {
    setBusy(true);
    const res = await setSubscription(gym.id, plan, until, suspended);
    setBusy(false);
    if (res.error) window.alert(res.error);
    router.refresh();
  }

  /** Extends from the current end date, or from today if the subscription already ended. */
  function renew(months: number) {
    const base = gym.until >= today ? gym.until : today;
    const until = toISODate(addMonthsClamped(parseDate(base), months));
    if (!window.confirm(`Set ${gym.name} to Standard until ${formatDate(until)}?`)) return;
    save("standard", until, false);
  }

  const expired = gym.daysLeft < 0;
  const status = gym.suspended ? (
    <Badge tone="danger">Suspended</Badge>
  ) : expired ? (
    <Badge tone="danger">Expired</Badge>
  ) : gym.plan === "trial" ? (
    <Badge tone="warning">Trial</Badge>
  ) : (
    <Badge tone="success">Active</Badge>
  );

  return (
    <li className="space-y-3 px-5 py-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-semibold">{gym.name}</p>
            {status}
          </div>
          <p className="text-xs text-muted-foreground">
            {gym.owner ?? "No owner"} · {gym.members} members · created {formatDate(gym.created_at.slice(0, 10))}
          </p>
          <p className="text-xs text-muted-foreground">
            {gym.plan === "trial" ? "Trial" : "Standard"} until {formatDate(gym.until)} (
            {expired ? `${Math.abs(gym.daysLeft)} days ago` : `${gym.daysLeft} days left`})
          </p>
        </div>
        {gym.phone && (
          <a
            href={whatsappLink(gym.phone)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-input bg-card px-3 text-sm font-semibold hover:bg-muted"
          >
            <MessageCircle className="size-4" /> {gym.phone}
          </a>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button className="h-9" disabled={busy} onClick={() => renew(1)}>
          +1 month
        </Button>
        <Button className="h-9" disabled={busy} onClick={() => renew(12)}>
          +1 year
        </Button>
        <input
          type="date"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          aria-label="Custom end date"
          className="h-9 rounded-xl border border-input bg-card px-3 text-sm"
        />
        <Button variant="secondary" className="h-9" disabled={busy || !custom} onClick={() => save(gym.plan, custom, gym.suspended)}>
          Set date
        </Button>
        <Button variant="secondary" className="h-9" disabled={busy} onClick={() => save("trial", addDaysISO(today, 14), false)}>
          Reset trial
        </Button>
        <Button
          variant={gym.suspended ? "secondary" : "danger"}
          className="h-9"
          disabled={busy}
          onClick={() => {
            if (!gym.suspended && !window.confirm(`Suspend ${gym.name}? They will only be able to view data.`)) return;
            save(gym.plan, gym.until, !gym.suspended);
          }}
        >
          {gym.suspended ? "Unsuspend" : "Suspend"}
        </Button>
      </div>
    </li>
  );
}
