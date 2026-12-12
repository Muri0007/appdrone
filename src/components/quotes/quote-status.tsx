import { cn } from "cn";
import { Send } from "lucide-react";
import { useTranslations } from "next-intl";
import type { QuoteDisplayStatus } from "@/domain/quotes/status";
import { Badge } from "@/components/ui/badge";

/** Situação da proposta em lista e cabeçalho: ícone + texto, nunca só cor. */
export function QuoteStatusBadge({
  status,
  className,
}: {
  status: QuoteDisplayStatus;
  className?: string;
}) {
  const t = useTranslations("quotes.status");
  switch (status) {
    case "accepted":
      return (
        <Badge role="ok" className={className}>
          {t(status)}
        </Badge>
      );
    case "rejected":
    case "expired":
      return (
        <Badge role="alert" className={className}>
          {t(status)}
        </Badge>
      );
    case "draft":
    case "superseded":
      return (
        <Badge role="confirm" className={className}>
          {t(status)}
        </Badge>
      );
    default:
      return (
        <span
          data-role="issued"
          className={cn(
            "inline-flex items-center gap-1 rounded-app border border-ink px-1.5 py-0.5 text-sm font-bold text-ink",
            className,
          )}
        >
          <Send className="size-3.5" aria-hidden />
          {t(status)}
        </span>
      );
  }
}
