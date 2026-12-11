"use client";

import { cn } from "cn";
import { ChevronDown, ChevronLeft, LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import * as React from "react";
import { useWatch } from "react-hook-form";
import {
  ONBOARDING_STEPS,
  onboardingSchema,
  onboardingWithTermsSchema,
  SERVICES,
  UFS,
  type OnboardingErrorCode,
} from "@/domain/onboarding";
import { formatTaxId, taxIdKind } from "@/domain/tax-id";
import { signOutAction } from "@/server/actions/auth";
import { createOrganizationAction } from "@/server/actions/onboarding";
import { FormAlert, SubmitButton, useServerForm } from "@/components/auth/form-parts";
import { TermsCheckbox } from "@/components/auth/terms-checkbox";
import { Logo } from "@/components/shell/logo";
import { Button } from "@/components/ui/button";
import { FieldWithHelp, fieldControlClass, fieldSurface, TextField } from "@/components/ui/field";
import { LogoPicker } from "./logo-picker";
import { StepBar, StepRail } from "./step-progress";

const STEP_KEYS = ONBOARDING_STEPS.map((s) => s.key);
const LAST = ONBOARDING_STEPS.length - 1;

function stepOfField(name: string): number {
  if (name === "logo") return 0;
  const i = ONBOARDING_STEPS.findIndex((s) => (s.fields as readonly string[]).includes(name));
  return i < 0 ? LAST : i;
}

function SignOutButton({ label, className }: { label: string; className?: string }) {
  return (
    <form action={signOutAction} className={className}>
      <button
        type="submit"
        className="inline-flex min-h-touch cursor-pointer items-center gap-2 font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900"
      >
        <LogOut className="size-5" aria-hidden />
        {label}
      </button>
    </form>
  );
}

/**
 * Onboarding em 3 passos (docs/F2-PLANO.md §5.8 e §5.9). Um formulário só, com os 3 passos montados e só o atual
 * visível: nada se perde ao voltar e o logotipo escolhido continua no <input>. Cada passo entra no histórico do
 * navegador, então o "voltar" do celular volta um passo em vez de sair da tela.
 */
export function OnboardingWizard({ needsTerms }: { needsTerms: boolean }) {
  const t = useTranslations("onboarding");
  const tApp = useTranslations("app");
  const f = useServerForm<typeof onboardingSchema, OnboardingErrorCode>({
    // Com aceite obrigatório é o mesmo formulário, só que mais exigente (o servidor confere de novo).
    schema: (needsTerms ? onboardingWithTermsSchema : onboardingSchema) as typeof onboardingSchema,
    action: createOrganizationAction,
    defaultValues: { name: "", taxId: "", state: undefined, services: [] },
  });
  const { register: rawRegister, control, setValue, trigger, getFieldState } = f.form;
  // Depois de um "Continuar" com erro, o erro some assim que a pessoa corrige o campo (sem esperar outro toque).
  const register = ((
    field: Parameters<typeof rawRegister>[0],
    options?: Parameters<typeof rawRegister>[1],
  ) =>
    rawRegister(field, {
      ...options,
      onChange: (event: unknown) => {
        options?.onChange?.(event);
        if (getFieldState(field).invalid) void trigger(field);
      },
    })) as typeof rawRegister;
  const name = useWatch({ control, name: "name" }) ?? "";

  const [step, setStep] = React.useState(0);
  const [reached, setReached] = React.useState(0);
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const shownStep = React.useRef(step);

  // Erro do servidor num campo de outro passo (ex.: logotipo recusado): volta para esse passo.
  const [answered, setAnswered] = React.useState(f.state);
  if (answered !== f.state) {
    setAnswered(f.state);
    const errors = f.state.status === "error" ? f.state.fieldErrors : undefined;
    const first = errors ? Math.min(LAST, ...Object.keys(errors).map(stepOfField)) : LAST;
    if (first < step) setStep(first);
  }

  // A URL acompanha o passo. Recarregar no meio recomeça do passo 1 (os dados não ficam), com a URL limpa.
  React.useEffect(() => {
    const inUrl = new URLSearchParams(window.location.search).get("passo");
    const wanted = step === 0 ? null : String(step + 1);
    if (inUrl !== wanted)
      window.history.replaceState(null, "", wanted ? `?passo=${wanted}` : "/boas-vindas");
  }, [step]);

  // Botão "voltar" do celular/navegador: volta um passo (nunca para além do que já foi preenchido).
  React.useEffect(() => {
    const onPop = () => {
      const p = Number(new URLSearchParams(window.location.search).get("passo") ?? "1") - 1;
      setStep(Math.max(0, Math.min(Number.isFinite(p) ? p : 0, reached)));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [reached]);

  // Ao trocar de passo, o foco vai para o título (o leitor de tela anuncia "Passo 2 de 3…").
  React.useEffect(() => {
    if (shownStep.current !== step) headingRef.current?.focus();
    shownStep.current = step;
  }, [step]);

  async function goNext() {
    const fields = ONBOARDING_STEPS[step].fields.filter((n) => n !== "acceptTerms" || needsTerms);
    if (!(await trigger(fields as never, { shouldFocus: true }))) return;
    const next = step + 1;
    setReached((r) => Math.max(r, next));
    setStep(next);
    window.history.pushState(null, "", `?passo=${next + 1}`);
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (step < LAST) {
      // Enter num campo dos passos 1 e 2 = Continuar.
      event.preventDefault();
      void goNext();
      return;
    }
    void f.onSubmit(event);
  }

  const err = (code?: OnboardingErrorCode) => (code ? t(`errors.${code}`) : undefined);
  const stepName = t(`railSteps.${STEP_KEYS[step]}`);
  const servicesError = f.errorOf("services");

  return (
    <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="hidden border-r border-line bg-paper-2 lg:block">
        <div className="sticky top-0 flex min-h-dvh flex-col gap-8 pt-5 pb-6">
          <div className="px-5">
            <Logo name={tApp("name")} />
          </div>
          <nav aria-label={t("title")}>
            <StepRail steps={STEP_KEYS} current={step} />
          </nav>
          <SignOutButton label={t("signOut")} className="mt-auto px-5" />
        </div>
      </aside>

      <main id="conteudo" className="px-4 pt-5 pb-16 md:px-8 lg:pt-16">
        <div className="mb-6 flex items-center justify-between gap-4 lg:hidden">
          <Logo name={tApp("name")} />
          <SignOutButton label={t("signOut")} />
        </div>

        <form
          action={f.formAction}
          onSubmit={onSubmit}
          noValidate
          className="flex max-w-[440px] flex-col gap-6"
        >
          <div className="flex flex-col gap-3">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => window.history.back()}
                className="-ml-1 inline-flex min-h-touch cursor-pointer items-center gap-1 self-start font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900"
              >
                <ChevronLeft className="size-5" aria-hidden />
                {t("back")}
              </button>
            ) : null}
            <StepBar current={step} total={ONBOARDING_STEPS.length} />
            <h1 ref={headingRef} tabIndex={-1} className="flex flex-col gap-1 outline-none">
              <span className="font-sans text-base font-normal text-ink">
                {t("stepCount", { current: step + 1, total: ONBOARDING_STEPS.length })}
                <span className="sr-only">:</span>
              </span>
              <span className="text-2xl">{stepName}</span>
            </h1>
            {step === 0 ? <p className="text-ink">{t("intro")}</p> : null}
          </div>

          <FormAlert message={err(f.formError)} />

          {/* Passo 1: sua empresa */}
          <div hidden={step !== 0} className="flex flex-col gap-5">
            <FieldWithHelp
              id="name"
              label={t("company.name")}
              help={t("company.nameHelp")}
              error={err(f.errorOf("name"))}
            >
              {(a11y) => (
                <TextField
                  {...a11y}
                  {...register("name")}
                  autoComplete="organization"
                  maxLength={120}
                />
              )}
            </FieldWithHelp>
            <FieldWithHelp
              id="taxId"
              label={t("company.taxId")}
              help={t("company.taxIdHelp")}
              error={err(f.errorOf("taxId"))}
            >
              {(a11y) => (
                <TextField
                  {...a11y}
                  {...register("taxId", {
                    onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
                      const v = e.currentTarget.value;
                      if (taxIdKind(v)) setValue("taxId", formatTaxId(v));
                    },
                  })}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  maxLength={20}
                />
              )}
            </FieldWithHelp>
            <LogoPicker companyName={name} serverError={f.errorOf("logo")} />
          </div>

          {/* Passo 2: onde você trabalha */}
          <div hidden={step !== 1} className="flex flex-col gap-5">
            <FieldWithHelp
              id="state"
              label={t("region.state")}
              help={t("region.stateHelp")}
              error={err(f.errorOf("state"))}
            >
              {(a11y) => (
                <div
                  className={cn(fieldSurface({ invalid: Boolean(a11y["aria-invalid"]) }), "pr-0")}
                >
                  <select
                    {...a11y}
                    {...register("state")}
                    autoComplete="address-level1"
                    defaultValue=""
                    className={cn(fieldControlClass, "cursor-pointer appearance-none pr-11")}
                  >
                    <option value="" disabled>
                      {t("region.choose")}
                    </option>
                    {UFS.map(([code, label]) => (
                      <option key={code} value={code}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 size-5 text-ink"
                    aria-hidden
                  />
                </div>
              )}
            </FieldWithHelp>
          </div>

          {/* Passo 3: o que você faz */}
          <div hidden={step !== 2} className="flex flex-col gap-5">
            <fieldset
              aria-describedby={servicesError ? "services-error" : undefined}
              className="flex flex-col gap-3"
            >
              <legend className="mb-3 font-bold text-ink">{t("services.legend")}</legend>
              {SERVICES.map((service) => (
                <label
                  key={service}
                  className={cn(
                    "relative flex min-h-14 cursor-pointer items-start gap-3 rounded-app border-2 bg-input-soft py-3 pr-3 pl-[18px] text-ink",
                    "before:absolute before:inset-y-0 before:left-0 before:w-1.5 before:rounded-l-[2px] before:bg-input",
                    "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-700",
                    servicesError ? "border-alert" : "border-ink",
                  )}
                >
                  <input
                    type="checkbox"
                    value={service}
                    {...register("services")}
                    aria-invalid={servicesError ? true : undefined}
                    className="mt-0.5 size-6 shrink-0 cursor-pointer accent-brand-700"
                  />
                  <span className="flex flex-col">
                    <span className="font-bold">{t(`services.${service}`)}</span>
                    <span className="text-sm">{t(`services.${service}Help`)}</span>
                  </span>
                </label>
              ))}
              {servicesError ? (
                <p id="services-error" role="alert" className="text-sm font-bold text-alert">
                  {err(servicesError)}
                </p>
              ) : null}
            </fieldset>
            {needsTerms ? (
              <TermsCheckbox
                registration={register("acceptTerms")}
                error={err(f.errorOf("acceptTerms"))}
              />
            ) : null}
          </div>

          {step < LAST ? (
            <Button
              type="button"
              variant="primary"
              className="w-full"
              onClick={() => void goNext()}
            >
              {t("next")}
            </Button>
          ) : (
            <SubmitButton pending={f.pending} label={t("create")} pendingLabel={t("creating")} />
          )}
        </form>
      </main>
    </div>
  );
}
