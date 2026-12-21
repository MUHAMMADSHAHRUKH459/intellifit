"use client";

import { useActionState, useState } from "react";
import { createGym, joinGym, type AuthState } from "@/app/(auth)/actions";
import { FormMessage } from "@/components/auth/FormMessage";
import { Button } from "@/components/ui/Button";
import LogoInput from "@/components/settings/LogoInput";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { COUNTRIES } from "@/lib/constants";
import { cn } from "@/lib/cn";

const initial: AuthState = { error: null };

function CreateGymForm() {
  const [state, action, pending] = useActionState(createGym, initial);
  const [country, setCountry] = useState<string>(COUNTRIES[0].name);
  const currency = COUNTRIES.find((c) => c.name === country)?.currency ?? "";

  return (
    <form action={action} className="space-y-4">
      <LogoInput />
      <Input label="Gym name" name="gym_name" required placeholder="e.g. Iron Man Gym" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Your name" name="owner_name" required placeholder="Owner's full name" />
        <Input label="Phone" name="phone" type="tel" inputMode="numeric" placeholder="03001234567" />
      </div>
      <Select label="Country" name="country" value={country} onChange={(e) => setCountry(e.target.value)}>
        {COUNTRIES.map((c) => (
          <option key={c.name} value={c.name}>
            {c.name}
          </option>
        ))}
      </Select>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label={`Monthly fee (${currency})`} name="monthly_fee" type="number" inputMode="numeric" min={1} required placeholder="e.g. 2000" />
        <Input label={`Personal training fee (${currency})`} name="pt_fee" type="number" inputMode="numeric" min={0} required defaultValue={0} />
      </div>
      <p className="text-xs text-muted-foreground">
        Set your own fees. Personal training is charged on top of the monthly fee (enter 0 if you do not offer it). You can change all of this later in Settings.
      </p>
      <FormMessage error={state.error} />
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Creating..." : "Create my gym"}
      </Button>
      <p className="text-center text-xs text-muted-foreground">Includes a 14-day free trial. No card needed.</p>
    </form>
  );
}

function JoinGymForm() {
  const [state, action, pending] = useActionState(joinGym, initial);
  return (
    <form action={action} className="space-y-4">
      <Input label="Invite code" name="code" required placeholder="e.g. 3F9A21BC" className="uppercase tracking-widest" />
      <Input label="Your name" name="full_name" required placeholder="Your full name" />
      <FormMessage error={state.error} />
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Joining..." : "Join gym"}
      </Button>
      <p className="text-center text-xs text-muted-foreground">Ask your gym owner for an invite code.</p>
    </form>
  );
}

export default function OnboardingForms() {
  const [tab, setTab] = useState<"create" | "join">("create");
  const tabs = [
    { key: "create", label: "Create a gym" },
    { key: "join", label: "Join with code" },
  ] as const;
  return (
    <div>
      <div className="mb-5 grid grid-cols-2 rounded-xl bg-muted p-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn(
              "cursor-pointer rounded-lg py-2 text-sm font-semibold transition",
              tab === t.key ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === "create" ? <CreateGymForm /> : <JoinGymForm />}
    </div>
  );
}
