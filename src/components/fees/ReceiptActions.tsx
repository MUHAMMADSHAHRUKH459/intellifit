"use client";

import { MessageCircle, Printer, Undo2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { reversePayment } from "@/app/(app)/fees/actions";
import { Button, buttonClasses } from "@/components/ui/Button";

export default function ReceiptActions({
  paymentId,
  whatsappHref,
  canReverse,
}: {
  paymentId: string;
  whatsappHref: string | null;
  canReverse: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function reverse() {
    const reason = window.prompt("Reverse this payment?\n\nThe member's paid-until date will go back. Enter a reason:");
    if (reason === null) return;
    setBusy(true);
    const res = await reversePayment(paymentId, reason);
    setBusy(false);
    if (res.error) window.alert(res.error);
    else router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      <Button onClick={() => window.print()}>
        <Printer className="size-4" /> Print
      </Button>
      {whatsappHref && (
        <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={buttonClasses({ variant: "secondary" })}>
          <MessageCircle className="size-4" /> Send on WhatsApp
        </a>
      )}
      {canReverse && (
        <Button variant="danger" onClick={reverse} disabled={busy}>
          <Undo2 className="size-4" /> {busy ? "Reversing..." : "Reverse"}
        </Button>
      )}
    </div>
  );
}
