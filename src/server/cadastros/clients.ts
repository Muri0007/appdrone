import "server-only";
import { cache } from "react";
import {
  clientToInput,
  escapeLike,
  normalizeSearch,
  propertyToInput,
  type ClientRow,
  type PropertyRow,
} from "@/domain/cadastros/client-rows";
import type { ClientFormInput, PropertyFormInput } from "@/domain/cadastros/clients";
import { createClient } from "@/server/supabase/server";

/** Quantos clientes a lista mostra de uma vez; passou disso, a tela pede para refinar a busca. */
export const CLIENT_LIST_LIMIT = 100;

export type ClientListItem = {
  id: string;
  name: string;
  city: string | null;
  state: string | null;
  propertyCount: number;
};
export type ClientList = {
  items: ClientListItem[];
  /** Quantos clientes batem com a busca (pode ser maior que `items.length`). */
  total: number;
  /** Há algum cliente na empresa (sem filtro)? Separa "vazio" de "busca sem resultado". */
  hasAny: boolean;
};

/** Lista com busca no servidor, sem diferença de acento e de maiúscula (nome + cidade). */
export async function searchClients(orgId: string, query: string): Promise<ClientList> {
  const db = await createClient();
  const term = normalizeSearch(query);
  let q = db
    .from("clients")
    .select("id, name, city, state", { count: "exact" })
    .eq("organization_id", orgId)
    .is("deleted_at", null)
    .order("name")
    .limit(CLIENT_LIST_LIMIT);
  if (term) q = q.ilike("search_name", `%${escapeLike(term)}%`);
  const { data, count, error } = await q;
  if (error) throw new Error(`Falha ao ler os clientes: ${error.message}`);
  const clients = data ?? [];

  const counts = new Map<string, number>();
  if (clients.length > 0) {
    const { data: props, error: propsError } = await db
      .from("properties")
      .select("client_id")
      .eq("organization_id", orgId)
      .is("deleted_at", null)
      .in(
        "client_id",
        clients.map((c) => c.id),
      );
    if (propsError) throw new Error(`Falha ao ler as propriedades: ${propsError.message}`);
    for (const p of props ?? []) counts.set(p.client_id, (counts.get(p.client_id) ?? 0) + 1);
  }

  let hasAny = clients.length > 0;
  if (!hasAny && term) {
    const { count: all, error: anyError } = await db
      .from("clients")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", orgId)
      .is("deleted_at", null);
    if (anyError) throw new Error(`Falha ao ler os clientes: ${anyError.message}`);
    hasAny = (all ?? 0) > 0;
  }

  return {
    items: clients.map((c) => ({
      id: c.id,
      name: c.name,
      city: c.city,
      state: c.state,
      propertyCount: counts.get(c.id) ?? 0,
    })),
    total: count ?? clients.length,
    hasAny,
  };
}

export type ClientRecord = {
  id: string;
  updatedAt: string;
  values: Required<ClientFormInput>;
  properties: {
    id: string;
    updatedAt: string;
    values: Required<PropertyFormInput>;
    latitude: number | null;
    longitude: number | null;
  }[];
};

/** Um cliente com as suas propriedades (`null` se não existe, foi removido ou é de outra empresa). */
export const loadClient = cache(async (orgId: string, id: string): Promise<ClientRecord | null> => {
  const db = await createClient();
  const { data: client, error } = await db
    .from("clients")
    .select("id, name, tax_id, phone, email, city, state, notes, updated_at")
    .eq("id", id)
    .eq("organization_id", orgId)
    .is("deleted_at", null)
    .maybeSingle();
  if (error) throw new Error(`Falha ao ler o cliente: ${error.message}`);
  if (!client) return null;
  const { data: props, error: propsError } = await db
    .from("properties")
    .select("id, client_id, name, city, state, area_ha, latitude, longitude, notes, updated_at")
    .eq("organization_id", orgId)
    .eq("client_id", id)
    .is("deleted_at", null)
    .order("name");
  if (propsError) throw new Error(`Falha ao ler as propriedades: ${propsError.message}`);
  return {
    id: client.id,
    updatedAt: client.updated_at,
    values: clientToInput(client as ClientRow),
    properties: (props ?? []).map((p) => ({
      id: p.id,
      updatedAt: p.updated_at,
      values: propertyToInput(p as PropertyRow),
      latitude: p.latitude,
      longitude: p.longitude,
    })),
  };
});
