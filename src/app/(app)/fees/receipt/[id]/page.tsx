import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import ReceiptActions from "@/components/fees/ReceiptActions";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { getAppContext, gymLogoUrl } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatMoney, whatsappLink } from "@/lib/utils";

export const metadata: Metadata = { title: "Receipt" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const methodLabel = { cash: "Cash", card: "Card", wallet: "Mobile wallet", bank: "Bank transfer" } as const;

interface Pay {
  id: string;
  amount: number;
  admission_amount: number;
  method: keyof typeof methodLabel;
  months_covered: number;
  paid_at: string;
  valid_until: string | null;
  receipt_no: string;
  note: string | null;
  is_reversed: boolean;
  reverse_reason: string | null;
  member_id: string;
}

export default async function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const ctx = (await getAppContext())!;
  if (ctx.role === "trainer") redirect("/dashboard");

  const supabase = await createClient();
  const { data } = await supabase
    .from("payments")
    .select("id, amount, admission_amount, method, months_covered, paid_at, valid_until, receipt_no, note, is_reversed, reverse_reason, member_id")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();
  const p = data as Pay;

  const [memberRes, gymRes] = await Promise.all([
    supabase.from("members").select("name, member_code, phone").eq("id", p.member_id).maybeSingle(),
    supabase.from("gyms").select("phone, address").eq("id", ctx.gymId).maybeSingle(),
  ]);
  const member = memberRes.data as { name: string; member_code: string; phone: string | null } | null;
  const gym = gymRes.data as { phone: string | null; address: string | null } | null;
  const logo = gymLogoUrl(ctx.logoPath);
  const money = formatMoney(p.amount, ctx.currency);

  const message =
    `Hello ${member?.name ?? ""}, thank you for your payment to ${ctx.gymName}.\n` +
    `Receipt ${p.receipt_no}: ${money} received on ${formatDate(p.paid_at)}` +
    (p.valid_until ? `. Your membership is valid until ${formatDate(p.valid_until)}.` : ".");
  const wa = member?.phone ? whatsappLink(member.phone, message, ctx.countryCode) : null;

  return (
    <>
      <Link href="/fees" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground print:hidden">
        <ArrowLeft className="size-4" /> Fees
      </Link>

      <div className="mx-auto max-w-md space-y-4">
        <Card className="space-y-5 print:border-0 print:shadow-none">
          <div className="flex items-center gap-3 border-b pb-4">
            {logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" className="size-14 shrink-0 rounded-xl object-contain" />
            )}
            <div className="min-w-0">
              <p className="truncate text-lg font-bold tracking-tight">{ctx.gymName}</p>
              {gym?.address && <p className="text-xs text-muted-foreground">{gym.address}</p>}
              {gym?.phone && <p className="text-xs text-muted-foreground">{gym.phone}</p>}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Fee receipt</p>
            {p.is_reversed && <Badge tone="danger">Reversed</Badge>}
          </div>

          <dl className="space-y-2.5 text-sm">
            <Row label="Receipt no.">{p.receipt_no}</Row>
            <Row label="Date">{formatDate(p.paid_at)}</Row>
            <Row label="Member">{member ? `${member.name} (${member.member_code})` : "—"}</Row>
            {p.admission_amount > 0 && <Row label="Admission fee">{formatMoney(p.admission_amount, ctx.currency)}</Row>}
            {p.admission_amount > 0 && <Row label="Membership fee">{formatMoney(p.amount - p.admission_amount, ctx.currency)}</Row>}
            <Row label="Period">{p.months_covered} {p.months_covered === 1 ? "month" : "months"}</Row>
            {p.valid_until && <Row label="Valid until">{formatDate(p.valid_until)}</Row>}
            <Row label="Method">{methodLabel[p.method]}</Row>
            {p.note && <Row label="Note">{p.note}</Row>}
          </dl>

          <div className="flex items-center justify-between rounded-xl bg-muted px-4 py-3">
            <span className="text-sm font-medium">Amount received</span>
            <span className={p.is_reversed ? "text-xl font-bold line-through" : "text-xl font-bold"}>{money}</span>
          </div>

          {p.is_reversed && p.reverse_reason && (
            <p className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">Reversed: {p.reverse_reason}</p>
          )}
          <p className="text-center text-xs text-muted-foreground">Thank you for training with us.</p>
        </Card>

        <ReceiptActions paymentId={p.id} whatsappHref={wa} canReverse={ctx.role === "owner" && !p.is_reversed} />
        <Link href={`/members/${p.member_id}`} className="block text-sm text-muted-foreground hover:text-foreground print:hidden">
          View member profile
        </Link>
      </div>
    </>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}
