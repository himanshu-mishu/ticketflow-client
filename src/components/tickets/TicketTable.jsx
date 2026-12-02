import { Link, useNavigate } from "react-router-dom";
import { Inbox, Ticket as TicketIcon } from "lucide-react";

import { cn } from "cn";

import { PriorityBadge, SlaBadge, StatusBadge } from "../ui/badge";
import UserAvatar from "../UserAvatar";
import { EmptyState } from "../ui/empty-state";
import { Skeleton } from "../ui/spinner";
import { formatRelative, getSlaState } from "../../lib/format";

function AssigneeCell({ assignee }) {
  if (!assignee) {
    return <span className="text-sm text-slate-400">Unassigned</span>;
  }

  return (
    <span className="flex items-center gap-2">
      <UserAvatar name={assignee.name} size="sm" />
      <span className="truncate text-sm text-slate-700">{assignee.name}</span>
    </span>
  );
}

export default function TicketTable({
  tickets = [],
  isLoading,
  compact = false,
}) {
  const navigate = useNavigate();

  if (isLoading && tickets.length === 0) {
    return (
      <div className="space-y-2 p-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <div className="p-4">
        <EmptyState
          icon={Inbox}
          title="No tickets found"
          description="Tickets that match your filters will appear here."
        />
      </div>
    );
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-100 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <th className="px-5 py-3 sm:px-6">Ticket</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">Priority</th>
              {!compact && <th className="px-3 py-3">Assignee</th>}
              <th className="px-3 py-3">SLA</th>
              {!compact && <th className="px-3 py-3">Updated</th>}
              <th className="w-10 px-3 py-3" />
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {tickets.map((ticket) => (
              <tr
                key={ticket.id}
                onClick={() => navigate(`/tickets/${ticket.id}`)}
                className="group cursor-pointer transition hover:bg-slate-50/80"
              >
                <td className="max-w-xs px-5 py-3.5 sm:px-6">
                  <Link
                    to={`/tickets/${ticket.id}`}
                    onClick={(event) => event.stopPropagation()}
                    className="block truncate text-sm font-semibold text-slate-900 group-hover:text-indigo-700"
                  >
                    {ticket.title}
                  </Link>

                  <span className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                    <TicketIcon className="size-3" />
                    {ticket.id.slice(-6).toUpperCase()}
                    <span className="text-slate-300">·</span>
                    {ticket.creator?.name}
                  </span>
                </td>

                <td className="px-3 py-3.5">
                  <StatusBadge status={ticket.status} />
                </td>

                <td className="px-3 py-3.5">
                  <PriorityBadge priority={ticket.priority} />
                </td>

                {!compact && (
                  <td className="max-w-[12rem] px-3 py-3.5">
                    <AssigneeCell assignee={ticket.assignee} />
                  </td>
                )}

                <td className="px-3 py-3.5">
                  <SlaBadge sla={getSlaState(ticket)} />
                </td>

                {!compact && (
                  <td className="px-3 py-3.5 text-sm text-slate-500">
                    {formatRelative(ticket.updatedAt)}
                  </td>
                )}

                <td className="px-3 py-3.5 text-right">
                  <span className="text-slate-300 transition group-hover:text-indigo-500">
                    →
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="divide-y divide-slate-100 md:hidden">
        {tickets.map((ticket) => (
          <Link
            key={ticket.id}
            to={`/tickets/${ticket.id}`}
            className={cn("block px-4 py-4 transition active:bg-slate-50")}
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-semibold text-slate-900">{ticket.title}</p>
              <StatusBadge status={ticket.status} />
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <PriorityBadge priority={ticket.priority} />
              <SlaBadge sla={getSlaState(ticket)} />
            </div>

            <p className="mt-2 text-xs text-slate-500">
              {ticket.assignee
                ? `Assigned to ${ticket.assignee.name}`
                : "Unassigned"}
              <span className="mx-1.5 text-slate-300">·</span>
              Updated {formatRelative(ticket.updatedAt)}
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}
