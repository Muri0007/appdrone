import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AUDIT_ACTIONS } from "./audit-actions";

const MIGRATIONS = join(__dirname, "..", "..", "supabase", "migrations");

/** Lista de ações permitidas pelo banco: a última definição do check de audit_log.action nas migrações. */
function actionsAllowedByDatabase(): string[] {
  const files = readdirSync(MIGRATIONS)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  let last: string[] | null = null;
  for (const file of files) {
    const sql = readFileSync(join(MIGRATIONS, file), "utf8");
    for (const match of sql.matchAll(
      /action\s+text\s+not\s+null\s+check\s*\(\s*action\s+in\s*\(([^)]*)\)/gi,
    )) {
      last = [...match[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
    }
    for (const match of sql.matchAll(
      /audit_log_action_check\s+check\s*\(\s*action\s+in\s*\(([^)]*)\)/gi,
    )) {
      last = [...match[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
    }
  }
  if (!last) throw new Error("check de audit_log.action não encontrado nas migrações");
  return last;
}

/** Ações gravadas por gatilhos e funções do banco (perform private.audit_write(..., 'x', ...) e inserts diretos). */
function actionsWrittenByDatabase(): string[] {
  const out = new Set<string>();
  for (const file of readdirSync(MIGRATIONS).filter((f) => f.endsWith(".sql"))) {
    const sql = readFileSync(join(MIGRATIONS, file), "utf8");
    for (const m of sql.matchAll(/audit_write\([^,]+,\s*'([a-z_.]+)'/g)) out.add(m[1]);
    // Gatilho de remoção: a ação vai como argumento do gatilho (execute function private.audit_removal('x')).
    for (const m of sql.matchAll(/audit_removal\('([a-z_.]+)'\)/g)) out.add(m[1]);
    for (const m of sql.matchAll(
      /'((?:auth|organization|invitation|membership|account|document|plan)\.[a-z_]+)',\s*'[a-z_]+',/g,
    ))
      out.add(m[1]);
  }
  return [...out];
}

describe("ações de auditoria", () => {
  it("lista do código = lista permitida pelo banco", () => {
    expect([...AUDIT_ACTIONS].sort()).toEqual(actionsAllowedByDatabase().sort());
  });
  it("gatilhos e funções do banco só gravam ações da lista", () => {
    const written = actionsWrittenByDatabase();
    expect(written.length).toBeGreaterThan(0);
    expect(written.filter((a) => !(AUDIT_ACTIONS as readonly string[]).includes(a))).toEqual([]);
  });
});
