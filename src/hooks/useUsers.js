import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../services/api";

export function useAgents() {
  return useQuery({
    queryKey: ["agents"],
    queryFn: async () => {
      const response = await api.get("/users/agents");
      return response.data.users;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useUsers({ page = 1, limit = 20, q, role } = {}) {
  return useQuery({
    queryKey: ["users", { page, limit, q, role }],
    queryFn: async () => {
      const response = await api.get("/users", {
        params: { page, limit, q, role },
      });

      return response.data;
    },
    placeholderData: (previous) => previous,
  });
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, role }) => {
      const response = await api.patch(`/users/${userId}/role`, { role });
      return response.data.user;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["agents"] });
    },
  });
}
