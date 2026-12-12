import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { formatIsoDate } from "@/domain/quotes/dates";
import type { QuoteDocument } from "@/domain/quotes/document";
import { formatQuoteNumber } from "@/domain/quotes/share";
import { formatTaxId } from "@/domain/tax-id";
import { formatMoney, formatNumber } from "@/lib/format";
import { PDF_DISPLAY, PDF_TEXT } from "./fonts";

/** Textos fixos do PDF (os mesmos `quotes.view.*` da tela), já traduzidos pelo servidor. */
export type PdfLabels = {
  cnpj: (value: string) => string;
  cpf: (value: string) => string;
  number: (number: string, version: number) => string;
  issuedOn: (date: string) => string;
  for: string;
  area: (area: string) => string;
  rate: (rate: string) => string;
  fieldDays: (days: number) => string;
  perHectare: (price: string) => string;
  total: string;
  conditions: string;
  payment: string;
  validity: string;
  notes: string;
  page: (page: number, pages: number) => string;
};

export type QuotePdfProps = {
  document: QuoteDocument;
  number: number;
  version: number;
  /** Texto do carimbo na hora de gerar ("Válida até 19/12/2026", "Aceita em … por …"). */
  stamp: string;
  labels: PdfLabels;
  /** Logotipo já lido do Storage. Só PNG e JPG entram no PDF (WebP não é suportado). */
  logo: { data: Uint8Array; format: "png" | "jpg" } | null;
};

const MM = 72 / 25.4;
const INK = "#1B2420";
const LINE = "#9AA5A0";
/** Algarismos de largura igual: a coluna de valores alinha (formato de objeto; o texto "tnum" não funciona). */
const TABULAR = { fontFeatureSettings: { tnum: true } } as unknown as Record<string, never>;

const s = StyleSheet.create({
  page: {
    paddingTop: 13 * MM,
    paddingBottom: 17 * MM,
    paddingHorizontal: 15 * MM,
    fontFamily: PDF_TEXT,
    fontSize: 9.5,
    color: INK,
  },
  headRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { height: 34, maxWidth: 90, objectFit: "contain" },
  company: { fontFamily: PDF_DISPLAY, fontWeight: 700, fontSize: 16, flex: 1 },
  small: { fontSize: 8.5 },
  bold: { fontWeight: 700 },
  rule: { height: 2, marginTop: 8, marginBottom: 8 },
  stamp: {
    alignSelf: "flex-start",
    borderWidth: 1.2,
    borderColor: INK,
    borderRadius: 1.5,
    paddingVertical: 3,
    paddingHorizontal: 8,
    fontWeight: 700,
    marginTop: 4,
  },
  section: { marginTop: 10, paddingTop: 7, borderTopWidth: 0.6, borderTopColor: LINE },
  client: { fontSize: 13, fontWeight: 700, marginBottom: 2 },
  sum: { marginTop: 4, fontSize: 11 },
  amount: { fontSize: 11, fontWeight: 700, textAlign: "right" },
  inclusion: {
    paddingVertical: 3,
    borderTopWidth: 0.6,
    borderTopColor: LINE,
    borderTopStyle: "dashed",
  },
  doubleRule: { marginTop: 12, borderTopWidth: 1.2, borderBottomWidth: 1.2, height: 4 },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 6,
  },
  totalLabel: { fontSize: 12, fontWeight: 700 },
  totalValue: { fontFamily: PDF_DISPLAY, fontWeight: 700, fontSize: 24 },
  term: { marginTop: 3 },
  mark: { flexDirection: "row", alignItems: "center", gap: 5 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: INK },
  dash: { width: 6, height: 1.5, backgroundColor: INK },
  footer: {
    marginTop: 14,
    paddingTop: 6,
    borderTopWidth: 0.6,
    borderTopColor: LINE,
    fontSize: 8.5,
  },
  pageNumber: { position: "absolute", bottom: 8 * MM, left: 15 * MM, right: 15 * MM },
  pageNumberText: { textAlign: "right", fontSize: 8 },
});

/**
 * Atenção: não definir `lineHeight` no PDF. Na página ele faz o número de página (texto fixo de `render`) sumir e em
 * outros elementos dobra o espaço entre linhas; o espaçamento natural da fonte já está bom.
 *
 * O PDF A4 da proposta (F6 T6.5, docs/F6-PLANO.md §5.9): o mesmo conteúdo do documento na tela, em papel — margens de
 * 15 mm, sem fundo colorido sólido (gasta tinta), cor da empresa só em filetes e no total, números alinhados. Vem do
 * documento gravado na emissão: nenhum custo interno chega aqui.
 */
