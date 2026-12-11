import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AuthHeading } from "@/components/auth/auth-heading";
import { ConfirmLinkForm } from "@/components/auth/simple-forms";
import { localPathFrom } from "@/lib/safe-redirect";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.confirm");
  return { title: t("titleLogin"), robots: { index: false } };
}

const FLUXOS = ["cadastro", "entrar", "senha", "email"] as const;

/** Destino dos links dos e-mails. Mostra um botão: confirmar só no clique (POST). */
export default async function ConfirmPage({ searchParams }: PageProps<"/auth/confirmar">) {
  const sp = await searchParams;
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const tokenHash = str(sp.token_hash);
  const type = str(sp.type);
  const fluxo = (FLUXOS as readonly string[]).includes(str(sp.fluxo)) ? str(sp.fluxo) : "entrar";
  if (!tokenHash || !type) redirect(`/auth/link-vencido?tipo=${fluxo}`);
  // Volta do e-mail como endereço completo ({{ .RedirectTo }}); só caminhos do próprio site passam.
  const next = localPathFrom(
    str(sp.next),
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  );

  const t = await getTranslations("auth.confirm");
  const title =
    fluxo === "cadastro" || fluxo === "email"
      ? t("titleEmail")
      : fluxo === "senha"
        ? t("titleRecovery")
        : t("titleLogin");
  const label =
    fluxo === "cadastro" || fluxo === "email"
      ? t("submitEmail")
      : fluxo === "senha"
        ? t("submitRecovery")
        : t("submitLogin");
  return (
    <>
      <AuthHeading title={title}>
        <p>{t("intro")}</p>
      </AuthHeading>
      <ConfirmLinkForm tokenHash={tokenHash} type={type} fluxo={fluxo} next={next} label={label} />
    </>
  );
}
