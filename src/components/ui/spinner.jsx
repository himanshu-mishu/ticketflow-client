import { Loader2 } from "lucide-react";

import { cn } from "cn";

export function Spinner({ className }) {
  return <Loader2 className={cn("size-4 animate-spin", className)} />;
}

export function LoadingScreen({ label = "Loading..." }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-slate-500">
      <Spinner className="size-6 text-indigo-600" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function Skeleton({ className }) {
  return (
    <div
      className={cn("animate-pulse rounded-lg bg-slate-200/70", className)}
    />
  );
}
