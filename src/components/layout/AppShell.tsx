import type { ReactNode } from "react";
import { BrandLogo } from "@/components/brand/Logo";
import { BRAND } from "@/lib/brand";
import { gymLogoUrl, type AppContext } from "@/lib/session";
import LogoutButton from "./LogoutButton";
import { BottomNav, SidebarNav } from "./Navigation";
import ThemeToggle from "./ThemeToggle";

const darkBtn = "text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-foreground";

function GymBrand({ name, logoPath }: { name: string; logoPath: string | null }) {
  const url = gymLogoUrl(logoPath);
  return (
    <div className="flex min-w-0 items-center gap-3">
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={name} className="size-10 shrink-0 rounded-xl bg-white object-contain p-1" />
      ) : (
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground">
          {name.trim().charAt(0).toUpperCase()}
        </div>
      )}
      <p className="truncate font-bold tracking-tight text-sidebar-foreground">{name}</p>
    </div>
  );
}

function PoweredBy() {
  return (
    <div className="flex items-center gap-2 px-1 text-[11px] text-sidebar-muted">
      <BrandLogo variant="icon" className="size-6" />
      <span>
        Powered by <span className="font-semibold text-sidebar-foreground">{BRAND.name}</span>
      </span>
    </div>
  );
}

export default function AppShell({ ctx, banner, children }: { ctx: AppContext; banner?: ReactNode; children: ReactNode }) {
  const initial = (ctx.fullName || "?").trim().charAt(0).toUpperCase();

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar p-4 md:flex print:hidden">
        <div className="px-1 py-2">
          <GymBrand name={ctx.gymName} logoPath={ctx.logoPath} />
        </div>
        <div className="mt-6 flex-1">
          <SidebarNav role={ctx.role} />
        </div>
        <div className="space-y-3">
          <PoweredBy />
          <div className="flex items-center gap-3 rounded-xl bg-sidebar-hover p-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
              {initial}
            </div>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-semibold text-sidebar-foreground">{ctx.fullName}</p>
              <p className="text-xs capitalize text-sidebar-muted">{ctx.role}</p>
            </div>
            <ThemeToggle className={darkBtn} />
            <LogoutButton className={darkBtn} />
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-sidebar-border bg-sidebar px-4 md:hidden print:hidden">
        <GymBrand name={ctx.gymName} logoPath={ctx.logoPath} />
        <div className="flex items-center">
          <ThemeToggle className={darkBtn} />
          <LogoutButton className={darkBtn} />
        </div>
      </header>

      <main className="md:pl-64 print:pl-0">
        <div className="mx-auto max-w-6xl px-4 py-6 pb-28 md:px-8 md:py-8 md:pb-10">
          {banner}
          {children}
        </div>
      </main>

      <BottomNav role={ctx.role} />
    </div>
  );
}
