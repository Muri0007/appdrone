"use client";

import { useTranslations } from "next-intl";
import * as React from "react";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { MissingNotice, ResultBody, StatusBadge } from "./result-body";
import { useJobWorkspace } from "./job-workspace";

/** Painel da direita (computador). Fica visível enquanto a pessoa preenche. */
export function ResultPanel() {
  const t = useTranslations("jobs.panel");
  return (
    <aside
      aria-label={t("title")}
      className="hidden rounded-app border-2 border-ink bg-paper p-4 lg:sticky lg:top-36 lg:block lg:self-start"
    >
      <h2 className="mb-3 text-xl">{t("title")}</h2>
      <ResultBody />
    </aside>
  );
}

/** Barra de baixo (celular): situação da margem + custo total; tocar abre a conta inteira. */
export function ResultBar() {
  const ws = useJobWorkspace();
  const t = useTranslations("jobs.bar");
  const [open, setOpen] = React.useState(false);
  const s = ws.summary;
  return (
    <>
      <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t-2 border-ink bg-paper px-4 py-2 md:px-8 lg:hidden">
        <div className="mx-auto flex max-w-[640px] items-center gap-3">
          {s ? (
            <>
              <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
                <StatusBadge status={s.status} />
                <span className="text-sm text-ink">
                  {t("totalCost")} <strong className="tabular">{formatMoney(s.totalCost)}</strong>
                </span>
              </div>
              <Button type="button" variant="secondary" onClick={() => setOpen(true)}>
                {t("viewAccount")}
              </Button>
            </>
          ) : (
            <div className="min-w-0 flex-1 text-sm">
              <MissingNotice />
            </div>
          )}
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title={t("accountTitle")}>
          <ResultBody onNavigate={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
