import { exampleSettings } from "@/domain/calc/examples";
import type { CompanySettings } from "@/engine";

/**
 * Nomes dos custos fixos mensais da planilha (Parâmetros!A32:A41). `exampleSettings` guarda só os valores digitáveis da
 * planilha (a coluna A é texto fixo, não entrada), então os nomes entram aqui.
 */
export const EXAMPLE_FIXED_COST_NAMES = [
  "Contabilidade",
  "Seguro de responsabilidade civil / aeronáutico do negócio",
  "Softwares e assinaturas (mapas, gestão, processamento)",
  "Internet, telefone e dados móveis",
  "Registros, taxas anuais e licenças (valor anual ÷ 12)",
  "Cursos, treinamentos e atualização (valor anual ÷ 12)",
  "Marketing, site e comercial",
  "Galpão, aluguel de base e armazenagem",
  "Pró-labore do dono (só se NÃO estiver na mão de obra acima)",
  "Outros custos fixos",
] as const;

/** Parâmetros que uma empresa nova vê: os exemplos da planilha, com os nomes dos custos fixos. */
export const defaultSettings: CompanySettings = {
  ...exampleSettings,
  monthlyFixedCosts: exampleSettings.monthlyFixedCosts.map((cost, i) => ({
    ...cost,
    name: EXAMPLE_FIXED_COST_NAMES[i] ?? cost.name,
  })),
};
