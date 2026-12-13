import { cn } from "cn";
import { Check, ChevronRight, Circle } from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { Notice } from "@/components/ui/notice";
import { isStepDone, pendingSteps, type Step } from "@/domain/cadastros/checklist";

/**
 * Checklist de configuração do Início: lista de status (não é uma sequência). O título conta o que falta; cada linha
 * diz em que pé está e leva ao lugar certo. Com tudo revisado vira uma linha de aviso.
 */
export async function SetupChecklist({ steps, canEdit }: { steps: Step[]; canEdit: boolean }) {
  const t = await getTranslations("pages.home.checklist");
  const tForm = await getTranslations("cadastros.form");
  const pending = pendingSteps(steps);

  if (pending === 0) {
    return (
      <Notice tone="ok">
        <p className="font-bold">{t("doneTitle")}</p>
        <p>{t("doneBody")}</p>
      </Notice>
    );
  }

  return (
    <section aria-labelledby="setup-title">
      <h2 id="setup-title" className="text-xl md:text-2xl">
        {t("title", { count: pending })}
      </h2>
      <p className="mt-1 max-w-prose text-ink">{t("intro")}</p>
      {canEdit ? null : <p className="mt-1 max-w-prose text-ink">{tForm("readOnly")}</p>}
      <ul aria-label={t("listLabel")} className="mt-4 grid gap-3 md:grid-cols-2">
        {steps.map((step, index) => {
          const done = isStepDone(step);
          return (
            <li
              key={step.id}
              className="animate-rise"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <Link
                href={step.href}
                className="flex h-full min-h-16 items-center gap-3 rounded-site bg-brand-50 p-3 transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
              >
                <span
                  aria-hidden
                  className={cn(
                    "grid size-11 shrink-0 place-items-center rounded-site",
                    done ? "bg-sprout" : "bg-input",
                  )}
                >
                  {done ? <Check className="size-6" /> : <Circle className="size-6" />}
                </span>
                <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
                  <span className="font-bold text-pretty text-ink">{t(`steps.${step.id}`)}</span>
                  <span className="shrink-0">
                    {step.status.kind === "examples" ? (
                      <Badge role="confirm">
                        {t("status.examples", { count: step.status.count })}
                      </Badge>
                    ) : step.status.kind === "missing" ? (
                      <span className="inline-flex items-center gap-1 text-sm font-bold text-ink">
                        <Circle className="size-3.5" aria-hidden />
                        {t("status.missing")}
                      </span>
                    ) : (
                      <Badge role="ok">
                        {step.status.kind === "optedOut" ? t("status.optedOut") : t("status.done")}
                      </Badge>
                    )}
                  </span>
                </span>
                {done ? (
                  <span className="size-5 shrink-0" aria-hidden />
                ) : (
                  <ChevronRight className="size-5 shrink-0 text-ink" aria-hidden />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
