import Link from "next/link";
import { BrandLogo } from "@/components/brand/Logo";
import { buttonClasses } from "@/components/ui/Button";
import { BRAND } from "@/lib/brand";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-sidebar px-6 text-center text-sidebar-foreground">
      <BrandLogo priority className="h-auto w-full max-w-md" />
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-sidebar-muted">{BRAND.product}</p>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{BRAND.tagline}</h1>
      <p className="max-w-md text-sm text-sidebar-muted">
        Members, fees, attendance and reports for your gym, in one place. Set your own gym name, logo and fees.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <Link href="/signup" className={buttonClasses({ size: "lg" })}>
          Start free trial
        </Link>
        <Link
          href="/login"
          className={buttonClasses({ variant: "secondary", size: "lg", className: "border-sidebar-border bg-transparent text-sidebar-foreground hover:bg-sidebar-hover" })}
        >
          Sign in
        </Link>
      </div>
      <p className="mt-6 text-xs text-sidebar-muted">
        {BRAND.byline} · <Link href="/terms" className="hover:underline">Terms</Link> · <Link href="/privacy" className="hover:underline">Privacy</Link>
      </p>
    </main>
  );
}
