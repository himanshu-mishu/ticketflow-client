import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus, RefreshCw } from "lucide-react";

import PageHeader from "../components/layout/PageHeader";
import CreateTicketDialog from "../components/tickets/CreateTicketDialog";
import TicketFilters from "../components/tickets/TicketFilters";
import TicketTable from "../components/tickets/TicketTable";
import { Button } from "../components/ui/button";
import { Card, CardFooter } from "../components/ui/card";
import { useTickets } from "../hooks/useTickets";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { getErrorMessage } from "../services/api";

export default function Tickets() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [createOpen, setCreateOpen] = useState(false);

  const page = Math.max(
    1,
    Number.parseInt(searchParams.get("page") ?? "1", 10) || 1,
  );
  const status = searchParams.get("status") ?? "";
  const priority = searchParams.get("priority") ?? "";
  const assigneeId = searchParams.get("assigneeId") ?? "";
  const overdue = searchParams.get("overdue") ?? "";
  const q = searchParams.get("q") ?? "";

  const [searchInput, setSearchInput] = useState(q);
  const debouncedSearch = useDebouncedValue(searchInput, 350);

  function updateParams(patch) {
    const next = new URLSearchParams(searchParams);

    for (const [key, value] of Object.entries(patch)) {
      if (value === "" || value === null || value === undefined) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    }

    setSearchParams(next, { replace: true });
  }

  useEffect(() => {
    if (debouncedSearch === q) return;

    updateParams({ q: debouncedSearch, page: "" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const { data, isLoading, isFetching, isError, error, refetch } = useTickets({
    page,
    limit: 10,
    status: status || undefined,
    priority: priority || undefined,
    assigneeId: assigneeId || undefined,
    overdue: overdue || undefined,
    q: q || undefined,
  });

  const tickets = data?.tickets ?? [];
  const pagination = data?.pagination;

  function handleClear() {
    setSearchInput("");
    setSearchParams({}, { replace: true });
  }

  return (
    <div>
      <PageHeader
        eyebrow="Support queue"
        title="Tickets"
        description="Create, triage, and track support requests from one place."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => refetch()}
              disabled={isFetching}
              aria-label="Refresh tickets"
            >
              <RefreshCw
                className={isFetching ? "size-4 animate-spin" : "size-4"}
              />
              Refresh
            </Button>

            <Button
              onClick={() => setCreateOpen(true)}
              className="bg-indigo-600 text-white hover:bg-indigo-700"
            >
              <Plus className="size-4" />
              New ticket
            </Button>
          </>
        }
      />

      <TicketFilters
        search={searchInput}
        onSearchChange={setSearchInput}
        status={status}
        onStatusChange={(value) => updateParams({ status: value, page: "" })}
        priority={priority}
        onPriorityChange={(value) =>
          updateParams({ priority: value, page: "" })
        }
        assigneeId={assigneeId}
        onAssigneeChange={(value) =>
          updateParams({ assigneeId: value, page: "" })
        }
        overdue={overdue}
        onOverdueChange={(value) => updateParams({ overdue: value, page: "" })}
        onClear={handleClear}
        resultCount={pagination?.total}
      />

      {isError ? (
        <Card className="p-6">
          <h2 className="font-semibold text-rose-800">
            Unable to load tickets
          </h2>
          <p className="mt-1 text-sm text-rose-700">
            {getErrorMessage(error, "Please try again.")}
          </p>
          <Button className="mt-4" onClick={() => refetch()}>
            Try again
          </Button>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <TicketTable tickets={tickets} isLoading={isLoading} />

          {pagination && pagination.total > 0 && (
            <CardFooter className="justify-between">
              <p className="text-xs text-slate-500 sm:text-sm">
                Page {pagination.page} of {pagination.totalPages} ·{" "}
                {pagination.total}{" "}
                {pagination.total === 1 ? "ticket" : "tickets"}
              </p>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1 || isFetching}
                  onClick={() => updateParams({ page: page - 1 })}
                >
                  Previous
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pagination.totalPages || isFetching}
                  onClick={() => updateParams({ page: page + 1 })}
                >
                  Next
                </Button>
              </div>
            </CardFooter>
          )}
        </Card>
      )}

      <CreateTicketDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </div>
  );
}
