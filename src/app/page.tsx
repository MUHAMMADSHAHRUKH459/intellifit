import { BrandLogo } from "@/components/brand/Logo";
import { BRAND } from "@/lib/brand";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-sidebar px-6 text-center text-sidebar-foreground">
      <BrandLogo priority className="h-auto w-full max-w-md" />
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-sidebar-muted">{BRAND.product}</p>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{BRAND.tagline}</h1>
      <p className="max-w-md text-sm text-sidebar-muted">
        Members, fees, attendance and analytics for your gym, in one place. Coming soon.
      </p>
      <p className="mt-6 text-xs text-sidebar-muted">{BRAND.byline}</p>
    </main>
  );
}
