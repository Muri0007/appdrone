"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as React from "react";
import { SPRAY_PRESETS } from "@/domain/presets";
import { formatDate, formatNumber } from "@/lib/format";
import { createDroneAction } from "@/server/actions/equipment";
import { Button } from "@/components/ui/button";
import { ChoiceRow } from "@/components/ui/choice-row";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useFieldError } from "./field-bits";

const OTHER = "other";

/** "Cadastrar drone": escolhe o modelo (ou "Outro modelo") e abre o formulário do drone já criado. */
export function AddDrone({ label, primary }: { label: string; primary?: boolean }) {
  const t = useTranslations("cadastros.equipment.picker");
  const fieldError = useFieldError();
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [choice, setChoice] = React.useState<string>(SPRAY_PRESETS[0].key);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function create() {
    setBusy(true);
    setError(null);
    try {
      const res = await createDroneAction({ presetKey: choice === OTHER ? null : choice });
      if (res.status === "success") {
        setOpen(false);
        router.push(`/mais/equipamentos/drones/${res.id}`);
        return;
      }
      setError(fieldError(res.error) ?? fieldError("generic") ?? "");
    } catch {
      setError(fieldError("generic") ?? "");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={primary ? "primary" : "secondary"}>
          <Plus aria-hidden />
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent title={t("title")} description={t("intro")}>
        <fieldset className="flex flex-col gap-2">
          <legend className="sr-only">{t("title")}</legend>
          {SPRAY_PRESETS.map((p) => {
            const { minM, maxM } = p.swathM.value;
            const detail =
              minM === null
                ? t("detailMax", { tank: formatNumber(p.tankL.value), max: formatNumber(maxM) })
                : t("detailRange", {
                    tank: formatNumber(p.tankL.value),
                    min: formatNumber(minM),
                    max: formatNumber(maxM),
                  });
            return (
              <ChoiceRow
                key={p.key}
                type="radio"
                name="model"
                value={p.key}
                checked={choice === p.key}
                onChange={() => setChoice(p.key)}
                title={p.name}
                help={`${detail} (${t("toConfirm")})`}
              />
            );
          })}
          <ChoiceRow
            type="radio"
            name="model"
            value={OTHER}
            checked={choice === OTHER}
            onChange={() => setChoice(OTHER)}
            title={t("other")}
            help={t("otherDetail")}
          />
        </fieldset>
        <p className="mt-3 text-sm text-ink">
          {t("source", { date: formatDate(SPRAY_PRESETS[0].consultedOn) })}
        </p>
        {error ? (
          <p role="alert" className="mt-3 font-bold text-alert">
            {error}
          </p>
        ) : null}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row-reverse">
          <Button variant="primary" disabled={busy} onClick={() => void create()}>
            {busy ? t("creating") : t("continue")}
          </Button>
          <DialogClose asChild>
            <Button>{t("cancel")}</Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
