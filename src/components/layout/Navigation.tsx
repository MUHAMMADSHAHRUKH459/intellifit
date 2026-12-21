"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import type { AppContext } from "@/lib/session";
import { itemsFor } from "./nav";

/** Desktop: links in the left sidebar, in two labelled groups */
export function SidebarNav({ role }: { role: AppContext["role"] }) {
  const pathname = usePathname();
  const items = itemsFor(role);
  const groups = ["Daily work", "Manage"] as const;
  return (
    <nav className="space-y-6">
      {groups.map((group) => {
        const list = items.filter((i) => i.group === group);
        if (list.length === 0) return null;
        return (
          <div key={group}>
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-sidebar-muted/70">{group}</p>
            <div className="flex flex-col gap-1">
              {list.map(({ href, label, icon: Icon }) => {
                const active = pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                      active
                        ? "bg-primary/15 text-primary"
                        : "text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-foreground"
                    )}
                  >
                    {active && <span className="absolute inset-y-2 left-0 w-1 rounded-full bg-primary" />}
                    <Icon className="size-5" />
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </nav>
  );
}

/** Mobile: bottom navigation bar */
export function BottomNav({ role }: { role: AppContext["role"] }) {
  const pathname = usePathname();
  const items = itemsFor(role, true);
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden print:hidden">
      <ul className="grid" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium",
                  active ? "text-primary-ink" : "text-muted-foreground"
                )}
              >
                <span className={cn("flex h-7 w-11 items-center justify-center rounded-full transition", active && "bg-primary-soft")}>
                  <Icon className="size-5" />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
