"use client";

import { Check, Copy, MessageCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createInvite, updateTeamMember } from "@/app/(app)/settings/team-actions";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { formatDate } from "@/lib/utils";

export interface TeamUser {
  id: string;
  full_name: string;
  role: string;
  is_active: boolean;
  isMe: boolean;
}
export interface PendingInvite {
  id: string;
  code: string;
  role: string;
  expires_at: string;
}

const roleLabel: Record<string, string> = { owner: "Owner", reception: "Reception", trainer: "Trainer" };

function CopyCode({ code }: { code: string }) {
  const [done, setDone] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    } catch {
      window.prompt("Copy this code:", code);
    }
  }
  return (
    <Button variant="ghost" size="icon" onClick={copy} aria-label="Copy code" title="Copy code">
      {done ? <Check className="size-4" /> : <Copy className="size-4" />}
    </Button>
  );
}

export default function TeamManager({
  users,
  invites,
  gymName,
  siteUrl,
  writable,
}: {
  users: TeamUser[];
  invites: PendingInvite[];
  gymName: string;
  siteUrl: string;
  writable: boolean;
}) {
  const router = useRouter();
  const [role, setRole] = useState("reception");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function invite() {
    setBusy(true);
    setError(null);
    const res = await createInvite(role);
    setBusy(false);
    if (res.error) setError(res.error);
    else router.refresh();
  }

  async function change(id: string, changes: { role?: string; isActive?: boolean }) {
    setError(null);
    const res = await updateTeamMember(id, changes);
    if (res.error) setError(res.error);
    router.refresh();
  }

  function shareText(i: PendingInvite) {
    return `You have been invited to join ${gymName} as ${roleLabel[i.role]} on IntelliFit.\n1. Open ${siteUrl}/signup and create your account\n2. Choose "Join with code" and enter: ${i.code}`;
  }

  return (
    <Card className="space-y-5">
      <div>
        <h2 className="font-semibold">Team logins</h2>
        <p className="text-sm text-muted-foreground">Give your reception and trainers their own login. Each person sees only what their role allows.</p>
      </div>

      {error && <p className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p>}

      <ul className="divide-y">
        {users.map((u) => (
          <li key={u.id} className="flex flex-wrap items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {u.full_name} {u.isMe && <span className="text-muted-foreground">(you)</span>}
              </p>
              <div className="mt-1 flex items-center gap-2">
                <Badge tone={u.role === "owner" ? "primary" : "neutral"}>{roleLabel[u.role]}</Badge>
                {!u.is_active && <Badge tone="warning">Disabled</Badge>}
              </div>
            </div>
            {u.role !== "owner" && !u.isMe && (
              <div className="flex items-center gap-2">
                <Select aria-label={`Role of ${u.full_name}`} value={u.role} onChange={(e) => change(u.id, { role: e.target.value })} className="h-9 w-36">
                  <option value="reception">Reception</option>
                  <option value="trainer">Trainer</option>
                </Select>
                <Button variant="secondary" className="h-9" onClick={() => change(u.id, { isActive: !u.is_active })}>
                  {u.is_active ? "Disable" : "Enable"}
                </Button>
              </div>
            )}
          </li>
        ))}
      </ul>

      <div className="space-y-3 border-t pt-4">
        <h3 className="text-sm font-semibold">Invite a team member</h3>
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-44">
            <Select label="Role" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="reception">Reception</option>
              <option value="trainer">Trainer</option>
            </Select>
          </div>
          <Button onClick={invite} disabled={busy || !writable}>
            {busy ? "Creating..." : "Create invite code"}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">Reception can receive fees and check members in. Trainers can only view members and attendance. A code works once and expires in 7 days.</p>

        {invites.length > 0 && (
          <ul className="divide-y rounded-xl border">
            {invites.map((i) => (
              <li key={i.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-base font-semibold tracking-widest">{i.code}</p>
                  <p className="text-xs text-muted-foreground">
                    {roleLabel[i.role]} · expires {formatDate(i.expires_at.slice(0, 10))}
                  </p>
                </div>
                <CopyCode code={i.code} />
                <a
                  href={`https://api.whatsapp.com/send?${new URLSearchParams({ text: shareText(i) }).toString()}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClasses({ variant: "secondary", className: "h-9" })}
                >
                  <MessageCircle className="size-4" /> Share
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
