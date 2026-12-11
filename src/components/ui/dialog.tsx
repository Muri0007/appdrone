"use client";

import { cn } from "cn";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Dialog as D } from "radix-ui";
import type * as React from "react";

export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;

/** Diálogo: no celular ocupa a largura toda e encosta embaixo (alcance do polegar); no desktop fica centralizado. */
export function DialogContent({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const t = useTranslations("ui");
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-50 bg-ink/40" />
      <D.Content
        className={cn(
          "fixed inset-x-0 bottom-0 z-50 max-h-[90dvh] overflow-y-auto rounded-t-app border-t-2 border-ink bg-paper p-5 outline-none",
          "md:inset-auto md:top-1/2 md:left-1/2 md:w-full md:max-w-lg md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-app md:border-2",
          className,
        )}
      >
        <div className="mb-3 flex items-start gap-4">
          <D.Title className="font-display text-xl font-bold text-brand-900">{title}</D.Title>
          <D.Close
            className="-mt-2 -mr-2 ml-auto inline-flex size-touch shrink-0 cursor-pointer items-center justify-center rounded-app text-ink hover:bg-brand-50"
            aria-label={t("close")}
          >
            <X className="size-5" aria-hidden />
          </D.Close>
        </div>
        {description ? (
          <D.Description className="mb-4 text-ink">{description}</D.Description>
        ) : null}
        {children}
      </D.Content>
    </D.Portal>
  );
}
