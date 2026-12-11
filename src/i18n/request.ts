import { getRequestConfig } from "next-intl/server";
import { LOCALE, TIME_ZONE } from "@/lib/format";
import messages from "../../messages/pt-BR.json";

/** Só pt-BR no MVP, sem idioma na URL. Textos ficam em messages/pt-BR.json (CLAUDE.md §7.1). */
export default getRequestConfig(async () => ({
  locale: LOCALE,
  timeZone: TIME_ZONE,
  messages,
}));
