"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { DronesBlock, HeaderBlock, ProductsBlock } from "./job-blocks";
import { JobField } from "./job-field";
import { useJobWorkspace } from "./job-workspace";
import { STEP_SECTIONS, STEP_SLUGS, type StepId } from "./step-config";

const NEXT: Record<StepId, { id: "during" | "after" | "summary"; href: (base: string) => string }> =
  {
    before: { id: "during", href: (b) => `${b}/editar/${STEP_SLUGS.during}` },
    during: { id: "after", href: (b) => `${b}/editar/${STEP_SLUGS.after}` },
    after: { id: "summary", href: (b) => `${b}/compras` },
  };

/** Uma etapa do serviço (Antes, Durante ou Após): seções com os campos, Sim/Não que abrem sub-campos, e um botão para avançar. */
export function StepForm({ stage }: { stage: StepId }) {
  const ws = useJobWorkspace();
  const router = useRouter();
  const t = useTranslations("jobs");
  const sections = STEP_SECTIONS[stage];
  const next = NEXT[stage];
  const base = `/servicos/${ws.job.id}`;

  return (
    <div className="flex flex-col gap-8">
      {sections.map((section, index) => (
        <section
          key={section.id}
          aria-labelledby={`sec-${stage}-${section.id}`}
          className={index === 0 ? "" : "border-t border-line pt-6"}
        >
          <h2 id={`sec-${stage}-${section.id}`} className="mb-4 text-xl">
            {t(`sections.${section.id}` as "sections.data")}
          </h2>
          <div className="flex max-w-lg flex-col gap-5">
            {section.lead === "header" ? <HeaderBlock /> : null}
            {section.id === "setup" && ws.noMappingDrone ? null : null}
            {section.id === "mapping" && ws.noMappingDrone ? (
              <Notice tone="confirm">
                <p>{t("fields.noMappingNote")}</p>
              </Notice>
            ) : null}
            {section.id === "window" && ws.noGenerator ? (
              <Notice tone="confirm">
                <p>{t("fields.noGeneratorNote")}</p>
              </Notice>
            ) : null}
            {section.fields.map((def) => (
              <JobField key={def.key} stage={stage} def={def} />
            ))}
            {section.extra === "products" ? <ProductsBlock /> : null}
            {section.extra === "drones" ? <DronesBlock /> : null}
          </div>
        </section>
      ))}
      <div className="border-t-2 border-ink pt-6">
        <Button
          type="button"
          variant="primary"
          size="field"
          onClick={() => {
            ws.markAttempted(stage);
            router.push(next.href(base));
          }}
        >
          {next.id === "summary"
            ? t("steps.toSummary")
            : t("steps.next", { name: t(`steps.${next.id}`) })}
          <ArrowRight aria-hidden />
        </Button>
      </div>
    </div>
  );
}
