/*
 * Liga a fila à tela (F7, decisão 5): envia quando a internet volta, quando o app abre ou volta à frente, a cada 30 s com
 * pendência e no "Enviar agora"; depois baixa o pacote novo.
 */
"use client";

import { useLiveQuery } from "dexie-react-hooks";
import * as React from "react";
import { useOnline } from "@/lib/use-online";
import type { SyncView } from "@/components/campo/sync-chip";
import { type FieldDb, openFieldDb } from "./db";
import { FIELD_USER_KEY, fieldUser } from "./device";
import { applyPackage, type FieldPackage } from "./outbox";
import { flush, sendOverHttp } from "./sync";

const RETRY_MS = 30_000;

async function downloadPackage(): Promise<
  (FieldPackage & { userId: string }) | "signed-out" | null
> {
  try {
    const response = await fetch("/api/campo/pacote");
    if (response.status === 401) return "signed-out";
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

export function useFieldSync() {
  const [db, setDb] = React.useState<FieldDb | null>(null);
  const [state, setState] = React.useState<SyncView["state"]>("idle");
  const [progress, setProgress] = React.useState({ sent: 0, total: 0 });
  const online = useOnline();
  const running = React.useRef(false);
  const askedAgain = React.useRef(false);
  const [ready, setReady] = React.useState(false);

  const counts = useLiveQuery(
    async () => {
      if (!db) return { pending: 0, needsYou: 0 };
      const ops = await db.ops.toArray();
      return { pending: ops.length, needsYou: ops.filter((op) => op.state !== "queued").length };
    },
    [db],
    { pending: 0, needsYou: 0 },
  );

  const open = React.useCallback((userId: string) => {
    setDb((current) => {
      if (current?.name.endsWith(userId)) return current;
      current?.close();
      return openFieldDb(userId);
    });
  }, []);

  const syncOnce = React.useCallback(async () => {
    try {
      const userId = fieldUser();
      if (userId) {
        const local = openFieldDb(userId);
        const total = await local.ops.count();
        if (total > 0) {
          setState("sending");
          setProgress({ sent: 0, total });
        }
        const result = await flush(local, sendOverHttp, (sent) => setProgress({ sent, total }));
        local.close();
        if (result.status !== "done") {
          setState(result.status === "offline" ? "idle" : result.status);
          return;
        }
      }
      const pkg = await downloadPackage();
      if (pkg === "signed-out") return setState("signed-out");
      if (pkg) {
        localStorage.setItem(FIELD_USER_KEY, pkg.userId);
        const local = openFieldDb(pkg.userId);
        await applyPackage(local, pkg);
        local.close();
        open(pkg.userId);
      }
      setState("idle");
    } finally {
      setReady(true);
    }
  }, [open]);

  // Um envio por vez; o que for pedido no meio do caminho roda logo depois.
  const sync = React.useCallback(async () => {
    if (!navigator.onLine) return;
    if (running.current) {
      askedAgain.current = true;
      return;
    }
    running.current = true;
    try {
      do {
        askedAgain.current = false;
        await syncOnce();
      } while (askedAgain.current && navigator.onLine);
    } finally {
      running.current = false;
    }
  }, [syncOnce]);

  React.useEffect(() => {
    // O iPhone apaga dados de sites pouco usados: pede para guardar.
    void navigator.storage?.persist?.();
    const run = () => void sync();
    const visible = () => {
      if (document.visibilityState === "visible") run();
    };
    // Primeiro mostra o que já está no aparelho (funciona sem internet), depois envia.
    void Promise.resolve().then(() => {
      const userId = fieldUser();
      if (userId) open(userId);
      if (userId || !navigator.onLine) setReady(true);
      run();
    });
    window.addEventListener("online", run);
    document.addEventListener("visibilitychange", visible);
    return () => {
      window.removeEventListener("online", run);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [open, sync]);

  React.useEffect(() => {
    if (counts.pending === 0) return;
    const timer = window.setInterval(() => void sync(), RETRY_MS);
    return () => window.clearInterval(timer);
  }, [counts.pending, sync]);

  const view: SyncView = { state, ...counts, ...progress, online };
  return { db, ready, view, sync };
}
