"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Crosshair, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as React from "react";
import {
  Controller,
  useForm,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { FieldWithHelp, NumberField, TextArea, TextField } from "@/components/ui/field";
import {
  clientFormSchema,
  propertyFormSchema,
  type ClientFormInput,
  type PropertyFormInput,
} from "@/domain/cadastros/clients";
import {
  removeClientAction,
  removePropertyAction,
  restoreClientAction,
  restorePropertyAction,
  saveClientAction,
  saveClientPropertyAction,
  type SaveClientResult,
} from "@/server/actions/clients";
import { useFieldError } from "./field-bits";
import { UfSelect } from "./uf-select";

type Props<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  id: string;
  label: string;
  help?: string;
  required?: boolean;
};

/** Campo de texto ligado ao formulário. */
function TextControl<T extends FieldValues>({
  control,
  name,
  id,
  label,
  help,
  required,
  ...input
}: Props<T> &
  Pick<React.ComponentProps<"input">, "type" | "inputMode" | "maxLength" | "autoComplete">) {
  const fieldError = useFieldError();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FieldWithHelp
          id={id}
          label={label}
          help={help}
          required={required}
          error={fieldError(fieldState.error?.message)}
        >
          {(a11y) => (
            <TextField
              {...a11y}
              {...input}
              value={(field.value as string | undefined) ?? ""}
              onChange={(e) => field.onChange(e.currentTarget.value)}
              onBlur={field.onBlur}
            />
          )}
        </FieldWithHelp>
      )}
    />
  );
}

function StateControl<T extends FieldValues>({
  control,
  name,
  id,
  label,
  placeholder,
}: Props<T> & { placeholder: string }) {
  const fieldError = useFieldError();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FieldWithHelp id={id} label={label} error={fieldError(fieldState.error?.message)}>
          {(a11y) => (
            <UfSelect
              {...a11y}
              value={(field.value as string | undefined) ?? ""}
              onChange={field.onChange}
              placeholder={placeholder}
            />
          )}
        </FieldWithHelp>
      )}
    />
  );
}

function NotesControl<T extends FieldValues>({ control, name, id, label }: Props<T>) {
  const fieldError = useFieldError();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FieldWithHelp id={id} label={label} error={fieldError(fieldState.error?.message)}>
          {(a11y) => (
            <TextArea
              {...a11y}
              value={(field.value as string | undefined) ?? ""}
              maxLength={2000}
              onChange={(e) => field.onChange(e.currentTarget.value)}
            />
          )}
        </FieldWithHelp>
      )}
    />
  );
}

/** Tratamento comum do resultado de uma gravação: erros por campo, conflito de versão e erro geral. */
function useSaveOutcome<T extends FieldValues>(
  setError: (name: FieldPath<T>, error: { message: string }) => void,
) {
  const router = useRouter();
  const fieldError = useFieldError();
  const [error, setMessage] = React.useState<string | null>(null);
  const handle = (
    res: SaveClientResult,
  ): res is Extract<SaveClientResult, { status: "success" }> => {
    if (res.status === "success") return true;
    if (res.fieldErrors) {
      for (const [path, code] of Object.entries(res.fieldErrors)) {
        setError(path as FieldPath<T>, { message: code });
      }
      setMessage(null);
    } else {
      setMessage(fieldError(res.error) ?? fieldError("generic") ?? "");
      // Conflito: traz a versão nova da página; salvar de novo mantém o que a pessoa digitou.
      if (res.error === "conflict") router.refresh();
    }
    return false;
  };
  return { error, setMessage, handle };
}

// ───────────────────────── Cliente ─────────────────────────

const EMPTY_CLIENT: Required<ClientFormInput> = {
  name: "",
  taxId: "",
  phone: "",
  email: "",
  city: "",
  state: "",
  notes: "",
};

