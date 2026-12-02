import { useRef, useState } from "react";

import Modal from "../ui/modal";
import { Button } from "../ui/button";
import { Spinner } from "../ui/spinner";
import { useToast } from "../ui/toast";
import { useCreateTicket } from "../../hooks/useCreateTicket";
import { getErrorMessage } from "../../services/api";
import {
  inputClass,
  labelClass,
  selectClass,
  textareaClass,
} from "../../lib/styles";

const EMPTY_FORM = {
  title: "",
  description: "",
  priority: "MEDIUM",
};

export default function CreateTicketDialog({ open, onClose }) {
  const { toast } = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const idempotencyKeyRef = useRef(null);

  const mutation = useCreateTicket();

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleClose() {
    if (mutation.isPending) return;

    mutation.reset();
    setForm(EMPTY_FORM);
    idempotencyKeyRef.current = null;
    onClose();
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!form.title.trim() || !form.description.trim()) {
      return;
    }

    // Keep the same key for retries of this exact submission
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = crypto.randomUUID();
    }

    mutation.mutate(
      {
        ticketData: {
          title: form.title.trim(),
          description: form.description.trim(),
          priority: form.priority,
        },
        idempotencyKey: idempotencyKeyRef.current,
      },
      {
        onSuccess: () => {
          toast("Ticket created successfully.", "success");
          setForm(EMPTY_FORM);
          idempotencyKeyRef.current = null;
          onClose();
        },
      },
    );
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Create a ticket"
      description="Describe the issue and we'll route it to the right person."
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
            form="create-ticket-form"
            disabled={mutation.isPending}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            {mutation.isPending && <Spinner />}
            {mutation.isPending ? "Creating..." : "Create ticket"}
          </Button>
        </>
      }
    >
      <form
        id="create-ticket-form"
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        <div>
          <label htmlFor="ticket-title" className={labelClass}>
            Title
          </label>

          <input
            id="ticket-title"
            value={form.title}
            onChange={(event) => update("title", event.target.value)}
            placeholder="Short summary of the issue"
            maxLength={200}
            required
            autoFocus
            className={inputClass}
          />

          <p className="mt-1 text-right text-xs text-slate-400">
            {form.title.length}/200
          </p>
        </div>

        <div>
          <label htmlFor="ticket-description" className={labelClass}>
            Description
          </label>

          <textarea
            id="ticket-description"
            value={form.description}
            onChange={(event) => update("description", event.target.value)}
            placeholder="What happened, what you expected, and anything you've already tried..."
            maxLength={5000}
            rows={6}
            required
            className={textareaClass}
          />

          <p className="mt-1 text-right text-xs text-slate-400">
            {form.description.length}/5000
          </p>
        </div>

        <div>
          <label htmlFor="ticket-priority" className={labelClass}>
            Priority
          </label>

          <select
            id="ticket-priority"
            value={form.priority}
            onChange={(event) => update("priority", event.target.value)}
            className={selectClass}
          >
            <option value="LOW">Low — 72 hour response</option>
            <option value="MEDIUM">Medium — 24 hour response</option>
            <option value="HIGH">High — 8 hour response</option>
            <option value="URGENT">Urgent — 4 hour response</option>
          </select>
        </div>

        {mutation.isError && (
          <p
            className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
            role="alert"
          >
            {getErrorMessage(mutation.error, "Unable to create the ticket.")}
          </p>
        )}
      </form>
    </Modal>
  );
}
