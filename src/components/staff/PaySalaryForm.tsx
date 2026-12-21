"use client";

import { useActionState } from "react";
import { paySalary, type StaffFormState } from "@/app/(app)/staff/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const initialState: StaffFormState = { error: null };

export default function PaySalaryForm({
  staffId,
  defaultAmount,
  currentMonth,
  today,
  currency,
}: {
  staffId: string;
  defaultAmount: number;
  currentMonth: string;
  today: string;
  currency: string;
}) {
  const [state, formAction, pending] = useActionState(paySalary, initialState);

  return (
    // The key changes after each successful save, which resets the form
    <form key={state.savedAt ?? 0} action={formAction} className="space-y-4">
      <input type="hidden" name="staff_id" value={staffId} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Input label="Salary month" name="month" type="month" required defaultValue={currentMonth} />
        <Input
          label={`Amount (${currency})`}
          name="amount"
          type="number"
          inputMode="numeric"
          min={1}
          required
          defaultValue={defaultAmount || ""}
        />
        <Input label="Paid on" name="paid_at" type="date" required defaultValue={today} />
      </div>
      {state.error && <p className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">{state.error}</p>}
      {state.savedAt && !state.error && <p className="text-sm text-success">Salary recorded.</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : "Record salary payment"}
      </Button>
    </form>
  );
}
