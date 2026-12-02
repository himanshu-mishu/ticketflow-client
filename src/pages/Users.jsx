import { useState } from "react";
import { Search, ShieldCheck, Users as UsersIcon } from "lucide-react";

import PageHeader from "../components/layout/PageHeader";
import UserAvatar from "../components/UserAvatar";
import { RoleBadge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardFooter } from "../components/ui/card";
import { EmptyState } from "../components/ui/empty-state";
import { Skeleton } from "../components/ui/spinner";
import { useToast } from "../components/ui/toast";
import { useAuth } from "../context/AuthContext";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useUpdateUserRole, useUsers } from "../hooks/useUsers";
import { getErrorMessage } from "../services/api";
import { formatDate } from "../lib/format";
import { selectClass } from "../lib/styles";

const ROLES = [
  { value: "CUSTOMER", label: "Customer" },
  { value: "AGENT", label: "Agent" },
  { value: "ADMIN", label: "Admin" },
];

export default function Users() {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();

  const [page, setPage] = useState(1);
  const [role, setRole] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [pendingUserId, setPendingUserId] = useState(null);

  const debouncedSearch = useDebouncedValue(searchInput, 350);

  const { data, isLoading, isError, error, refetch, isFetching } = useUsers({
    page,
    limit: 20,
    q: debouncedSearch || undefined,
    role: role || undefined,
  });

  const updateRole = useUpdateUserRole();

  const users = data?.users ?? [];
  const pagination = data?.pagination;

  function handleRoleChange(targetUser, nextRole) {
    if (nextRole === targetUser.role) return;

    setPendingUserId(targetUser.id);

    updateRole.mutate(
      { userId: targetUser.id, role: nextRole },
      {
        onSuccess: () => {
          toast(
            `${targetUser.name} is now ${nextRole.toLowerCase()}.`,
            "success",
          );
        },
        onError: (mutationError) => {
          toast(
            getErrorMessage(mutationError, "Unable to update the role."),
            "error",
          );
        },
        onSettled: () => setPendingUserId(null),
      },
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Administration"
        title="Team & access"
        description="Manage who can sign in, work tickets, and administer the workspace."
        actions={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1.5 text-xs font-medium text-violet-700 ring-1 ring-violet-600/20 ring-inset">
            <ShieldCheck className="size-3.5" />
            Admin only
          </span>
        }
      />

      <Card className="mb-4 p-3 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />

            <input
              type="search"
              value={searchInput}
              onChange={(event) => {
                setSearchInput(event.target.value);
                setPage(1);
              }}
              placeholder="Search by name or email..."
              className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-3 pl-9 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <select
            value={role}
            onChange={(event) => {
              setRole(event.target.value);
              setPage(1);
            }}
            className={`${selectClass} sm:w-44`}
            aria-label="Filter by role"
          >
            <option value="">All roles</option>
            {ROLES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <Button
            variant="outline"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            Refresh
          </Button>
        </div>
      </Card>

      {isError ? (
        <Card className="p-6">
          <h2 className="font-semibold text-rose-800">Unable to load users</h2>
          <p className="mt-1 text-sm text-rose-700">
            {getErrorMessage(error, "Please try again.")}
          </p>
          <Button className="mt-4" onClick={() => refetch()}>
            Try again
          </Button>
        </Card>
      ) : isLoading ? (
        <Card className="space-y-3 p-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </Card>
      ) : users.length === 0 ? (
        <EmptyState
          icon={UsersIcon}
          title="No users found"
          description="Try a different search or role filter."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  <th className="px-5 py-3 sm:px-6">User</th>
                  <th className="px-3 py-3">Role</th>
                  <th className="px-3 py-3">Joined</th>
                  <th className="px-5 py-3 text-right sm:px-6">Change role</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {users.map((member) => {
                  const isSelf = member.id === currentUser?.id;

                  return (
                    <tr
                      key={member.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-3.5 sm:px-6">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={member.name} />

                          <div className="min-w-0">
                            <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                              <span className="truncate">{member.name}</span>
                              {isSelf && (
                                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {member.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3.5">
                        <RoleBadge role={member.role} />
                      </td>

                      <td className="px-3 py-3.5 text-sm text-slate-500">
                        {formatDate(member.createdAt)}
                      </td>

                      <td className="px-5 py-3.5 text-right sm:px-6">
                        <select
                          value={member.role}
                          onChange={(event) =>
                            handleRoleChange(member, event.target.value)
                          }
                          disabled={isSelf || pendingUserId === member.id}
                          className={`${selectClass} ml-auto w-36`}
                          aria-label={`Role for ${member.name}`}
                        >
                          {ROLES.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile */}
          <div className="divide-y divide-slate-100 md:hidden">
            {users.map((member) => {
              const isSelf = member.id === currentUser?.id;

              return (
                <div key={member.id} className="p-4">
                  <div className="flex items-center gap-3">
                    <UserAvatar name={member.name} />

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {member.name} {isSelf && "(you)"}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {member.email}
                      </p>
                    </div>

                    <RoleBadge role={member.role} />
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-400">
                      Joined {formatDate(member.createdAt)}
                    </span>

                    <select
                      value={member.role}
                      onChange={(event) =>
                        handleRoleChange(member, event.target.value)
                      }
                      disabled={isSelf || pendingUserId === member.id}
                      className={`${selectClass} w-32`}
                      aria-label={`Role for ${member.name}`}
                    >
                      {ROLES.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>

          {pagination && pagination.total > 0 && (
            <CardFooter className="justify-between">
              <p className="text-xs text-slate-500 sm:text-sm">
                Page {pagination.page} of {pagination.totalPages} ·{" "}
                {pagination.total} {pagination.total === 1 ? "user" : "users"}
              </p>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1 || isFetching}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Previous
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pagination.totalPages || isFetching}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </Button>
              </div>
            </CardFooter>
          )}
        </Card>
      )}
    </div>
  );
}
