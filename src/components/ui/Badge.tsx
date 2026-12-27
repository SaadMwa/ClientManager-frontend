import type { HTMLAttributes } from "react";
import { cn } from "../../utils/cn";

type BadgeTone = "success" | "warning" | "neutral" | "danger";

const toneStyles: Record<BadgeTone, string> = {
  success:
    "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200 dark:border-emerald-800",
  warning:
    "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-200 dark:border-amber-800",
  neutral:
    "bg-[rgb(var(--surface-2))] text-[rgb(var(--text-2))] border-[rgb(var(--stroke-1))]",
  danger:
    "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-200 dark:border-red-800",
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const Badge = ({ tone = "neutral", className, ...props }: BadgeProps) => (
  <span
    className={cn(
      "inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide",
      toneStyles[tone],
      className
    )}
    {...props}
  />
);

export default Badge;
