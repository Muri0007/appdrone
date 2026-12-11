/**
 * Clientes e propriedades: ligação entre as linhas do banco e os formulários (F4 T4.5).
 * Campo vazio no formulário vira `null` no banco; `null` volta como texto vazio. Sem cálculo.
 */
import { formatTaxId } from "@/domain/tax-id";
import type { ClientForm, ClientFormInput, PropertyForm, PropertyFormInput } from "./clients";

export type ClientRow = {
  id: string;
  name: string;
  tax_id: string | null;
  phone: string | null;
  email: string | null;
  city: string | null;
  state: string | null;
  notes: string | null;
  updated_at: string;
};
export type PropertyRow = {
  id: string;
  client_id: string;
  name: string;
  city: string | null;
  state: string | null;
  area_ha: number | null;
  latitude: number | null;
  longitude: number | null;
  notes: string | null;
  updated_at: string;
};

export const clientToRow = (v: ClientForm) => ({
  name: v.name,
  tax_id: v.taxId,
  phone: v.phone,
  email: v.email,
  city: v.city,
  state: v.state,
  notes: v.notes,
});

export const clientToInput = (r: ClientRow): Required<ClientFormInput> => ({
  name: r.name,
  taxId: r.tax_id ? formatTaxId(r.tax_id) : "",
  phone: r.phone ?? "",
  email: r.email ?? "",
  city: r.city ?? "",
  state: r.state ?? "",
  notes: r.notes ?? "",
});

export const propertyToRow = (v: PropertyForm) => ({
  name: v.name,
  city: v.city,
  state: v.state,
  area_ha: v.areaHa,
  latitude: v.latitude,
  longitude: v.longitude,
  notes: v.notes,
});

export const propertyToInput = (r: PropertyRow): Required<PropertyFormInput> => ({
  name: r.name,
  city: r.city ?? "",
  state: r.state ?? "",
  areaHa: r.area_ha,
  latitude: r.latitude,
  longitude: r.longitude,
  notes: r.notes ?? "",
});

/** Texto da busca como o banco guarda: sem acento, minúsculo, espaços simples (igual a `private.clients_search`). */
export function normalizeSearch(q: string): string {
  return q.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim().replace(/\s+/g, " ");
}

/** Escapa `%`, `_` e `\` para a busca por trecho (o que a pessoa digita nunca vira curinga). */
export const escapeLike = (s: string): string => s.replace(/[\\%_]/g, (c) => `\\${c}`);

/** Link `geo:` que abre o app de mapas do aparelho (sem mapa embutido e sem serviço externo). */
export const geoLink = (lat: number, lng: number, label?: string): string =>
  `geo:${lat},${lng}${label ? `?q=${lat},${lng}(${encodeURIComponent(label)})` : ""}`;
