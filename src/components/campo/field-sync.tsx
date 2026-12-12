"use client";

import * as React from "react";
import type { FieldDb } from "@/lib/campo/db";
import { useFieldSync } from "@/lib/campo/use-field-sync";
import { SyncChipView } from "./sync-chip";

export type FieldContextValue = {
  db: FieldDb | null;
  /** Já se sabe o que existe no aparelho (antes disso, "carregando"). */
  ready: boolean;
  /** Envia agora o que estiver na fila. */
  sync: () => void;
};

export const FieldContext = React.createContext<FieldContextValue | null>(null);

/** Uma fila por aba: o indicador no topo e o banco do aparelho para as telas do campo. */
export function FieldSync({ children }: { children: React.ReactNode }) {
  const { db, ready, view, sync } = useFieldSync();
  const value = React.useMemo(() => ({ db, ready, sync: () => void sync() }), [db, ready, sync]);
  return (
    <FieldContext.Provider value={value}>
      <div className="mb-4">
        <SyncChipView view={view} onSend={value.sync} />
      </div>
      {children}
    </FieldContext.Provider>
  );
}

export function useField() {
  const ctx = React.useContext(FieldContext);
  if (!ctx) throw new Error("useField precisa de <FieldSync>");
  return ctx;
}
