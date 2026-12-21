import { BarChart3, CalendarCheck, MessageCircle, Users } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/brand/Logo";
import ThemeToggle from "@/components/layout/ThemeToggle";
import { BRAND } from "@/lib/brand";

const features = [
  { icon: Users, text: "Members, fees and receipts in one place" },
  { icon: CalendarCheck, text: "Attendance in a single tap" },
  { icon: BarChart3, text: "Live collection and expense analytics" },
  { icon: MessageCircle, text: "WhatsApp fee reminders" },
];

export default function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-sidebar p-12 text-sidebar-foreground lg:flex">
        <BrandLogo priority className="h-16 self-start" />
        <div className="max-w-md">
          <h2 className="text-4xl font-bold leading-tight tracking-tight">{BRAND.tagline}</h2>
          <ul className="mt-8 space-y-4">
            {features.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sidebar-muted">
                <span className="flex size-9 items-center justify-center rounded-lg bg-sidebar-hover text-primary">
                  <Icon className="size-5" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-sidebar-muted">{BRAND.byline}</p>
      </section>

      <section className="relative flex flex-col items-center justify-center px-4 py-10">
        <div className="absolute right-4 top-4">
          <ThemeToggle />
        </div>
        <div className="mb-8 rounded-2xl bg-sidebar px-5 py-3 lg:hidden">
          <BrandLogo priority className="h-10" />
        </div>
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
          <div className="mt-6">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}
          <p className="mt-8 text-center text-xs text-muted-foreground">
            <Link href="/terms" className="hover:underline">Terms</Link> · <Link href="/privacy" className="hover:underline">Privacy</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
