"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { fieldErrorsFrom, type FormState } from "@/domain/form-state";
import { LOGO_TYPES, logoProblem, sniffLogoType } from "@/domain/logo";
import {
  ONBOARDING_ERROR_CODES,
  onboardingSchema,
  type OnboardingErrorCode,
} from "@/domain/onboarding";
import { getMemberships, setActiveOrg } from "@/server/auth/organization";
import { requireUser } from "@/server/auth/session";
import { hasAcceptedLegal, recordLegalAcceptance } from "@/server/legal";
import { clientIp } from "@/server/request";
import { checkRateLimit } from "@/server/security/rate-limit";
import { createClient } from "@/server/supabase/server";

type State = FormState<OnboardingErrorCode>;

/*
 * Onboarding (T2.3): cria a empresa com a pessoa como titular. A criação em si é a função create_organization
 * do banco (empresa + vínculo de titular + auditoria numa transação só). O logotipo sobe depois, com a sessão
 * da pessoa (a RLS do Storage exige ser admin da empresa); se falhar, a empresa fica criada e avisamos.
 */
export async function createOrganizationAction(_prev: State, formData: FormData): Promise<State> {
  const user = await requireUser();
  const values = {
    name: String(formData.get("name") ?? ""),
    taxId: String(formData.get("taxId") ?? ""),
    state: String(formData.get("state") ?? ""),
  };
  const parsed = onboardingSchema.safeParse({
    ...values,
    services: formData.getAll("services").map(String),
    acceptTerms: formData.get("acceptTerms") ?? undefined,
  });
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: fieldErrorsFrom(parsed.error, ONBOARDING_ERROR_CODES, "generic"),
      values,
    };
  }
  const input = parsed.data;

  const needsTerms = !(await hasAcceptedLegal(user.id));
  if (needsTerms && !input.acceptTerms) {
    return { status: "error", fieldErrors: { acceptTerms: "termsRequired" }, values };
  }

  // Logotipo: confere o conteúdo de verdade (primeiros bytes), não a extensão.
  const file = formData.get("logo");
  let logo: { bytes: Uint8Array; mime: keyof typeof LOGO_TYPES } | null = null;
  if (file instanceof File && file.size > 0) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const problem = logoProblem(bytes);
    const mime = sniffLogoType(bytes);
    if (problem || !mime) {
      return { status: "error", fieldErrors: { logo: problem ?? "logoType" }, values };
    }
    logo = { bytes, mime };
  }

  if (!(await checkRateLimit("org-create", { user: user.id }))) {
    return { status: "error", error: "generic", values };
  }

  // Quem já tem empresa não passa pelo onboarding de novo (convidado, ou envio duplicado do formulário).
  if ((await getMemberships(user.id)).length > 0) redirect("/inicio");

  const ip = clientIp(await headers());
  if (needsTerms && !(await recordLegalAcceptance(user.id, ip))) {
    return { status: "error", error: "generic", values };
  }

  const supabase = await createClient();
  const { data: orgId, error } = await supabase.rpc("create_organization", {
    p_name: input.name,
    p_tax_id: input.taxId, // vazio vira null no banco (nullif)
    p_state: input.state,
    p_services: input.services,
  });
  if (error || !orgId) {
    console.error(
      JSON.stringify({ level: "error", msg: "create_organization_failed", error: error?.message }),
    );
    return { status: "error", error: "generic", values };
  }
  await setActiveOrg(orgId);

  if (logo) {
    const path = `${orgId}/logo.${LOGO_TYPES[logo.mime]}`;
    const upload = await supabase.storage
      .from("org-logos")
      .upload(path, logo.bytes, { contentType: logo.mime, upsert: true });
    const saved =
      !upload.error &&
      !(await supabase.from("organizations").update({ logo_path: path }).eq("id", orgId)).error;
    if (!saved) {
      console.error(
        JSON.stringify({ level: "error", msg: "logo_upload_failed", error: upload.error?.message }),
      );
      redirect("/inicio?aviso=logo");
    }
  }
  redirect("/inicio");
}
