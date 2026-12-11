import { cn } from "cn";
import Link from "next/link";
import type * as React from "react";

/** Lista densa com linhas separadas (DESIGN §6: listas usam linhas, não cartões). */
export function List({ children, className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul className={cn("divide-y divide-line border-y border-line", className)} {...props}>
      {children}
    </ul>
  );
}

export function ListRow({
  title,
  detail,
  trailing,
  href,
  className,
}: {
  title: React.ReactNode;
  detail?: React.ReactNode;
  trailing?: React.ReactNode;
  href?: string;
  className?: string;
}) {
  const body = (
    <>
      <span className="flex min-w-0 flex-col">
        <span className="font-bold text-pretty text-ink">{title}</span>
        {detail ? <span className="text-sm text-ink">{detail}</span> : null}
      </span>
      {trailing ? <span className="ml-auto shrink-0 text-right">{trailing}</span> : null}
    </>
  );
  const cls = cn("flex min-h-14 items-center gap-4 px-1 py-2", className);
  return (
    <li>
      {href ? (
        <Link
          href={href}
          className={cn(
            cls,
            "hover:bg-brand-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700",
          )}
        >
          {body}
        </Link>
      ) : (
        <div className={cls}>{body}</div>
      )}
    </li>
  );
}
