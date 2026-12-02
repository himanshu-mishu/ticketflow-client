import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, History, MessageSquare, Pencil } from "lucide-react";

import ActivityTimeline from "../components/tickets/ActivityTimeline";
import CommentThread from "../components/tickets/CommentThread";
import EditTicketDialog from "../components/tickets/EditTicketDialog";
import TicketProperties from "../components/tickets/TicketProperties";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { PriorityBadge, StatusBadge } from "../components/ui/badge";
import { LoadingScreen } from "../components/ui/spinner";
import { useTicket } from "../hooks/useTicket";
import { useComments } from "../hooks/useComments";
import { useActivity } from "../hooks/useActivity";
import { useAuth } from "../context/AuthContext";
import { formatRelative } from "../lib/format";
import { getErrorMessage } from "../services/api";

export default function TicketDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [editOpen, setEditOpen] = useState(false);

  const { data: ticket, isLoading, isError, error } = useTicket(id);

  const { data: comments = [], isLoading: commentsLoading } = useComments(id);
  const { data: activities = [], isLoading: activityLoading } = useActivity(id);

  if (isLoading) {
    return <LoadingScreen label="Loading ticket..." />;
  }

  if (isError || !ticket) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-semibold text-slate-900">
          Ticket not available
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          {getErrorMessage(
            error,
            "This ticket may have been deleted or you may not have access.",
          )}
        </p>

        <Button
          nativeButton={false}
          render={<Link to="/tickets" />}
          className="mt-5 bg-indigo-600 text-white hover:bg-indigo-700"
        >
          Back to tickets
        </Button>
      </div>
    );
  }

  const isStaff = user?.role === "AGENT" || user?.role === "ADMIN";
  const isAdmin = user?.role === "ADMIN";
  const canEdit =
    isStaff ||
    (ticket.creatorId === user?.id && ticket.status !== "CLOSED");
  const canComment = ticket.status !== "CLOSED";

  return (
    <div>
      <Link
        to="/tickets"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-900"
      >
        <ArrowLeft className="size-4" />
        Back to tickets
      </Link>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-slate-400 uppercase">
            Ticket #{ticket.id.slice(-6).toUpperCase()} · opened{" "}
            {formatRelative(ticket.createdAt)} by {ticket.creator?.name}
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight break-words text-slate-900 sm:text-3xl">
            {ticket.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
        </div>

        {canEdit && (
          <Button variant="outline" onClick={() => setEditOpen(true)}>
            <Pencil className="size-4" />
            Edit details
          </Button>
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>

            <CardContent>
              <p className="text-sm leading-6 whitespace-pre-wrap text-slate-700">
                {ticket.description}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="size-4 text-slate-400" />
                Comments
              </CardTitle>

              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {comments.length}
              </span>
            </CardHeader>

            <CardContent>
              <CommentThread
                ticketId={ticket.id}
                comments={comments}
                isLoading={commentsLoading}
                currentUser={user}
                canComment={canComment}
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <TicketProperties
            ticket={ticket}
            isStaff={isStaff}
            isAdmin={isAdmin}
          />

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <History className="size-4 text-slate-400" />
                Activity
              </CardTitle>
            </CardHeader>

            <CardContent className="max-h-[28rem] overflow-y-auto">
              <ActivityTimeline
                activities={activities}
                isLoading={activityLoading}
              />
            </CardContent>
          </Card>
        </div>
      </div>

      {editOpen && (
        <EditTicketDialog
          ticket={ticket}
          open={editOpen}
          onClose={() => setEditOpen(false)}
          canEditPriority={isStaff}
        />
      )}
    </div>
  );
}
