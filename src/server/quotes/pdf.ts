import "server-only";
import { renderToBuffer } from "@react-pdf/renderer";
import { getTranslations } from "next-intl/server";
import type { QuoteDocument } from "@/domain/quotes/document";
import { stampText } from "@/domain/quotes/stamp";
import type { StampState } from "@/domain/quotes/stamp-state";
import { registerPdfFonts } from "@/pdf/fonts";
import type { PdfLogo } from "@/pdf/logo";
import { QuotePdf, type PdfLabels } from "@/pdf/quote-pdf";

export type PdfInput = {
  document: QuoteDocument;
  number: number;
  version: number;
  state: StampState;
  acceptance?: { name: string; at: string } | null;
  closedAt?: string | null;
  logo: PdfLogo | null;
};

/** Nome do arquivo: "proposta-0007-v1.pdf". */
export const pdfFileName = (number: number, version: number) =>
  `proposta-${String(number).padStart(4, "0")}-v${version}.pdf`;

/** Gera o PDF A4 da proposta a partir do documento gravado na emissão. */
export async function renderQuotePdf(input: PdfInput): Promise<Uint8Array> {
  registerPdfFonts();
  const t = await getTranslations("quotes.view");
  const ts = await getTranslations("quotes.view.stamp");
  const labels: PdfLabels = {
    cnpj: (value) => t("cnpj", { value }),
    cpf: (value) => t("cpf", { value }),
    number: (number, version) => t("number", { number, version }),
    issuedOn: (date) => t("issuedOn", { date }),
    for: t("for"),
    area: (area) => t("area", { area }),
    rate: (rate) => t("rate", { rate }),
    fieldDays: (days) => t("fieldDays", { days }),
    perHectare: (price) => t("perHectare", { price }),
    total: t("total"),
    conditions: t("conditions"),
    payment: t("payment"),
    validity: t("validity"),
    notes: t("notes"),
    page: (page, pages) => t("page", { page, pages }),
  };
  const stamp = stampText(
    {
      state: input.state,
      validUntil: input.document.conditions.validUntil,
      acceptance: input.acceptance,
      closedAt: input.closedAt,
    },
    (key, values) => ts(key as "issued", values),
  );
  const buffer = await renderToBuffer(
    QuotePdf({
      document: input.document,
      number: input.number,
      version: input.version,
      stamp,
      labels,
      logo: input.logo,
    }),
  );
  return new Uint8Array(buffer);
}
