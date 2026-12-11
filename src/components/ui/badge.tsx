import { cn } from "cn";
import { CircleAlert, CircleCheck, Plane, TriangleAlert } from "lucide-react";
import type * as React from "react";

/** Badge por papel (DESIGN §4). Cor nunca sozinha: sempre ícone + texto. Texto sempre `ink` (ADR-0012). */
const roles = {
  drone: { cls: "bg-drone-soft border-drone", Icon: Plane, iconCls: "text-drone" },
  confirm: { cls: "bg-confirm-soft border-confirm", Icon: TriangleAlert, iconCls: "text-ink" },
  alert: { cls: "bg-alert-soft border-alert", Icon: CircleAlert, iconCls: "text-alert" },
  ok: { cls: "bg-ok-soft border-ok", Icon: CircleCheck, iconCls: "text-ok" },
} as const;

export type BadgeRole = keyof typeof roles;

export function Badge({
  role,
  children,
  className,
}: {
  role: BadgeRole;
  children: React.ReactNode;
  className?: string;
}) {
  const { cls, Icon, iconCls } = roles[role];
  return (
    <span
      data-role={role}
      className={cn(
        "inline-flex items-center gap-1 rounded-app border px-1.5 py-0.5 text-sm font-bold text-ink",
        cls,
        className,
      )}
    >
      <Icon className={cn("size-3.5", iconCls)} aria-hidden />
      {children}
    </span>
  );
}
