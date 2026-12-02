const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export function formatDate(value) {
  if (!value) return "—";
  return dateFormatter.format(new Date(value));
}

export function formatDateTime(value) {
  if (!value) return "—";
  return dateTimeFormatter.format(new Date(value));
}

export function formatRelative(value) {
  if (!value) return "—";

  const diffMs = new Date(value).getTime() - Date.now();
  const diffMinutes = Math.round(diffMs / (60 * 1000));
  const formatter = new Intl.RelativeTimeFormat(undefined, {
    numeric: "auto",
  });

  if (Math.abs(diffMinutes) < 60) {
    return formatter.format(diffMinutes, "minute");
  }

  const diffHours = Math.round(diffMinutes / 60);

  if (Math.abs(diffHours) < 24) {
    return formatter.format(diffHours, "hour");
  }

  const diffDays = Math.round(diffHours / 24);

  return formatter.format(diffDays, "day");
}

export function formatDuration(ms) {
  const totalMinutes = Math.max(0, Math.round(ms / (60 * 1000)));

  if (totalMinutes < 60) {
    return `${totalMinutes}m`;
  }

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours < 24) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }

  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;

  return remainingHours > 0 ? `${days}d ${remainingHours}h` : `${days}d`;
}

export function getSlaState(ticket) {
  if (!ticket?.slaDeadline) {
    return { label: "No SLA", tone: "neutral" };
  }

  if (ticket.status === "RESOLVED" || ticket.status === "CLOSED") {
    return { label: "Met", tone: "met" };
  }

  const deadline = new Date(ticket.slaDeadline).getTime();
  const remaining = deadline - Date.now();

  if (remaining <= 0 || ticket.isOverdue) {
    return {
      label: `Overdue by ${formatDuration(Math.abs(remaining))}`,
      tone: "breached",
    };
  }

  if (remaining <= 2 * 60 * 60 * 1000) {
    return {
      label: `${formatDuration(remaining)} left`,
      tone: "risk",
    };
  }

  return {
    label: `${formatDuration(remaining)} left`,
    tone: "ok",
  };
}

export function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function humanize(value = "") {
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
