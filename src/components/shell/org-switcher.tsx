"use client";

import { Building2, Check, ChevronsUpDown, LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { DropdownMenu as M } from "radix-ui";
import * as React from "react";
import { switchOrganizationAction } from "@/server/actions/organization";

export type OrgOption = { id: string; name: string };

/**
 * Empresa ativa e troca de empresa (T2.5). Com uma empresa só, mostra o nome sem menu (não há o que trocar).
 * Ao trocar, o servidor confere se a pessoa é membro e leva para o Início.
 */
export function OrgSwitcher({ orgs, currentId }: { orgs: OrgOption[]; currentId: string }) {
  const t = useTranslations("shell");
  const [pending, startTransition] = React.useTransition();
  const current = orgs.find((o) => o.id === currentId) ?? orgs[0];
  const Icon = pending ? LoaderCircle : Building2;
  const icon = (
    <Icon
      className={
        pending
          ? "size-5 shrink-0 text-brand-700 motion-safe:animate-spin"
          : "size-5 shrink-0 text-brand-700"
      }
      aria-hidden
    />
  );

  if (orgs.length <= 1) {
    return (
      <p className="flex min-h-touch items-center gap-2 px-2">
        {icon}
        <span className="line-clamp-2 leading-snug font-bold break-words text-ink">
          {current?.name}
        </span>
      </p>
    );
  }

  return (
    <M.Root>
      <M.Trigger
        disabled={pending}
        className="flex min-h-touch w-full cursor-pointer items-center gap-2 rounded-app px-2 py-1 text-left hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-brand-700 disabled:cursor-wait"
        aria-label={`${t("switchOrganization")}: ${current?.name}`}
      >
        {icon}
        <span className="line-clamp-2 leading-snug font-bold break-words text-ink">
          {current?.name}
        </span>
        <ChevronsUpDown className="ml-auto size-4 shrink-0" aria-hidden />
      </M.Trigger>
      <M.Portal>
        <M.Content
          align="start"
          sideOffset={4}
          className="z-50 max-w-[calc(100vw-2rem)] min-w-56 rounded-app border-2 border-ink bg-paper p-1"
        >
          <M.RadioGroup
            value={current?.id}
            onValueChange={(id) => {
              if (id !== current?.id) startTransition(() => switchOrganizationAction(id));
            }}
          >
            {orgs.map((o) => (
              <M.RadioItem
                key={o.id}
                value={o.id}
                className="flex min-h-touch cursor-pointer items-center gap-2 rounded-[2px] px-2 text-ink outline-none data-highlighted:bg-brand-50"
              >
                <M.ItemIndicator forceMount className="flex size-4 shrink-0 items-center">
                  <Check
                    className={o.id === current?.id ? "size-4 text-brand-700" : "size-4 opacity-0"}
                    aria-hidden
                  />
                </M.ItemIndicator>
                <span className="truncate">{o.name}</span>
              </M.RadioItem>
            ))}
          </M.RadioGroup>
        </M.Content>
      </M.Portal>
    </M.Root>
  );
}
