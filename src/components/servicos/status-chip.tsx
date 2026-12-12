import { cn } from "cn";
import { Ban, CircleCheck, CircleCheckBig, FileText, Lock, Pencil, Plane } from "lucide-react";
import { useTranslations } from "next-intl";
import type { JobStatus } from "@/domain/jobs/status";

const styles: Record<JobStatus, { Icon: typeof Pencil; cls: string; icon?: string }> = {
  draft: { Icon: Pencil, cls: "border-line-strong bg-paper-2" },
  quoted: { Icon: FileText, cls: "border-confirm bg-confirm-soft" },
  approved: { Icon: CircleCheck, cls: "border-ok bg-ok-soft", icon: "text-ok" },
  in_progress: { Icon: Plane, cls: "border-drone bg-drone-soft", icon: "text-drone" },
  done: { Icon: CircleCheckBig, cls: "border-ok bg-ok-soft", icon: "text-ok" },
  closed: { Icon: Lock, cls: "border-line-strong bg-paper-2" },
  cancelled: { Icon: Ban, cls: "border-alert bg-alert-soft", icon: "text-alert" },
};

/** Situação do serviço: ícone + texto (a cor nunca fica sozinha). */
export function StatusChip({ status, className }: { status: JobStatus; className?: string }) {
  const t = useTranslations("jobs.status");
  const { Icon, cls, icon } = styles[status];
  return (
    <span
      data-status={status}
      className={cn(
        "inline-flex items-center gap-1 rounded-app border px-1.5 py-0.5 text-sm font-bold whitespace-nowrap text-ink",
        cls,
        className,
      )}
    >
      <Icon className={cn("size-3.5", icon)} aria-hidden />
      {t(status)}
    </span>
  );
}
