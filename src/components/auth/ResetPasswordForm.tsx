"use client";

import { useActionState } from "react";
import { updatePassword, type AuthState } from "@/app/(auth)/actions";
import { FormMessage } from "@/components/auth/FormMessage";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const initial: AuthState = { error: null };

export default function ResetPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, initial);
  return (
    <form action={action} className="space-y-4">
      <Input label="New password" name="password" type="password" autoComplete="new-password" required minLength={8} placeholder="At least 8 characters" />
      <Input label="Confirm new password" name="confirm" type="password" autoComplete="new-password" required minLength={8} />
      <FormMessage error={state.error} />
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Saving..." : "Save new password"}
      </Button>
    </form>
  );
}
