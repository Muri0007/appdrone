"use client";

import { cn } from "cn";
import { Check, ImageUp, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as React from "react";
import { toast } from "sonner";
import { LOGO_MAX_BYTES, LOGO_TYPES } from "@/domain/logo";
import {
  BRAND_COLORS,
  BRAND_COLOR_NAMES,
  MAX_TERMS,
  MAX_VALIDITY_DAYS,
  quoteSettingsSchema,
  type BrandColor,
  type QuoteSettingsData,
} from "@/domain/quotes/settings";
import {
  removeQuoteLogoAction,
  saveQuoteSettingsAction,
  uploadQuoteLogoAction,
} from "@/server/actions/quote-settings";
import { SaveBar, UnsavedGuard } from "@/components/cadastros/field-bits";
import { useShellStatus } from "@/components/shell/shell-status";
import { Button, buttonVariants } from "@/components/ui/button";
import { ChoiceRow } from "@/components/ui/choice-row";
import { FieldWithHelp, NumberField, TextArea, TextField } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";

const ACCEPT = Object.keys(LOGO_TYPES).join(",");

type Props = {
  settings: QuoteSettingsData;
  updatedAt: string | null;
  companyName: string;
  logoUrl: string | null;
  logoPath: string | null;
  canEdit: boolean;
};

type Draft = Omit<QuoteSettingsData, "validityDays"> & { validityDays: number | null };

/**
 * Modelo da proposta da empresa (T6.3, docs/F6-PLANO.md decisão 15): logotipo, cor, contato, validade e pagamento
 * padrão, rodapé e termos. O logotipo sobe na hora (é o mesmo do cadastro da empresa); o resto salva junto, pelo botão.
 */
export function QuoteSettingsForm({
  settings,
  updatedAt,
  companyName,
  logoUrl: initialLogoUrl,
  logoPath: initialLogoPath,
  canEdit,
}: Props) {
  const t = useTranslations("quotes.settings");
  const tForm = useTranslations("cadastros.form");
  const router = useRouter();
  const { setSave } = useShellStatus();

  const [base, setBase] = React.useState<Draft>(settings);
  const [values, setValues] = React.useState<Draft>(settings);
  const [expected, setExpected] = React.useState<string | null>(updatedAt);
  const [saving, setSaving] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [serverError, setServerError] = React.useState(false);
  const [conflict, setConflict] = React.useState<string | null | undefined>(undefined);
  const [badInput, setBadInput] = React.useState(false);
  const [logo, setLogo] = React.useState<LogoState>({ url: initialLogoUrl, path: initialLogoPath });

  const dirty = JSON.stringify(values) !== JSON.stringify(base);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => {
      if (!(key in e) && !Object.keys(e).some((k) => k.startsWith(`${key}.`))) return e;
      return Object.fromEntries(
        Object.entries(e).filter(([k]) => k !== key && !k.startsWith(`${key}.`)),
      );
    });
  };
  const setTerm = (i: number, patch: Partial<{ title: string; text: string }>) =>
    set(
      "terms",
      values.terms.map((term, j) => (j === i ? { ...term, ...patch } : term)),
    );

  const messageOf = (code: string | undefined) => {
    if (!code) return undefined;
    if (code === "max") return t("errors.max", { max: MAX_VALIDITY_DAYS });
    if (code === "tooMany") return t("errors.tooMany", { max: MAX_TERMS });
    return (["required", "tooLong", "min", "email"] as string[]).includes(code)
      ? t(`errors.${code as "required"}`)
      : t("errors.invalid");
  };

  async function submit(expectedVersion: string | null) {
    const parsed = quoteSettingsSchema.safeParse(values);
    if (!parsed.success || badInput) {
      const found: Record<string, string> = {};
      if (!parsed.success) {
        for (const issue of parsed.error.issues) found[issue.path.join(".")] ??= issue.message;
      }
      if (badInput) found.validityDays ??= "invalid";
      setErrors(found);
      return;
    }
    setSaving(true);
    setServerError(false);
    setSave("saving");
    try {
      const res = await saveQuoteSettingsAction({
        settings: parsed.data,
        expectedUpdatedAt: expectedVersion,
      });
      if (res.status === "success") {
        setBase(parsed.data);
        setValues(parsed.data);
        setExpected(res.updatedAt);
        setConflict(undefined);
        setSave("saved");
        toast.success(t("saved"));
        return;
      }
      setSave("error");
      if (res.error === "conflict") return setConflict(res.currentUpdatedAt ?? null);
      if (res.fieldErrors) return setErrors(res.fieldErrors);
      setServerError(true);
    } catch {
      setSave("error");
      setServerError(true);
    } finally {
      setSaving(false);
    }
  }

  const disabled = !canEdit;
  const errorList = Object.entries(errors);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void submit(expected);
      }}
      className="flex flex-col gap-10"
    >
      <UnsavedGuard dirty={dirty} />
      <p className="max-w-prose text-ink">{t("intro")}</p>
      {disabled ? <Notice tone="confirm">{tForm("readOnly")}</Notice> : null}
      {conflict !== undefined ? (
        <div role="alert" className="rounded-app border-2 border-alert bg-alert-soft p-4">
          <h2 className="text-lg text-alert">{tForm("conflictTitle")}</h2>
          <p className="mt-1 text-ink">{tForm("conflictBody")}</p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <Button onClick={() => router.refresh()}>{tForm("conflictReload")}</Button>
            <Button variant="danger" onClick={() => void submit(conflict)}>
              {tForm("conflictOverwrite")}
            </Button>
          </div>
        </div>
      ) : null}
      {errorList.length > 0 ? (
        <div role="alert" className="rounded-app border-2 border-alert bg-alert-soft p-4 text-ink">
          <strong>{tForm("errorSummary", { count: errorList.length })}</strong>
        </div>
      ) : null}
      {serverError ? (
        <p role="alert" className="font-bold text-alert">
          {t("errors.generic")}
        </p>
      ) : null}

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="flex min-w-0 flex-col gap-10">
          <LogoSection companyName={companyName} logo={logo} onLogo={setLogo} canEdit={canEdit} />

          <section aria-labelledby="qs-color" className="flex flex-col gap-3">
            <div>
              <h2 id="qs-color" className="text-lg">
                {t("color.title")}
              </h2>
              <p className="text-sm text-ink">{t("color.help")}</p>
            </div>
            <div
              role="radiogroup"
              aria-labelledby="qs-color"
              className="grid grid-cols-3 gap-3 sm:max-w-md"
            >
              {BRAND_COLORS.map((c) => (
                <ColorChoice
                  key={c}
                  color={c}
                  label={t(`colors.${BRAND_COLOR_NAMES[c] as "green"}`)}
                  selected={values.brandColor === c}
                  disabled={disabled}
                  onSelect={() => set("brandColor", c)}
                />
              ))}
            </div>
          </section>

          <div className="lg:hidden">
            <Preview
              values={values}
              companyName={companyName}
              logoUrl={logo.url}
              title={t("preview.title")}
            />
          </div>

          <section aria-labelledby="qs-contact" className="flex flex-col gap-4">
            <h2 id="qs-contact" className="text-lg">
              {t("contact.title")}
            </h2>
            <FieldWithHelp
              id="qs-phone"
              label={t("contact.phone")}
              help={t("contact.phoneHelp")}
              error={messageOf(errors.contactPhone)}
            >
              {(a11y) => (
                <TextField
                  {...a11y}
                  type="tel"
                  inputMode="tel"
                  autoComplete="off"
                  maxLength={30}
                  value={values.contactPhone}
                  disabled={disabled}
                  onChange={(e) => set("contactPhone", e.currentTarget.value)}
                />
              )}
            </FieldWithHelp>
            <FieldWithHelp
              id="qs-email"
              label={t("contact.email")}
              error={messageOf(errors.contactEmail)}
            >
              {(a11y) => (
                <TextField
                  {...a11y}
                  type="email"
                  inputMode="email"
                  autoComplete="off"
                  maxLength={200}
                  value={values.contactEmail}
                  disabled={disabled}
                  onChange={(e) => set("contactEmail", e.currentTarget.value)}
                />
              )}
            </FieldWithHelp>
          </section>

          <section aria-labelledby="qs-conditions" className="flex flex-col gap-4">
            <h2 id="qs-conditions" className="text-lg">
              {t("conditions.title")}
            </h2>
            <FieldWithHelp
              id="qs-validity"
              label={t("conditions.validity")}
              unit={t("conditions.days")}
              help={t("conditions.validityHelp")}
              error={messageOf(errors.validityDays)}
              required
            >
              {(a11y) => (
                <NumberField
                  {...a11y}
                  value={values.validityDays}
                  maxDecimals={0}
                  disabled={disabled}
                  onValueChange={(v) => set("validityDays", v)}
                  onInvalidChange={setBadInput}
                />
              )}
            </FieldWithHelp>
            <FieldWithHelp
              id="qs-payment"
              label={t("conditions.payment")}
              help={t("conditions.paymentHelp")}
              error={messageOf(errors.paymentForm)}
            >
              {(a11y) => (
                <TextField
                  {...a11y}
                  maxLength={120}
                  value={values.paymentForm}
                  disabled={disabled}
                  onChange={(e) => set("paymentForm", e.currentTarget.value)}
                />
              )}
            </FieldWithHelp>
            <FieldWithHelp
              id="qs-footer"
              label={t("conditions.footer")}
              help={t("conditions.footerHelp")}
              error={messageOf(errors.footer)}
            >
              {(a11y) => (
                <TextArea
                  {...a11y}
                  rows={2}
                  maxLength={300}
                  value={values.footer}
                  disabled={disabled}
                  onChange={(e) => set("footer", e.currentTarget.value)}
                />
              )}
            </FieldWithHelp>
          </section>

          <section aria-labelledby="qs-terms" className="flex flex-col gap-4">
            <h2 id="qs-terms" className="text-lg">
              {t("terms.title")}
            </h2>
            {values.termsReviewed ? null : <Notice tone="confirm">{t("terms.template")}</Notice>}
            {values.terms.length === 0 ? <p className="text-ink">{t("terms.empty")}</p> : null}
            <ul className="flex flex-col divide-y divide-line border-y border-line">
              {values.terms.map((term, i) => (
                <li key={i} className="flex flex-col gap-3 py-4">
                  <div className="flex items-end gap-2">
                    <FieldWithHelp
                      id={`qs-term-${i}-title`}
                      label={t("terms.termTitle")}
                      error={messageOf(errors[`terms.${i}.title`])}
                      className="min-w-0 flex-1"
                    >
                      {(a11y) => (
                        <TextField
                          {...a11y}
                          maxLength={60}
                          value={term.title}
                          disabled={disabled}
                          onChange={(e) => setTerm(i, { title: e.currentTarget.value })}
                        />
                      )}
                    </FieldWithHelp>
                    {disabled ? null : (
                      <Button
                        variant="quiet"
                        size="icon"
                        aria-label={t("terms.remove", { title: term.title || String(i + 1) })}
                        onClick={() =>
                          set(
                            "terms",
                            values.terms.filter((_, j) => j !== i),
                          )
                        }
                      >
                        <Trash2 aria-hidden />
                      </Button>
                    )}
                  </div>
                  <FieldWithHelp
                    id={`qs-term-${i}-text`}
                    label={t("terms.termText")}
                    error={messageOf(errors[`terms.${i}.text`])}
                  >
                    {(a11y) => (
                      <TextArea
                        {...a11y}
                        rows={Math.min(10, Math.max(3, Math.ceil(term.text.length / 30)))}
                        maxLength={600}
                        value={term.text}
                        disabled={disabled}
                        onChange={(e) => setTerm(i, { text: e.currentTarget.value })}
                      />
                    )}
                  </FieldWithHelp>
                </li>
              ))}
            </ul>
            {messageOf(errors.terms) ? (
              <p role="alert" className="text-sm font-bold text-alert">
                {messageOf(errors.terms)}
              </p>
            ) : null}
            {disabled || values.terms.length >= MAX_TERMS ? null : (
              <div>
                <Button onClick={() => set("terms", [...values.terms, { title: "", text: "" }])}>
                  <Plus aria-hidden />
                  {t("terms.add")}
                </Button>
              </div>
            )}
            <ChoiceRow
              type="checkbox"
              title={t("terms.reviewed")}
              help={t("terms.reviewedHelp")}
              checked={values.termsReviewed}
              disabled={disabled}
              onChange={(e) => set("termsReviewed", e.currentTarget.checked)}
            />
          </section>
        </div>

        <aside className="hidden lg:sticky lg:top-6 lg:block">
          <Preview
            values={values}
            companyName={companyName}
            logoUrl={logo.url}
            title={t("preview.title")}
          />
        </aside>
      </div>

      {disabled ? null : (
        <SaveBar dirtyCount={dirty ? 1 : 0} saving={saving} saveLabel={t("save")} />
      )}
    </form>
  );
}

