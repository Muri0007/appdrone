"use client";

import * as React from "react";
import {
  fieldIssues,
  type FieldIssue,
  type JobDraft,
  type MissingField,
} from "@/domain/jobs/draft";
import { calculateJob, type JobCalc } from "@/domain/jobs/calc";
import { purchasesForEngine, type PurchaseRecord } from "@/domain/jobs/rows";
import { autoTitle } from "@/domain/jobs/title";
import { canEditInputs, isFrozen, type JobRole, type JobStatus } from "@/domain/jobs/status";
import { summaryOf, type JobSummary, type StageKey } from "@/domain/jobs/summary";
import type { CompanySettings, Equipment } from "@/engine";
import type { ScenarioDoc } from "@/domain/jobs/scenarios";
import { saveJobAction, savePurchasesAction, saveScenariosAction } from "@/server/actions/jobs";
import { useShellStatus, type SaveState } from "@/components/shell/shell-status";

export type WorkspaceJob = {
  id: string;
  title: string;
  /** Dia em que o serviço foi criado (AAAA-MM-DD): o nome automático usa o mês. */
  createdOn: string;
  status: JobStatus;
  archived: boolean;
};

export type JobHeader = {
  title: string;
  cropTarget: string;
  clientId: string | null;
  propertyId: string | null;
  plannedStart: string | null;
};

export type Registry = {
  clients: { id: string; name: string }[];
  properties: { id: string; clientId: string; name: string; areaHa: number | null }[];
};

export type WorkspaceProps = {
  job: WorkspaceJob;
  header: JobHeader;
  draft: JobDraft;
  inputsUpdatedAt: string;
  purchases: PurchaseRecord[];
  /** Versão da lista de compras que o servidor tinha ao carregar. */
  purchasesToken: string;
  settings: CompanySettings;
  equipment: Equipment;
  /** Valendo a foto da aprovação. */
  frozen: boolean;
  drones: { id: string; name: string }[];
  noGenerator: boolean;
  noMappingDrone: boolean;
  role: JobRole;
  /** Preço por ha gravado no serviço (para o aviso "o preço mudou"). */
  storedPricePerHa: number | null;
  /** Havia drone no serviço que saiu dos cadastros. */
  dronesRemoved: boolean;
  registry: Registry;
  /** Cenários guardados no serviço (cenário personalizado e os com nome). */
  scenarios: ScenarioDoc;
  children: React.ReactNode;
};

type Workspace = {
  job: WorkspaceJob;
  header: JobHeader;
  setHeader: (patch: Partial<JobHeader>) => void;
  draft: JobDraft;
  /** Troca o valor de um campo (caminho como ["before", "areaHa"]). */
  setField: (path: readonly (string | number)[], value: unknown) => void;
  patchDraft: (fn: (d: JobDraft) => JobDraft) => void;
  purchases: PurchaseRecord[];
  /** Troca a lista de compras (salva sozinha). */
  patchPurchases: (fn: (p: PurchaseRecord[]) => PurchaseRecord[]) => void;
  /** O previsto das compras pode mudar (até "Aprovado"); depois só o realizado. */
  purchasesEditable: boolean;
  /** O realizado das compras pode ser informado (a partir de "Em andamento", até fechar). */
  actualsEditable: boolean;
  settings: CompanySettings;
  equipment: Equipment;
  frozen: boolean;
  drones: { id: string; name: string }[];
  noGenerator: boolean;
  noMappingDrone: boolean;
  role: JobRole;
  registry: Registry;
  addClient: (c: Registry["clients"][number]) => void;
  addProperty: (p: Registry["properties"][number]) => void;
  dronesRemoved: boolean;
  /** As entradas podem ser editadas (antes de "Em andamento"). */
  editable: boolean;
  /** Título, cultura e data podem mudar (até fechar ou cancelar). */
  headerEditable: boolean;
  calc: JobCalc;
  summary: JobSummary | null;
  missing: MissingField[];
  stageMissing: Record<StageKey | "purchases", number>;
  issueOf: (path: string) => FieldIssue | null;
  /** Mostrar "obrigatório" nos campos vazios de uma etapa (depois de tentar avançar nela). */
  shows: (stage: StageKey) => boolean;
  markAttempted: (stage: StageKey) => void;
  conflict: boolean;
  locked: boolean;
  /** Foi detectado um rascunho deste aparelho que não chegou ao servidor. */
  recovery: { draft: JobDraft; header: JobHeader; purchases: PurchaseRecord[] } | null;
  applyRecovery: () => void;
  discardRecovery: () => void;
  /** Preço gravado × preço de hoje (aviso de parâmetro que mudou). */
  drift: { from: number; to: number } | null;
  /** Aceita o preço novo: grava de novo para o serviço guardar a conta de hoje. */
  acceptDrift: () => void;
  /** Cenários guardados no serviço. */
  scenarios: ScenarioDoc;
  /** Guarda os cenários (espera o salvamento das entradas, confere a versão). */
  saveScenarios: (doc: ScenarioDoc) => Promise<"saved" | "conflict" | "error">;
  flush: () => Promise<void>;
  /** Espera o salvamento terminar (usado antes de mudar a situação). `false` = não deu certo. */
  settle: () => Promise<boolean>;
};

