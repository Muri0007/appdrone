"use client";

import { cn } from "cn";
import { Tabs as T } from "radix-ui";
import type * as React from "react";

export const Tabs = T.Root;

/** Abas com sublinhado de 3 px no ativo (mesmo vocabulário da navegação). Rolagem horizontal no celular. */
export function TabsList({ className, ...props }: React.ComponentProps<typeof T.List>) {
  return (
    <T.List className={cn("flex overflow-x-auto border-b border-line", className)} {...props} />
  );
}

export function TabsTrigger({ className, ...props }: React.ComponentProps<typeof T.Trigger>) {
  return (
    <T.Trigger
      className={cn(
        "-mb-px min-h-touch shrink-0 cursor-pointer border-b-[3px] border-transparent px-4 text-base text-ink outline-none hover:bg-brand-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700 data-[state=active]:border-brand-700 data-[state=active]:font-bold data-[state=active]:text-brand-900",
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({ className, ...props }: React.ComponentProps<typeof T.Content>) {
  return <T.Content className={cn("pt-4 outline-none", className)} {...props} />;
}
