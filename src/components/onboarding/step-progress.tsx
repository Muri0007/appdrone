import { cn } from "cn";
import { Check, Circle } from "lucide-react";
import { useTranslations } from "next-intl";
import type { OnboardingStepKey } from "@/domain/onboarding";

/**
 * Barra de 3 segmentos (DESIGN §4 d: feito/atual = preenchido, a fazer = só contorno).
 * Decorativa: o texto "Passo 1 de 3" ao lado diz o mesmo para leitores de tela.
 */
export function StepBar({ current, total }: { current: number; total: number }) {
  return (
    <div aria-hidden className="flex gap-2">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={cn(
            "h-1.5 flex-1 rounded-[2px] border-2 border-brand-700",
            i <= current ? "bg-brand-700" : "bg-transparent",
          )}
        />
      ))}
    </div>
  );
}

/** Lista dos passos na faixa lateral (desktop): feito ✓, atual com barra, a fazer ○. */
export function StepRail({
  steps,
  current,
}: {
  steps: readonly OnboardingStepKey[];
  current: number;
}) {
  const t = useTranslations("onboarding");
  return (
    <ol className="flex flex-col">
      {steps.map((key, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo";
        return (
          <li
            key={key}
            aria-current={state === "current" ? "step" : undefined}
            className={cn(
              "relative flex min-h-touch items-center gap-3 py-2 pr-2 pl-5 text-ink",
              state === "current" && "font-bold text-brand-900",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "absolute inset-y-2 left-0 w-[3px] rounded-r-[2px]",
                state === "current" ? "bg-brand-700" : "bg-transparent",
              )}
            />
            {state === "done" ? (
              <Check className="size-5 shrink-0 text-brand-700" strokeWidth={2.5} aria-hidden />
            ) : (
              <Circle
                className={cn(
                  "size-5 shrink-0",
                  state === "current" ? "text-brand-700" : "text-ink",
                )}
                strokeWidth={state === "current" ? 2.5 : 1.75}
                aria-hidden
              />
            )}
            <span>
              {t(`railSteps.${key}`)}
              <span className="sr-only">
                {" "}
                (
                {t(
                  state === "done" ? "stepDone" : state === "current" ? "stepCurrent" : "stepTodo",
                )}
                )
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
