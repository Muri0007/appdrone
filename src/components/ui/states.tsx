"use client";

import { cn } from "cn";
import { CircleAlert, RotateCw } from "lucide-react";
import { useTranslations } from "next-intl";
import type * as React from "react";
import { Button } from "./button";

/** Tela vazia = convite para agir: uma frase do que fazer + uma ação. */
export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("flex flex-col items-start gap-3 border-y border-line py-8", className)}>
      {icon ? <span className="text-brand-700 [&_svg]:size-8">{icon}</span> : null}
      <h2 className="text-xl">{title}</h2>
      {description ? <p className="max-w-prose text-ink">{description}</p> : null}
      {action}
    </section>
  );
}

/** Erro: o que aconteceu + como resolver + tentar de novo. Sem pedir desculpas. */
export function ErrorState({
  title,
  description,
  onRetry,
  className,
}: {
  title: string;
  description: string;
  onRetry?: () => void;
  className?: string;
}) {
  const t = useTranslations("ui");
  return (
    <section
      role="alert"
      className={cn(
        "flex flex-col items-start gap-3 rounded-app border-2 border-alert bg-alert-soft p-4",
        className,
      )}
    >
      <h2 className="flex items-center gap-2 text-xl text-alert">
        <CircleAlert className="size-6" aria-hidden />
        {title}
      </h2>
      <p className="max-w-prose text-ink">{description}</p>
      {onRetry ? (
        <Button onClick={onRetry}>
          <RotateCw aria-hidden />
          {t("retry")}
        </Button>
      ) : null}
    </section>
  );
}
