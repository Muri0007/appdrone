import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import messages from "../../../messages/pt-BR.json";
import { exampleEquipment, exampleJob, exampleSettings } from "@/domain/calc/examples";
import { buildQuoteDocument, type Translate } from "@/domain/quotes/document";
import { defaultQuoteOptions } from "@/domain/quotes/options";
import { defaultQuoteSettings } from "@/domain/quotes/settings";
import { computeJob } from "@/engine";
import { renderWithIntl } from "@/test/render";
import { QuoteDocumentView, type QuoteDocumentViewProps } from "./quote-document";

const t: Translate = (key, values = {}) =>
  (messages.quotes.doc as Record<string, string>)[key].replace(/\{(\w+)\}/g, (_, k: string) =>
    String(values[k]),
  );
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
  t,
});

function view(props: Partial<QuoteDocumentViewProps> = {}) {
  return renderWithIntl(
    <QuoteDocumentView document={document} number={7} version={2} state="issued" {...props} />,
  );
}

describe("QuoteDocumentView (o que o cliente vê)", () => {
  it("mostra a empresa, o cliente, a linha da conta e o total", () => {
    view();
    expect(screen.getByText("Empresa Exemplo Agro Drone Ltda")).toBeInTheDocument();
    expect(screen.getByText("CNPJ 11.222.333/0001-81")).toBeInTheDocument();
    expect(screen.getByText("(66) 99999-0000")).toBeInTheDocument();
    expect(screen.getByText("Proposta 0007, versão 2")).toBeInTheDocument();
    expect(screen.getByText("Fazenda Exemplo")).toBeInTheDocument();
    expect(screen.getByText("Talhão 3 – Soja · fungicida")).toBeInTheDocument();
    expect(screen.getByText("200 ha · calda de 10 L/ha")).toBeInTheDocument();
    expect(screen.getByText("Prazo estimado: 4 dias de campo")).toBeInTheDocument();
    const sum = screen.getByTestId("quote-sum");
    expect(sum.textContent?.replace(/\s/g, " ")).toBe("200 ha × R$ 120,00 por hectare");
    expect(screen.getByText(/^= R\$\s24\.000,00$/)).toBeInTheDocument();
    expect(
      within(screen.getByTestId("quote-total")).getByText(/R\$\s24\.000,00/),
    ).toBeInTheDocument();
  });

  it("as frases da planilha, as condições, os termos, as observações e o rodapé", () => {
    view();
    expect(screen.getByText("Incluso no valor")).toBeInTheDocument();
    expect(screen.getByText("Não contratada")).toBeInTheDocument();
    expect(screen.getAllByText("Não contratado")).toHaveLength(1);
    expect(screen.getByText("Fornecidos pelo contratante")).toBeInTheDocument();
    expect(screen.getByText("Prazo de 30 dias após a conclusão do serviço.")).toBeInTheDocument();
    expect(screen.getByText("Esta proposta vale por 7 dias.")).toBeInTheDocument();
    expect(screen.getByText("Responsabilidade técnica")).toBeInTheDocument();
    expect(screen.getByText("Aplicar de manhã.")).toBeInTheDocument();
    expect(screen.getByText("Sorriso, MT")).toBeInTheDocument();
  });

  it("não tem nenhum número de custo, margem ou lucro", () => {
    view();
    const text = screen.getByTestId("quote-document").textContent ?? "";
    for (const internal of ["10.780,94", "6.061,80", "25,26", "76,81", "2.281,92"]) {
      expect(text).not.toContain(internal);
    }
  });

  it("usa a cor da empresa no filete, no filete duplo e no total", () => {
    view();
    const GREEN = /(#1f5c3a|rgb\(31, 92, 58\))/i;
    expect(screen.getByTestId("quote-rule").getAttribute("style")).toMatch(GREEN);
    expect(screen.getByTestId("quote-double-rule").getAttribute("style")).toMatch(GREEN);
    const total = within(screen.getByTestId("quote-total")).getByText(/R\$\s24\.000,00/);
    expect(total.getAttribute("style")).toMatch(GREEN);
  });

  it("carimbo: ícone + texto + data em cada situação", () => {
    const cases: [QuoteDocumentViewProps["state"], string, Partial<QuoteDocumentViewProps>][] = [
      ["issued", "Válida até 19/12/2026", {}],
      ["expired", "Expirada em 19/12/2026", {}],
      [
        "accepted",
        "Aceita em 12/12/2026 às 10:41 por João da Silva",
        {
          acceptance: { name: "João da Silva", at: "2026-12-12T13:41:00Z" },
        },
      ],
      ["rejected", "Recusada", {}],
      ["superseded", "Substituída por uma versão mais nova", {}],
      ["revoked", "A empresa desativou este link", {}],
    ];
    for (const [state, text, extra] of cases) {
      const { unmount } = view({ state, ...extra });
      const stamp = screen.getByText(text).closest("[data-stamp]");
      expect(stamp, state).toHaveAttribute("data-stamp", state);
      expect(stamp?.querySelector("svg"), state).not.toBeNull();
      unmount();
    }
  });

  it("prévia do rascunho: sem número e avisa que ainda não foi emitida", () => {
    view({ number: null, version: null, state: "preview" });
    expect(screen.getByText("Proposta nova (o número sai ao emitir)")).toBeInTheDocument();
    expect(screen.getByText("Prévia: ainda não emitida")).toBeInTheDocument();
  });

  it("sem logotipo o cabeçalho fica só com o nome; com logotipo o nome continua em texto", () => {
    const { unmount } = view();
    expect(document_img()).toBeNull();
    unmount();
    view({ logoUrl: "https://exemplo.test/logo.png" });
    expect(document_img()).not.toBeNull();
    expect(screen.getByText("Empresa Exemplo Agro Drone Ltda")).toBeInTheDocument();
  });

  it("linha escondida pela empresa não aparece", () => {
    const hidden = buildQuoteDocument({
      issuedOn: "2026-12-12",
      company: { name: "Empresa", taxId: null, state: "MT", hasLogo: false },
      settings,
      clientName: "Cliente",
      propertyName: "Sítio",
      cropTarget: null,
      quote: result.quote,
      included: { mapping: true, visit: true, monitoring: true, products: true },
      paymentTermDays: 30,
      options: { ...defaultQuoteOptions(settings), showVisit: false, showProducts: false },
      t,
    });
    view({ document: hidden });
    expect(screen.queryByText("Visita técnica prévia")).not.toBeInTheDocument();
    expect(screen.queryByText("Produtos (defensivos e adjuvantes)")).not.toBeInTheDocument();
    expect(screen.getByText("Mapeamento da área")).toBeInTheDocument();
  });
});

function document_img() {
  return globalThis.document.querySelector("article img");
}