/** Cadastrar ou editar um cliente. Só o nome é obrigatório: quem está em pé no campo cadastra em poucos toques. */
export function ClientFormDialog({
  client,
  initialName = "",
  children,
}: {
  /** Sem `client` = cliente novo. */
  client?: { id: string; updatedAt: string; values: Required<ClientFormInput> };
  initialName?: string;
  /** O botão que abre o diálogo. */
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const t = useTranslations("cadastros.clients");
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent title={client ? t("dialogEdit") : t("dialogNew")}>
        <ClientForm client={client} initialName={initialName} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function ClientForm({
  client,
  initialName,
  onDone,
}: {
  client?: { id: string; updatedAt: string; values: Required<ClientFormInput> };
  initialName: string;
  onDone: () => void;
}) {
  const t = useTranslations("cadastros.clients");
  const fieldError = useFieldError();
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const form = useForm<ClientFormInput>({
    resolver: zodResolver(clientFormSchema) as never,
    defaultValues: client?.values ?? { ...EMPTY_CLIENT, name: initialName },
    mode: "onTouched",
  });
  const outcome = useSaveOutcome<ClientFormInput>(form.setError);

  // O formulário entrega o valor já transformado (vazio vira `null`); o servidor valida de novo a partir do texto cru.
  async function submit() {
    const values = form.getValues();
    setBusy(true);
    try {
      const res = await saveClientAction({
        id: client?.id ?? null,
        values,
        expectedUpdatedAt: client?.updatedAt ?? null,
      });
      if (!outcome.handle(res)) return;
      toast.success(client ? t("saved") : t("created"));
      onDone();
      if (client) router.refresh();
      else router.push(`/clientes/${res.id}`);
    } catch {
      outcome.setMessage(fieldError("generic") ?? "");
    } finally {
      setBusy(false);
    }
  }

  const c = form.control;
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(e) => void form.handleSubmit(submit)(e)}
    >
      <TextControl
        control={c}
        name="name"
        id="client-name"
        label={t("name")}
        required
        maxLength={120}
        autoComplete="off"
      />
      <TextControl
        control={c}
        name="phone"
        id="client-phone"
        label={t("phone")}
        help={t("phoneHelp")}
        type="tel"
        inputMode="tel"
        maxLength={30}
        autoComplete="off"
      />
      <TextControl
        control={c}
        name="email"
        id="client-email"
        label={t("email")}
        type="email"
        inputMode="email"
        maxLength={200}
        autoComplete="off"
      />
      <TextControl
        control={c}
        name="taxId"
        id="client-taxId"
        label={t("taxId")}
        help={t("taxIdHelp")}
        inputMode="numeric"
        maxLength={20}
        autoComplete="off"
      />
      <div className="grid gap-4 sm:grid-cols-[1fr_11rem]">
        <TextControl
          control={c}
          name="city"
          id="client-city"
          label={t("city")}
          maxLength={120}
          autoComplete="off"
        />
        <StateControl
          control={c}
          name="state"
          id="client-state"
          label={t("state")}
          placeholder={t("stateChoose")}
        />
      </div>
      <NotesControl control={c} name="notes" id="client-notes" label={t("notes")} />
      {outcome.error ? (
        <p role="alert" className="font-bold text-alert">
          {outcome.error}
        </p>
      ) : null}
      <Button type="submit" variant="primary" disabled={busy} className="sm:self-end">
        {client ? t("save") : t("create")}
      </Button>
    </form>
  );
}

