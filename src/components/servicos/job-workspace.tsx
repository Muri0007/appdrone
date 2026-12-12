"use client";

import { useTranslations } from "next-intl";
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
import { saveJobAction } from "@/server/actions/jobs";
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
  recovery: { draft: JobDraft; header: JobHeader } | null;
  applyRecovery: () => void;
  discardRecovery: () => void;
  /** Preço gravado × preço de hoje (aviso de parâmetro que mudou). */
  drift: { from: number; to: number } | null;
  /** Aceita o preço novo: grava de novo para o serviço guardar a conta de hoje. */
  acceptDrift: () => void;
  flush: () => Promise<void>;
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
  const t = useTranslations("jobs");
  const shell = useShellStatus();
  const setShellSave = shell.setSave;
  const setShellJob = shell.setJob;

  const [draft, setDraft] = React.useState(props.draft);
  const [header, setHeaderState] = React.useState(props.header);
  const [attempted, setAttempted] = React.useState<StageKey[]>([]);
  const [conflict, setConflict] = React.useState(false);
  const [locked, setLocked] = React.useState(false);
  const [storedPrice, setStoredPrice] = React.useState(props.storedPricePerHa);
  const [registry, setRegistry] = React.useState(props.registry);
  const [recovery, setRecovery] = React.useState<Workspace["recovery"]>(null);

  const editable = canEditInputs(job.status) && !locked;
  const headerEditable = !isFrozen(job.status) && !locked;

  // ── salvamento automático ──
  const token = React.useRef(props.inputsUpdatedAt);
  const latest = React.useRef({ draft, header });
  const dirty = React.useRef({ draft: false, header: false });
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
        JSON.stringify({ ...latest.current, base: token.current, at: Date.now() }),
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
    if (!sendDraft && !sendHeader) return;
    inFlight.current = true;
    setShellSave("saving");
    dirty.current = { draft: false, header: false };
    const sent = latest.current;
    const restore = () => {
      dirty.current = {
        draft: dirty.current.draft || sendDraft,
        header: dirty.current.header || sendHeader,
      };
    };
    try {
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
        retries.current = 0;
        setStoredPrice(res.copies.pricePerHa);
        if (!dirty.current.draft && !dirty.current.header) {
          clearBackup();
          setShellSave("saved");
        }
      } else if (res.error === "conflict") {
        restore();
        stopped.current = true;
        setConflict(true);
        setShellSave("error");
      } else if (res.error === "locked" || res.error === "closed") {
        stopped.current = true;
        setLocked(true);
        setShellSave("error");
      } else {
        restore();
        writeBackup();
        setShellSave("error");
        schedule(RETRY_MS[Math.min(retries.current++, RETRY_MS.length - 1)]);
      }
    } catch {
      // sem rede: guarda neste aparelho e tenta de novo
      restore();
      writeBackup();
      setShellSave(navigator.onLine ? "error" : "offline");
      schedule(RETRY_MS[Math.min(retries.current++, RETRY_MS.length - 1)]);
    } finally {
      inFlight.current = false;
      if (again.current || dirty.current.draft || dirty.current.header) {
        again.current = false;
        if (!stopped.current && retries.current === 0) schedule(300);
      }
    }
  }, [clearBackup, editable, headerEditable, job.id, schedule, setShellSave, writeBackup]);
  React.useEffect(() => {
    saveRef.current = flush;
  }, [flush]);

  const touch = React.useCallback(
    (what: "draft" | "header") => {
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
        const b = JSON.parse(raw) as { draft: JobDraft; header: JobHeader; base: string };
        const same =
          JSON.stringify(b.draft) === JSON.stringify(props.draft) &&
          sameHeader(b.header, props.header);
        if (b.base !== props.inputsUpdatedAt || same) {
          window.localStorage.removeItem(backupKey(job.id));
        } else {
          setRecovery({ draft: b.draft, header: b.header });
        }
      } catch {
        // cópia ilegível: ignora
      }
    }, 0);
    return () => clearTimeout(id);
  }, [job.id, props.draft, props.header, props.inputsUpdatedAt]);

  const applyRecovery = React.useCallback(() => {
    if (!recovery) return;
    setDraft(recovery.draft);
    setHeaderState(recovery.header);
    latest.current = { draft: recovery.draft, header: recovery.header };
    dirty.current = { draft: true, header: true };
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
  const purchasesEngine = React.useMemo(
    () => purchasesForEngine(props.purchases),
    [props.purchases],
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
    purchases: props.purchases,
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
    flush,
  };
  void t;
  return <Ctx.Provider value={value}>{props.children}</Ctx.Provider>;
}
