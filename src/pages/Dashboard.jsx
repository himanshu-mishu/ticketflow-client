import { Link } from "react-router-dom";
import {
  AlarmClock,
  ArrowUpRight,
  CircleDot,
  CircleCheck,
  Clock3,
  Inbox,
  Ticket,
  UserRoundCheck,
} from "lucide-react";

import { cn } from "cn";

import PageHeader from "../components/layout/PageHeader";
import TicketTable from "../components/tickets/TicketTable";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { EmptyState } from "../components/ui/empty-state";
import { Skeleton } from "../components/ui/spinner";
import { useStats } from "../hooks/useStats";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";

function greeting() {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function StatCard({ label, value, icon: Icon, tone, to, hint }) {
  return (
    <Link
      to={to}
      className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/[0.03] transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
        </div>

        <span
          className={cn(
            "flex size-10 items-center justify-center rounded-xl",
            tone,
          )}
        >
          <Icon className="size-5" />
        </span>
      </div>

      <p className="mt-3 flex items-center gap-1 text-xs text-slate-400">
        {hint}
        <ArrowUpRight className="size-3 opacity-0 transition group-hover:opacity-100" />
      </p>
    </Link>
  );
}

function PriorityBars({ counts = {}, total = 0 }) {
  const rows = [
    { key: "URGENT", label: "Urgent", className: "bg-rose-500" },
    { key: "HIGH", label: "High", className: "bg-orange-500" },
    { key: "MEDIUM", label: "Medium", className: "bg-indigo-500" },
    { key: "LOW", label: "Low", className: "bg-slate-400" },
  ];

  return (
    <div className="space-y-3.5">
      {rows.map((row) => {
        const count = counts[row.key] ?? 0;
        const percent = total > 0 ? Math.round((count / total) * 100) : 0;

        return (
          <div key={row.key}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600">{row.label}</span>
              <span className="text-slate-400">
                {count} · {percent}%
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  row.className,
                )}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data, isLoading, isError, error, refetch } = useStats();

  const stats = data?.stats;
  const recentTickets = data?.recentTickets ?? [];
  const isStaff = user?.role === "AGENT" || user?.role === "ADMIN";

  if (isLoading) {
    return (
      <div>
        <Skeleton className="mb-8 h-10 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32" />
          ))}
        </div>
        <Skeleton className="mt-6 h-80" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
        <h2 className="font-semibold text-rose-800">
          Unable to load your dashboard
        </h2>
        <p className="mt-1 text-sm text-rose-700">
          {getErrorMessage(error, "Please try again.")}
        </p>
        <Button className="mt-4" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Overview"
        title={`${greeting()}, ${user?.name?.split(" ")[0] ?? "there"}`}
        description={
          isStaff
            ? "Here is what is happening across the support queue today."
            : "Track the progress of your support requests in one place."
        }
        actions={
          <Button
            nativeButton={false}
            render={<Link to="/tickets" />}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            <Ticket className="size-4" />
            View tickets
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total tickets"
          value={stats.total}
          icon={Inbox}
          tone="bg-indigo-50 text-indigo-600"
          to="/tickets"
          hint="All tickets you can access"
        />
        <StatCard
          label="Open"
          value={stats.open}
          icon={CircleDot}
          tone="bg-sky-50 text-sky-600"
          to="/tickets?status=OPEN"
          hint="Waiting to be picked up"
        />
        <StatCard
          label="In progress"
          value={stats.inProgress}
          icon={Clock3}
          tone="bg-amber-50 text-amber-600"
          to="/tickets?status=IN_PROGRESS"
          hint="Currently being worked on"
        />
        <StatCard
          label="Overdue"
          value={stats.overdue}
          icon={AlarmClock}
          tone="bg-rose-50 text-rose-600"
          to="/tickets?overdue=true"
          hint="Past their SLA deadline"
        />
      </div>

      {isStaff && (
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Link
            to="/tickets?assigneeId=me"
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition hover:border-slate-300"
          >
            <span className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <UserRoundCheck className="size-4.5" />
            </span>
            <span>
              <span className="block text-lg font-bold text-slate-900">
                {stats.assignedToMe ?? 0}
              </span>
              <span className="text-xs text-slate-500">Assigned to me</span>
            </span>
          </Link>

          <Link
            to="/tickets?assigneeId=unassigned"
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition hover:border-slate-300"
          >
            <span className="flex size-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
              <Inbox className="size-4.5" />
            </span>
            <span>
              <span className="block text-lg font-bold text-slate-900">
                {stats.unassigned}
              </span>
              <span className="text-xs text-slate-500">Unassigned</span>
            </span>
          </Link>

          <Link
            to="/tickets?status=RESOLVED"
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition hover:border-slate-300"
          >
            <span className="flex size-9 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
              <CircleCheck className="size-4.5" />
            </span>
            <span>
              <span className="block text-lg font-bold text-slate-900">
                {stats.resolved}
              </span>
              <span className="text-xs text-slate-500">Resolved</span>
            </span>
          </Link>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="self-start lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Recent tickets</CardTitle>
            <Link
              to="/tickets"
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all
            </Link>
          </CardHeader>

          <div className="mt-2">
            {recentTickets.length === 0 ? (
              <div className="p-4">
                <EmptyState
                  icon={Ticket}
                  title="No tickets yet"
                  description="Create your first ticket to get help from the team."
                  action={
                    <Button
                      nativeButton={false}
                      render={<Link to="/tickets" />}
                      className="bg-indigo-600 text-white hover:bg-indigo-700"
                    >
                      Create a ticket
                    </Button>
                  }
                />
              </div>
            ) : (
              <TicketTable tickets={recentTickets} compact />
            )}
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Priority breakdown</CardTitle>
            </CardHeader>

            <CardContent>
              <PriorityBars counts={stats.byPriority} total={stats.total} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>SLA health</CardTitle>
            </CardHeader>

            <CardContent className="space-y-3">
              <div className="flex items-center justify-between rounded-xl bg-rose-50 px-4 py-3">
                <span className="flex items-center gap-2 text-sm font-medium text-rose-700">
                  <AlarmClock className="size-4" />
                  Overdue
                </span>
                <span className="text-lg font-bold text-rose-700">
                  {stats.overdue}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <span className="text-sm font-medium text-slate-600">
                  Resolved
                </span>
                <span className="text-lg font-bold text-slate-900">
                  {stats.resolved}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <span className="text-sm font-medium text-slate-600">
                  Closed
                </span>
                <span className="text-lg font-bold text-slate-900">
                  {stats.closed}
                </span>
              </div>

              {stats.overdue > 0 && (
                <Link
                  to="/tickets?overdue=true"
                  className="block rounded-lg bg-rose-600 px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-rose-700"
                >
                  Review overdue tickets
                </Link>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
