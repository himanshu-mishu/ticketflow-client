import { cn } from "cn";
import { initials } from "../lib/format";

const COLORS = [
  "bg-indigo-100 text-indigo-700",
  "bg-sky-100 text-sky-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-violet-100 text-violet-700",
];

function colorFor(name = "") {
  const hash = [...name].reduce((total, char) => total + char.charCodeAt(0), 0);
  return COLORS[hash % COLORS.length];
}

export default function UserAvatar({ name = "", size = "md", className }) {
  const sizes = {
    sm: "size-7 text-[10px]",
    md: "size-9 text-xs",
    lg: "size-11 text-sm",
  };

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold",
        sizes[size] ?? sizes.md,
        colorFor(name),
        className,
      )}
      aria-hidden="true"
    >
      {initials(name) || "?"}
    </span>
  );
}
