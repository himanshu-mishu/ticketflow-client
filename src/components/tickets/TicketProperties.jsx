import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarClock, Trash2, UserRound } from "lucide-react";

import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import Modal from "../ui/modal";
import { Spinner } from "../ui/spinner";
import { useToast } from "../ui/toast";
import { useAgents } from "../../hooks/useUsers";
import { useDeleteTicket, useUpdateTicket } from "../../hooks/useUpdateTicket";
import { getErrorMessage } from "../../services/api";
import { formatDateTime, getSlaState, humanize } from "../../lib/format";
import { selectClass } from "../../lib/styles";
import { SlaBadge, StatusBadge } from "../ui/badge";

const TRANSITIONS = {
  OPEN: ["IN_PROGRESS", "RESOLVED", "CLOSED"],
  IN_PROGRESS: ["OPEN", "RESOLVED", "CLOSED"],
  RESOLVED: ["OPEN", "CLOSED"],
  CLOSED: ["OPEN"],
};

function MetaRow({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="text-right font-medium text-slate-800">{children}</span>
    </div>
  );
}

export default function TicketProperties({ ticket, isStaff, isAdmin }) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data: agents = [] } = useAgents();
  const updateMutation = useUpdateTicket(ticket.id);
  const deleteMutation = useDeleteTicket();

  const allowedStatuses = TRANSITIONS[ticket.status] ?? [];

  function update(field, value, successMessage) {
    updateMutation.mutate(
      { [field]: value },
      {
        onSuccess: () => toast(successMessage, "success"),
        onError: (error) =>
          toast(
            getErrorMessage(error, "Unable to update the ticket."),
            "error",
          ),
      },
    );
  }

  function handleDelete() {
    deleteMutation.mutate(ticket.id, {
      onSuccess: () => {
        toast("Ticket deleted.", "success");
        navigate("/tickets", { replace: true });
      },
      onError: (error) =>
        toast(getErrorMessage(error, "Unable to delete the ticket."), "error"),
    });
  }

  const canReopen = ticket.status === "CLOSED";
  const canClose = !["CLOSED", "RESOLVED"].includes(ticket.status);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Properties</CardTitle>
        </CardHeader>

        <CardContent className="space-y-5">
          <div>
            <p className="mb-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Status
            </p>

            {isStaff ? (
              <select
                value={ticket.status}
                onChange={(event) =>
                  update("status", event.target.value, "Status updated.")
                }
                disabled={updateMutation.isPending}
                className={selectClass}
                aria-label="Ticket status"
              >
                <option value={ticket.status}>{humanize(ticket.status)}</option>

                {allowedStatuses.map((status) => (
                  <option key={status} value={status}>
                    {humanize(status)}
                  </option>
                ))}
              </select>
            ) : (
              <div className="flex items-center gap-2">
                <StatusBadge status={ticket.status} />

                {canClose && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={updateMutation.isPending}
                    onClick={() => update("status", "CLOSED", "Ticket closed.")}
                  >
                    Close ticket
                  </Button>
                )}

                {canReopen && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={updateMutation.isPending}
                    onClick={() => update("status", "OPEN", "Ticket reopened.")}
                  >
                    Reopen
                  </Button>
                )}
              </div>
            )}
          </div>

          <div>
            <p className="mb-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Priority
            </p>

            <select
              value={ticket.priority}
              onChange={(event) =>
                update("priority", event.target.value, "Priority updated.")
              }
              disabled={updateMutation.isPending || ticket.status === "CLOSED"}
              className={selectClass}
              aria-label="Ticket priority"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Assignee
            </p>

            {isStaff ? (
              <select
                value={ticket.assigneeId ?? ""}
                onChange={(event) =>
                  update(
                    "assigneeId",
                    event.target.value,
                    event.target.value
                      ? "Ticket assigned."
                      : "Ticket unassigned.",
                  )
                }
                disabled={updateMutation.isPending}
                className={selectClass}
                aria-label="Ticket assignee"
              >
                <option value="">Unassigned</option>

                {agents.map((agent) => (
                  <option key={agent.id} value={agent.id}>
                    {agent.name}
                  </option>
                ))}
              </select>
            ) : (
              <div className="flex items-center gap-2 text-sm text-slate-800">
                <UserRound className="size-4 text-slate-400" />
                {ticket.assignee?.name ?? "Unassigned"}
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 pt-4">
            <p className="mb-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              SLA
            </p>

            <div className="flex items-center justify-between gap-3">
              <SlaBadge sla={getSlaState(ticket)} />

              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <CalendarClock className="size-3.5" />
                {formatDateTime(ticket.slaDeadline)}
              </span>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-slate-100 pt-4">
            <MetaRow label="Created by">{ticket.creator?.name ?? "—"}</MetaRow>
            <MetaRow label="Created">
              {formatDateTime(ticket.createdAt)}
            </MetaRow>
            <MetaRow label="Updated">
              {formatDateTime(ticket.updatedAt)}
            </MetaRow>

            {ticket.resolvedAt && (
              <MetaRow label="Resolved">
                {formatDateTime(ticket.resolvedAt)}
              </MetaRow>
            )}

            {ticket.slaBreachedAt && (
              <MetaRow label="SLA breached">
                {formatDateTime(ticket.slaBreachedAt)}
              </MetaRow>
            )}
          </div>

          {isAdmin && (
            <div className="border-t border-slate-100 pt-4">
              <Button
                variant="destructive"
                onClick={() => setConfirmDelete(true)}
                className="w-full"
              >
                <Trash2 className="size-4" />
                Delete ticket
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete this ticket?"
        description="This permanently removes the ticket, its comments, and its activity history."
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setConfirmDelete(false)}
              disabled={deleteMutation.isPending}
            >
              Cancel
            </Button>

            <Button
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="bg-rose-600 text-white hover:bg-rose-700"
            >
              {deleteMutation.isPending && <Spinner />}
              Delete permanently
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Ticket <strong>{ticket.title}</strong> will be removed for everyone.
          This cannot be undone.
        </p>
      </Modal>
    </>
  );
}
