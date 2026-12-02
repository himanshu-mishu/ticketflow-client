import { useState } from "react";

import Modal from "../ui/modal";
import { Button } from "../ui/button";
import { Spinner } from "../ui/spinner";
import { useToast } from "../ui/toast";
import { useUpdateTicket } from "../../hooks/useUpdateTicket";
import { getErrorMessage } from "../../services/api";
import {
  inputClass,
  labelClass,
  selectClass,
  textareaClass,
} from "../../lib/styles";

export default function EditTicketDialog({
  ticket,
  open,
  onClose,
  canEditPriority,
}) {
  const { toast } = useToast();
  const mutation = useUpdateTicket(ticket?.id);

  const [form, setForm] = useState({
    title: ticket?.title ?? "",
    description: ticket?.description ?? "",
    priority: ticket?.priority ?? "MEDIUM",
  });

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleClose() {
    if (mutation.isPending) return;
    onClose();
  }

  function handleSubmit(event) {
    event.preventDefault();

    const updates = {
      title: form.title.trim(),
      description: form.description.trim(),
    };

    if (canEditPriority) {
      updates.priority = form.priority;
    }

    mutation.mutate(updates, {
      onSuccess: () => {
        toast("Ticket details updated.", "success");
        onClose();
      },
    });
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Edit ticket details"
      description="Update the title, description, or priority."
      size="lg"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={mutation.isPending}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            form="edit-ticket-form"
            disabled={mutation.isPending}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            {mutation.isPending && <Spinner />}
            {mutation.isPending ? "Saving..." : "Save changes"}
          </Button>
        </>
      }
    >
      <form id="edit-ticket-form" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="edit-title" className={labelClass}>
            Title
          </label>

          <input
            id="edit-title"
            value={form.title}
            onChange={(event) => update("title", event.target.value)}
            maxLength={200}
            required
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="edit-description" className={labelClass}>
            Description
          </label>

          <textarea
            id="edit-description"
            value={form.description}
            onChange={(event) => update("description", event.target.value)}
            maxLength={5000}
            rows={7}
            required
            className={textareaClass}
          />
        </div>

        {canEditPriority && (
          <div>
            <label htmlFor="edit-priority" className={labelClass}>
              Priority
            </label>

            <select
              id="edit-priority"
              value={form.priority}
              onChange={(event) => update("priority", event.target.value)}
              className={selectClass}
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>
        )}

        {mutation.isError && (
          <p
            className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
            role="alert"
          >
            {getErrorMessage(mutation.error, "Unable to update the ticket.")}
          </p>
        )}
      </form>
    </Modal>
  );
}
