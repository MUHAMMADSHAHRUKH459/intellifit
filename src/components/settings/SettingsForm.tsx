"use client";

import { useActionState } from "react";
import { saveSettings, type SettingsState } from "@/app/(app)/settings/actions";
import LogoInput from "@/components/settings/LogoInput";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { CURRENCIES } from "@/lib/constants";

export interface SettingsValues {
  name: string;
  phone: string;
  address: string;
  monthlyFee: number;
  ptFee: number;
  admissionFee: number;
  graceDays: number;
  currency: string;
  timezone: string;
  countryCode: string;
  codePrefix: string;
}

const initialState: SettingsState = { error: null };

export default function SettingsForm({
  values,
  logoUrl,
  timezones,
}: {
  values: SettingsValues;
  logoUrl: string | null;
  timezones: string[];
}) {
  const [state, action, pending] = useActionState(saveSettings, initialState);
  const currencies = CURRENCIES.includes(values.currency as (typeof CURRENCIES)[number])
    ? [...CURRENCIES]
    : [values.currency, ...CURRENCIES];

  return (
    <form action={action} className="space-y-4">
      <Card className="space-y-4">
        <h2 className="font-semibold">Gym profile</h2>
        <LogoInput currentUrl={logoUrl} />
        <Input label="Gym name" name="name" required defaultValue={values.name} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Phone" name="phone" type="tel" defaultValue={values.phone} placeholder="03001234567" />
          <Input label="Address" name="address" defaultValue={values.address} placeholder="Street, area, city" />
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="font-semibold">Fees</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Monthly membership fee" name="monthly_fee" type="number" inputMode="numeric" min={1} required defaultValue={values.monthlyFee} />
          <Input label="Personal training fee (per month, extra)" name="pt_fee" type="number" inputMode="numeric" min={0} required defaultValue={values.ptFee} />
        </div>
        <Input
          label="Admission fee (one-time, charged to new members)"
          name="admission_fee"
          type="number"
          inputMode="numeric"
          min={0}
          required
          defaultValue={values.admissionFee}
        />
        <p className="-mt-2 text-sm text-muted-foreground">Enter 0 if your gym does not charge an admission fee. It is offered when you receive a new member&apos;s first fee, and you can still change or remove it for any member.</p>
        <Input label="Grace days after a fee expires" name="grace_days" type="number" inputMode="numeric" min={0} max={60} required defaultValue={values.graceDays} />
        <p className="text-sm text-muted-foreground">
          New fees apply to future payments only. Existing members and receipts are not changed. If a member pays within the grace days, the new period continues from the old due date; after that it starts from the payment day.
        </p>
      </Card>

      <Card className="space-y-4">
        <h2 className="font-semibold">Region</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Select label="Currency" name="currency" defaultValue={values.currency}>
            {currencies.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
          <Select label="Timezone" name="timezone" defaultValue={values.timezone}>
            {timezones.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
          <Input label="Country calling code" name="country_code" inputMode="numeric" required defaultValue={values.countryCode} placeholder="92" />
        </div>
        <p className="text-sm text-muted-foreground">The timezone decides when a new day starts for attendance and fee dates. The calling code is used for WhatsApp links.</p>
      </Card>

      <Card className="space-y-4">
        <h2 className="font-semibold">Member IDs</h2>
        <div className="max-w-xs">
          <Input label="Prefix" name="code_prefix" required maxLength={5} className="uppercase" defaultValue={values.codePrefix} />
        </div>
        <p className="text-sm text-muted-foreground">For example, prefix IMG gives IMG-0001, IMG-0002. Applies to new members only.</p>
      </Card>

      {state.error && <p className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">{state.error}</p>}
      {state.savedAt && !state.error && <p className="rounded-xl bg-success-soft px-4 py-3 text-sm text-success">Settings saved.</p>}

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Saving..." : "Save settings"}
      </Button>
    </form>
  );
}
