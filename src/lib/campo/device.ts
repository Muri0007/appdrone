/* O que fica no aparelho além da fila: quem é o dono do banco local e a limpeza ao sair (F7, decisão 16). */
import Dexie from "dexie";
import { fieldDbName, openFieldDb } from "./db";
import { FIELD_SHELL_CACHE } from "./sw-rules";

export const FIELD_USER_KEY = "agrocusto-user";

export const fieldUser = () => localStorage.getItem(FIELD_USER_KEY);

export async function pendingOnDevice(): Promise<number> {
  const userId = fieldUser();
  if (!userId || !(await Dexie.exists(fieldDbName(userId)))) return 0;
  const db = openFieldDb(userId);
  try {
    return await db.ops.count();
  } finally {
    db.close();
  }
}

export async function clearFieldDevice(): Promise<void> {
  const userId = fieldUser();
  if (userId) await Dexie.delete(fieldDbName(userId));
  localStorage.removeItem(FIELD_USER_KEY);
  if (typeof caches !== "undefined") await caches.delete(FIELD_SHELL_CACHE);
}
