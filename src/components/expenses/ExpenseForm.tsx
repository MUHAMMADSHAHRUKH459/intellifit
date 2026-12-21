"use client";

import { useActionState } from "react";
import { addExpense, type ExpenseFormState } from "@/app/(app)/expenses/actions";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { EXPENSE_CATEGORIES } from "@/lib/expense-categories";

const initialState: ExpenseFormState = { error: null };

export default function ExpenseForm({ today, currency }: { today: string; currency: string }) {
  const [state, formAction, pending] = useActionState(addExpense, initialState);

  return (
    // The key changes after each successful save, which clears the form
    <form key={state.savedAt ?? 0} action={formAction}>
      <Card className="space-y-4">
        <h2 className="font-semibold">Add expense</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Category" name="category" defaultValue="" required>
            <option value="" disabled>
              Choose category
            </option>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
          <Input label={`Amount (${currency})`} name="amount" type="number" inputMode="numeric" min={1} required />
          <Input label="Date" name="expense_date" type="date" defaultValue={today} required />
          <Input label="Description (optional)" name="description" maxLength={200} placeholder="e.g. November bill" />
        </div>
        {state.error && <p className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">{state.error}</p>}
        {state.savedAt && !state.error && <p className="text-sm text-success">Expense saved.</p>}
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Save expense"}
        </Button>
      </Card>
    </form>
  );
}
