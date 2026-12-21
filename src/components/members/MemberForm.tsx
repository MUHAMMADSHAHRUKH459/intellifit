"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { createMember, updateMember, type FormState } from "@/app/(app)/members/actions";
import PhotoInput from "@/components/members/PhotoInput";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { formatMoney } from "@/lib/utils";

interface MemberFormProps {
  today: string;
  monthlyFee: number;
  ptFee: number;
  currency: string;
  trainers: { id: string; name: string }[];
  photoUrl?: string | null;
  initial?: {
    id: string;
    name: string;
    father_name: string | null;
    phone: string | null;
    join_date: string;
    has_pt: boolean;
    trainer_id: string | null;
  };
}

const initialState: FormState = { error: null };

export default function MemberForm({
  today,
  monthlyFee,
  ptFee,
  currency,
  trainers,
  initial,
  photoUrl,
}: MemberFormProps) {
  const [state, formAction, pending] = useActionState(initial ? updateMember : createMember, initialState);
  const [hasPT, setHasPT] = useState(initial?.has_pt ?? false);

  return (
    <form action={formAction} className="space-y-4">
      {initial && <input type="hidden" name="id" value={initial.id} />}
      <Card className="space-y-4">
        <h2 className="font-semibold">Member details</h2>
        <PhotoInput name="photo" currentUrl={photoUrl} />
        <div className="grid gap-4 md:grid-cols-2">
          <Input label="Name" name="name" required defaultValue={initial?.name} placeholder="Full name" />
          <Input label="Father name" name="father_name" defaultValue={initial?.father_name ?? ""} placeholder="Father name" />
          <Input
            label="Phone number"
            name="phone"
            type="tel"
            inputMode="numeric"
            required
            defaultValue={initial?.phone ?? ""}
            placeholder="03001234567"
          />
          <Input
            label="Join date"
            name="join_date"
            type="date"
            required
            disabled={!!initial}
            defaultValue={initial?.join_date ?? today}
          />
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="font-semibold">Plan</h2>

        <label className="flex cursor-pointer items-center gap-3 rounded-xl border p-3">
          <input
            type="checkbox"
            name="has_pt"
            checked={hasPT}
            onChange={(e) => setHasPT(e.target.checked)}
            className="size-5 accent-primary"
          />
          <span className="text-sm">
            <span className="font-medium">Personal Training (PT)</span>
            <span className="block text-muted-foreground">
              Extra {formatMoney(ptFee, currency)} per month on top of the gym fee
            </span>
          </span>
        </label>

        {hasPT && (
          <Select label="Trainer" name="trainer_id" defaultValue={initial?.trainer_id ?? ""}>
            <option value="">
              {trainers.length > 0
                ? "Select a trainer (can be set later)"
                : "No trainers yet (add one in Staff)"}
            </option>
            {trainers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </Select>
        )}

        <div className="flex items-center justify-between rounded-xl bg-primary-soft px-4 py-3 text-primary-soft-foreground">
          <span className="text-sm font-medium">Monthly fee</span>
          <span className="text-lg font-bold">
            {formatMoney(monthlyFee + (hasPT ? ptFee : 0), currency)}
          </span>
        </div>
      </Card>

      {state.error && (
        <p className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
          {state.error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href={initial ? `/members/${initial.id}` : "/members"} className={buttonClasses({ variant: "secondary", size: "lg" })}>
          Cancel
        </Link>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Saving..." : initial ? "Save changes" : "Save member"}
        </Button>
      </div>
    </form>
  );
}
