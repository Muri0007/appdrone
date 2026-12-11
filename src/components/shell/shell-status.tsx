"use client";

import * as React from "react";

export type SaveState = "saved" | "saving" | "offline" | "error";
export type OpenJob = { name: string; pricePerHa: number | null };

type ShellStatus = {
  job: OpenJob | null;
  setJob: (job: OpenJob | null) => void;
  save: SaveState;
  setSave: (s: SaveState) => void;
};

const Ctx = React.createContext<ShellStatus | null>(null);

/**
 * Estado mostrado no topo da casca: serviço aberto (preço por hectare) e estado de salvamento.
 * "Sem internet" é detectado pelo navegador; as telas de serviço (F5) e campo (F7) informam salvando/salvo/erro.
 */
export function ShellStatusProvider({ children }: { children: React.ReactNode }) {
  const [job, setJob] = React.useState<OpenJob | null>(null);
  const [save, setSaveState] = React.useState<SaveState>("saved");
  const [online, setOnline] = React.useState(true);

  React.useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  const value = React.useMemo<ShellStatus>(
    () => ({ job, setJob, save: online ? save : "offline", setSave: setSaveState }),
    [job, save, online],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useShellStatus() {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error("useShellStatus precisa de <ShellStatusProvider>");
  return ctx;
}
