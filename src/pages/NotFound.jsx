import { Link } from "react-router-dom";
import { Compass, Ticket } from "lucide-react";

import { Button } from "../components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center text-center">
      <span className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
        <Compass className="size-7" />
      </span>

      <p className="text-sm font-semibold tracking-wider text-indigo-600 uppercase">
        404
      </p>

      <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
        Page not found
      </h1>

      <p className="mt-2 max-w-md text-sm text-slate-500">
        The page you are looking for doesn't exist or may have moved. Let's get
        you back to your workspace.
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button
          nativeButton={false}
          render={<Link to="/dashboard" />}
          className="bg-indigo-600 text-white hover:bg-indigo-700"
        >
          Go to dashboard
        </Button>

        <Button
          variant="outline"
          nativeButton={false}
          render={<Link to="/tickets" />}
        >
          <Ticket className="size-4" />
          View tickets
        </Button>
      </div>
    </div>
  );
}
