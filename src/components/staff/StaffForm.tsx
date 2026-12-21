"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveStaff, type StaffFormState } from "@/app/(app)/staff/actions";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

export interface StaffFormInitial {
  id: string;
  name: string;
  phone: string | null;
  role: string;
  join_date: string;
  salary: number;
  is_active: boolean;
}

const initialState: StaffFormState = { error: null };

export default function StaffForm({ today, initial, currency }: { today: string; initial?: StaffFormInitial; currency: string }) {
  const [state, formAction, pending] = useActionState(saveStaff, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {initial && <input type="hidden" name="id" value={initial.id} />}

      <Card className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Name" name="name" required defaultValue={initial?.name} placeholder="Full name" />
          <Input
            label="Phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            defaultValue={initial?.phone ?? ""}
            placeholder="03001234567"
          />
          <Select label="Role" name="role" defaultValue={initial?.role ?? "trainer"}>
            <option value="trainer">Trainer</option>
            <option value="reception">Reception</option>
            <option value="cleaner">Cleaner</option>
            <option value="other">Other</option>
          </Select>
          <Input label="Join date" name="join_date" type="date" required defaultValue={initial?.join_date ?? today} />
          <Input
            label={`Monthly salary (${currency})`}
            name="salary"
            type="number"
            inputMode="numeric"
            min={0}
            required
            defaultValue={initial?.salary ?? 0}
          />
        </div>

        <label className="flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm">
          <input
            type="checkbox"
            name="is_active"
            defaultChecked={initial?.is_active ?? true}
            className="size-5 accent-primary"
          />
          <span>
            <span className="font-medium">Currently working</span>
            <span className="block text-muted-foreground">Untick when this person leaves.</span>
          </span>
        </label>
      </Card>

      {state.error && <p className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">{state.error}</p>}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href={initial ? `/staff/${initial.id}` : "/staff"}
          className={buttonClasses({ variant: "secondary", size: "lg" })}
        >
          Cancel
        </Link>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Saving..." : initial ? "Save changes" : "Add staff member"}
        </Button>
      </div>
    </form>
  );
}
