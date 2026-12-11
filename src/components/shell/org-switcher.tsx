"use client";

import { Building2, Check, ChevronsUpDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { DropdownMenu as M } from "radix-ui";

export type OrgOption = { id: string; name: string };

/** Seletor de empresa (multiempresa chega na F2; aqui só a casca). */
export function OrgSwitcher({ orgs, currentId }: { orgs: OrgOption[]; currentId: string }) {
  const t = useTranslations("shell");
  const current = orgs.find((o) => o.id === currentId) ?? orgs[0];
  return (
    <M.Root>
      <M.Trigger
        className="flex min-h-touch w-full cursor-pointer items-center gap-2 rounded-app px-2 text-left hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-brand-700"
        aria-label={`${t("switchOrganization")}: ${current?.name}`}
      >
        <Building2 className="size-5 shrink-0 text-brand-700" aria-hidden />
        <span className="truncate font-bold text-ink">{current?.name}</span>
        <ChevronsUpDown className="ml-auto size-4 shrink-0" aria-hidden />
      </M.Trigger>
      <M.Portal>
        <M.Content
          align="start"
          sideOffset={4}
          className="z-50 min-w-56 rounded-app border-2 border-ink bg-paper p-1"
        >
          {orgs.map((o) => (
            <M.Item
              key={o.id}
              className="flex min-h-touch cursor-pointer items-center gap-2 rounded-[2px] px-2 text-ink outline-none data-highlighted:bg-brand-50"
            >
              <Check
                className={o.id === current?.id ? "size-4 text-brand-700" : "size-4 opacity-0"}
                aria-hidden
              />
              {o.name}
            </M.Item>
          ))}
        </M.Content>
      </M.Portal>
    </M.Root>
  );
}
