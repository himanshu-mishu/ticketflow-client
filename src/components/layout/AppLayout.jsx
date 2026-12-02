import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Ticket,
  Users,
} from "lucide-react";

import { cn } from "cn";

import { Button } from "../ui/button";
import UserAvatar from "../UserAvatar";
import { RoleBadge } from "../ui/badge";
import { Spinner } from "../ui/spinner";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../ui/toast";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/tickets", label: "Tickets", icon: Ticket },
  { to: "/users", label: "Team", icon: Users, adminOnly: true },
];

function navLinkClass({ isActive }) {
  return cn(
    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
    isActive
      ? "bg-indigo-50 text-indigo-700"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
  );
}

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const items = NAV_ITEMS.filter(
    (item) => !item.adminOnly || user?.role === "ADMIN",
  );

  async function handleLogout() {
    try {
      setIsLoggingOut(true);
      await logout();
      navigate("/login", { replace: true });
    } catch {
      toast("Unable to log out. Please try again.", "error");
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-100 px-5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/30">
            <Ticket className="size-5" />
          </span>

          <span className="text-lg font-bold tracking-tight text-slate-900">
            Ticketflow
          </span>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={navLinkClass}>
              <Icon className="size-4.5" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-3">
          <div className="mb-2 flex items-center gap-3 rounded-xl px-2 py-2">
            <UserAvatar name={user?.name} />

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {user?.name}
              </p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
          </div>

          <div className="mb-2 flex items-center justify-between px-2">
            <RoleBadge role={user?.role} />

            {user?.role === "ADMIN" && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                <ShieldCheck className="size-3.5" />
                Admin access
              </span>
            )}
          </div>

          <Button
            variant="ghost"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="w-full justify-start text-slate-600"
          >
            {isLoggingOut ? (
              <Spinner className="size-4" />
            ) : (
              <LogOut className="size-4" />
            )}
            {isLoggingOut ? "Signing out..." : "Sign out"}
          </Button>
        </div>
      </aside>

      {/* Mobile header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur lg:hidden">
        <div className="flex h-14 items-center justify-between gap-3 px-4">
          <NavLink to="/dashboard" className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Ticket className="size-4" />
            </span>
            <span className="font-bold text-slate-900">Ticketflow</span>
          </NavLink>

          <div className="flex items-center gap-2">
            <UserAvatar name={user?.name} size="sm" />

            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleLogout}
              disabled={isLoggingOut}
              aria-label="Sign out"
            >
              <LogOut className="size-4" />
            </Button>
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-2">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium",
                  isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600",
                )
              }
            >
              <Icon className="size-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="lg:pl-64">
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
