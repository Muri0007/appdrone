import { getTranslations } from "next-intl/server";
import { PublicNotice } from "@/components/quotes/public-notice";

/** Igual para endereço errado, link apagado ou de outra empresa: não diz qual dos casos é. */
export default async function PublicQuoteNotFound() {
  const t = await getTranslations("publicQuote.states.notFound");
  return <PublicNotice title={t("title")}>{t("body")}</PublicNotice>;
}
