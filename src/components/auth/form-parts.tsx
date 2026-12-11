"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "cn";
import { CircleAlert, CircleCheck, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import * as React from "react";
import { useForm, type DefaultValues, type FieldValues } from "react-hook-form";
import type { z } from "zod";
import type { AuthErrorCode } from "@/domain/auth";
import { IDLE, type FormState } from "@/domain/form-state";
import { Button } from "@/components/ui/button";
import { FieldWithHelp, fieldControlClass, fieldSurface } from "@/components/ui/field";

type ServerAction<E extends string> = (
  prev: FormState<E>,
  formData: FormData,
) => Promise<FormState<E>>;

/** Se o formulário tem anti-robô, espera o token chegar (até 15 s) antes de enviar. */
export async function waitForCaptcha(form: HTMLFormElement, timeoutMs = 15000): Promise<void> {
  const input = form.querySelector<HTMLInputElement>('input[name="captchaToken"]');
  if (!input) return;
  const start = Date.now();
  while (!input.value && Date.now() - start < timeoutMs) {
    await new Promise((r) => setTimeout(r, 100));
  }
}

/**
 * React Hook Form (valida na hora, mesmo schema do servidor) + server action (decide).
 * `attempt` conta as respostas do servidor: o anti-robô pede token novo a cada envio (token é de uso único).
 */
export function useServerForm<
  S extends z.ZodType<FieldValues, FieldValues>,
  E extends string = AuthErrorCode,
>({
  schema,
  action,
  defaultValues,
}: {
  schema: S;
  action: ServerAction<E>;
  defaultValues: DefaultValues<z.input<S>>;
}) {
  const counted = React.useCallback(
    async (prev: { result: FormState<E>; attempt: number }, data: FormData) => ({
      result: await action(prev.result, data),
      attempt: prev.attempt + 1,
    }),
    [action],
  );
  const [{ result: state, attempt }, formAction, pending] = React.useActionState(counted, {
    result: IDLE as FormState<E>,
    attempt: 0,
  });
  const form = useForm<z.input<S>, unknown, z.output<S>>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: "onSubmit",
    reValidateMode: "onChange",
  });
  const [, startTransition] = React.useTransition();
  // Erro que veio do servidor some assim que a pessoa mexe no formulário.
  const [stale, setStale] = React.useState(false);
  React.useEffect(
    () => form.subscribe({ formState: { values: true }, callback: () => setStale(true) }),
    [form],
  );

  const [waiting, setWaiting] = React.useState(false);
  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const el = event.currentTarget;
    return form.handleSubmit(async () => {
      setStale(false);
      setWaiting(true);
      await waitForCaptcha(el);
      setWaiting(false);
      const data = new FormData(el);
      startTransition(() => formAction(data));
    })(event);
  };

  const serverError = state.status === "error" && !stale ? state : null;
  const errorOf = (name: string): E | undefined =>
    (form.formState.errors[name]?.message as E | undefined) ?? serverError?.fieldErrors?.[name];

  return {
    state,
    attempt,
    pending: pending || waiting,
    form,
    formAction,
    onSubmit,
    errorOf,
    formError: serverError?.error,
  };
}

/** Resumo do erro no topo: recebe o foco e é anunciado (DESIGN §7 F2: "erro diz o que fazer"). */
export function ErrorSummary({ code, extra }: { code?: AuthErrorCode; extra?: React.ReactNode }) {
  const t = useTranslations("auth");
  return <FormAlert message={code ? t(`errors.${code}`) : undefined} extra={extra} />;
}

/** Caixa de erro do formulário (texto já traduzido). */
export function FormAlert({ message, extra }: { message?: string; extra?: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (message) ref.current?.focus();
  }, [message]);
  return (
    // Vazio, sai do layout (senão vira um item a mais na pilha e abre um vão acima do 1º campo);
    // a mensagem tem role="alert" e é anunciada quando aparece.
    <div aria-live="assertive" aria-atomic className="empty:hidden">
      {message ? (
        <div
          ref={ref}
          tabIndex={-1}
          role="alert"
          className="flex gap-3 rounded-app border-2 border-alert bg-alert-soft p-3 text-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
        >
          <CircleAlert className="mt-0.5 size-5 shrink-0 text-alert" aria-hidden />
          <div className="flex flex-col gap-1">
            <p>{message}</p>
            {extra}
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Aviso de sucesso (ex.: "Mandamos de novo"). */
export function SuccessNote({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="flex gap-3 rounded-app border-2 border-ok bg-ok-soft p-3 text-ink">
      <CircleCheck className="mt-0.5 size-5 shrink-0 text-ok" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

/** Botão principal do formulário com estado "carregando" (texto muda e fica desabilitado). */
export function SubmitButton({
  pending,
  label,
  pendingLabel,
  variant = "primary",
  className,
}: {
  pending: boolean;
  label: string;
  pendingLabel: string;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  return (
    <Button
      type="submit"
      variant={variant}
      disabled={pending}
      aria-disabled={pending}
      className={cn("w-full", className)}
    >
      {pending ? (
        <>
          <LoaderCircle className="motion-safe:animate-spin" aria-hidden />
          {pendingLabel}
        </>
      ) : (
        label
      )}
    </Button>
  );
}

/** Campo de senha com mostrar/ocultar (alvo de 44 px dentro do campo amarelo). */
export function PasswordInput({
  invalid,
  ...props
}: Omit<React.ComponentProps<"input">, "type" | "className"> & { invalid?: boolean }) {
  const t = useTranslations("auth");
  const [visible, setVisible] = React.useState(false);
  return (
    <div className={cn(fieldSurface({ invalid }), "pr-0")}>
      <input
        {...props}
        type={visible ? "text" : "password"}
        className={fieldControlClass}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? t("hidePassword") : t("showPassword")}
        aria-pressed={visible}
        className="flex size-touch shrink-0 cursor-pointer items-center justify-center text-ink hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-brand-700"
      >
        {visible ? (
          <EyeOff className="size-5" aria-hidden />
        ) : (
          <Eye className="size-5" aria-hidden />
        )}
      </button>
    </div>
  );
}

/** Rótulo + campo + erro traduzido. */
export function AuthField({
  id,
  label,
  help,
  error,
  children,
}: {
  id: string;
  label: string;
  help?: string;
  error?: AuthErrorCode;
  children: (a11y: {
    id: string;
    "aria-describedby"?: string;
    "aria-invalid"?: boolean;
  }) => React.ReactNode;
}) {
  const t = useTranslations("auth");
  return (
    <FieldWithHelp
      id={id}
      label={label}
      help={help}
      error={error ? t(`errors.${error}`) : undefined}
    >
      {children}
    </FieldWithHelp>
  );
}

/** Separador "ou" entre o formulário principal e as outras formas de entrar. */
export function OrDivider() {
  const t = useTranslations("auth");
  return (
    <div className="flex items-center gap-3 text-ink" role="separator" aria-label={t("or")}>
      <span className="h-px flex-1 bg-line-strong" />
      <span aria-hidden>{t("or")}</span>
      <span className="h-px flex-1 bg-line-strong" />
    </div>
  );
}
