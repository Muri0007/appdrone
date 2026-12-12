"use client";

import { useTranslations } from "next-intl";
import * as React from "react";
import type { z } from "zod";
import type { FieldMeta, Unit } from "@/domain/calc/fields";
import { PPE_MODES } from "@/domain/calc/schemas";
import { jobDataSchema } from "@/domain/jobs/draft";
import { isVisible } from "@/domain/jobs/visibility";
import { FieldWithHelp, NumberField } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { unitAffix, useFieldError } from "@/components/cadastros/field-bits";
import type { FieldDef, StepId } from "./step-config";
import { useJobWorkspace } from "./job-workspace";
import { YesNo } from "./yes-no";

type StageShape = Record<string, z.ZodType>;
const stageShape = (stage: StepId) =>
  (jobDataSchema.shape[stage] as unknown as { shape: StageShape }).shape;

/** Limites e unidade de um campo, lidos do mesmo schema que o motor e o servidor usam. */
export const metaOf = (stage: StepId, key: string): FieldMeta | undefined =>
  stageShape(stage)[key]?.meta() as FieldMeta | undefined;

/**
 * Um campo do serviço, desenhado a partir do schema: número (com unidade), Sim/Não ou lista de opções.
 * Some quando a pergunta anterior é "Não". Erro só aparece depois de tentar avançar, ou quando o valor digitado é ruim.
 */
export function JobField({ stage, def }: { stage: StepId; def: FieldDef }) {
  const ws = useJobWorkspace();
  const tf = useTranslations(`calcFields.${stage}`);
  const tu = useTranslations("calcUnits");
  const tc = useTranslations("calcChoices.ppeMode");
  const fieldError = useFieldError();
  const path = `${stage}.${def.key}`;
  const id = `f-${stage}-${def.key}`;
  const meta = metaOf(stage, def.key);

  if (!isVisible(ws.draft, path)) return null;

  const section = ws.draft[stage] as unknown as Record<string, unknown>;
  const value = section[def.key];
  const issue = ws.issueOf(path);
  const error =
    issue && (ws.shows(stage) || !issue.empty) ? fieldError(issue.code, meta) : undefined;
  const disabled = !ws.editable;
  const set = (v: unknown) => ws.setField([stage, def.key], v);
  const label = tf(`${def.key}.label` as never);
  const help = tf.has(`${def.key}.help` as never) ? tf(`${def.key}.help` as never) : undefined;

  if (def.kind === "yesNo") {
    return (
      <div data-field={path}>
        <FieldWithHelp id={id} label={label} help={help} error={error}>
          {(a11y) => (
            <YesNo
              {...a11y}
              name={id}
              label={label}
              value={value as boolean | null}
              onChange={set}
              disabled={disabled}
              invalid={Boolean(error)}
            />
          )}
        </FieldWithHelp>
      </div>
    );
  }

  if (def.kind === "ppeMode") {
    return (
      <div data-field={path}>
        <FieldWithHelp id={id} label={label} help={help} error={error}>
          {(a11y) => (
            <Select
              {...a11y}
              value={(value as string | null) ?? undefined}
              onValueChange={set}
              options={PPE_MODES.map((m) => ({ value: m, label: tc(m) }))}
              disabled={disabled}
              invalid={Boolean(error)}
            />
          )}
        </FieldWithHelp>
      </div>
    );
  }

  const affix = unitAffix(meta?.unit);
  const generatorOff = path === "during.generatorEnergyPct" && ws.noGenerator;
  return (
    <div data-field={path}>
      <FieldWithHelp
        id={id}
        label={label}
        unit={affix.labelUnit && meta?.unit ? tu(meta.unit as Exclude<Unit, "typed">) : undefined}
        help={help}
        error={error}
        required={ws.shows(stage) && !!issue?.empty}
      >
        {(a11y) => (
          <NumberField
            {...a11y}
            value={value as number | null}
            onValueChange={set}
            prefix={affix.prefix}
            suffix={affix.suffix}
            percent={affix.percent}
            minDecimals={affix.minDecimals}
            disabled={disabled || generatorOff}
          />
        )}
      </FieldWithHelp>
    </div>
  );
}
