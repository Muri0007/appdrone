import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type * as React from "react";
import messages from "../../messages/pt-BR.json";

/** Render com o catálogo pt-BR (componentes usam useTranslations). */
export function renderWithIntl(ui: React.ReactElement) {
  return render(
    <NextIntlClientProvider locale="pt-BR" timeZone="America/Sao_Paulo" messages={messages}>
      {ui}
    </NextIntlClientProvider>,
  );
}
