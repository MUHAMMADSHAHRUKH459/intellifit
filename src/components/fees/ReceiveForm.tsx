"use client";

import { useActionState, useState } from "react";
import { receiveFee, type FeeState } from "@/app/(app)/fees/actions";
import { FormMessage } from "@/components/auth/FormMessage";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { previewValidUntil } from "@/lib/fee";
import { formatDate, formatMoney } from "@/lib/utils";

const initial: FeeState = { error: null };
const MONTH_OPTIONS = [1, 2, 3, 6, 12];

export default function ReceiveForm({
  memberId,
  monthlyTotal,
  paidUntil,
  today,
  graceDays,
  currency,
}: {
  memberId: string;
  monthlyTotal: number;
  paidUntil: string;
  today: string;
  graceDays: number;
  currency: string;
}) {
  const [state, action, pending] = useActionState(receiveFee, initial);
  const [months, setMonths] = useState(1);
  const [amount, setAmount] = useState(String(monthlyTotal));
  const validUntil = previewValidUntil(paidUntil, months, today, graceDays);

  function changeMonths(m: number) {
    setMonths(m);
    setAmount(String(monthlyTotal * m)); // suggested amount; the cashier can still edit it
  }

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="member_id" value={memberId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Months" name="months" value={months} onChange={(e) => changeMonths(Number(e.target.value))}>
          {MONTH_OPTIONS.map((m) => (
            <option key={m} value={m}>
              {m} {m === 1 ? "month" : "months"}
            </option>
          ))}
        </Select>
        <Input
          label={`Amount (${currency})`}
          name="amount"
          type="number"
          inputMode="numeric"
          min={1}
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <Select label="Payment method" name="method" defaultValue="cash">
          <option value="cash">Cash</option>
          <option value="card">Card</option>
          <option value="wallet">Mobile wallet</option>
          <option value="bank">Bank transfer</option>
        </Select>
        <Input label="Note (optional)" name="note" maxLength={200} placeholder="e.g. discount given" />
      </div>

      <p className="rounded-xl bg-muted px-4 py-3 text-sm">
        Fee will be valid until <span className="font-semibold">{formatDate(validUntil)}</span>
        <span className="text-muted-foreground"> · Standard fee for {months} {months === 1 ? "month" : "months"}: {formatMoney(monthlyTotal * months, currency)}</span>
      </p>

      <FormMessage error={state.error} />
      <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
        {pending ? "Saving..." : "Receive fee"}
      </Button>
    </form>
  );
}
