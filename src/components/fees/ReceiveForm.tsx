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
  admissionFee,
  isNewMember,
}: {
  memberId: string;
  monthlyTotal: number;
  paidUntil: string;
  today: string;
  graceDays: number;
  currency: string;
  admissionFee: number;
  isNewMember: boolean;
}) {
  const [state, action, pending] = useActionState(receiveFee, initial);
  const [months, setMonths] = useState(1);
  const [withAdmission, setWithAdmission] = useState(admissionFee > 0 && isNewMember);
  const [admission, setAdmission] = useState(String(admissionFee));
  const admissionNum = withAdmission ? Math.max(0, Number.parseInt(admission, 10) || 0) : 0;
  const [amount, setAmount] = useState(String(monthlyTotal + (admissionFee > 0 && isNewMember ? admissionFee : 0)));
  const validUntil = previewValidUntil(paidUntil, months, today, graceDays);

  // Suggested total = months x monthly fee + admission fee. The cashier can still edit the total.
  function suggest(m: number, adm: number) {
    setAmount(String(monthlyTotal * m + adm));
  }
  function changeMonths(m: number) {
    setMonths(m);
    suggest(m, admissionNum);
  }
  function toggleAdmission(on: boolean) {
    setWithAdmission(on);
    suggest(months, on ? Math.max(0, Number.parseInt(admission, 10) || 0) : 0);
  }
  function changeAdmission(v: string) {
    setAdmission(v);
    suggest(months, withAdmission ? Math.max(0, Number.parseInt(v, 10) || 0) : 0);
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
        {admissionFee > 0 && (
          <div className="space-y-3 rounded-xl border p-4 sm:col-span-2">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                name="include_admission"
                checked={withAdmission}
                onChange={(e) => toggleAdmission(e.target.checked)}
                className="size-4 accent-[var(--primary)]"
              />
              Include admission fee{isNewMember ? " (new member)" : ""}
            </label>
            {withAdmission && (
              <Input
                label={`Admission fee (${currency})`}
                name="admission"
                type="number"
                inputMode="numeric"
                min={0}
                value={admission}
                onChange={(e) => changeAdmission(e.target.value)}
              />
            )}
          </div>
        )}
        <Input
          label={`Amount received (${currency})`}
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
        <span className="text-muted-foreground"> · Standard total: {formatMoney(monthlyTotal * months + admissionNum, currency)}{admissionNum > 0 ? ` (incl. admission ${formatMoney(admissionNum, currency)})` : ""}</span>
      </p>

      <FormMessage error={state.error} />
      <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
        {pending ? "Saving..." : "Receive fee"}
      </Button>
    </form>
  );
}