function ColorChoice({
  color,
  label,
  selected,
  disabled,
  onSelect,
}: {
  color: BrandColor;
  label: string;
  selected: boolean;
  disabled: boolean;
  onSelect: () => void;
}) {
  return (
    <label
      className={cn(
        "relative flex min-h-touch cursor-pointer flex-col items-center gap-1.5 rounded-app border-2 px-3 py-2 text-sm text-ink",
        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-700",
        selected ? "border-ink bg-paper-2 font-bold" : "border-line bg-paper",
        disabled && "cursor-not-allowed opacity-70",
      )}
    >
      <input
        type="radio"
        name="brandColor"
        value={color}
        checked={selected}
        disabled={disabled}
        onChange={onSelect}
        className="sr-only"
      />
      <span
        aria-hidden
        className="flex size-9 items-center justify-center rounded-[2px] text-paper"
        style={{ backgroundColor: color }}
      >
        {selected ? <Check className="size-5" strokeWidth={3} /> : null}
      </span>
      <span>{label}</span>
    </label>
  );
}

/**
 * Prévia do visual: o traço, o valor total e o botão na cor escolhida. Os números são só de enfeite (o aviso diz
 * isso); a proposta de verdade vem do serviço.
 */
function Preview({
  values,
  companyName,
  logoUrl,
  title,
}: {
  values: Draft;
  companyName: string;
  logoUrl: string | null;
  title: string;
}) {
  const t = useTranslations("quotes.settings.preview");
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="font-bold text-ink">{title}</figcaption>
      <div
        className="rounded-[2px] border-2 border-line-strong bg-paper p-4"
        aria-hidden
        data-testid="quote-preview"
      >
        <div
          className="flex items-center justify-between gap-3 border-b-2 pb-3"
          style={{ borderColor: values.brandColor }}
        >
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- endereço temporário do Storage, não passa pelo otimizador
            <img src={logoUrl} alt="" className="max-h-10 max-w-[120px] object-contain" />
          ) : null}
          <span className="min-w-0 text-right text-sm font-bold break-words text-ink">
            {companyName}
          </span>
        </div>
        <p className="pt-3 text-sm text-ink">{t("totalLabel")}</p>
        <p className="font-display text-2xl font-bold tabular" style={{ color: values.brandColor }}>
          {t("sampleTotal")}
        </p>
        <div
          className="mt-3 flex min-h-touch items-center justify-center rounded-[2px] font-bold text-white"
          style={{ backgroundColor: values.brandColor }}
        >
          {t("accept")}
        </div>
        {values.footer ? (
          <p className="mt-3 border-t border-line pt-2 text-sm break-words text-ink">
            {values.footer}
          </p>
        ) : null}
      </div>
      <p className="text-sm text-ink">{t("note")}</p>
    </figure>
  );
}

