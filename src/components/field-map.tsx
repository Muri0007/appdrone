import { cn } from "cn";

/* Ida e volta das faixas de voo sobre o talhão. */
const ROUTE =
  "M34 148 L32 36 L58 34 L60 146 L86 145 L84 33 L110 32 L112 144 L138 143 L136 31 L162 30 L164 142 L190 141 L188 29 L214 28 L216 140 L242 139 L240 27 L266 26 L268 138 L294 137 L292 25";

/**
 * A régua do serviço como talhão (estilo "Talhão vivo", DESIGN §10): o drone percorre as faixas e pinta o que já foi
 * feito. A animação repete quando o número muda; com movimento reduzido aparece pronta.
 */
export function FieldMap({
  fraction,
  label,
  className,
}: {
  /** Parte feita, de 0 a 1. */
  fraction: number;
  /** A mesma informação em palavras. */
  label: string;
  className?: string;
}) {
  const done = Math.min(1, Math.max(0, fraction));
  const route = `path("${ROUTE}")`;
  return (
    <svg viewBox="0 0 320 170" role="img" aria-label={label} className={cn("w-full", className)}>
      <path
        d="M14 20 L300 8 L312 150 L30 162 Z"
        className="fill-paper/10 stroke-sprout"
        strokeWidth="2"
        strokeDasharray="6 5"
      />
      <path d={ROUTE} fill="none" className="stroke-paper/20" strokeWidth="2" />
      <path
        key={done}
        data-testid="field-map-done"
        d={ROUTE}
        pathLength={1}
        fill="none"
        className="animate-field-paint stroke-sprout"
        strokeWidth="17"
        strokeLinejoin="round"
        strokeDasharray="1"
        style={{ "--to": String(1 - done), strokeDashoffset: 1 - done } as React.CSSProperties}
      />
      <g
        key={`drone-${done}`}
        aria-hidden
        className="animate-field-fly"
        style={
          {
            "--to": `${done * 100}%`,
            offsetPath: route,
            offsetDistance: `${done * 100}%`,
            offsetRotate: "0deg",
          } as React.CSSProperties
        }
      >
        <path d="M-9 -9 L9 9 M9 -9 L-9 9" className="stroke-paper" strokeWidth="3" />
        <g className="fill-input">
          <circle cx="-10" cy="-10" r="5" />
          <circle cx="10" cy="-10" r="5" />
          <circle cx="-10" cy="10" r="5" />
          <circle cx="10" cy="10" r="5" />
          <circle r="5" />
        </g>
      </g>
    </svg>
  );
}
