import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/brand/Logo";
import ThemeToggle from "@/components/layout/ThemeToggle";
import { BRAND } from "@/lib/brand";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="flex h-16 items-center justify-between border-b border-sidebar-border bg-sidebar px-4 md:px-8">
        <Link href="/login" aria-label="IntelliFit home">
          <BrandLogo className="h-9" />
        </Link>
        <ThemeToggle className="text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-foreground" />
      </header>
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Last updated: {updated}</p>
        <div className="mt-8 space-y-8 text-[15px] leading-relaxed">{children}</div>
        <footer className="mt-12 border-t pt-6 text-sm text-muted-foreground">
          <p>
            Questions? Contact {BRAND.company} at{" "}
            <a href={`mailto:${BRAND.contactEmail}`} className="font-medium text-primary-ink hover:underline">
              {BRAND.contactEmail}
            </a>
            .
          </p>
          <p className="mt-2">
            <Link href="/terms" className="hover:underline">Terms of Service</Link> ·{" "}
            <Link href="/privacy" className="hover:underline">Privacy Policy</Link> ·{" "}
            <Link href="/login" className="hover:underline">Sign in</Link>
          </p>
        </footer>
      </main>
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5">
      {items.map((i) => (
        <li key={i}>{i}</li>
      ))}
    </ul>
  );
}
