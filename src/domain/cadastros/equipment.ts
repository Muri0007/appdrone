/**
 * Formulários dos Equipamentos (F4 T4.3/T4.8). Partem dos schemas de entrada do motor (que já recusam zero onde o campo
 * é divisor) e acrescentam o que só o cadastro precisa: nome obrigatório.
 */
import { z } from "zod";
import { equipmentSchema, sprayDroneSchema } from "@/domain/calc/schemas";

const name = z
  .string({ error: "nameRequired" })
  .trim()
  .min(1, { error: "nameRequired" })
  .max(120, { error: "nameTooLong" });

/** Até 3 drones de pulverização (DOMINIO). O kit de baterias é outro formulário. */
export const MAX_SPRAY_DRONES = 3;

export const droneFormSchema = sprayDroneSchema.omit({ id: true, battery: true }).extend({ name });
export const batteryFormSchema = sprayDroneSchema.shape.battery;
export const generatorFormSchema = equipmentSchema.shape.generator.extend({ name });
export const vehicleFormSchema = equipmentSchema.shape.vehicle.extend({ name });
export const mappingDroneFormSchema = equipmentSchema.shape.mappingDrone.extend({ name });
export const ppeItemFormSchema = equipmentSchema.shape.ppe.element.extend({ name });
export const supportItemFormSchema = equipmentSchema.shape.supportEquipment.element.extend({
  name,
});

export type DroneForm = z.infer<typeof droneFormSchema>;
export type BatteryForm = z.infer<typeof batteryFormSchema>;
export type GeneratorForm = z.infer<typeof generatorFormSchema>;
export type VehicleForm = z.infer<typeof vehicleFormSchema>;
export type MappingDroneForm = z.infer<typeof mappingDroneFormSchema>;
export type PpeItemForm = z.infer<typeof ppeItemFormSchema>;
export type SupportItemForm = z.infer<typeof supportItemFormSchema>;