/** Remover cliente: confirma, remove "de mentirinha" e deixa desfazer por 10 s. */
export function RemoveClientButton({ id }: { id: string }) {
  const t = useTranslations("cadastros.clients");
  const tf = useTranslations("cadastros.form");
  const fieldError = useFieldError();
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="quiet" className="-ml-4 self-start text-alert hover:bg-alert-soft">
          <Trash2 aria-hidden />
          {t("remove")}
        </Button>
      </DialogTrigger>
      <DialogContent title={t("removeTitle")} description={t("removeBody")}>
        <div className="flex flex-col gap-3 sm:flex-row-reverse">
          <Button
            variant="danger"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              const res = await removeClientAction({ id });
              setBusy(false);
              if (res.status !== "success") {
                toast.error(fieldError(res.error));
                return;
              }
              setOpen(false);
              toast(t("removedToast"), {
                duration: 10_000,
                action: {
                  label: tf("undo"),
                  onClick: () => {
                    void restoreClientAction({ id }).then((r) => {
                      if (r.status !== "success") toast.error(fieldError(r.error));
                      else {
                        toast.success(t("restored"));
                        router.refresh();
                      }
                    });
                  },
                },
              });
              router.push("/clientes");
            }}
          >
            {t("removeConfirm")}
          </Button>
          <DialogClose asChild>
            <Button variant="primary">{t("removeCancel")}</Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ───────────────────────── Propriedade ─────────────────────────

const EMPTY_PROPERTY: Required<PropertyFormInput> = {
  name: "",
  city: "",
  state: "",
  areaHa: null,
  latitude: null,
  longitude: null,
  notes: "",
};

type PropertyValue = {
  id: string;
  updatedAt: string;
  values: Required<PropertyFormInput>;
};

