import { cn } from "cn";

const TONES = {
  neutral: "bg-slate-100 text-slate-700 ring-slate-500/10",
  sky: "bg-sky-50 text-sky-700 ring-sky-600/20",
  amber: "bg-amber-50 text-amber-800 ring-amber-600/20",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  rose: "bg-rose-50 text-rose-700 ring-rose-600/20",
  orange: "bg-orange-50 text-orange-700 ring-orange-600/20",
  indigo: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  violet: "bg-violet-50 text-violet-700 ring-violet-600/20",
};

export function Badge({ tone = "neutral", className, ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset whitespace-nowrap",
        TONES[tone] ?? TONES.neutral,
        className,
      )}
      {...props}
    />
  );
}

const STATUS_TONES = {
  OPEN: "sky",
  IN_PROGRESS: "amber",
  RESOLVED: "emerald",
  CLOSED: "neutral",
};

const STATUS_LABELS = {
  OPEN: "Open",
  IN_PROGRESS: "In progress",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

export function StatusBadge({ status, className }) {
  return (
    <Badge tone={STATUS_TONES[status] ?? "neutral"} className={className}>
      {STATUS_LABELS[status] ?? status}
    </Badge>
  );
}

const PRIORITY_TONES = {
  LOW: "neutral",
  MEDIUM: "indigo",
  HIGH: "orange",
  URGENT: "rose",
};

const PRIORITY_LABELS = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

export function PriorityBadge({ priority, className }) {
  return (
    <Badge tone={PRIORITY_TONES[priority] ?? "neutral"} className={className}>
      <span
        className={cn(
          "size-1.5 rounded-full",
          priority === "URGENT" && "bg-rose-500",
          priority === "HIGH" && "bg-orange-500",
          priority === "MEDIUM" && "bg-indigo-500",
          priority === "LOW" && "bg-slate-400",
        )}
      />
      {PRIORITY_LABELS[priority] ?? priority}
    </Badge>
  );
}

const SLA_TONES = {
  ok: "emerald",
  risk: "amber",
  breached: "rose",
  met: "neutral",
  neutral: "neutral",
};

export function SlaBadge({ sla, className }) {
  return (
    <Badge tone={SLA_TONES[sla.tone] ?? "neutral"} className={className}>
      {sla.label}
    </Badge>
  );
}

const ROLE_TONES = {
  CUSTOMER: "neutral",
  AGENT: "sky",
  ADMIN: "violet",
};

export function RoleBadge({ role, className }) {
  return (
    <Badge tone={ROLE_TONES[role] ?? "neutral"} className={className}>
      {role?.charAt(0) + role?.slice(1).toLowerCase()}
    </Badge>
  );
}
