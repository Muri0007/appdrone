import { Ban } from "lucide-react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { cache } from "react";
import { PublicNotice } from "@/components/quotes/public-notice";
import { PublicQuoteScreen } from "@/components/quotes/public-quote";
import { formatQuoteNumber, isLikelyBot } from "@/domain/quotes/share";
import { lookupPublicQuote } from "@/server/quotes/public";
import { clientIp } from "@/server/request";
import { checkRateLimit } from "@/server/security/rate-limit";

/** Uma leitura por requisição (a página e o título usam a mesma). Robô de pré-visualização não conta como visita. */
const load = cache(async (token: string) => {
  const ua = (await headers()).get("user-agent");
  return lookupPublicQuote(token, { track: !isLikelyBot(ua) });
});

export async function generateMetadata({ params }: PageProps<"/p/[token]">): Promise<Metadata> {
  const { token } = await params;
  const t = await getTranslations("publicQuote");
  const lookup = await load(token);
  if (lookup.kind !== "ok") return { title: t("metaTitleFallback") };
  return {
    title: t("metaTitle", {
      number: formatQuoteNumber(lookup.quote.number),
      company: lookup.quote.document.company.name,
    }),
  };
}

export default async function PublicQuotePage({ params }: PageProps<"/p/[token]">) {
  const { token } = await params;
  const lookup = await load(token);
  const t = await getTranslations("publicQuote");

  if (lookup.kind === "notFound") {
    // Quem fica errando o endereço é freado por IP; quem acerta nunca entra nesta conta.
    const ip = clientIp(await headers());
    if (!(await checkRateLimit("quote-miss", { ip }))) {
      return (
        <PublicNotice title={t("states.tooMany.title")} icon={<Ban aria-hidden />}>
          {t("states.tooMany.body")}
        </PublicNotice>
      );
    }
    notFound();
  }
  if (lookup.kind === "revoked") {
    return (
      <PublicNotice title={t("states.revoked.title")}>
        {lookup.companyName
          ? t("states.revoked.body", { company: lookup.companyName })
          : t("states.revokedAnon")}
      </PublicNotice>
    );
  }
  return (
    <PublicQuoteScreen
      token={token}
      quote={lookup.quote}
      logoUrl={lookup.quote.hasLogo ? `/p/${token}/logo` : null}
      pdfHref={`/p/${token}/pdf`}
    />
  );
}
