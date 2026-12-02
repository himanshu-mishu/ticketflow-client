import { Search, SlidersHorizontal, X } from "lucide-react";

import { cn } from "cn";

import { selectClass } from "../../lib/styles";
import { useAgents } from "../../hooks/useUsers";
import { useAuth } from "../../context/AuthContext";

export default function TicketFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  assigneeId,
  onAssigneeChange,
  overdue,
  onOverdueChange,
  onClear,
  resultCount,
}) {
  const { user } = useAuth();
  const isStaff = user?.role === "AGENT" || user?.role === "ADMIN";
  const { data: agents = [] } = useAgents();

  const hasFilters =
    search || status || priority || assigneeId || overdue === "true";

  return (
    <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />

          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search tickets by title or description..."
            className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-3 pl-9 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <select
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
            className={cn(selectClass, "sm:w-36")}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>

          <select
            value={priority}
            onChange={(event) => onPriorityChange(event.target.value)}
            className={cn(selectClass, "sm:w-36")}
            aria-label="Filter by priority"
          >
            <option value="">All priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>

          {isStaff && (
            <select
              value={assigneeId}
              onChange={(event) => onAssigneeChange(event.target.value)}
              className={cn(selectClass, "sm:w-40")}
              aria-label="Filter by assignee"
            >
              <option value="">All assignees</option>
              <option value="me">Assigned to me</option>
              <option value="unassigned">Unassigned</option>
              {agents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() => onOverdueChange(overdue === "true" ? "" : "true")}
            className={cn(
              "inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition",
              overdue === "true"
                ? "border-rose-200 bg-rose-50 text-rose-700"
                : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50",
            )}
            aria-pressed={overdue === "true"}
          >
            <SlidersHorizontal className="size-4" />
            Overdue
          </button>

          {hasFilters && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex h-10 items-center justify-center gap-1 rounded-lg px-3 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              <X className="size-4" />
              Clear
            </button>
          )}
        </div>
      </div>

      {typeof resultCount === "number" && (
        <p className="mt-3 text-xs text-slate-500">
          {resultCount} {resultCount === 1 ? "ticket" : "tickets"} found
        </p>
      )}
    </div>
  );
}
