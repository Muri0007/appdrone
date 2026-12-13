"use client";

/* Conflito e recusa (F7, plano §4.4): a pessoa decide; nada é apagado sozinho. */
import { useTranslations } from "next-intl";
import * as React from "react";
import type { Entry } from "@/domain/campo/today";
import { shortDay } from "@/lib/campo/date";
import type { LocalOp } from "@/lib/campo/db";
import { discardOp, resolveConflict } from "@/lib/campo/outbox";
import { formatNumber } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { DialogContent } from "@/components/ui/dialog";
import { useField } from "./field-sync";
import { SHEET } from "./form-bits";

export function ProblemSheet({
  entry,
  op,
  onDone,
  onEdit,
}: {
  entry: Entry;
  op: LocalOp;
  onDone: () => void;
  onEdit: () => void;
}) {
  const t = useTranslations("campo.problem");
  const tf = useTranslations("campo.fields");
  const tw = useTranslations("campo.weather");
  const tu = useTranslations("ui");
  const { db, sync } = useField();
  const [choices, setChoices] = React.useState<Record<string, "server" | "mine">>({});

  const show = (field: string, value: unknown) => {
    if (value === null || value === undefined || value === "") return t("empty");
    if (typeof value === "boolean") return value ? tu("yes") : tu("no");
    if (typeof value === "number") return formatNumber(value);
    if (field === "weather") return tw(String(value) as "none");
    return /^\d{4}-\d{2}-\d{2}$/.test(String(value)) ? shortDay(String(value)) : String(value);
  };

  async function run(action: () => Promise<void>) {
    await action();
    sync();
    onDone();
  }

  if (op.state === "rejected") {
    const reason = ["job_not_open", "not_found", "duplicate"].includes(op.reason ?? "")
      ? op.reason!
      : "invalid";
    return (
      <DialogContent
        className={SHEET}
        title={t("rejectedTitle")}
        description={t(`reasons.${reason as "invalid"}`)}
      >
        <div className="flex flex-col gap-3">
          {reason === "invalid" ? (
            <Button type="button" variant="primary" size="field" onClick={onEdit}>
              {t("edit")}
            </Button>
          ) : null}
          <Button
            type="button"
            variant="secondary"
            className="min-h-14"
            onClick={() => void run(() => discardOp(db!, op.seq!))}
          >
            {t("discard")}
          </Button>
        </div>
      </DialogContent>
    );
  }

  const fields = op.conflicts ?? [];
  if (fields.length === 0) {
    // Apagar × editar: vale o registro inteiro.
    return (
      <DialogContent
        className={SHEET}
        title={t("conflictTitle")}
        description={op.reason === "deleted" ? t("deletedText") : t("changedText")}
      >
        <div className="flex flex-col gap-3">
          {(["server", "mine"] as const).map((keep) => (
            <Button
              key={keep}
              type="button"
              variant={keep === "mine" ? "primary" : "secondary"}
              className="min-h-14"
              onClick={() => void run(() => resolveConflict(db!, op.seq!, keep))}
            >
              {keep === "server" ? t("keepServer") : t("useMine")}
            </Button>
          ))}
        </div>
      </DialogContent>
    );
  }

  const chosen = fields.every((c) => choices[c.field]);
  return (
    <DialogContent className={SHEET} title={t("conflictTitle")} description={shortDay(entry.day)}>
      <div className="flex flex-col gap-5">
        {fields.map((c) => (
          <fieldset key={c.field} className="flex flex-col gap-2">
            <legend className="mb-1 font-bold">{tf(c.field as "day")}</legend>
            {(["server", "mine"] as const).map((side) => (
              <Button
                key={side}
                type="button"
                variant={choices[c.field] === side ? "primary" : "secondary"}
                aria-pressed={choices[c.field] === side}
                className="min-h-14 justify-start"
                onClick={() => setChoices((v) => ({ ...v, [c.field]: side }))}
              >
                {side === "server"
                  ? t("onServer", { value: show(c.field, c.server) })
                  : t("onDevice", { value: show(c.field, c.mine) })}
              </Button>
            ))}
          </fieldset>
        ))}
        <Button
          type="button"
          variant="primary"
          size="field"
          className="min-h-16"
          disabled={!chosen}
          onClick={() => void run(() => resolveConflict(db!, op.seq!, choices))}
        >
          {t("apply")}
        </Button>
      </div>
    </DialogContent>
  );
}
