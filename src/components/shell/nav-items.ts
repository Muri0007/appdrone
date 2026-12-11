import { ClipboardList, House, Menu, Sprout, Users, type LucideIcon } from "lucide-react";

export type NavKey = "home" | "jobs" | "field" | "clients" | "more";
export const NAV_ITEMS: { key: NavKey; href: string; Icon: LucideIcon }[] = [
  { key: "home", href: "/inicio", Icon: House },
  { key: "jobs", href: "/servicos", Icon: ClipboardList },
  { key: "field", href: "/campo", Icon: Sprout },
  { key: "clients", href: "/clientes", Icon: Users },
  { key: "more", href: "/mais", Icon: Menu },
];

export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
