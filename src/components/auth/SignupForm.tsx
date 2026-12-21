"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signup, type AuthState } from "@/app/(auth)/actions";
import { FormMessage } from "@/components/auth/FormMessage";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const initial: AuthState = { error: null };

export default function SignupForm() {
  const [state, action, pending] = useActionState(signup, initial);
  return (
    <form action={action} className="space-y-4">
      <Input label="Email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
      <Input label="Password" name="password" type="password" autoComplete="new-password" required minLength={8} placeholder="At least 8 characters" />
      <FormMessage error={state.error} notice={state.notice} />
      <p className="text-xs text-muted-foreground">
        By creating an account you agree to our{" "}
        <Link href="/terms" target="_blank" className="font-medium text-primary-ink hover:underline">Terms of Service</Link> and{" "}
        <Link href="/privacy" target="_blank" className="font-medium text-primary-ink hover:underline">Privacy Policy</Link>.
      </p>
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Creating account..." : "Create account"}
      </Button>
    </form>
  );
}