/** Cadastrar ou editar uma propriedade do cliente (a localização é opcional). */
export function PropertyFormDialog({
  clientId,
  property,
  defaultPlace,
  children,
}: {
  clientId: string;
  /** Sem `property` = propriedade nova. */
  property?: PropertyValue;
  /** Município e UF do cliente, para a propriedade nova já vir preenchida (a pessoa troca se precisar). */
  defaultPlace?: { city: string; state: string };
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const t = useTranslations("cadastros.clients.properties");
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent title={property ? t("dialogEdit") : t("dialogNew")}>
        <PropertyForm
          clientId={clientId}
          property={property}
          defaultPlace={defaultPlace}
          onDone={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

const round6 = (n: number) => Math.round(n * 1e6) / 1e6;

function PropertyForm({
  clientId,
  property,
  defaultPlace,
  onDone,
}: {
  clientId: string;
  property?: PropertyValue;
  defaultPlace?: { city: string; state: string };
  onDone: () => void;
}) {
  const t = useTranslations("cadastros.clients.properties");
  const tf = useTranslations("cadastros.form");
  const tu = useTranslations("ui");
  const fieldError = useFieldError();
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const [locating, setLocating] = React.useState(false);
  const [locationNote, setLocationNote] = React.useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);
  const [badInputs, setBadInputs] = React.useState<string[]>([]);
  const form = useForm<PropertyFormInput>({
    resolver: zodResolver(propertyFormSchema) as never,
    defaultValues: property?.values ?? { ...EMPTY_PROPERTY, ...defaultPlace },
    mode: "onTouched",
  });
  const outcome = useSaveOutcome<PropertyFormInput>(form.setError);
  const setBad = (id: string) => (bad: boolean) =>
    setBadInputs((l) => (bad ? (l.includes(id) ? l : [...l, id]) : l.filter((x) => x !== id)));

  function useMyLocation() {
    if (!("geolocation" in navigator)) {
      setLocationNote({ tone: "error", text: t("locationUnavailable") });
      return;
    }
    setLocating(true);
    setLocationNote(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        form.setValue("latitude", round6(pos.coords.latitude), {
          shouldDirty: true,
          shouldValidate: true,
        });
        form.setValue("longitude", round6(pos.coords.longitude), {
          shouldDirty: true,
          shouldValidate: true,
        });
        setLocating(false);
        setLocationNote({ tone: "ok", text: t("locationFilled") });
      },
      () => {
        setLocating(false);
        setLocationNote({ tone: "error", text: t("locationDenied") });
      },
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
    );
  }

  async function submit() {
    if (badInputs.length > 0) return;
    const values = form.getValues();
    setBusy(true);
    try {
      const res = await saveClientPropertyAction({
        clientId,
        id: property?.id ?? null,
        values,
        expectedUpdatedAt: property?.updatedAt ?? null,
      });
      if (!outcome.handle(res)) return;
      toast.success(t("saved"));
      onDone();
      router.refresh();
    } catch {
      outcome.setMessage(fieldError("generic") ?? "");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!property) return;
    setBusy(true);
    const res = await removePropertyAction({ id: property.id, clientId });
    setBusy(false);
    if (res.status !== "success") {
      outcome.setMessage(fieldError(res.error) ?? "");
      return;
    }
    onDone();
    router.refresh();
    toast(t("removedToast"), {
      duration: 10_000,
      action: {
        label: tf("undo"),
        onClick: () => {
          void restorePropertyAction({ id: property.id, clientId }).then((r) => {
            if (r.status !== "success") toast.error(fieldError(r.error));
            else router.refresh();
          });
        },
      },
    });
  }

  const c = form.control;
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(e) => void form.handleSubmit(submit)(e)}
    >
      <TextControl
        control={c}
        name="name"
        id="property-name"
        label={t("name")}
        required
        maxLength={120}
        autoComplete="off"
      />
      <div className="grid gap-4 sm:grid-cols-[1fr_11rem]">
        <TextControl
          control={c}
          name="city"
          id="property-city"
          label={t("city")}
          maxLength={120}
          autoComplete="off"
        />
        <StateControl
          control={c}
          name="state"
          id="property-state"
          label={t("state")}
          placeholder={t("stateChoose")}
        />
      </div>
      <Controller
        control={c}
        name="areaHa"
        render={({ field, fieldState }) => (
          <FieldWithHelp
            id="property-area"
            label={t("area")}
            help={t("areaHelp")}
            error={fieldError(fieldState.error?.message)}
          >
            {(a11y) => (
              <NumberField
                {...a11y}
                value={field.value as number | null}
                onValueChange={field.onChange}
                onInvalidChange={setBad("area")}
                suffix="ha"
                maxDecimals={2}
              />
            )}
          </FieldWithHelp>
        )}
      />
      <fieldset className="flex flex-col gap-3">
        <legend className="sr-only">{t("coordsHelp")}</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["latitude", "longitude"] as const).map((name) => (
            <Controller
              key={name}
              control={c}
              name={name}
              render={({ field, fieldState }) => (
                <FieldWithHelp
                  id={`property-${name}`}
                  label={t(name)}
                  error={fieldError(fieldState.error?.message)}
                >
                  {(a11y) => (
                    <NumberField
                      {...a11y}
                      value={field.value as number | null}
                      onValueChange={field.onChange}
                      onInvalidChange={setBad(name)}
                      maxDecimals={6}
                    />
                  )}
                </FieldWithHelp>
              )}
            />
          ))}
        </div>
        <p className="text-sm text-ink">{t("coordsHelp")}</p>
        <div className="flex flex-col items-start gap-2">
          <Button disabled={locating} onClick={useMyLocation}>
            <Crosshair aria-hidden />
            {locating ? t("locating") : t("useLocation")}
          </Button>
          {locationNote ? (
            <p
              role={locationNote.tone === "error" ? "alert" : "status"}
              className={locationNote.tone === "error" ? "font-bold text-alert" : "text-ink"}
            >
              {locationNote.text}
            </p>
          ) : null}
        </div>
      </fieldset>
      <NotesControl control={c} name="notes" id="property-notes" label={t("notes")} />
      {badInputs.length > 0 ? (
        <p role="alert" className="font-bold text-alert">
          {tu("invalidNumber")}
        </p>
      ) : null}
      {outcome.error ? (
        <p role="alert" className="font-bold text-alert">
          {outcome.error}
        </p>
      ) : null}
      <div className="flex flex-col gap-3 sm:flex-row-reverse">
        <Button type="submit" variant="primary" disabled={busy}>
          {t("save")}
        </Button>
        {property ? (
          <Button
            variant="quiet"
            className="text-alert hover:bg-alert-soft sm:mr-auto"
            disabled={busy}
            onClick={() => void remove()}
          >
            <Trash2 aria-hidden />
            {t("remove")}
          </Button>
        ) : null}
      </div>
    </form>
  );
}
