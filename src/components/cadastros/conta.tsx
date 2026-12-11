"use client";

import { cn } from "cn";
import * as React from "react";

export type ContaLine = {
  id: string;
  label: string;
  /** A fórmula com os números da pessoa, em palavras simples. */
  formula?: string;
  /** Valor já formatado. */
  value: string;
  /** Sinal da operação, para a conta ficar escrita como no papel ("÷", "+"). */
  sign?: string;
};

/** Conta uma vez para cada mudança do valor (a primeira exibição não conta): reinicia a animação da linha. */
function useChangeCount(value: string): number {
  const [last, setLast] = React.useState(value);
  const [count, setCount] = React.useState(0);
  if (last !== value) {
    setLast(value);
    setCount(count + 1);
  }
  return count;
}

function Row({ line, linked }: { line: ContaLine; linked: boolean }) {
  const changes = useChangeCount(line.value);
  return (
    <div
      data-line={line.id}
      data-linked={linked || undefined}
      className={cn("flex items-baseline gap-3 px-3 py-2.5", linked && "bg-brand-50")}
    >
      {line.sign ? (
        <span className="w-4 shrink-0 text-center font-bold text-ink" aria-hidden>
          {line.sign}
        </span>
      ) : null}
      <dt className="min-w-0 flex-1 text-ink">
        {line.label}
        {line.formula ? (
          <span className="mt-0.5 block text-sm text-pretty text-ink">{line.formula}</span>
        ) : null}
      </dt>
      <dd
        key={changes}
        className={cn(
          "shrink-0 rounded-[2px] text-right font-bold whitespace-nowrap text-ink tabular",
          changes > 0 && "motion-safe:animate-conta-flash",
        )}
      >
        {line.value}
      </dd>
    </div>
  );
}

/**
 * A conta armada (docs/F4-PLANO.md §5.3): uma linha por parcela, a fórmula em números embaixo e o total depois de um
 * traço. Muda enquanto a pessoa digita; as linhas que o campo em foco alimenta ficam destacadas (`linked`).
 * É valor calculado: papel branco, sem campo amarelo.
 */
export function Conta({
  title,
  lines,
  totalLabel,
  total,
  totalNote,
  note,
  linked = [],
  stale,
  staleNote,
  headingId,
  className,
  children,
}: {
  title: string;
  lines: ContaLine[];
  totalLabel: string;
  total: string;
  /** Texto curto sob o total (ex.: "Preço = custo ÷ 0,4518"). */
  totalNote?: string;
  note?: string;
  /** Ids das linhas que o campo em foco alimenta. */
  linked?: string[];
  /** Há campo com erro: a conta mostra o último valor bom, esmaecido. */
  stale?: boolean;
  staleNote?: string;
  headingId: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const totalChanges = useChangeCount(total);
  return (
    <section
      aria-labelledby={headingId}
      className={cn("rounded-app border-2 border-line-strong bg-paper", className)}
    >
      <h2 id={headingId} className="px-3 pt-3 text-lg">
        {title}
      </h2>
      {children ? <div className="px-3 pb-1">{children}</div> : null}
      <dl className={cn("py-1 transition-opacity", stale && "opacity-55")}>
        {lines.map((line) => (
          <Row key={line.id} line={line} linked={linked.includes(line.id)} />
        ))}
      </dl>
      <div className={cn("mx-3 border-t-2 border-ink py-3", stale && "opacity-55")}>
        <p className="text-ink">{totalLabel}</p>
        <output
          key={totalChanges}
          aria-live="polite"
          className={cn(
            "block rounded-[2px] font-display text-2xl font-bold text-brand-900 tabular",
            totalChanges > 0 && "motion-safe:animate-conta-flash",
          )}
        >
          {total}
        </output>
        {totalNote ? <p className="text-sm text-ink">{totalNote}</p> : null}
      </div>
      {note ? <p className="px-3 pb-3 text-sm text-ink">{note}</p> : null}
      {stale && staleNote ? (
        <p role="status" className="border-t border-line px-3 py-2 text-sm font-bold text-ink">
          {staleNote}
        </p>
      ) : null}
    </section>
  );
}
