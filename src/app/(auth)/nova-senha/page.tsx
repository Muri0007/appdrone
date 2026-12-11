import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AuthHeading } from "@/components/auth/auth-heading";
import { NewPasswordForm } from "@/components/auth/simple-forms";
import { hasRecentLogin, requireUser } from "@/server/auth/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.newPassword");
  return { title: t("title") };
}

/** Chega aqui pelo link de recuperação (que já abre a sessão) ou de Minha conta. */
export default async function NewPasswordPage() {
  const user = await requireUser();
  // Sem login recente (passaram os 10 minutos), volta para Minha conta, que pede a confirmação.
  if (!hasRecentLogin(user)) redirect("/mais/conta?motivo=confirmar");
  const t = await getTranslations("auth.newPassword");
  return (
    <>
      <AuthHeading title={t("title")}>
        <p>{t("intro")}</p>
      </AuthHeading>
      <NewPasswordForm email={user.email} />
    </>
  );
}
