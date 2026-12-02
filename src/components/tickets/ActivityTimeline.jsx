import {
  AlarmClock,
  ArrowRightLeft,
  Flag,
  MessageSquare,
  Pencil,
  Plus,
  UserMinus,
  UserPlus,
} from "lucide-react";

import UserAvatar from "../UserAvatar";
import { Skeleton } from "../ui/spinner";
import { formatDateTime, formatRelative, humanize } from "../../lib/format";

const ACTIVITY_ICONS = {
  CREATED: Plus,
  UPDATED: Pencil,
  STATUS_CHANGED: ArrowRightLeft,
  PRIORITY_CHANGED: Flag,
  ASSIGNED: UserPlus,
  UNASSIGNED: UserMinus,
  COMMENTED: MessageSquare,
  SLA_BREACHED: AlarmClock,
};

function describe(activity) {
  const metadata = activity.metadata ?? {};

  switch (activity.type) {
    case "CREATED":
      return "created this ticket";
    case "STATUS_CHANGED":
      return `changed status from ${humanize(metadata.from)} to ${humanize(metadata.to)}`;
    case "PRIORITY_CHANGED":
      return `changed priority from ${humanize(metadata.from)} to ${humanize(metadata.to)}`;
    case "ASSIGNED":
      return `assigned this ticket to ${metadata.assigneeName ?? "an agent"}`;
    case "UNASSIGNED":
      return "removed the assignee";
    case "COMMENTED":
      return "added a comment";
    case "SLA_BREACHED":
      return "SLA deadline was breached";
    case "UPDATED":
      return `updated ${(metadata.fields ?? []).join(", ")}`;
    default:
      return "updated this ticket";
  }
}

export default function ActivityTimeline({ activities = [], isLoading }) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex gap-3">
            <Skeleton className="size-8 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (activities.length === 0) {
    return <p className="text-sm text-slate-500">No activity recorded yet.</p>;
  }

  return (
    <ol className="relative space-y-5 before:absolute before:top-2 before:bottom-2 before:left-4 before:w-px before:bg-slate-200">
      {activities.map((activity) => {
        const Icon = ACTIVITY_ICONS[activity.type] ?? Pencil;
        const isSystem = activity.type === "SLA_BREACHED";

        return (
          <li key={activity.id} className="relative flex gap-3">
            <span className="z-10 flex size-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500">
              <Icon className="size-3.5" />
            </span>

            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-sm text-slate-700">
                {isSystem ? (
                  <span className="font-medium text-rose-700">System</span>
                ) : (
                  <span className="font-medium text-slate-900">
                    {activity.actor?.name ?? "Someone"}
                  </span>
                )}{" "}
                {describe(activity)}
              </p>

              <p
                className="mt-0.5 text-xs text-slate-400"
                title={formatDateTime(activity.createdAt)}
              >
                {formatRelative(activity.createdAt)}
              </p>
            </div>

            {activity.actor && (
              <UserAvatar
                name={activity.actor.name}
                size="sm"
                className="mt-0.5"
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