export function QuotePdf({ document: doc, number, version, stamp, labels, logo }: QuotePdfProps) {
  const color = doc.company.brandColor;
  const contact = [doc.company.phone, doc.company.email].filter(Boolean).join(" · ");
  const cropLine = [doc.service.property, doc.service.cropTarget].filter(Boolean).join(" – ");
  const rate = doc.service.applicationRateLHa;
  const sizeLine = [
    labels.area(formatNumber(doc.service.areaHa)),
    rate > 0 ? labels.rate(formatNumber(rate)) : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const title = `${labels.number(formatQuoteNumber(number), version)} – ${doc.company.name}`;

  return (
    <Document
      title={title}
      author={doc.company.name}
      language="pt-BR"
      creator="AgroCusto"
      producer="AgroCusto"
    >
      <Page size="A4" style={s.page}>
        <View wrap={false}>
          <View style={s.headRow}>
            {logo ? (
              // eslint-disable-next-line jsx-a11y/alt-text -- <Image> do react-pdf (PDF), não do HTML
              <Image src={{ data: Buffer.from(logo.data), format: logo.format }} style={s.logo} />
            ) : null}
            <Text style={s.company}>{doc.company.name}</Text>
          </View>
          {doc.company.taxId ? (
            <Text style={s.small}>
              {doc.company.taxId.length === 11
                ? labels.cpf(formatTaxId(doc.company.taxId))
                : labels.cnpj(formatTaxId(doc.company.taxId))}
            </Text>
          ) : null}
          {contact ? <Text style={s.small}>{contact}</Text> : null}
          <View style={[s.rule, { backgroundColor: color }]} />
          <Text style={s.bold}>{labels.number(formatQuoteNumber(number), version)}</Text>
          <Text style={s.small}>{labels.issuedOn(formatIsoDate(doc.conditions.issuedOn))}</Text>
          <Text style={s.stamp}>{stamp}</Text>
        </View>

        <View style={s.section} wrap={false}>
          <Text style={[s.small, s.bold]}>{labels.for}</Text>
          <Text style={s.client}>{doc.client.name}</Text>
          <Text>{cropLine}</Text>
          <Text>{sizeLine}</Text>
          {doc.service.fieldDays > 0 ? (
            <Text>{labels.fieldDays(doc.service.fieldDays)}</Text>
          ) : null}
        </View>

        <View style={s.section} wrap={false}>
          <Text style={s.bold}>{doc.application.label}</Text>
          <Text style={[s.sum, TABULAR]}>
            {formatNumber(doc.application.quantity)} ha ×{" "}
            {labels.perHectare(formatMoney(doc.application.unitPrice))}
          </Text>
          <Text style={[s.amount, TABULAR]}>= {formatMoney(doc.application.amount)}</Text>
          {doc.inclusions.length > 0 ? (
            <View style={{ marginTop: 8 }}>
              {doc.inclusions.map((item) => (
                <View key={item.key} style={s.inclusion}>
                  <Text style={s.small}>{item.label}</Text>
                  <View style={s.mark}>
                    <View style={item.included ? s.dot : s.dash} />
                    <Text style={s.bold}>{item.status}</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        <View wrap={false}>
          <View style={[s.doubleRule, { borderColor: color }]} />
          <View style={s.totalRow}>
            <Text style={s.totalLabel}>{labels.total}</Text>
            <Text style={[s.totalValue, TABULAR, { color }]}>{formatMoney(doc.total.amount)}</Text>
          </View>
        </View>

        <View style={[s.section, { marginTop: 20 }]}>
          <Text style={s.bold}>{labels.conditions}</Text>
          <View style={s.term} wrap={false}>
            <Text style={[s.small, s.bold]}>{labels.payment}</Text>
            <Text>{doc.conditions.payment}</Text>
          </View>
          <View style={s.term} wrap={false}>
            <Text style={[s.small, s.bold]}>{labels.validity}</Text>
            <Text>{doc.conditions.validity}</Text>
          </View>
          {doc.terms.map((term, i) => (
            <View key={i} style={s.term} wrap={false}>
              <Text style={[s.small, s.bold]}>{term.title}</Text>
              <Text>{term.text}</Text>
            </View>
          ))}
        </View>

        {doc.notes ? (
          <View style={s.section} wrap={false}>
            <Text style={s.bold}>{labels.notes}</Text>
            <Text>{doc.notes}</Text>
          </View>
        ) : null}

        {doc.footer ? <Text style={s.footer}>{doc.footer}</Text> : null}
        <View style={s.pageNumber} fixed>
          <Text
            style={s.pageNumberText}
            render={({ pageNumber, totalPages }) => labels.page(pageNumber, totalPages)}
          />
        </View>
      </Page>
    </Document>
  );
}
