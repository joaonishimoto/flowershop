import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type Tone = "info" | "success" | "warning" | "danger";

const tones: Record<Tone, { icon: LucideIcon; className: string }> = {
  info: { icon: Info, className: "bg-info-subtle text-info" },
  success: { icon: CircleCheck, className: "bg-success-subtle text-success" },
  warning: { icon: TriangleAlert, className: "bg-warning-subtle text-warning" },
  danger: { icon: CircleAlert, className: "bg-danger-subtle text-danger" },
};

type AlertProps = { tone?: Tone; title: string; children?: ReactNode; action?: ReactNode };

export function Alert({ tone = "info", title, children, action }: AlertProps) {
  const { icon: Icon, className } = tones[tone];
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn("flex items-start gap-3 rounded-md p-4", className)}
    >
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-body-sm">
        <p className="font-semibold">{title}</p>
        {children ? <div className="text-text">{children}</div> : null}
      </div>
      {action}
    </div>
  );
}
