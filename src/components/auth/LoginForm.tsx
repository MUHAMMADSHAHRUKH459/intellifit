"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, type AuthState } from "@/app/(auth)/actions";
import { FormMessage } from "@/components/auth/FormMessage";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const initial: AuthState = { error: null };

export default function LoginForm({ initialError }: { initialError?: string | null }) {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <form action={action} className="space-y-4">
      <Input label="Email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
      <Input label="Password" name="password" type="password" autoComplete="current-password" required />
      <div className="-mt-2 text-right">
        <Link href="/forgot-password" className="text-sm font-medium text-primary-ink hover:underline">
          Forgot password?
        </Link>
      </div>
      <FormMessage error={state.error ?? initialError} />
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
