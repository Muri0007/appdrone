"use client";

import { CircleCheck, CircleAlert, Info, LoaderCircle, TriangleAlert } from "lucide-react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

/** Avisos curtos de resultado de ação ("Parâmetros salvos"). Cor nunca é o único sinal: sempre ícone + texto. */
export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="light"
      position="top-center"
      icons={{
        success: <CircleCheck className="size-5 text-ok" aria-hidden />,
        info: <Info className="size-5 text-brand-700" aria-hidden />,
        warning: <TriangleAlert className="size-5 text-ink" aria-hidden />,
        error: <CircleAlert className="size-5 text-alert" aria-hidden />,
        loading: <LoaderCircle className="size-5 animate-spin text-brand-700" aria-hidden />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-full items-start gap-3 rounded-app border-2 border-ink bg-paper px-4 py-3 text-base text-ink",
          title: "font-bold",
          description: "text-ink",
          success: "border-ok",
          error: "border-alert bg-alert-soft",
          warning: "border-ink bg-confirm-soft",
          actionButton:
            "ml-auto min-h-touch rounded-app bg-brand-700 px-3 font-bold text-paper hover:bg-brand-900",
        },
      }}
      {...props}
    />
  );
}
