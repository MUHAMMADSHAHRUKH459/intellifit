import type { Metadata } from "next";
import Link from "next/link";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage your gym."
      footer={
        <>
          New to IntelliFit?{" "}
          <Link href="/signup" className="font-semibold text-primary-ink hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <LoginForm initialError={error === "link" ? "That email link is invalid or has expired. Please sign in or sign up again." : null} />
    </AuthShell>
  );
}
