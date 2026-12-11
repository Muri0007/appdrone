"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { PermissionError } from "@/server/auth/errors";
import { getMemberships, setActiveOrg } from "@/server/auth/organization";
import { requireUser } from "@/server/auth/session";

/**
 * Troca a empresa ativa (ADR-0016 §5). Só aceita empresa da qual a pessoa é membro; o cookie é só preferência,
 * quem decide o acesso é a RLS. Volta para o Início: a página aberta pode ser de um registro da outra empresa.
 */
export async function switchOrganizationAction(orgId: string): Promise<void> {
  const user = await requireUser();
  const id = z.uuid().safeParse(orgId);
  if (!id.success) throw new PermissionError("forbidden");
  const memberships = await getMemberships(user.id);
  if (!memberships.some((m) => m.orgId === id.data)) throw new PermissionError("forbidden");
  await setActiveOrg(id.data);
  redirect("/inicio");
}
