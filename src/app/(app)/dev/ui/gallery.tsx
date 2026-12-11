"use client";

/*
 * Página interna de desenvolvimento. Exceção documentada à regra "sem texto solto no JSX" (CLAUDE.md §7.1):
 * não é tela do produto e não vai para produção. Valores são os de exemplo da planilha.
 */
import { Plus, Save, Trash2 } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { useShellStatus, type SaveState } from "@/components/shell/shell-status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { ComputedValue, FieldWithHelp, NumberField, TextField } from "@/components/ui/field";
import { List, ListRow } from "@/components/ui/list";
import { MoneyText, NumberText, PercentText } from "@/components/ui/money";
import { Select, YesNo } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { StatusStamp } from "@/components/ui/status-stamp";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip } from "@/components/ui/tooltip";

const swatches = [
  ["brand-900", "Títulos, botão em contraste máximo"],
  ["brand-700", "Verde da marca: navegação, botão principal"],
  ["brand-500", "Ícones ativos, gráficos"],
  ["brand-50", "Áreas suaves"],
  ["paper-2", "Topo e lateral"],
  ["ink", "Texto"],
  ["input", "Você preenche (faixa)"],
  ["input-soft", "Você preenche (fundo)"],
  ["drone", "Dado do app do drone"],
  ["confirm", "A confirmar / exemplo"],
  ["alert", "Alerta, erro"],
  ["ok", "Confirmado, salvo"],
] as const;

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="border-t border-line py-8 first:border-t-0 first:pt-0">
      <h2 id={id} className="mb-5 text-xl">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function Gallery() {
  const { setJob, setSave, save, job } = useShellStatus();
  const [diesel, setDiesel] = React.useState<number | null>(6.4);
  const [tax, setTax] = React.useState<number | null>(0.06);
  const [area, setArea] = React.useState<number | null>(null);
  const [wind, setWind] = React.useState<number | null>(0.1);
  const [base, setBase] = React.useState<string | undefined>("gross");
  const [returns, setReturns] = React.useState<boolean | null>(true);

  return (
    <div>
      <h1 className="mb-2 text-2xl md:text-3xl">Componentes</h1>
      <p className="mb-8 max-w-prose">
        Galeria da F1 para revisão visual. Só existe em desenvolvimento.
      </p>

      <Section id="casca" title="Casca: preço no topo e salvamento">
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => setJob(job ? null : { name: "Talhão 3 – Soja", pricePerHa: 120 })}>
            {job ? "Fechar serviço" : "Abrir serviço de exemplo"}
          </Button>
          {(["saved", "saving", "offline", "error"] as SaveState[]).map((s) => (
            <Button
              key={s}
              variant={save === s ? "primary" : "secondary"}
              onClick={() => setSave(s)}
            >
              {s === "saved"
                ? "Salvo"
                : s === "saving"
                  ? "Salvando"
                  : s === "offline"
                    ? "Sem internet"
                    : "Erro"}
            </Button>
          ))}
        </div>
      </Section>

      <Section id="cores" title="Cores e papéis">
        <ul className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
          {swatches.map(([token, use]) => (
            <li key={token} className="flex items-center gap-3">
              <span
                className="size-10 shrink-0 rounded-app border border-line"
                style={{ background: `var(--${token})` }}
              />
              <span className="text-sm">
                <code className="font-bold">{token}</code>
                <br />
                {use}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="tipo" title="Tipografia">
        <p className="font-display text-4xl font-bold text-brand-900 tabular">R$ 119,32</p>
        <p className="font-display text-3xl font-bold text-brand-900">Talhão 3 – Soja</p>
        <p className="font-display text-2xl font-bold text-brand-900">Custo previsto por etapa</p>
        <p className="font-display text-xl font-medium text-brand-900">
          Durante: drones, baterias e gerador
        </p>
        <p className="max-w-prose text-lg">
          Campo de 18 px no celular. A Atkinson Hyperlegible separa bem 1, l e I, e 0 e O: menos
          erro ao digitar sob sol.
        </p>
        <p className="max-w-prose">
          Corpo de 16 px. Linhas com menos de 75 caracteres para leitura confortável.
        </p>
        <p className="text-sm">Ajuda e notas: 13 px.</p>
        <p className="mt-3 text-lg tabular">
          1.111,11 <br />
          8.888,88 <br />
          <span className="text-sm">Números tabulares: os dígitos ficam alinhados em colunas.</span>
        </p>
      </Section>

      <Section id="botoes" title="Botões">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary">
            <Save aria-hidden />
            Salvar parâmetros
          </Button>
          <Button>
            <Plus aria-hidden />
            Adicionar compra
          </Button>
          <Button variant="quiet">Usar preço sugerido</Button>
          <Button variant="danger">
            <Trash2 aria-hidden />
            Excluir imprevisto
          </Button>
          <Button disabled>Indisponível</Button>
        </div>
        <div className="mt-4">
          <Button size="field" variant="primary">
            <Plus aria-hidden />
            Aplicação
          </Button>
          <p className="mt-2 text-sm">Tamanho de campo (56 px) para uso com luva.</p>
        </div>
      </Section>

      <Section id="campos" title="Campos: você preenche × calculado">
        <div className="grid gap-6 md:grid-cols-2">
          <FieldWithHelp
            id="diesel"
            label="Combustível do veículo"
            unit="R$/L"
            help="Preço do litro no posto mais usado."
            example
          >
            {(a) => (
              <NumberField
                {...a}
                prefix="R$"
                value={diesel}
                onValueChange={setDiesel}
                minDecimals={2}
                maxDecimals={2}
              />
            )}
          </FieldWithHelp>
          <FieldWithHelp
            id="tax"
            label="Impostos sobre o faturamento"
            help="Simples, ISS etc. Confirme com seu contador."
          >
            {(a) => <NumberField {...a} percent suffix="%" value={tax} onValueChange={setTax} />}
          </FieldWithHelp>
          <FieldWithHelp
            id="area"
            label="Área a aplicar"
            unit="ha"
            required
            error={area === null ? "Informe a área a aplicar." : undefined}
          >
            {(a) => <NumberField {...a} suffix="ha" value={area} onValueChange={setArea} />}
          </FieldWithHelp>
          <FieldWithHelp
            id="wind"
            label="Perda de tempo por vento, clima e paradas"
            help="Entre 0% e 60%."
          >
            {(a) => <NumberField {...a} percent suffix="%" value={wind} onValueChange={setWind} />}
          </FieldWithHelp>
          <FieldWithHelp id="client" label="Cliente">
            {(a) => <TextField {...a} defaultValue="Fazenda Exemplo" />}
          </FieldWithHelp>
          <FieldWithHelp
            id="locked"
            label="Modelo do drone"
            help="Vem do cadastro de equipamentos."
          >
            {(a) => <TextField {...a} defaultValue="Agras T70P" disabled />}
          </FieldWithHelp>
          <ComputedValue
            label="Custo fixo rateado por hora de campo"
            onExplain={() => toast.info("R$ 2.350,00 de custos fixos ÷ 50 h por mês")}
          >
            <MoneyText value={47} />
          </ComputedValue>
          <ComputedValue label="Dias de campo">
            <NumberText value={6} unit="dias" />
          </ComputedValue>
        </div>
      </Section>

      <Section id="selecao" title="Seleção e Sim/Não">
        <div className="grid gap-6 md:grid-cols-2">
          <FieldWithHelp id="base" label="Sobre o que a porcentagem do piloto é calculada">
            {(a) => (
              <Select
                {...a}
                value={base}
                onValueChange={setBase}
                options={[
                  { value: "gross", label: "Receita bruta" },
                  { value: "net", label: "Receita sem impostos" },
                  { value: "profit", label: "Lucro" },
                ]}
              />
            )}
          </FieldWithHelp>
          <div className="flex flex-col gap-1.5">
            <span id="returns-label" className="font-bold">
              A equipe volta para a base todo dia?
            </span>
            <YesNo
              id="returns"
              aria-labelledby="returns-label"
              value={returns}
              onValueChange={setReturns}
            />
          </div>
        </div>
      </Section>

      <Section id="lista" title="Linhas de lista e cartão">
        <List>
          <ListRow
            title="Mão de obra (auxiliares e piloto fixo)"
            detail="Durante"
            trailing={<MoneyText value={1080} />}
          />
          <ListRow
            title="Baterias (desgaste por ciclo)"
            detail="Durante"
            trailing={<MoneyText value={1890.4} />}
          />
          <ListRow
            title="Combustível – gerador"
            detail="Durante"
            trailing={<MoneyText value={403.2} />}
          />
          <ListRow
            title="Taxas, ART e documentos"
            detail="Antes"
            trailing={<MoneyText value={150} />}
          />
        </List>
        <Card className="mt-6 max-w-md">
          <h3 className="text-xl">Talhão 3 – Soja</h3>
          <p className="text-sm">Fazenda Exemplo · 200 ha · fungicida</p>
          <dl className="mt-3 grid grid-cols-2 gap-2">
            <dt>Preço por hectare</dt>
            <dd className="text-right font-bold tabular">
              <MoneyText value={120} />
            </dd>
            <dt>Margem do dono</dt>
            <dd className="text-right font-bold">
              <PercentText value={0.2526} />
            </dd>
          </dl>
        </Card>
      </Section>

      <Section id="selos" title="Selos e carimbos">
        <div className="flex flex-wrap gap-3">
          <Badge role="drone">Do drone</Badge>
          <Badge role="confirm">A confirmar</Badge>
          <Badge role="confirm">Exemplo</Badge>
          <Badge role="alert">Margem abaixo da desejada</Badge>
          <Badge role="ok">Confirmado</Badge>
        </div>
        <div className="mt-6 flex flex-wrap gap-8">
          <StatusStamp tone="ok">Aceita</StatusStamp>
          <StatusStamp tone="alert">Expirada</StatusStamp>
        </div>
      </Section>

      <Section id="sobrepostos" title="Diálogo, aviso, abas e dica">
        <div className="flex flex-wrap gap-3">
          <Dialog>
            <DialogTrigger asChild>
              <Button>Por que este valor?</Button>
            </DialogTrigger>
            <DialogContent
              title="Custo da bateria por ciclo"
              description="Preço da bateria dividido pelo menor entre a vida em ciclos e a vida em anos."
            >
              <p className="tabular">
                R$ 14.000,00 ÷ mín(1.500 × 80%; 4 × 500) = <strong>R$ 11,67</strong>
              </p>
              <div className="mt-5 flex justify-end">
                <DialogClose asChild>
                  <Button>Entendi</Button>
                </DialogClose>
              </div>
            </DialogContent>
          </Dialog>
          <Button onClick={() => toast.success("Parâmetros salvos")}>Aviso de sucesso</Button>
          <Button onClick={() => toast.error("Não salvou. Verifique a internet e tente de novo.")}>
            Aviso de erro
          </Button>
          <Tooltip content="Horas em que o drone voa de fato, sem montagem e limpeza.">
            <Button variant="quiet">Horas úteis de voo</Button>
          </Tooltip>
        </div>
        <Tabs defaultValue="drones" className="mt-6">
          <TabsList>
            <TabsTrigger value="drones">Drones</TabsTrigger>
            <TabsTrigger value="baterias">Baterias</TabsTrigger>
            <TabsTrigger value="gerador">Gerador</TabsTrigger>
            <TabsTrigger value="veiculo">Veículo</TabsTrigger>
            <TabsTrigger value="epis">EPIs</TabsTrigger>
          </TabsList>
          <TabsContent value="drones">Agras T70P · tanque de 70 L · faixa de 9 m</TabsContent>
          <TabsContent value="baterias">Kit com 4 baterias · 1.500 ciclos nominais</TabsContent>
          <TabsContent value="gerador">12 kW · 3,5 L/h sob carga</TabsContent>
          <TabsContent value="veiculo">Hilux · 9 km/L</TabsContent>
          <TabsContent value="epis">Máscara, luvas, macacão</TabsContent>
        </Tabs>
      </Section>

      <Section id="estados" title="Carregando, vazio e erro">
        <div className="flex flex-col gap-3" aria-label="Carregando" role="status">
          <Skeleton className="h-7 w-2/3" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
        <EmptyState
          className="mt-6"
          title="Nenhum drone cadastrado"
          description="Cadastre o primeiro drone para o app calcular o custo por hora de voo."
          action={
            <Button variant="primary">
              <Plus aria-hidden />
              Cadastrar drone
            </Button>
          }
        />
        <ErrorState
          className="mt-6"
          title="Não foi possível carregar os equipamentos"
          description="A conexão caiu antes de terminar. Seus dados estão salvos."
          onRetry={() => toast.info("Tentando de novo…")}
        />
      </Section>
    </div>
  );
}
