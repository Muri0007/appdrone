"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as React from "react";
import { createJobAction } from "@/server/actions/jobs";
import { Button } from "@/components/ui/button";
import { FieldWithHelp, TextField } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import type { Registry } from "./job-workspace";

const NONE = "__none";

/** Começar um serviço: tudo é opcional. O serviço nasce como rascunho e se completa nas etapas. */
export function NewJobForm({ registry, fromLast }: { registry: Registry; fromLast: boolean }) {
  const t = useTranslations("jobs");
  const te = useTranslations("jobs.errors");
  const router = useRouter();
  const [clientId, setClientId] = React.useState<string | null>(null);
  const [propertyId, setPropertyId] = React.useState<string | null>(null);
  const [crop, setCrop] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const properties = registry.properties.filter((p) => p.clientId === clientId);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await createJobAction({ clientId, propertyId, crop: crop.trim() || null });
      if (res.status === "success") {
        router.push(`/servicos/${res.id}/editar/antes`);
        return;
      }
      setError(te(res.error));
    } catch {
      setError(te("generic"));
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="flex max-w-lg flex-col gap-5">
      <p className="text-ink">{t("new.intro")}</p>
      <FieldWithHelp id="n-client" label={t("fields.client")}>
        {(a11y) => (
          <Select
            {...a11y}
            value={clientId ?? NONE}
            onValueChange={(v) => {
              setClientId(v === NONE ? null : v);
              setPropertyId(null);
            }}
            options={[
              { value: NONE, label: t("fields.noOptionClient") },
              ...registry.clients.map((c) => ({ value: c.id, label: c.name })),
            ]}
          />
        )}
      </FieldWithHelp>
      <FieldWithHelp
        id="n-property"
        label={t("fields.property")}
        help={clientId ? undefined : t("fields.needClientFirst")}
      >
        {(a11y) => (
          <Select
            {...a11y}
            value={propertyId ?? NONE}
            onValueChange={(v) => setPropertyId(v === NONE ? null : v)}
            options={[
              { value: NONE, label: t("fields.noOptionProperty") },
              ...properties.map((p) => ({ value: p.id, label: p.name })),
            ]}
            disabled={!clientId}
          />
        )}
      </FieldWithHelp>
      <FieldWithHelp id="n-crop" label={t("fields.crop")} help={t("fields.cropHelp")}>
        {(a11y) => (
          <TextField
            {...a11y}
            value={crop}
            onChange={(e) => setCrop(e.currentTarget.value)}
            placeholder={t("new.cropPlaceholder")}
            maxLength={60}
          />
        )}
      </FieldWithHelp>
      <p className="text-sm text-ink">{fromLast ? t("new.fromLast") : t("new.fromSheet")}</p>
      {error ? (
        <p role="alert" className="font-bold text-alert">
          {error}
        </p>
      ) : null}
      <div>
        <Button type="submit" variant="primary" size="field" disabled={busy}>
          {busy ? <RefreshCw className="motion-safe:animate-spin" aria-hidden /> : null}
          {busy ? t("new.creating") : t("new.create")}
        </Button>
      </div>
    </form>
  );
}
