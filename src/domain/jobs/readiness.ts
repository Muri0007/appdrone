/**
 * O que a empresa precisa ter cadastrado antes do primeiro serviço (docs/F5-PLANO.md decisão 6): ao menos um drone com
 * kit de baterias, o veículo e o gerador (ou "Não tenho"). Sem isso o motor usaria peças de exemplo em silêncio.
 */
export type JobReadinessInput = {
  drones: { hasKit: boolean }[];
  vehicle: boolean;
  generator: boolean;
  noGenerator: boolean;
};
export type JobGap = "drone" | "battery" | "vehicle" | "generator";

export function jobGaps(i: JobReadinessInput): JobGap[] {
  const gaps: JobGap[] = [];
  if (i.drones.length === 0) gaps.push("drone");
  else if (i.drones.some((d) => !d.hasKit)) gaps.push("battery");
  if (!i.vehicle) gaps.push("vehicle");
  if (!i.generator && !i.noGenerator) gaps.push("generator");
  return gaps;
}
