import {
  BellRing,
  CalendarCheck,
  LayoutDashboard,
  Receipt,
  Settings,
  UserCog,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { AppContext } from "@/lib/session";

type Role = AppContext["role"];

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  roles?: Role[]; // everyone when omitted
  desktopOnly?: boolean; // hidden from the mobile bottom bar
  group: "Daily work" | "Manage";
}

const FRONT_DESK: Role[] = ["owner", "reception"];

export const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, group: "Daily work" },
  { href: "/members", label: "Members", icon: Users, group: "Daily work" },
  { href: "/fees", label: "Fees", icon: Wallet, roles: FRONT_DESK, group: "Daily work" },
  { href: "/attendance", label: "Attendance", icon: CalendarCheck, roles: FRONT_DESK, group: "Daily work" },
  { href: "/reminders", label: "Reminders", icon: BellRing, roles: FRONT_DESK, desktopOnly: true, group: "Daily work" },
  { href: "/expenses", label: "Expenses", icon: Receipt, roles: ["owner"], group: "Manage" },
  { href: "/staff", label: "Staff", icon: UserCog, group: "Manage" },
  { href: "/settings", label: "Settings", icon: Settings, roles: ["owner"], desktopOnly: true, group: "Manage" },
];

export function itemsFor(role: Role, mobile = false): NavItem[] {
  return navItems.filter((n) => (!n.roles || n.roles.includes(role)) && !(mobile && n.desktopOnly));
}
