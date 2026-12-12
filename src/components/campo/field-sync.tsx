"use client";

import * as React from "react";
import type { FieldDb } from "@/lib/campo/db";
import { useFieldSync } from "@/lib/campo/use-field-sync";
import { SyncChipView } from "./sync-chip";

const Ctx = React.createContext<{ db: FieldDb | null } | null>(null);

/** Uma fila por aba: o indicador no topo e o banco do aparelho para as telas do campo. */
export function FieldSync({ children }: { children: React.ReactNode }) {
  const { db, view, sync } = useFieldSync();
  const value = React.useMemo(() => ({ db }), [db]);
  return (
    <Ctx.Provider value={value}>
      <div className="mb-4">
        <SyncChipView view={view} onSend={() => void sync()} />
      </div>
      {children}
    </Ctx.Provider>
  );
}

export function useFieldDb() {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error("useFieldDb precisa de <FieldSync>");
  return ctx.db;
}
