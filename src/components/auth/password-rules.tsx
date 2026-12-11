"use client";

import { Circle, CircleCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { passwordIssues } from "@/domain/password";

/** Requisitos da senha que vão ficando "ok" enquanto a pessoa digita (ícone + texto, nunca só cor). */
export function PasswordRules({
  password,
  email,
  id,
}: {
  password: string;
  email?: string;
  id: string;
}) {
  const t = useTranslations("auth.signUp");
  const issues = passwordIssues(password, email);
  const rules = [
    {
      key: "length",
      ok: password.length > 0 && !issues.includes("too-short") && !issues.includes("too-long"),
      label: t("ruleLength"),
    },
    {
      key: "common",
      ok: password.length > 0 && !issues.includes("common"),
      label: t("ruleCommon"),
    },
  ];
  return (
    <div id={id} className="flex flex-col gap-1">
      <p className="text-ink">{t("rulesTitle")}</p>
      <ul className="flex flex-col gap-1" aria-live="polite">
        {rules.map((r) => (
          <li key={r.key} className="flex items-start gap-2 text-ink">
            {r.ok ? (
              <CircleCheck className="mt-0.5 size-5 shrink-0 text-ok" aria-hidden />
            ) : (
              <Circle className="mt-0.5 size-5 shrink-0 text-ink" aria-hidden />
            )}
            <span>
              {r.label}
              <span className="sr-only"> ({r.ok ? t("ruleOk") : t("ruleMissing")})</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