const Ctx = React.createContext<Workspace | null>(null);

export function useJobWorkspace(): Workspace {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error("useJobWorkspace precisa de <JobWorkspace>");
  return ctx;
}

const SAVE_DELAY_MS = 1000;
const RETRY_MS = [5_000, 10_000, 20_000, 60_000];
const backupKey = (id: string) => `agrocusto:job:${id}`;

function setIn<T>(root: T, path: readonly (string | number)[], value: unknown): T {
  const next = structuredClone(root) as Record<string | number, unknown>;
  let node = next;
  for (const key of path.slice(0, -1)) node = node[key] as Record<string | number, unknown>;
  node[path[path.length - 1]] = value;
  return next as T;
}

const sameHeader = (a: JobHeader, b: JobHeader) => JSON.stringify(a) === JSON.stringify(b);

export function JobWorkspace(props: WorkspaceProps) {
  const { job, settings, equipment, role } = props;
  const shell = useShellStatus();
  const setShellSave = shell.setSave;
  const setShellJob = shell.setJob;

  const [draft, setDraft] = React.useState(props.draft);
  const [purchases, setPurchasesState] = React.useState(props.purchases);
  const [header, setHeaderState] = React.useState(props.header);
  const [attempted, setAttempted] = React.useState<StageKey[]>([]);
  const [conflict, setConflict] = React.useState(false);
  const [locked, setLocked] = React.useState(false);
  const [storedPrice, setStoredPrice] = React.useState(props.storedPricePerHa);
  const [registry, setRegistry] = React.useState(props.registry);
  const [recovery, setRecovery] = React.useState<Workspace["recovery"]>(null);
  const [scenarios, setScenarios] = React.useState(props.scenarios);

  const editable = canEditInputs(job.status) && !locked;
  const headerEditable = !isFrozen(job.status) && !locked;
  const purchasesEditable = editable;
  const actualsEditable = !editable && headerEditable;

  // ── salvamento automático ──
  const token = React.useRef(props.inputsUpdatedAt);
  const listToken = React.useRef(props.purchasesToken);
  const latest = React.useRef({ draft, header, purchases });
  const dirty = React.useRef({ draft: false, header: false, purchases: false });
  const inFlight = React.useRef(false);
  const again = React.useRef(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const retries = React.useRef(0);
  const stopped = React.useRef(false);
  const saveRef = React.useRef<() => Promise<void>>(async () => {});

  const writeBackup = React.useCallback(() => {
    try {
      window.localStorage.setItem(
        backupKey(job.id),
        JSON.stringify({
          ...latest.current,
          base: token.current,
          listBase: listToken.current,
          at: Date.now(),
        }),
      );
    } catch {
      // armazenamento cheio ou bloqueado: segue sem cópia local
    }
  }, [job.id]);
  const clearBackup = React.useCallback(() => {
    try {
      window.localStorage.removeItem(backupKey(job.id));
    } catch {
      // sem acesso ao armazenamento
    }
  }, [job.id]);

  const schedule = React.useCallback((ms: number = SAVE_DELAY_MS) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => void saveRef.current(), ms);
  }, []);

  const flush = React.useCallback(async () => {
    clearTimeout(timer.current);
    if (stopped.current) return;
    if (inFlight.current) {
      again.current = true;
      return;
    }
    const sendDraft = dirty.current.draft && editable;
    const sendHeader = dirty.current.header && headerEditable;
    const sendList = dirty.current.purchases && (editable || actualsEditable);
    if (!sendDraft && !sendHeader && !sendList) return;
    inFlight.current = true;
    setShellSave("saving");
    const sent = latest.current;
    dirty.current = {
      draft: dirty.current.draft && !sendDraft,
      header: dirty.current.header && !sendHeader,
      purchases: dirty.current.purchases && !sendList,
    };
    const failed = { draft: false, header: false, purchases: false };
    let conflictFound = false;
    let lockedFound = false;
    let otherError = false;
    const classify = (error: string) => {
      if (error === "conflict") conflictFound = true;
      else if (error === "locked" || error === "closed") lockedFound = true;
      else otherError = true;
    };
    try {
      if (sendDraft || sendHeader) {
        const res = await saveJobAction({
          id: job.id,
          expectedUpdatedAt: token.current,
          ...(sendDraft ? { draft: sent.draft } : {}),
          ...(sendHeader
            ? {
                header: {
                  title: sent.header.title,
                  cropTarget: sent.header.cropTarget || null,
                  clientId: sent.header.clientId,
                  propertyId: sent.header.propertyId,
                  plannedStart: sent.header.plannedStart,
                },
              }
            : {}),
        });
        if (res.status === "success") {
          token.current = res.inputsUpdatedAt;
          setStoredPrice(res.copies.pricePerHa);
        } else {
          failed.draft = sendDraft;
          failed.header = sendHeader;
          classify(res.error);
        }
      }
      if (sendList && !conflictFound && !lockedFound) {
        const items = sent.purchases
          .filter((p) => p.name.trim() !== "")
          .map((p) => ({
            id: p.id,
            name: p.name.trim(),
            category: p.category,
            basis: p.basis,
            quantity: p.quantity,
            unit: p.unit,
            unitPrice: p.unitPrice,
            include: p.include,
            actualAmount: p.actualAmount,
          }));
        const res = await savePurchasesAction({ id: job.id, token: listToken.current, items });
        if (res.status === "success") {
          listToken.current = res.token;
          setStoredPrice(res.copies.pricePerHa);
        } else {
          failed.purchases = true;
          classify(res.error);
        }
      }
    } catch {
      // sem rede: guarda neste aparelho e tenta de novo
      failed.draft = failed.draft || sendDraft;
      failed.header = failed.header || sendHeader;
      failed.purchases = failed.purchases || sendList;
      otherError = true;
    }
    inFlight.current = false;
    dirty.current = {
      draft: dirty.current.draft || failed.draft,
      header: dirty.current.header || failed.header,
      purchases: dirty.current.purchases || failed.purchases,
    };
    const pending = dirty.current.draft || dirty.current.header || dirty.current.purchases;
    if (conflictFound) {
      stopped.current = true;
      setConflict(true);
      setShellSave("error");
    } else if (lockedFound) {
      stopped.current = true;
      setLocked(true);
      setShellSave("error");
    } else if (otherError) {
      writeBackup();
      setShellSave(navigator.onLine ? "error" : "offline");
      schedule(RETRY_MS[Math.min(retries.current++, RETRY_MS.length - 1)]);
    } else {
      retries.current = 0;
      if (!pending) {
        clearBackup();
        setShellSave("saved");
      }
    }
    if (!conflictFound && !lockedFound && !otherError && (again.current || pending)) {
      again.current = false;
      schedule(300);
    }
  }, [
    actualsEditable,
    clearBackup,
    editable,
    headerEditable,
    job.id,
    schedule,
    setShellSave,
    writeBackup,
  ]);
  React.useEffect(() => {
    saveRef.current = flush;
  }, [flush]);

  const settle = React.useCallback(async () => {
    for (let i = 0; i < 40; i++) {
      await flush();
      const pending = dirty.current.draft || dirty.current.header || dirty.current.purchases;
      if (stopped.current) return false;
      if (!inFlight.current && !pending) return true;
      await new Promise((r) => setTimeout(r, 150));
    }
    return false;
  }, [flush]);

  const saveScenarios = React.useCallback(
    async (doc: ScenarioDoc): Promise<"saved" | "conflict" | "error"> => {
      if (!(await settle())) return "error";
      try {
        const res = await saveScenariosAction({
          id: job.id,
          expectedUpdatedAt: token.current,
          doc,
        });
        if (res.status === "success") {
          token.current = res.inputsUpdatedAt;
          setScenarios(doc);
          return "saved";
        }
        if (res.error === "conflict") {
          setConflict(true);
          return "conflict";
        }
        return "error";
      } catch {
        return "error";
      }
    },
    [job.id, settle],
  );

  const touch = React.useCallback(
    (what: "draft" | "header" | "purchases") => {
      dirty.current[what] = true;
      latest.current = { ...latest.current };
      setShellSave("saving");
      writeBackup();
      schedule();
    },
    [schedule, setShellSave, writeBackup],
  );

  const patchDraft = React.useCallback(
    (fn: (d: JobDraft) => JobDraft) => {
      setDraft((prev) => {
        const next = fn(prev);
        latest.current = { ...latest.current, draft: next };
        return next;
      });
      touch("draft");
    },
    [touch],
  );
  const setField = React.useCallback(
    (path: readonly (string | number)[], value: unknown) =>
      patchDraft((d) => setIn(d, path, value)),
    [patchDraft],
  );
  const patchPurchases = React.useCallback(
    (fn: (p: PurchaseRecord[]) => PurchaseRecord[]) => {
      setPurchasesState((prev) => {
        const next = fn(prev).map((p, i) => ({ ...p, position: i }));
        latest.current = { ...latest.current, purchases: next };
        return next;
      });
      touch("purchases");
    },
    [touch],
  );
  const createdOn = job.createdOn;
  const setHeader = React.useCallback(
    (patch: Partial<JobHeader>) => {
      setHeaderState((prev) => {
        const next = { ...prev, ...patch };
        // O nome automático acompanha cliente, propriedade e cultura enquanto a pessoa não o trocou à mão.
        const nameOf = (h: JobHeader) =>
          autoTitle({
            clientName: registry.clients.find((c) => c.id === h.clientId)?.name,
            propertyName: registry.properties.find((x) => x.id === h.propertyId)?.name,
            crop: h.cropTarget,
            date: createdOn,
          });
        if (!("title" in patch) && prev.title === nameOf(prev)) next.title = nameOf(next);
        latest.current = { ...latest.current, header: next };
        return next;
      });
      touch("header");
    },
    [touch, registry, createdOn],
  );

  // Cópia deste aparelho que não chegou ao servidor (sem internet, aba fechada).
  React.useEffect(() => {
    const id = setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(backupKey(job.id));
        if (!raw) return;
        const b = JSON.parse(raw) as {
          draft: JobDraft;
          header: JobHeader;
          purchases: PurchaseRecord[];
          base: string;
          listBase: string;
        };
        const same =
          JSON.stringify(b.draft) === JSON.stringify(props.draft) &&
          sameHeader(b.header, props.header) &&
          JSON.stringify(b.purchases) === JSON.stringify(props.purchases);
        if (b.base !== props.inputsUpdatedAt || b.listBase !== props.purchasesToken || same) {
          window.localStorage.removeItem(backupKey(job.id));
        } else {
          setRecovery({ draft: b.draft, header: b.header, purchases: b.purchases });
        }
      } catch {
        // cópia ilegível: ignora
      }
    }, 0);
    return () => clearTimeout(id);
  }, [
    job.id,
    props.draft,
    props.header,
    props.purchases,
    props.inputsUpdatedAt,
    props.purchasesToken,
  ]);

  const applyRecovery = React.useCallback(() => {
    if (!recovery) return;
    setDraft(recovery.draft);
    setHeaderState(recovery.header);
    setPurchasesState(recovery.purchases);
    latest.current = {
      draft: recovery.draft,
      header: recovery.header,
      purchases: recovery.purchases,
    };
    dirty.current = { draft: true, header: true, purchases: true };
    setRecovery(null);
    schedule(200);
  }, [recovery, schedule]);
  const discardRecovery = React.useCallback(() => {
    clearBackup();
    setRecovery(null);
  }, [clearBackup]);

  // Volta a rede: envia na hora. Sair da aba ou fechar: tenta enviar o que falta.
  React.useEffect(() => {
    const onOnline = () => {
      retries.current = 0;
      void saveRef.current();
    };
    const onHide = () => {
      if (document.visibilityState === "hidden") void saveRef.current();
    };
    const onUnload = (e: BeforeUnloadEvent) => {
      if (dirty.current.draft || dirty.current.header || inFlight.current) {
        void saveRef.current();
        e.preventDefault();
      }
    };
    window.addEventListener("online", onOnline);
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      window.removeEventListener("online", onOnline);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("beforeunload", onUnload);
      clearTimeout(timer.current);
      void saveRef.current();
    };
  }, []);

  // ── cálculo ao vivo ──
  // Linha sem nome ainda não conta (e não é salva): a conta ao vivo é a mesma que o servidor vai refazer.
  const purchasesEngine = React.useMemo(
    () => purchasesForEngine(purchases.filter((p) => p.name.trim() !== "")),
    [purchases],
  );
  const calc = React.useMemo(
    () => calculateJob({ draft, purchases: purchasesEngine, settings, equipment }),
    [draft, purchasesEngine, settings, equipment],
  );
  const summary = React.useMemo(() => (calc.ok ? summaryOf(calc.result) : null), [calc]);

  const issues = React.useMemo(() => fieldIssues(draft), [draft]);
  const issueOf = React.useCallback((path: string) => issues.get(path) ?? null, [issues]);
  const missing: MissingField[] = React.useMemo(() => (calc.ok ? [] : calc.missing), [calc]);
  const stageMissing = React.useMemo(() => {
    const count = (prefix: string) => missing.filter((m) => m.path.startsWith(prefix)).length;
    return {
      before: count("before."),
      during: count("during."),
      after: count("after."),
      purchases: 0,
    };
  }, [missing]);

  const drift = React.useMemo(() => {
    if (props.frozen || !summary || storedPrice === null) return null;
    return Math.abs(summary.suggestedPricePerHa - storedPrice) >= 0.005
      ? { from: storedPrice, to: summary.suggestedPricePerHa }
      : null;
  }, [props.frozen, storedPrice, summary]);

  // ── topo da casca: nome e preço por hectare ──
  React.useEffect(() => {
    setShellJob({
      name: header.title || job.title,
      pricePerHa: summary?.adoptedPricePerHa ?? null,
    });
  }, [header.title, job.title, setShellJob, summary]);
  React.useEffect(() => () => setShellJob(null), [setShellJob]);
  React.useEffect(() => {
    setShellSave("saved" satisfies SaveState);
  }, [setShellSave]);

  const value: Workspace = {
    job,
    header,
    setHeader,
    draft,
    setField,
    patchDraft,
    purchases,
    patchPurchases,
    purchasesEditable,
    actualsEditable,
    settings,
    equipment,
    frozen: props.frozen,
    drones: props.drones,
    noGenerator: props.noGenerator,
    noMappingDrone: props.noMappingDrone,
    role,
    registry,
    addClient: (c) => setRegistry((r) => ({ ...r, clients: [...r.clients, c] })),
    addProperty: (p) => setRegistry((r) => ({ ...r, properties: [...r.properties, p] })),
    dronesRemoved: props.dronesRemoved,
    editable,
    headerEditable,
    calc,
    summary,
    missing,
    stageMissing,
    issueOf,
    shows: (stage) => attempted.includes(stage),
    markAttempted: (stage) => setAttempted((a) => (a.includes(stage) ? a : [...a, stage])),
    conflict,
    locked,
    recovery,
    applyRecovery,
    discardRecovery,
    drift,
    acceptDrift: () => {
      touch("draft");
      void flush();
    },
    scenarios,
    saveScenarios,
    flush,
    settle,
  };
  return <Ctx.Provider value={value}>{props.children}</Ctx.Provider>;
}
