/**
 * O que impede (ou merece aviso antes de) emitir a proposta (F6, docs/F6-PLANO.md decisão 13, T6.7).
 * Rascunho e prévia são livres; só a emissão exige o serviço completo e **nenhum valor de exemplo em uso**: a proposta
 * não pode sair com número inventado (critério de aceite da F4). Preço abaixo do mínimo não bloqueia: é decisão do dono.
 */
import { HREF } from "@/domain/cadastros/checklist";
import type { JobStatus } from "@/domain/jobs/status";
import { jobAcceptsQuote } from "./status";

export type ExampleArea =
  "settings" | "drones" | "generator" | "vehicle" | "mapping" | "ppe" | "support";

/** Valores de exemplo que este serviço usa, num cadastro. */
export type ExampleUse = { area: ExampleArea; count: number; href: string; names: string[] };

export type EmitBlocker =
  | { kind: "jobStatus" }
  | { kind: "client" }
  | { kind: "property" }
  | { kind: "area" }
  | { kind: "price" }
  | ({ kind: "examples" } & ExampleUse);

export type EmitWarning = { kind: "loss" } | { kind: "belowTarget" } | { kind: "logoFormat" };

/** Quantos valores de exemplo cada cadastro ainda tem (o servidor conta a partir de `example_flags`/`example_fields`). */
export type ExampleMarks = {
  settings: number;
  noGenerator: boolean;
  drones: { id: string; name: string; flags: number; kitFlags: number }[];
  generator: number | null;
  vehicle: number | null;
  mappingDrone: number | null;
  ppe: number;
  support: number;
};

/**
 * Só conta o que o serviço **usa**: os Parâmetros, os drones escolhidos (com o kit de baterias), o gerador (se a empresa
 * tem), o veículo, o drone de mapeamento (só se o serviço mapeia), os EPIs e os equipamentos de apoio (entram no custo
 * de todo serviço).
 */
export function examplesInUse(i: {
  dronesInUse: readonly string[];
  mapping: boolean;
  marks: ExampleMarks;
}): ExampleUse[] {
  const m = i.marks;
  const uses: ExampleUse[] = [];
  const add = (area: ExampleArea, count: number, href: string, names: string[] = []) => {
    if (count > 0) uses.push({ area, count, href, names });
  };
  add("settings", m.settings, HREF.settings);
  const drones = m.drones.filter((d) => i.dronesInUse.includes(d.id) && d.flags + d.kitFlags > 0);
  add(
    "drones",
    drones.reduce((n, d) => n + d.flags + d.kitFlags, 0),
    HREF.drones,
    drones.map((d) => d.name),
  );
  if (!m.noGenerator) add("generator", m.generator ?? 0, HREF.generator);
  add("vehicle", m.vehicle ?? 0, HREF.vehicle);
  if (i.mapping) add("mapping", m.mappingDrone ?? 0, HREF.mapping);
  add("ppe", m.ppe, HREF.ppe);
  add("support", m.support, HREF.support);
  return uses;
}

export type EmitCheckInput = {
  job: {
    status: JobStatus;
    clientId: string | null;
    propertyId: string | null;
    areaHa: number | null;
    adoptedPricePerHa: number | null;
  };
  examples: ExampleUse[];
};

export function emitBlockers(i: EmitCheckInput): EmitBlocker[] {
  const out: EmitBlocker[] = [];
  if (!jobAcceptsQuote(i.job.status)) out.push({ kind: "jobStatus" });
  if (!i.job.clientId) out.push({ kind: "client" });
  if (!i.job.propertyId) out.push({ kind: "property" });
  if (i.job.areaHa === null || !(i.job.areaHa > 0)) out.push({ kind: "area" });
  if (i.job.adoptedPricePerHa === null) out.push({ kind: "price" });
  for (const e of i.examples) out.push({ kind: "examples", ...e });
  return out;
}

/** Avisos que não bloqueiam. `loss` pede confirmação ("Este preço dá prejuízo. Emitir mesmo assim?"). */
export function emitWarnings(i: {
  priceStatus: "ok" | "below_target" | "loss" | null;
  logoPath: string | null;
}): EmitWarning[] {
  const out: EmitWarning[] = [];
  if (i.priceStatus === "loss") out.push({ kind: "loss" });
  if (i.priceStatus === "below_target") out.push({ kind: "belowTarget" });
  if (i.logoPath && !/\.(png|jpe?g)$/i.test(i.logoPath)) out.push({ kind: "logoFormat" });
  return out;
}
