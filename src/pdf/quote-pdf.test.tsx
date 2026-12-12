// @vitest-environment node
import { renderToBuffer } from "@react-pdf/renderer";
import { describe, expect, it } from "vitest";
import messages from "../../messages/pt-BR.json";
import { exampleEquipment, exampleJob, exampleSettings } from "@/domain/calc/examples";
import { buildQuoteDocument, type Translate } from "@/domain/quotes/document";
import { defaultQuoteOptions } from "@/domain/quotes/options";
import { defaultQuoteSettings } from "@/domain/quotes/settings";
import { computeJob } from "@/engine";
import { registerPdfFonts } from "./fonts";
import { pdfLogoOf } from "./logo";
import { QuotePdf, type PdfLabels } from "./quote-pdf";

const fill = (text: string, values: Record<string, string | number> = {}) =>
  text.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k]));
const view = messages.quotes.view as unknown as Record<string, string>;
const docT: Translate = (key, values = {}) =>
  fill((messages.quotes.doc as Record<string, string>)[key], values);

const labels: PdfLabels = {
  cnpj: (value) => fill(view.cnpj, { value }),
  cpf: (value) => fill(view.cpf, { value }),
  number: (number, version) => fill(view.number, { number, version }),
  issuedOn: (date) => fill(view.issuedOn, { date }),
  for: view.for,
  area: (area) => fill(view.area, { area }),
  rate: (rate) => fill(view.rate, { rate }),
  fieldDays: (days) => `Prazo estimado: ${days} dias de campo`,
  perHectare: (price) => fill(view.perHectare, { price }),
  total: view.total,
  conditions: view.conditions,
  payment: view.payment,
  validity: view.validity,
  notes: view.notes,
  page: (page, pages) => fill(view.page, { page, pages }),
};

const settings = {
  ...defaultQuoteSettings(),
  contactPhone: "(66) 99999-0000",
  footer: "Sorriso, MT",
};
const result = computeJob({ job: exampleJob }, exampleSettings, exampleEquipment);
const document = buildQuoteDocument({
  issuedOn: "2026-12-12",
  company: {
    name: "Empresa Exemplo Agro Drone Ltda",
    taxId: "11222333000181",
    state: "MT",
    hasLogo: false,
  },
  settings,
  clientName: "Fazenda Exemplo",
  propertyName: "Talhão 3",
  cropTarget: "Soja · fungicida",
  quote: result.quote,
  included: { mapping: true, visit: false, monitoring: false, products: false },
  paymentTermDays: 30,
  options: { ...defaultQuoteOptions(settings), notes: "Aplicar de manhã." },
  t: docT,
});

async function pdfText(buffer: Uint8Array): Promise<{ pages: string[] }> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(buffer),
    standardFontDataUrl: `${process.cwd().replace(/\\/g, "/")}/node_modules/pdfjs-dist/standard_fonts/`,
  }).promise;
  const pages: string[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const content = await (await doc.getPage(n)).getTextContent();
    pages.push(
      content.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ")
        .replace(/\s+/g, " "),
    );
  }
  return { pages };
}

async function render(logo = null as ReturnType<typeof pdfLogoOf>) {
  registerPdfFonts();
  return new Uint8Array(
    await renderToBuffer(
      QuotePdf({
        document,
        number: 7,
        version: 2,
        stamp: "Válida até 19/12/2026",
        labels,
        logo,
      }),
    ),
  );
}

describe("PDF da proposta (A4)", () => {
  it("gera um PDF de uma página A4 com o texto do documento do cliente", async () => {
    const bytes = await render();
    if (process.env.PDF_OUT) (await import("node:fs")).writeFileSync(process.env.PDF_OUT, bytes);
    expect(Buffer.from(bytes.slice(0, 5)).toString()).toBe("%PDF-");
    const { pages } = await pdfText(bytes);
    expect(pages).toHaveLength(1);
    const text = pages[0];
    for (const expected of [
      "Empresa Exemplo Agro Drone Ltda",
      "CNPJ 11.222.333/0001-81",
      "(66) 99999-0000",
      "Proposta 0007, versão 2",
      "Data: 12/12/2026",
      "Válida até 19/12/2026",
      "Fazenda Exemplo",
      "Talhão 3 – Soja · fungicida",
      "200 ha · calda de 10 L/ha",
      "Valor total",
      "Pagamento",
      "Prazo de 30 dias após a conclusão do serviço.",
      "Responsabilidade técnica",
      "Aplicar de manhã.",
      "Sorriso, MT",
      "Página 1 de 1",
    ]) {
      expect(text, expected).toContain(expected);
    }
    // A conta à vista (o espaço que o PDF coloca entre "R$" e o valor pode ser fino).
    const flat = text.replace(/[  ]/g, " ");
    expect(flat).toContain("200 ha × R$ 120,00 por hectare");
    expect(flat).toContain("= R$ 24.000,00");
  });

  it("não tem nenhum número de custo, margem ou lucro", async () => {
    const { pages } = await pdfText(await render());
    for (const internal of ["10.780,94", "6.061,80", "25,26", "76,81", "2.281,92"]) {
      expect(pages.join(" ")).not.toContain(internal);
    }
  });

  it("aceita logotipo PNG e ignora WebP", async () => {
    // PNG 1×1 transparente.
    const png = Uint8Array.from(
      Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
        "base64",
      ),
    );
    expect(pdfLogoOf(png)).toEqual({ data: png, format: "png" });
    const webp = Uint8Array.from([...Buffer.from("RIFF"), 0, 0, 0, 0, ...Buffer.from("WEBPVP8 ")]);
    expect(pdfLogoOf(webp)).toBeNull();
    expect(pdfLogoOf(Uint8Array.from([1, 2, 3]))).toBeNull();
    const bytes = await render(pdfLogoOf(png));
    expect(Buffer.from(bytes.slice(0, 5)).toString()).toBe("%PDF-");
  });
});