type LogoState = { url: string | null; path: string | null };

function LogoSection({
  companyName,
  logo,
  onLogo: setLogo,
  canEdit,
}: {
  companyName: string;
  logo: LogoState;
  onLogo: (logo: LogoState) => void;
  canEdit: boolean;
}) {
  const t = useTranslations("quotes.settings.logo");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  async function onChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    setError(null);
    if (!file) return;
    if (!(file.type in LOGO_TYPES)) return setError("logoType");
    if (file.size > LOGO_MAX_BYTES) return setError("logoSize");
    setBusy(true);
    try {
      const data = new FormData();
      data.set("logo", file);
      const res = await uploadQuoteLogoAction(data);
      if (res.status === "success") {
        setLogo({
          url: res.logoUrl,
          path: `logo.${LOGO_TYPES[file.type as keyof typeof LOGO_TYPES]}`,
        });
        toast.success(t("uploaded"));
      } else setError(res.error);
    } catch {
      setError("generic");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setError(null);
    setBusy(true);
    try {
      const res = await removeQuoteLogoAction();
      if (res.status === "success") {
        setLogo({ url: null, path: null });
        toast.success(t("removed"));
      } else setError(res.error);
    } catch {
      setError("generic");
    } finally {
      setBusy(false);
    }
  }

  const hasLogo = Boolean(logo.path);
  const webp = Boolean(logo.path?.toLowerCase().endsWith(".webp"));
  return (
    <section aria-labelledby="qs-logo" className="flex flex-col gap-3">
      <div>
        <h2 id="qs-logo" className="text-lg">
          {t("title")}
        </h2>
        <p className="text-sm text-ink">{t("help")}</p>
      </div>
      <div className="flex items-center gap-4">
        <div
          className="flex size-[72px] shrink-0 items-center justify-center overflow-hidden rounded-app border-2 border-ink bg-paper"
          aria-hidden
        >
          {logo.url ? (
            // eslint-disable-next-line @next/next/no-img-element -- endereço temporário do Storage, não passa pelo otimizador
            <img src={logo.url} alt="" className="max-h-full max-w-full object-contain p-1" />
          ) : (
            <ImageUp className="size-7 text-ink" strokeWidth={1.75} />
          )}
        </div>
        <div className="flex flex-col items-start gap-1">
          {hasLogo ? <span className="sr-only">{t("current", { name: companyName })}</span> : null}
          {canEdit ? (
            <>
              <label
                className={cn(
                  buttonVariants({ variant: "secondary" }),
                  busy && "pointer-events-none opacity-55",
                  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-700",
                )}
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept={ACCEPT}
                  onChange={(e) => void onChange(e)}
                  disabled={busy}
                  className="sr-only"
                  aria-label={hasLogo ? t("change") : t("choose")}
                />
                {busy ? <RefreshCw className="motion-safe:animate-spin" aria-hidden /> : null}
                <span aria-hidden>
                  {busy ? t("uploading") : hasLogo ? t("change") : t("choose")}
                </span>
              </label>
              {hasLogo ? (
                <button
                  type="button"
                  onClick={() => void remove()}
                  disabled={busy}
                  className="min-h-touch cursor-pointer font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900 disabled:opacity-55"
                >
                  {t("remove")}
                </button>
              ) : null}
            </>
          ) : null}
        </div>
      </div>
      {!hasLogo ? <p className="text-sm text-ink">{t("empty")}</p> : null}
      {webp ? <Notice tone="confirm">{t("webp")}</Notice> : null}
      {error ? (
        <p role="alert" className="text-sm font-bold text-alert">
          {t(`errors.${error as "generic"}`)}
        </p>
      ) : null}
    </section>
  );
}
