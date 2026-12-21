import { ChevronLeft, ChevronRight, UserPlus, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import MemberAvatar from "@/components/members/MemberAvatar";
import MemberSearch from "@/components/members/MemberSearch";
import { StatusBadge } from "@/components/members/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { getMemberStatus } from "@/lib/fee";
import { photoUrls } from "@/lib/member-photo";
import { getAppContext } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { addDaysISO, formatDate, getToday, todayISO } from "@/lib/utils";

export const metadata: Metadata = { title: "Members" };

const PAGE_SIZE = 30;
type StatusFilter = "all" | "active" | "due" | "expired";

interface ListRow {
  id: string;
  member_code: string;
  name: string;
  phone: string | null;
  paid_until: string;
  has_pt: boolean;
  photo_url: string | null;
}

/** Removes characters that could break the database filter. */
function cleanQuery(value: string) {
  return value.replace(/[%,()*\\"]/g, " ").trim().slice(0, 50);
}

function buildHref(opts: { q?: string; status?: StatusFilter; page?: number }) {
  const sp = new URLSearchParams();
  if (opts.q) sp.set("q", opts.q);
  if (opts.status && opts.status !== "all") sp.set("status", opts.status);
  if (opts.page && opts.page > 1) sp.set("page", String(opts.page));
  const qs = sp.toString();
  return qs ? `/members?${qs}` : "/members";
}

export default async function MembersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const ctx = (await getAppContext())!;
  const sp = await searchParams;
  const q = cleanQuery(sp.q ?? "");
  const status: StatusFilter = ["active", "due", "expired"].includes(sp.status ?? "") ? (sp.status as StatusFilter) : "all";
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const from = (page - 1) * PAGE_SIZE;
  const canAdd = ctx.role !== "trainer";

  const supabase = await createClient();
  const today = todayISO(ctx.timezone);
  const todayDate = getToday(ctx.timezone);
  const soon = addDaysISO(today, 3);

  let listQuery = supabase
    .from("members")
    .select("id, member_code, name, phone, paid_until, has_pt, photo_url", { count: "exact" })
    .eq("is_archived", false)
    .order("name")
    .range(from, from + PAGE_SIZE - 1);

  if (q) listQuery = listQuery.or(`name.ilike.%${q}%,phone.ilike.%${q}%,member_code.ilike.%${q}%`);
  if (status === "active") listQuery = listQuery.gt("paid_until", soon);
  if (status === "due") listQuery = listQuery.gte("paid_until", today).lte("paid_until", soon);
  if (status === "expired") listQuery = listQuery.lt("paid_until", today);

  const countBase = () => supabase.from("members").select("id", { count: "exact", head: true }).eq("is_archived", false);

  const [list, allCount, activeCount, dueCount, expiredCount] = await Promise.all([
    listQuery,
    countBase(),
    countBase().gt("paid_until", soon),
    countBase().gte("paid_until", today).lte("paid_until", soon),
    countBase().lt("paid_until", today),
  ]);

  const members = (list.data ?? []) as ListRow[];
  const photos = await photoUrls(supabase, members.map((m) => m.photo_url));
  const total = list.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const chips: { key: StatusFilter; label: string; count: number | null }[] = [
    { key: "all", label: "All", count: allCount.count },
    { key: "active", label: "Active", count: activeCount.count },
    { key: "due", label: "Due", count: dueCount.count },
    { key: "expired", label: "Expired", count: expiredCount.count },
  ];

  return (
    <>
      <PageHeader
        title="Members"
        description={`${allCount.count ?? 0} members in total`}
        actions={
          canAdd && (
            <Link href="/members/new" className={buttonClasses()}>
              <UserPlus className="size-4" />
              New Member
            </Link>
          )
        }
      />

      <div className="space-y-3">
        <MemberSearch initialQuery={q} />
        <div className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <Link
              key={chip.key}
              href={buildHref({ q, status: chip.key })}
              className={
                chip.key === status
                  ? "rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground"
                  : "rounded-full border bg-card px-4 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted"
              }
            >
              {chip.label}
              {chip.count !== null && <span className="ml-1.5 opacity-80">{chip.count}</span>}
            </Link>
          ))}
        </div>
      </div>

      {list.error ? (
        <Card className="mt-4 text-sm text-danger">Could not load members: {list.error.message}</Card>
      ) : members.length === 0 ? (
        <Card className="mt-4 flex flex-col items-center gap-3 py-12 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary-soft-foreground">
            <Users className="size-6" />
          </div>
          {q || status !== "all" ? (
            <>
              <p className="font-semibold">No members found</p>
              <p className="text-sm text-muted-foreground">Try a different search or filter.</p>
            </>
          ) : (
            <>
              <p className="font-semibold">No members yet</p>
              {canAdd && (
                <>
                  <p className="text-sm text-muted-foreground">Add your first member to get started.</p>
                  <Link href="/members/new" className={buttonClasses()}>
                    New Member
                  </Link>
                </>
              )}
            </>
          )}
        </Card>
      ) : (
        <Card className="mt-4 divide-y overflow-hidden p-0">
          {members.map((m) => (
            <Link key={m.id} href={`/members/${m.id}`} className="flex items-center gap-3 px-4 py-3.5 transition hover:bg-muted/60">
              <MemberAvatar
                name={m.name}
                url={m.photo_url ? photos.get(m.photo_url) : null}
                className="size-10 bg-primary-soft text-base font-semibold text-primary-soft-foreground"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-medium">{m.name}</p>
                  {m.has_pt && <Badge tone="primary">PT</Badge>}
                </div>
                <p className="truncate text-xs text-muted-foreground">
                  {m.member_code} · {m.phone ?? "no phone"}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <StatusBadge status={getMemberStatus(m.paid_until, todayDate)} />
                <span className="text-xs text-muted-foreground">{formatDate(m.paid_until)}</span>
              </div>
            </Link>
          ))}
        </Card>
      )}

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            Page {page} of {totalPages} ({total} members)
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link href={buildHref({ q, status, page: page - 1 })} className={buttonClasses({ variant: "secondary" })}>
                <ChevronLeft className="size-4" /> Previous
              </Link>
            )}
            {page < totalPages && (
              <Link href={buildHref({ q, status, page: page + 1 })} className={buttonClasses({ variant: "secondary" })}>
                Next <ChevronRight className="size-4" />
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}
