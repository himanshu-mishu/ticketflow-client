import { useState } from "react";
import { MessageSquare, Send, Trash2 } from "lucide-react";

import UserAvatar from "../UserAvatar";
import { Button } from "../ui/button";
import { EmptyState } from "../ui/empty-state";
import { RoleBadge } from "../ui/badge";
import { Spinner } from "../ui/spinner";
import { useToast } from "../ui/toast";
import { useAddComment, useDeleteComment } from "../../hooks/useComments";
import { getErrorMessage } from "../../services/api";
import { formatDateTime, formatRelative } from "../../lib/format";
import { textareaClass } from "../../lib/styles";

export default function CommentThread({
  ticketId,
  comments = [],
  isLoading,
  currentUser,
  canComment,
}) {
  const { toast } = useToast();
  const [body, setBody] = useState("");

  const addMutation = useAddComment(ticketId);
  const deleteMutation = useDeleteComment(ticketId);

  function handleSubmit(event) {
    event?.preventDefault();

    if (!body.trim()) return;

    addMutation.mutate(body.trim(), {
      onSuccess: () => {
        setBody("");
        toast("Comment added.", "success");
      },
      onError: (error) =>
        toast(getErrorMessage(error, "Unable to add your comment."), "error"),
    });
  }

  function handleKeyDown(event) {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      handleSubmit(event);
    }
  }

  function handleDelete(commentId) {
    deleteMutation.mutate(commentId, {
      onSuccess: () => toast("Comment deleted.", "success"),
      onError: (error) =>
        toast(getErrorMessage(error, "Unable to delete the comment."), "error"),
    });
  }

  return (
    <div className="space-y-5">
      {isLoading ? (
        <p className="text-sm text-slate-500">Loading comments...</p>
      ) : comments.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No comments yet"
          description="Ask a follow-up question or share an update with the team."
          className="py-10"
        />
      ) : (
        <ul className="space-y-4">
          {comments.map((comment) => {
            const canDelete =
              comment.authorId === currentUser?.id ||
              currentUser?.role === "ADMIN";

            return (
              <li key={comment.id} className="flex gap-3">
                <UserAvatar name={comment.author?.name} />

                <div className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {comment.author?.name}
                    </span>

                    <RoleBadge role={comment.author?.role} />

                    <span
                      className="text-xs text-slate-400"
                      title={formatDateTime(comment.createdAt)}
                    >
                      {formatRelative(comment.createdAt)}
                    </span>

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(comment.id)}
                        disabled={deleteMutation.isPending}
                        className="ml-auto rounded-md p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Delete comment"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </div>

                  <p className="mt-2 text-sm whitespace-pre-wrap text-slate-700">
                    {comment.body}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {canComment ? (
        <form onSubmit={handleSubmit} className="flex gap-3">
          <UserAvatar name={currentUser?.name} />

          <div className="flex-1">
            <textarea
              value={body}
              onChange={(event) => setBody(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Write a comment..."
              maxLength={2000}
              rows={3}
              className={textareaClass}
            />

            <div className="mt-2 flex items-center justify-between gap-3">
              <p className="text-xs text-slate-400">
                {body.length}/2000 · ⌘/Ctrl + Enter to send
              </p>

              <Button
                type="submit"
                disabled={!body.trim() || addMutation.isPending}
                className="bg-indigo-600 text-white hover:bg-indigo-700"
              >
                {addMutation.isPending ? (
                  <Spinner />
                ) : (
                  <Send className="size-4" />
                )}
                {addMutation.isPending ? "Sending..." : "Comment"}
              </Button>
            </div>
          </div>
        </form>
      ) : (
        <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
          This ticket is closed. Reopen it to add a comment.
        </p>
      )}
    </div>
  );
}
